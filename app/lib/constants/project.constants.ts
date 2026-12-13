// Server-side caps on project input (validate.utils).
export const PROJECT_LIMITS = {
  title: 120,
  location: 120,
  description: 10000,
  alt: 300,
  photosPerRequest: 500,
} as const;
