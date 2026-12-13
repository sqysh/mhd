// app/sitemap.ts — Next generates /sitemap.xml from this.
// Project pages are included so Google finds them; project edits revalidate
// this via revalidatePublicProjectPages.

import type { MetadataRoute } from "next";
import { SITE_URL } from "./lib/constants/common.constants";
import { getAllProjectTitles } from "./lib/actions/project/getAppProjectIds";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const routes = ["", "/about", "/services", "/portfolio", "/contact"];
  const titles = await getAllProjectTitles();
  const now = new Date();
  return [
    ...routes.map((path) => ({
      url: `${SITE_URL}${path}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: path === "" ? 1 : 0.7,
    })),
    ...titles.map((title) => ({
      url: `${SITE_URL}/portfolio/${encodeURIComponent(title)}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
