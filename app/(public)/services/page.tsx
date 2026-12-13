import type { Metadata } from "next";
import { pageMetadata } from "@/app/lib/utils/metadata.utils";
import { ServicesClient } from "./ServicesClient";

export const metadata: Metadata = pageMetadata({
  title: "Custom Cabinetry Services",
  description:
    "Design consultation, custom builds and on-site installation of cabinetry and fine woodwork — kitchens, built-ins, vanities, mudrooms, offices and closets across Boston's North Shore.",
  path: "/services",
});

export default function ServicesPage() {
  return <ServicesClient />;
}
