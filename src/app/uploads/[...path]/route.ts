import { PRIVATE_UPLOAD_FOLDER, readUpload } from "@/server/uploads";

export const dynamic = "force-dynamic";

/** Serves uploaded images from storage/uploads. File names are random and never reused, so they cache forever. */
export async function GET(_req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const file = path[0] === PRIVATE_UPLOAD_FOLDER ? null : await readUpload(path);
  if (!file) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(file.data), {
    headers: {
      "Content-Type": file.type,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
