// Vercel Blob store "mhd-media" (public). Every uploaded file URL starts with
// this origin; addProjectPhotos rejects URLs from anywhere else.
export const BLOB_ORIGIN = "https://4kmv4hmvojwju7s4.public.blob.vercel-storage.com";

export const BLOB_UPLOAD_ROUTE = "/api/blob/upload";

// Caps for client uploads (enforced in the signed upload token).
export const BLOB_UPLOAD_LIMITS = {
  contentTypes: ["image/*", "video/*", "application/pdf"],
  maxBytes: 500 * 1024 * 1024,
  // above this, upload in parallel parts with retries
  multipartFromBytes: 20 * 1024 * 1024,
} as const;
