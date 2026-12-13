// LocalBusiness structured data for a local cabinetry contractor — what Google
// uses for the business panel (name, phone, hours, area). Rendered once in the
// root layout as a plain inline script, so it's in the server HTML crawlers
// read first.

import {
  EMAIL,
  PHONE_HREF,
  SITE_URL,
  SOCIALS,
} from "@/app/lib/constants/common.constants";

const localBusiness = {
  "@context": "https://schema.org",
  "@type": "HomeAndConstructionBusiness",
  "@id": `${SITE_URL}/#business`,
  name: "MHD Custom",
  description:
    "Bespoke cabinetry and fine woodwork built to the millimeter for homes and commercial spaces across the North Shore.",
  url: SITE_URL,
  telephone: PHONE_HREF.replace("tel:", ""),
  email: EMAIL,
  image: `${SITE_URL}/og-image.jpg`,
  logo: `${SITE_URL}/favicon-180x180.png`,
  priceRange: "$$$",
  founder: { "@type": "Person", name: "Jackson Rogers" },
  address: {
    "@type": "PostalAddress",
    addressRegion: "MA",
    addressCountry: "US",
  },
  areaServed: [
    { "@type": "Place", name: "North Shore, Massachusetts" },
    { "@type": "Place", name: "Greater Boston" },
  ],
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens: "08:00",
      closes: "17:00",
    },
  ],
  sameAs: SOCIALS.map((s) => s.href),
};

export default function JsonLd() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusiness) }}
    />
  );
}
