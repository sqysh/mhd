import type { Metadata } from "next";
import { pageMetadata } from "@/app/lib/utils/metadata.utils";
import { ContactClient } from "./ContactClient";

export const metadata: Metadata = pageMetadata({
  title: "Contact & Quotes",
  description:
    "Request a quote for custom cabinetry or fine woodwork on the North Shore. Tell us about your project and we'll get back to you within one business day.",
  path: "/contact",
});

export default function ContactPage() {
  return <ContactClient />;
}
