"use server";

import { str } from "../../utils/validate.utils";
import { Result, UserRecord } from "@/types/user.types";
import { LogCategory, LogLevel, Role } from "@prisma/client";
import { requireAdmin } from "../../utils/dashboard.utils";
import prisma from "@/prisma/client";
import { userSelect } from "../../selects/user.selects";
import { createLog } from "../../utils/log.server.utils";
import { revalidatePath } from "next/cache";
import { EMAIL_REGEX } from "../../constants/regex.constants";

const GRANTABLE_ROLES: Role[] = ["ADMIN", "SUPER_USER"];

export async function grantAdmin(
  email: string,
  role: Extract<Role, "ADMIN" | "SUPER_USER">,
): Promise<Result<UserRecord>> {
  const actor = await requireAdmin();
  if (!actor) return { success: false, error: "Not authorized." };

  // Server actions aren't type-checked at runtime — reject anything else
  // (e.g. "CLIENT", which would let this double as an unguarded revoke).
  if (!GRANTABLE_ROLES.includes(role)) {
    return { success: false, error: "Invalid role." };
  }

  const normalized = str(email).toLowerCase();
  if (!EMAIL_REGEX.test(normalized)) {
    return { success: false, error: "Enter a valid email address." };
  }
  if (normalized === actor.email.toLowerCase()) {
    return { success: false, error: "You can't change your own role." };
  }

  try {
    // Only a super user may hand out SUPER_USER or change a super user's role.
    if (actor.role !== "SUPER_USER") {
      const existing = await prisma.user.findUnique({
        where: { email: normalized },
        select: { role: true },
      });
      if (role === "SUPER_USER" || existing?.role === "SUPER_USER") {
        return {
          success: false,
          error: "Only a super user can grant or change super user access.",
        };
      }
    }

    const row = await prisma.user.upsert({
      where: { email: normalized },
      update: { role },
      create: { email: normalized, role },
      select: userSelect,
    });
    await createLog(
      LogLevel.WARN,
      `${actor.name ?? actor.email} granted ${role} to ${normalized}`,
      { category: LogCategory.USER, metadata: { userId: row.id, role } },
    );
    revalidatePath("/dashboard/users");
    return { success: true, data: row };
  } catch {
    return { success: false, error: "Could not grant access." };
  }
}
