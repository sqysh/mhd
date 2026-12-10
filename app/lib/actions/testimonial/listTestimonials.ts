import prisma from "@/prisma/client";

/**
 * Public callers get visible testimonials only. The dashboard passes
 * `includeHidden` (it's behind the admin layout) to manage all of them.
 */
export async function listTestimonials({ includeHidden = false } = {}) {
  try {
    const rows = await prisma.testimonial.findMany({
      where: includeHidden ? {} : { isVisible: true },
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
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
    return { success: true as const, data: rows };
  } catch {
    return { success: false as const, error: "Could not load testimonials." };
  }
}
