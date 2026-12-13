import { TestimonialRecord } from "@/types/testimonial.types";

export const FALLBACK: TestimonialRecord[] = [
  {
    id: "1",
    quote:
      "They built our kitchen exactly the way we pictured it — and caught details we hadn't even thought of. The craftsmanship speaks for itself.",
    name: "Dee C.",
    title: "Homeowner",
    company: "Marblehead, MA",
  },
  {
    id: "2",
    quote:
      "Hands-on, respectful, and genuinely skilled. Every piece fits like it grew there. We couldn't be happier with the result.",
    name: "David F.",
    title: "Homeowner",
    company: "Swampscott, MA",
  },
  {
    id: "3",
    quote:
      "From the first sketch to the final install, the whole process felt easy. The finished built-ins are the best part of our home.",
    name: "The Jacobs Family",
    title: null,
    company: "Beverly, MA",
  },
];

// Server-side caps on testimonial fields (validate.utils).
export const TESTIMONIAL_LIMITS = {
  name: 120,
  title: 120,
  company: 160,
  quote: 2000,
} as const;
