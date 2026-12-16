/** Public origin of the site, e.g. https://mehrava-gold.ir (no trailing slash). Set SITE_URL in production. */
export function siteUrl(): string {
  const raw = process.env.SITE_URL?.trim() || `http://localhost:${process.env.PORT || 3000}`;
  return raw.replace(/\/+$/, "");
}
