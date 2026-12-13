"use server";

import { isId } from "../../utils/validate.utils";
import { Result } from "@/types/project.types";
import {
  requireAdmin,
  revalidatePublicProjectPages,
} from "../../utils/dashboard.utils";
import prisma from "@/prisma/client";
import { revalidatePath } from "next/cache";

export async function setFeaturedPhoto(
  projectId: string,
  photoId: string,
): Promise<Result> {
  const actor = await requireAdmin();
  if (!actor) return { success: false, error: "Not authorized." };
  if (!isId(projectId) || !isId(photoId)) {
    return { success: false, error: "Photo not found." };
  }

  try {
    // one featured per project: clear others, set this one
    await prisma.$transaction([
      prisma.projectPhoto.updateMany({
        where: { projectId },
        data: { featured: false },
      }),
      prisma.projectPhoto.update({
        where: { id: photoId, projectId },
        data: { featured: true },
      }),
    ]);
    revalidatePath(`/dashboard/projects/${projectId}`);
    revalidatePublicProjectPages();
    return { success: true, data: undefined };
  } catch {
    return { success: false, error: "Could not set featured photo." };
  }
}
