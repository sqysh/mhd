"use server";

import { isId, isIdList } from "../../utils/validate.utils";
import { revalidatePath } from "next/cache";
import prisma from "@/prisma/client";
import {
  requireAdmin,
  revalidatePublicProjectPages,
} from "../../utils/dashboard.utils";
import { Result } from "@/types/project.types";
import { PROJECT_LIMITS } from "../../constants/project.constants";

export async function reorderProjectPhotos(
  projectId: string,
  orderedIds: string[],
): Promise<Result> {
  const actor = await requireAdmin();
  if (!actor) return { success: false, error: "Not authorized." };
  if (
    !isId(projectId) ||
    !isIdList(orderedIds, PROJECT_LIMITS.photosPerRequest)
  ) {
    return { success: false, error: "Invalid photo order." };
  }

  try {
    // scoped to projectId so ids from another project fail instead of
    // silently reordering that project's photos
    await prisma.$transaction(
      orderedIds.map((id, index) =>
        prisma.projectPhoto.update({
          where: { id, projectId },
          data: { order: index },
        }),
      ),
    );
    revalidatePath(`/dashboard/projects/${projectId}`);
    revalidatePublicProjectPages();
    return { success: true, data: undefined };
  } catch {
    return { success: false, error: "Could not reorder photos." };
  }
}
