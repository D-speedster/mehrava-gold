import { prisma } from "@/server/db";

export const dynamic = "force-dynamic";

/** GET /api/health — for uptime monitors and the deploy script: 200 when the app and database answer. */
export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ ok: false }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
