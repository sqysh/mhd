import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/app/lib/utils/dashboard.utils";
import { BLOB_UPLOAD_LIMITS } from "@/app/lib/constants/blob.constants";

// Issues short-lived client tokens so the dashboard can upload straight to
// Vercel Blob. Only admins get a token; the file itself never passes through
// this function, so large videos aren't limited by the request body size.
export async function POST(request: Request): Promise<NextResponse> {
  const body = (await request.json()) as HandleUploadBody;

  try {
    const json = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async () => {
        const actor = await requireAdmin();
        if (!actor) throw new Error("Not authorized.");

        return {
          allowedContentTypes: [...BLOB_UPLOAD_LIMITS.contentTypes],
          maximumSizeInBytes: BLOB_UPLOAD_LIMITS.maxBytes,
          // the client already makes each pathname unique
          addRandomSuffix: false,
        };
      },
    });
    return NextResponse.json(json);
  } catch (error) {
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 400 },
    );
  }
}
