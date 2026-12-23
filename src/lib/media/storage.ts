import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile, unlink } from "node:fs/promises";
import path from "node:path";
import { v2 as cloudinary } from "cloudinary";

export type StoredMedia = {
  url: string;
  publicId: string | null;
  kind: "IMAGE" | "VIDEO";
  width?: number;
  height?: number;
  bytes: number;
};

export const LIMITS = { IMAGE: 10 * 1024 * 1024, VIDEO: 100 * 1024 * 1024 };

/** Detects the real file type from its first bytes; the browser-supplied MIME type is not trusted. */
export function sniff(buf: Buffer): { ext: string; kind: "IMAGE" | "VIDEO"; mime: string } | null {
  const hex = buf.subarray(0, 12).toString("hex");
  const ascii = buf.subarray(0, 12).toString("latin1");
  if (hex.startsWith("ffd8ff")) return { ext: "jpg", kind: "IMAGE", mime: "image/jpeg" };
  if (hex.startsWith("89504e470d0a1a0a")) return { ext: "png", kind: "IMAGE", mime: "image/png" };
  if (ascii.startsWith("GIF87a") || ascii.startsWith("GIF89a")) return { ext: "gif", kind: "IMAGE", mime: "image/gif" };
  if (ascii.startsWith("RIFF") && ascii.slice(8, 12) === "WEBP") return { ext: "webp", kind: "IMAGE", mime: "image/webp" };
  if (ascii.slice(4, 8) === "ftyp") {
    const brand = ascii.slice(8, 12);
    if (/^(avif|avis)/.test(brand)) return null; // not supported
    return { ext: "mp4", kind: "VIDEO", mime: "video/mp4" };
  }
  if (hex.startsWith("1a45dfa3")) return { ext: "webm", kind: "VIDEO", mime: "video/webm" };
  return null;
}

const cloudinaryEnabled = () =>
  !!(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);

function configure() {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

export const uploadDir = () => path.resolve(/*turbopackIgnore: true*/ process.cwd(), process.env.UPLOAD_DIR || "storage/uploads");

export async function storeFile(buf: Buffer, type: NonNullable<ReturnType<typeof sniff>>): Promise<StoredMedia> {
  if (cloudinaryEnabled()) {
    configure();
    const res = await new Promise<{ secure_url: string; public_id: string; width?: number; height?: number; bytes: number }>(
      (resolve, reject) =>
        cloudinary.uploader
          .upload_stream(
            { folder: process.env.CLOUDINARY_FOLDER || "brandbox", resource_type: type.kind === "VIDEO" ? "video" : "image" },
            (err, r) => (err || !r ? reject(err ?? new Error("Upload failed")) : resolve(r)),
          )
          .end(buf),
    );
    return { url: res.secure_url, publicId: `${type.kind === "VIDEO" ? "video" : "image"}:${res.public_id}`, kind: type.kind, width: res.width, height: res.height, bytes: res.bytes };
  }
  // Local disk fallback (development, or a server with persistent storage).
  const now = new Date();
  const sub = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, "0")}`;
  const name = `${randomUUID()}.${type.ext}`;
  const dir = path.join(/*turbopackIgnore: true*/ uploadDir(), sub);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(/*turbopackIgnore: true*/ dir, name), buf);
  return { url: `/media/${sub}/${name}`, publicId: `local:${sub}/${name}`, kind: type.kind, bytes: buf.length };
}

/** Best-effort removal of a stored file. Seeded files in /public are never touched. */
export async function deleteStored(publicId: string | null | undefined) {
  if (!publicId) return;
  try {
    if (publicId.startsWith("local:")) {
      const rel = publicId.slice(6);
      const full = path.resolve(/*turbopackIgnore: true*/ uploadDir(), rel);
      if (full.startsWith(uploadDir() + path.sep)) await unlink(full);
    } else if (cloudinaryEnabled()) {
      configure();
      const [rt, id] = publicId.includes(":") ? [publicId.slice(0, publicId.indexOf(":")), publicId.slice(publicId.indexOf(":") + 1)] : ["image", publicId];
      await cloudinary.uploader.destroy(id, { resource_type: rt === "video" ? "video" : "image" });
    }
  } catch (e) {
    console.warn("Could not delete media", publicId, e);
  }
}
