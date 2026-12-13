// app/robots.ts — Next generates /robots.txt from this.
// SEO category checks the page isn't blocked and that robots is valid.

import type { MetadataRoute } from "next";
import { SITE_URL } from "./lib/constants/common.constants";

export default function robots(): MetadataRoute.Robots {
  return {
    // Admin and auth routes have nothing to index.
    rules: { userAgent: "*", allow: "/", disallow: ["/dashboard", "/api/"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
