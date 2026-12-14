/**
 * Database sessions. The cookie holds a random token; the Session row stores only its SHA-256,
 * so a database leak does not expose usable sessions.
 */
import { createHash, randomBytes } from "node:crypto";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { Role, User } from "@prisma/client";
import { prisma } from "../db";

const COOKIE_NAME = "mehrava_session";
const SESSION_TTL_MS = 7 * 24 * 60 * 60_000;

/** Roles allowed into the admin panel. */
export const PANEL_ROLES: readonly Role[] = ["ADMIN", "OPERATOR"];

export type PanelUser = Pick<User, "id" | "mobile" | "fullName" | "role">;

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export async function createSession(userId: number): Promise<void> {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  await prisma.$transaction([
    prisma.session.deleteMany({ where: { userId, expiresAt: { lt: new Date() } } }),
    prisma.session.create({ data: { id: hashToken(token), userId, expiresAt } }),
  ]);

  (await cookies()).set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(COOKIE_NAME)?.value;
  if (token) await prisma.session.deleteMany({ where: { id: hashToken(token) } });
  jar.delete(COOKIE_NAME);
}

/** The signed-in user for this request, or null. */
export const getSessionUser = cache(async (): Promise<PanelUser | null> => {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!token) return null;

  const session = await prisma.session.findUnique({
    where: { id: hashToken(token) },
    include: { user: { select: { id: true, mobile: true, fullName: true, role: true } } },
  });
  if (!session || session.expiresAt <= new Date()) return null;
  return session.user;
});

/** Signed-in panel user, or redirect to the login page. Call in every admin page and action. */
export async function requirePanelUser(): Promise<PanelUser> {
  const user = await getSessionUser();
  if (!user || !PANEL_ROLES.includes(user.role)) redirect("/admin/login");
  return user;
}
