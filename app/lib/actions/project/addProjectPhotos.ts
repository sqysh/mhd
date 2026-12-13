"use server";

import { isId, str } from "../../utils/validate.utils";
import { NewPhoto, ProjectPhotoRecord, Result } from "@/types/project.types";
import {
  requireAdmin,
  revalidatePublicProjectPages,
} from "../../utils/dashboard.utils";
import prisma from "@/prisma/client";
import { photoSelect } from "../../selects/projects.selects";
import { createLog } from "../../utils/log.server.utils";
import { LogCategory, LogLevel } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { PROJECT_LIMITS } from "../../constants/project.constants";

const STORAGE_URL_PREFIX =
  "https://firebasestorage.googleapis.com/v0/b/mhd-custom.firebasestorage.app/o/";

/**
 * Add photos to a project. The files are uploaded to Firebase on the client;
 * this persists the resulting URLs. New photos are appended after existing ones
 * (order continues from the current max).
 */
export async function addProjectPhotos(
  projectId: string,
  photos: NewPhoto[],
): Promise<Result<ProjectPhotoRecord[]>> {
  const actor = await requireAdmin();
  if (!actor) return { success: false, error: "Not authorized." };
  if (!isId(projectId)) return { success: false, error: "Project not found." };
  if (!Array.isArray(photos) || photos.length === 0) {
    return { success: false, error: "No photos to add." };
  }
  if (photos.length > PROJECT_LIMITS.photosPerRequest) {
    return { success: false, error: "Too many photos at once." };
  }
  // only accept download URLs from our own bucket
  const fromOurBucket = (url: unknown) =>
    typeof url === "string" &&
    url.length <= 2048 &&
    url.startsWith(STORAGE_URL_PREFIX);
  if (!photos.every((p) => fromOurBucket(p?.url))) {
    return { success: false, error: "Invalid photo URL." };
  }

  try {
    // continue ordering after the current highest
    const last = await prisma.projectPhoto.findFirst({
      where: { projectId },
      orderBy: { order: "desc" },
      select: { order: true },
    });
    let order = (last?.order ?? -1) + 1;

    await prisma.projectPhoto.createMany({
      data: photos.map((p) => ({
        projectId,
        url: p.url,
        alt: str(p.alt).slice(0, PROJECT_LIMITS.alt) || null,
        order: order++,
      })),
    });

    const rows = await prisma.projectPhoto.findMany({
      where: { projectId },
      orderBy: { order: "asc" },
      select: photoSelect,
    });

    await createLog(
      LogLevel.INFO,
      `${actor.name ?? actor.email} added ${photos.length} photo(s) to a project`,
      {
        category: LogCategory.PROJECT,
        metadata: { projectId, count: photos.length },
      },
    );
    revalidatePath(`/dashboard/projects/${projectId}`);
    revalidatePublicProjectPages();
    return { success: true, data: rows };
  } catch {
    return { success: false, error: "Could not add photos." };
  }
}
