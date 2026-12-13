import prisma from "@/prisma/client";

export async function getAllProjectIds(): Promise<string[]> {
  try {
    const rows = await prisma.project.findMany({ select: { id: true } });
    return rows.map((r) => r.id);
  } catch {
    return [];
  }
}

export async function getAllProjectTitles(): Promise<string[]> {
  try {
    const rows = await prisma.project.findMany({ select: { title: true } });
    return rows.map((r) => r.title);
  } catch {
    return [];
  }
}
