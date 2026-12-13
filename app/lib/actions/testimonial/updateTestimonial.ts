"use server";

import { isId, parseTestimonialInput } from "../../utils/validate.utils";
import { revalidatePath } from "next/cache";
import prisma from "@/prisma/client";
import { LogLevel, LogCategory } from "@prisma/client";
import {
  Result,
  TestimonialInput,
  TestimonialRecord,
} from "@/types/testimonial.types";
import { requireAdmin } from "../../utils/dashboard.utils";
import { createLog } from "../../utils/log.server.utils";

export async function updateTestimonial(
  id: string,
  input: TestimonialInput,
): Promise<Result<TestimonialRecord>> {
  const actor = await requireAdmin();
  if (!actor) return { success: false, error: "Not authorized." };

  if (!isId(id)) return { success: false, error: "Testimonial not found." };
  const parsed = parseTestimonialInput(input);
  if (!parsed.success) return parsed;

  try {
    const row = await prisma.testimonial.update({
      where: { id },
      data: parsed.data,
      select: {
        id: true,
        name: true,
        title: true,
        company: true,
        quote: true,
        order: true,
        isVisible: true,
      },
    });
    await createLog(
      LogLevel.INFO,
      `${actor.name ?? actor.email} edited the testimonial for ${row.name}`,
      {
        category: LogCategory.TESTIMONIAL,
        metadata: { testimonialId: row.id },
      },
    );
    revalidatePath("/dashboard/testimonials");
    revalidatePath("/"); // homepage is static and lists testimonials
    return { success: true, data: row };
  } catch {
    return { success: false, error: "Could not update testimonial." };
  }
}
