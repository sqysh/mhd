import type { Metadata } from "next";

const SITE_NAME = "MHD Custom";
const OG_IMAGE = {
  url: "/og-image.jpg",
  width: 1200,
  height: 630,
  alt: "MHD Custom cabinetry",
};

// Per-page title, description and canonical. Without this every page inherits
// the root layout's, so Google sees them as duplicates of the home page.
// openGraph is replaced wholesale when a page sets it, so it's rebuilt here.
export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  return {
    title, // layout template appends "· MHD Custom"
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "en_US",
      siteName: SITE_NAME,
      url: path,
      title: `${title} · ${SITE_NAME}`,
      description,
      images: [OG_IMAGE],
    },
  };
}
