"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Quote, ArrowLeft, ArrowRight } from "lucide-react";
import { TestimonialRecord } from "@/types/testimonial.types";
import { FALLBACK } from "@/app/lib/constants/testimonial.constants";

export default function Testimonials({
  testimonials = FALLBACK,
  autoplay = true,
}: {
  testimonials?: TestimonialRecord[];
  autoplay?: boolean;
}) {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  // Any manual navigation (arrows, dots, swipe) stops autoplay for good —
  // the reader has taken control.
  const [paused, setPaused] = useState(false);
  const count = testimonials.length;
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const go = useCallback(
    (next: number, direction: 1 | -1) => {
      setPaused(true);
      setDir(direction);
      setIndex(((next % count) + count) % count); // wrap
    },
    [count],
  );

  const prev = useCallback(() => go(index - 1, -1), [go, index]);
  const next = useCallback(() => go(index + 1, 1), [go, index]);

  // Autoplay — pauses on reduced motion or single item.
  useEffect(() => {
    if (!autoplay || paused || reduce || count <= 1) return;
    timer.current = setInterval(() => {
      setDir(1);
      setIndex((i) => (i + 1) % count);
    }, 6000);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [autoplay, paused, reduce, count]);

  if (count === 0) return null;

  const active = testimonials[index];

  const variants = {
    enter: (d: 1 | -1) => ({
      opacity: 0,
      x: reduce ? 0 : d * 40,
    }),
    center: { opacity: 1, x: 0 },
    exit: (d: 1 | -1) => ({
      opacity: 0,
      x: reduce ? 0 : d * -40,
    }),
  };

  return (
    <section
      aria-labelledby="testimonials-heading"
      aria-roledescription="carousel"
      className="bg-surface-alt px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
    >
      <div className="mx-auto max-w-3xl text-center">
        {/* Eyebrow */}
        <p className="font-mono text-[10px] uppercase tracking-label text-accent-strong">
          Kind words
        </p>
        <h2
          id="testimonials-heading"
          className="mt-3 font-display text-[clamp(1.75rem,5vw,3rem)] uppercase leading-[1.05] tracking-[0.01em] text-fg"
        >
          What our clients say
        </h2>

        {/* Quote icon */}
        <Quote
          size={40}
          strokeWidth={1.25}
          aria-hidden="true"
          className="mx-auto mt-10 text-accent/60"
        />

        {/* Rotating quote */}
        <div className="relative mt-6 min-h-45 sm:min-h-40">
          <AnimatePresence mode="wait" custom={dir}>
            <motion.figure
              key={active.id}
              custom={dir}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{
                duration: reduce ? 0.01 : 0.45,
                ease: [0.22, 1, 0.36, 1],
              }}
              aria-live="polite"
              aria-atomic="true"
              // Swipe on touch: drag past ~50px (or flick) to change quote.
              drag={count > 1 && !reduce ? "x" : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.3}
              onDragEnd={(_, { offset, velocity }) => {
                if (offset.x < -50 || velocity.x < -400) next();
                else if (offset.x > 50 || velocity.x > 400) prev();
              }}
              className="touch-pan-y"
            >
              <blockquote className="font-display text-[clamp(1.125rem,3vw,1.75rem)] uppercase leading-[1.3] tracking-[0.01em] text-fg">
                {/* Some saved quotes already include their own marks. */}
                &ldquo;{active.quote.replace(/^["“”\s]+|["“”\s]+$/g, "")}&rdquo;
              </blockquote>
              <figcaption className="mt-6">
                <span className="block font-display text-base uppercase tracking-[0.08em] text-fg">
                  {active.name}
                </span>
                {(active.title || active.company) && (
                  <span className="mt-1 block font-sans text-sm text-fg-muted">
                    {[active.title, active.company].filter(Boolean).join(", ")}
                  </span>
                )}
              </figcaption>
            </motion.figure>
          </AnimatePresence>
        </div>

        {/* Controls — only if more than one */}
        {count > 1 && (
          <div className="mt-10 flex items-center justify-center gap-6">
            <button
              type="button"
              onClick={prev}
              aria-label="Previous testimonial"
              className="inline-flex h-11 w-11 items-center justify-center border border-line/25 text-fg transition-colors hover:border-accent hover:bg-accent hover:text-accent-fg focus-visible:outline focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <ArrowLeft size={18} strokeWidth={1.5} aria-hidden="true" />
            </button>

            {/* Dots */}
            <div className="flex items-center">
              {testimonials.map((t, i) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => go(i, i > index ? 1 : -1)}
                  aria-label={`Go to testimonial ${i + 1}`}
                  aria-current={i === index}
                  className="group inline-flex h-6 w-6 items-center justify-center focus-visible:outline focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <span
                    aria-hidden="true"
                    className={`h-2 w-2 transition-colors ${
                      i === index ? "bg-accent" : "bg-fg/20 group-hover:bg-fg/40"
                    }`}
                  />
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={next}
              aria-label="Next testimonial"
              className="inline-flex h-11 w-11 items-center justify-center border border-line/25 text-fg transition-colors hover:border-accent hover:bg-accent hover:text-accent-fg focus-visible:outline focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <ArrowRight size={18} strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
