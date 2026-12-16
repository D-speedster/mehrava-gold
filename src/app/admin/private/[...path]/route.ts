import { PANEL_ROLES, getSessionUser } from "@/server/auth/session";
import { PRIVATE_UPLOAD_FOLDER, readUpload } from "@/server/uploads";

export const dynamic = "force-dynamic";

/** Private customer uploads (used-gold photos), only for signed-in panel users: /admin/private/<path>. */
export async function GET(_req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const user = await getSessionUser();
  if (!user || !PANEL_ROLES.includes(user.role)) return new Response("Not found", { status: 404 });

  const { path } = await params;
  const file = await readUpload([PRIVATE_UPLOAD_FOLDER, ...path]);
  if (!file) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(file.data), {
    headers: {
      "Content-Type": file.type,
      "Cache-Control": "private, max-age=3600",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
