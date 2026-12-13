// Server actions accept arbitrary JSON from the client — their TypeScript
// signatures aren't enforced at runtime. Check shapes before values reach
// Prisma: an object where an id is expected (e.g. { not: "" }) is read as a
// filter and silently widens the query.
import { Result } from "@/types/project.types";
import { PROJECT_LIMITS } from "../constants/project.constants";
import { TESTIMONIAL_LIMITS } from "../constants/testimonial.constants";

export const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

// cuid ids — any non-empty, bounded string
export const isId = (v: unknown): v is string =>
  typeof v === "string" && v.length > 0 && v.length <= 64;

export const isIdList = (v: unknown, max: number): v is string[] =>
  Array.isArray(v) && v.length <= max && v.every(isId);

const fields = (input: unknown) =>
  (input && typeof input === "object" ? input : {}) as Record<string, unknown>;

export function parseProjectInput(input: unknown): Result<{
  title: string;
  location: string | null;
  description: string | null;
}> {
  const i = fields(input);
  const title = str(i.title);
  const location = str(i.location) || null;
  const description = str(i.description) || null;

  if (!title) return { success: false, error: "Title is required." };
  const L = PROJECT_LIMITS;
  if (
    title.length > L.title ||
    (location?.length ?? 0) > L.location ||
    (description?.length ?? 0) > L.description
  ) {
    return { success: false, error: "One or more fields are too long." };
  }
  return { success: true, data: { title, location, description } };
}

export function parseTestimonialInput(input: unknown): Result<{
  name: string;
  title: string | null;
  company: string | null;
  quote: string;
  order: number;
  isVisible: boolean;
}> {
  const i = fields(input);
  const name = str(i.name);
  const quote = str(i.quote);
  const title = str(i.title) || null;
  const company = str(i.company) || null;

  if (!name || !quote) {
    return { success: false, error: "Name and quote are required." };
  }
  const L = TESTIMONIAL_LIMITS;
  if (
    name.length > L.name ||
    quote.length > L.quote ||
    (title?.length ?? 0) > L.title ||
    (company?.length ?? 0) > L.company
  ) {
    return { success: false, error: "One or more fields are too long." };
  }

  // order is an Int4 column — keep it a sane integer
  const order =
    Number.isInteger(i.order) && Math.abs(i.order as number) <= 100_000
      ? (i.order as number)
      : 0;
  const isVisible = typeof i.isVisible === "boolean" ? i.isVisible : true;

  return {
    success: true,
    data: { name, title, company, quote, order, isVisible },
  };
}
