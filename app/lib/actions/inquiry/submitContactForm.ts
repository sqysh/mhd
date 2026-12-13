"use server";

import prisma from "@/prisma/client";
import { Resend } from "resend";
import { LogLevel, LogCategory } from "@prisma/client";
import { createLog } from "../../utils/log.server.utils";
import { EMAIL_REGEX } from "../../constants/regex.constants";
import { CONTACT_LIMITS } from "../../constants/inquiry.constants";
import { ContactInput } from "@/types/inquiry.types";
import { headers } from "next/headers";
import { checkBotId } from "botid/server";
import { str } from "../../utils/validate.utils";
import {
  contactAutoReplyEmail,
  contactNotifyEmail,
} from "../../email-templates/inquiryEmailTemplates";

const resend = new Resend(process.env.RESEND_API_KEY);

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;
const MAX_PER_IP_PER_HOUR = 3;

type Result = { success: true } | { success: false; error: string };

export async function submitContactForm(input: ContactInput): Promise<Result> {
  // ── 1. Honeypot — if the hidden field has a value, it's a bot. ──────────
  // Return success so the bot thinks it worked (don't tip it off).
  if (input._trap) {
    return { success: true };
  }

  // ── 1b. Vercel BotID — catches bots that skip the honeypot. ──────────────
  // An error rather than fake success, so a person flagged by mistake knows
  // to email instead. Fails open if BotID itself errors (honeypot and rate
  // limit still apply); only works on Vercel, always "human" in dev.
  try {
    const { isBot } = await checkBotId();
    if (isBot) {
      return {
        success: false,
        error: "We couldn't verify your request. Please email us directly.",
      };
    }
  } catch (error) {
    await createLog(LogLevel.WARN, "BotID check failed on contact form", {
      category: LogCategory.INQUIRY,
      metadata: {
        error: error instanceof Error ? error.message : String(error),
      },
      captureContext: false,
    });
  }

  // ── 2. Rate limit by IP ──────────────────────────────────────────────────
  // Counted from the DB, not memory: function instances don't share memory
  // and reset on cold starts. Vercel overwrites x-forwarded-for, so the
  // client can't spoof it.
  const headersList = await headers();
  const ip = (
    headersList.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    headersList.get("x-real-ip") ??
    "unknown"
  ).slice(0, 45);

  const recentFromIp = await prisma.inquiry
    .count({
      where: { ip, createdAt: { gte: new Date(Date.now() - HOUR_MS) } },
    })
    .catch(() => 0);
  if (recentFromIp >= MAX_PER_IP_PER_HOUR) {
    return {
      success: false,
      error: "Too many submissions. Please try again in an hour.",
    };
  }

  // Basic validation — server actions take arbitrary JSON, so don't assume strings.
  const name = str(input.name);
  const email = str(input.email).toLowerCase();
  const message = str(input.message);
  const phone = str(input.phone) || null;
  const company = str(input.company) || null;

  if (!name) return { success: false, error: "Name is required." };
  if (!email || !EMAIL_REGEX.test(email)) {
    return { success: false, error: "A valid email address is required." };
  }
  if (!message) return { success: false, error: "Message is required." };

  const L = CONTACT_LIMITS;
  if (
    name.length > L.name ||
    email.length > L.email ||
    message.length > L.message ||
    (phone?.length ?? 0) > L.phone ||
    (company?.length ?? 0) > L.company
  ) {
    return { success: false, error: "One or more fields are too long." };
  }

  const payload = { name, email, phone, company, message };

  try {
    // One auto-reply per address per day, so the form can't be used to flood
    // someone else's inbox from our domain. Counted before this insert.
    const recentFromEmail = await prisma.inquiry.count({
      where: { email, createdAt: { gte: new Date(Date.now() - DAY_MS) } },
    });

    // Persist the inquiry
    const inquiry = await prisma.inquiry.create({
      data: { ...payload, ip, status: "NEW" },
    });

    // notify Jackson
    await resend.emails.send({
      from: "MHD Custom <info@mhdcabinetry.com>",
      to: process.env.ADMIN_EMAIL!,
      replyTo: email, // so Jackson can reply straight to them
      subject: `New inquiry from ${name}`,
      html: contactNotifyEmail(payload),
    });

    // auto-reply to the submitter
    if (recentFromEmail === 0) {
      await resend.emails.send({
        from: "MHD Custom <info@mhdcabinetry.com>",
        to: email,
        subject: "Thanks for reaching out — MHD Custom",
        html: contactAutoReplyEmail(payload),
      });
    }

    await createLog(
      LogLevel.INFO,
      `New inquiry submitted by ${name} (${email})`,
      {
        category: LogCategory.INQUIRY,
        metadata: { inquiryId: inquiry.id },
        captureContext: false,
      },
    );

    return { success: true };
  } catch (error) {
    await createLog(
      LogLevel.ERROR,
      `Failed to submit contact form for ${name} (${email})`,
      {
        category: LogCategory.INQUIRY,
        metadata: {
          error: error instanceof Error ? error.message : String(error),
        },
        captureContext: false,
      },
    );
    return {
      success: false,
      error: "Something went wrong. Please try again or email us directly.",
    };
  }
}
