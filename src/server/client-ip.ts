import { headers } from "next/headers";

/**
 * The visitor's IP for rate limiting. Behind nginx, X-Real-IP is set by the proxy; the first
 * X-Forwarded-For entry can be forged by the client, so only the last (proxy-added) one is used.
 */
export async function clientIp(): Promise<string | null> {
  const h = await headers();
  return h.get("x-real-ip")?.trim() || h.get("x-forwarded-for")?.split(",").at(-1)?.trim() || null;
}
