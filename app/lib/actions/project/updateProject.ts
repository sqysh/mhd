"use server";

import { isId, parseProjectInput } from "../../utils/validate.utils";
import { revalidatePath } from "next/cache";
import prisma from "@/prisma/client";
import { LogLevel, LogCategory } from "@prisma/client";
import { ProjectInput, ProjectRecord, Result } from "@/types/project.types";
import {
  requireAdmin,
  revalidatePublicProjectPages,
} from "../../utils/dashboard.utils";
import { projectSelect } from "../../selects/projects.selects";
import { createLog } from "../../utils/log.server.utils";

export async function updateProject(
  id: string,
  input: ProjectInput,
): Promise<Result<ProjectRecord>> {
  const actor = await requireAdmin();
  if (!actor) return { success: false, error: "Not authorized." };

  if (!isId(id)) return { success: false, error: "Project not found." };
  const parsed = parseProjectInput(input);
  if (!parsed.success) return parsed;

  try {
    const row = await prisma.project.update({
      where: { id },
      data: parsed.data,
      select: projectSelect,
    });
    await createLog(
      LogLevel.INFO,
      `${actor.name ?? actor.email} edited the project "${row.title}"`,
      { category: LogCategory.PROJECT, metadata: { projectId: row.id } },
    );
    revalidatePath("/dashboard/projects");
    revalidatePath(`/dashboard/projects/${id}`);
    revalidatePublicProjectPages();
    return { success: true, data: row };
  } catch {
    return { success: false, error: "Could not update project." };
  }
}
