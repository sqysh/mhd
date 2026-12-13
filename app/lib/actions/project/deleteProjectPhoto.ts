"use server";

import { isId } from "../../utils/validate.utils";
import { revalidatePath } from "next/cache";
import prisma from "@/prisma/client";
import { LogLevel, LogCategory } from "@prisma/client";
import { Result } from "@/types/project.types";
import {
  requireAdmin,
  revalidatePublicProjectPages,
} from "../../utils/dashboard.utils";
import { createLog } from "../../utils/log.server.utils";

export async function deleteProjectPhoto(photoId: string): Promise<Result> {
  const actor = await requireAdmin();
  if (!actor) return { success: false, error: "Not authorized." };
  if (!isId(photoId)) return { success: false, error: "Photo not found." };

  try {
    const photo = await prisma.projectPhoto.delete({
      where: { id: photoId },
      select: { projectId: true },
    });
    await createLog(
      LogLevel.INFO,
      `${actor.name ?? actor.email} removed a project photo`,
      { category: LogCategory.PROJECT, metadata: { photoId } },
    );
    revalidatePath(`/dashboard/projects/${photo.projectId}`);
    revalidatePublicProjectPages();
    return { success: true, data: undefined };
  } catch {
    return { success: false, error: "Could not delete photo." };
  }
}
