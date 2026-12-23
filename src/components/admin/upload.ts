export type Uploaded = { url: string; publicId: string | null; kind: "IMAGE" | "VIDEO"; width?: number; height?: number; bytes: number };

/** Sends one file to the protected upload endpoint and returns its stored location. */
export async function uploadFile(file: File, accept: "image" | "video" | "any" = "image"): Promise<Uploaded> {
  const fd = new FormData();
  fd.append("file", file);
  fd.append("accept", accept);
  const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
  const json = await res.json().catch(() => ({ error: "Upload failed" }));
  if (!res.ok) throw new Error(json.error || "Upload failed");
  return json as Uploaded;
}
