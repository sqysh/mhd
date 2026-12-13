import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ProjectDetailClient } from "./ProjectDetailClient";
import { getPublicProject } from "@/app/lib/actions/project/getPublicProject";
import { getAllProjectTitles } from "@/app/lib/actions/project/getAppProjectIds";
import { SITE_URL } from "@/app/lib/constants/common.constants";

// Prerender every project so <title>/description land in <head> (dynamic
// pages stream metadata into <body>, which flakes the SEO audit) and pages
// serve from cache. New titles still render on demand; project mutations
// revalidate these via revalidatePublicProjectPages.
export async function generateStaticParams() {
  const titles = await getAllProjectTitles();
  return titles.map((title) => ({ title }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ title: string }>;
}): Promise<Metadata> {
  const title = decodeURIComponent((await params).title);
  const project = await getPublicProject(title);
  if (!project) return { title: "Project not found" };
  return {
    alternates: {
      canonical: `/portfolio/${encodeURIComponent(project.title)}`,
    },
    // root layout's title template appends the site name
    title: project.title,
    description:
      project.description ||
      `Custom cabinetry project${project.location ? ` in ${project.location}` : ""} by MHD Custom.`,
    openGraph: {
      url: `/portfolio/${encodeURIComponent(project.title)}`,
      title: `${project.title} — MHD Custom`,
      images: project.photos[0]?.url ? [{ url: project.photos[0].url }] : [],
    },
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ title: string }>;
}) {
  const title = decodeURIComponent((await params).title);
  const project = await getPublicProject(title);

  if (!project) notFound();

  const shareUrl = `${SITE_URL}/portfolio/${encodeURIComponent(title)}`;

  return <ProjectDetailClient project={project} shareUrl={shareUrl} />;
}
