/**
 * Runs once when the server starts. In production, refuse to start without the settings the site
 * cannot work without, and warn about the ones that only switch a feature off.
 */
export function register() {
  if (process.env.NODE_ENV !== "production" || process.env.NEXT_RUNTIME !== "nodejs") return;

  const missing = ["DATABASE_URL", "SITE_URL"].filter((k) => !process.env[k]?.trim());
  if (missing.length > 0) {
    throw new Error(`[mehrava] Missing required environment variables: ${missing.join(", ")} (see .env.example)`);
  }
  const url = process.env.SITE_URL!.trim();
  if (!/^https:\/\//.test(url) && !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(url)) {
    console.warn("[mehrava] SITE_URL should start with https:// in production.");
  }
  if (!process.env.MEHRAVA_GOLD_API_TOKEN?.trim()) {
    console.warn("[mehrava] MEHRAVA_GOLD_API_TOKEN is not set: automatic gold rates are off (manual rates still work).");
  }
}
