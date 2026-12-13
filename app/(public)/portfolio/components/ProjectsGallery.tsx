"use client";

import { motion } from "framer-motion";
import { useMotionPresets } from "../../../lib/hooks/useMotionPresets";
import { ProjectsGalleryProps } from "@/types/project.types";
import { ProjectTile } from "./ProjectTile";

export default function ProjectsGallery({ projects }: ProjectsGalleryProps) {
  const { reveal, makeContainer, reduce, tileVariants } = useMotionPresets();

  if (projects.length === 0) {
    return (
      <p className="py-20 text-center font-sans text-sm text-fg-muted">
        Projects are on their way — check back soon.
      </p>
    );
  }

  // First 5 form the hero + 2×2 feature block; anything beyond flows into
  // gap-free rows below.
  const feature = projects.slice(0, 5);
  const rest = projects.slice(5);
  const [hero, ...featureCells] = feature;

  return (
    <motion.div
      variants={makeContainer(0.06, 0.05)}
      {...reveal}
      aria-label="Projects gallery"
      role="region"
    >
      {/* ── Feature block: hero left (full height) + up to 4 cells right ────
          Flush (no gaps). The right side adapts to how many cells there are
          so it never leaves a hole: 1 fills it, 2 stack, 3 = one wide over
          two, 4 = 2×2. Hero alone goes full width. */}
      <div
        className={`grid grid-cols-1 sm:grid-rows-[repeat(2,1fr)] sm:h-136 lg:h-240 ${
          featureCells.length > 0 ? "sm:grid-cols-2" : ""
        }`}
      >
        {/* hero — spans both rows on sm+ */}
        <div className="h-64 sm:h-auto sm:row-span-2">
          <ProjectTile
            project={hero}
            heightClass="h-full"
            variants={tileVariants(0)}
            reduce={!!reduce}
          />
        </div>

        {featureCells.length > 0 && (
          <div
            className={`grid sm:row-span-2 sm:h-full ${
              featureCells.length === 1
                ? "grid-cols-1"
                : featureCells.length === 2
                  ? "grid-cols-2 sm:grid-cols-1 sm:grid-rows-2"
                  : "grid-cols-2 sm:grid-rows-2"
            }`}
          >
            {featureCells.map((project, i) => (
              <div
                key={project.id}
                className={`h-40 sm:h-auto ${
                  featureCells.length === 3 && i === 0 ? "col-span-2" : ""
                }`}
              >
                <ProjectTile
                  project={project}
                  heightClass="h-full"
                  variants={tileVariants(i + 1)}
                  reduce={!!reduce}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Overflow rows: remaining projects in flush rows of equal cells ── */}
      {rest.length > 0 && (
        <div className="grid grid-cols-2 auto-rows-[1fr] lg:grid-cols-3">
          {rest.map((project, i) => (
            <div key={project.id} className="h-40 sm:h-56 lg:h-64">
              <ProjectTile
                project={project}
                heightClass="h-full"
                variants={tileVariants(i + 5)}
                reduce={!!reduce}
              />
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
