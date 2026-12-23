import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth/dal";
import { LIMITS, sniff, storeFile } from "@/lib/media/storage";
import { rateLimit, sameOrigin } from "@/lib/rate-limit";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: "Cross-site request blocked" }, { status: 403 });
  const me = await getCurrentAdmin();
  if (!me) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  if (!rateLimit(`upload:${me.id}`, 120, 10 * 60_000).ok) return NextResponse.json({ error: "Too many uploads, slow down" }, { status: 429 });

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "Invalid upload" }, { status: 400 });
  }
  const file = form.get("file");
  const accept = String(form.get("accept") || "image"); // "image" | "video" | "any"
  if (!(file instanceof File) || file.size === 0) return NextResponse.json({ error: "No file received" }, { status: 400 });
  if (file.size > LIMITS.VIDEO) return NextResponse.json({ error: "File is larger than 100 MB" }, { status: 413 });

  const buf = Buffer.from(await file.arrayBuffer());
  const type = sniff(buf);
  if (!type) return NextResponse.json({ error: "Only JPG, PNG, WebP, GIF, MP4 or WebM files are allowed" }, { status: 415 });
  if (accept === "image" && type.kind !== "IMAGE") return NextResponse.json({ error: "Please choose an image file" }, { status: 415 });
  if (accept === "video" && type.kind !== "VIDEO") return NextResponse.json({ error: "Please choose a video file" }, { status: 415 });
  if (buf.length > LIMITS[type.kind]) return NextResponse.json({ error: `${type.kind === "IMAGE" ? "Images" : "Videos"} must be under ${LIMITS[type.kind] / 1024 / 1024} MB` }, { status: 413 });

  try {
    const stored = await storeFile(buf, type);
    return NextResponse.json(stored);
  } catch (e) {
    console.error("upload failed", e);
    return NextResponse.json({ error: "Upload failed. Please try again." }, { status: 500 });
  }
}
