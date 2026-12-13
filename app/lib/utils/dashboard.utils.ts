import "server-only";
import { revalidatePath } from "next/cache";
import { getActor } from "../actions/user/getActor";

export async function requireAdmin() {
  const actor = await getActor();
  if (!actor || (actor.role !== "ADMIN" && actor.role !== "SUPER_USER")) {
    return null;
  }
  return actor;
}

// "/", "/about", "/portfolio", each project page and the sitemap are statically
// rendered from project data — without this, edits (and deletions) don't
// reach the public site until a redeploy.
export function revalidatePublicProjectPages() {
  revalidatePath("/");
  revalidatePath("/about"); // recent projects carousel
  revalidatePath("/portfolio");
  revalidatePath("/portfolio/[title]", "page");
  revalidatePath("/sitemap.xml");
}
