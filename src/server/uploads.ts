import { randomBytes } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * Uploaded files live outside `public/` (Next only serves files that existed at build time)
 * under storage/uploads, and are served by app/uploads/[...path]/route.ts at /uploads/...
 */
/** Where uploads live; set UPLOAD_DIR on the server to keep them outside the app folder (back it up). */
export const UPLOAD_ROOT = path.resolve(process.env.UPLOAD_DIR?.trim() || path.join(process.cwd(), "storage", "uploads"));
export const UPLOAD_URL_PREFIX = "/uploads/";
/** Uploads under this top folder (customer photos) are never served publicly; only the panel reads them. */
export const PRIVATE_UPLOAD_FOLDER = "private";
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export const IMAGE_TYPES = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
} as const;
type ImageExt = keyof typeof IMAGE_TYPES;

/** Detect the image type from its first bytes; the browser-supplied name/type is not trusted. */
export function sniffImage(buf: Uint8Array): ImageExt | null {
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpg";
  if (buf.length >= 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return "png";
  if (
    buf.length >= 12 &&
    String.fromCharCode(...buf.subarray(0, 4)) === "RIFF" &&
    String.fromCharCode(...buf.subarray(8, 12)) === "WEBP"
  ) {
    return "webp";
  }
  return null;
}

export type SaveImageResult = { ok: true; url: string; mime: string } | { ok: false; error: string };

/** Validate and store an uploaded image under `folder` (e.g. "products/12"); returns its public URL. */
export async function saveImage(file: File, folder: string): Promise<SaveImageResult> {
  if (file.size === 0) return { ok: false, error: "فایل خالی است." };
  if (file.size > MAX_IMAGE_BYTES) return { ok: false, error: `«${file.name}» بزرگ‌تر از ۵ مگابایت است.` };

  const buf = new Uint8Array(await file.arrayBuffer());
  const ext = sniffImage(buf);
  if (!ext) return { ok: false, error: `«${file.name}» تصویر JPG، PNG یا WebP نیست.` };

  const dir = path.join(UPLOAD_ROOT, ...folder.split("/"));
  await mkdir(dir, { recursive: true });
  const name = `${randomBytes(8).toString("hex")}.${ext}`;
  await writeFile(path.join(dir, name), buf);
  return { ok: true, url: `${UPLOAD_URL_PREFIX}${folder}/${name}`, mime: IMAGE_TYPES[ext] };
}

/** Resolve a /uploads/... URL or path segments to a file inside UPLOAD_ROOT, or null if it escapes it. */
export function resolveUpload(segments: string[]): string | null {
  if (segments.some((s) => s === "" || s === "." || s === ".." || s.includes("\\") || s.includes("\0"))) return null;
  const full = path.resolve(UPLOAD_ROOT, ...segments);
  return full.startsWith(UPLOAD_ROOT + path.sep) ? full : null;
}

/** Delete a previously uploaded file; URLs outside /uploads/ (e.g. seeded images in public/) are left alone. */
export async function deleteUpload(url: string): Promise<void> {
  if (!url.startsWith(UPLOAD_URL_PREFIX)) return;
  const file = resolveUpload(url.slice(UPLOAD_URL_PREFIX.length).split("/"));
  if (file) await unlink(file).catch(() => undefined);
}

export async function readUpload(segments: string[]): Promise<{ data: Buffer; type: string } | null> {
  const file = resolveUpload(segments);
  if (!file) return null;
  const ext = path.extname(file).slice(1) as ImageExt;
  if (!(ext in IMAGE_TYPES)) return null;
  try {
    return { data: await readFile(file), type: IMAGE_TYPES[ext] };
  } catch {
    return null;
  }
}
