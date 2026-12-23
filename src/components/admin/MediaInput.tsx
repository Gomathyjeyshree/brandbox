"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ImageUp, Loader2, Film, X } from "lucide-react";
import type { ActionState } from "@/lib/validation";
import { isVideo } from "@/components/ui/Media";
import { uploadFile } from "./upload";
import { Field, inputCls } from "./fields";

/**
 * A media field: upload a file (stored in Cloudinary or local storage) or paste a path/https link.
 * Posts `name` (url) and, if `publicIdName` is given, the storage id so replaced files can be cleaned up.
 */
export function MediaInput({
  label,
  name,
  publicIdName,
  defaultValue,
  defaultPublicId,
  accept = "image",
  optional,
  state,
  hint,
  onKind,
}: {
  label: string;
  name: string;
  publicIdName?: string;
  defaultValue?: string | null;
  defaultPublicId?: string | null;
  accept?: "image" | "video" | "any";
  optional?: boolean;
  state?: ActionState;
  hint?: string;
  onKind?: (k: "IMAGE" | "VIDEO") => void;
}) {
  const [url, setUrl] = useState(defaultValue ?? "");
  const [pid, setPid] = useState(defaultPublicId ?? "");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const file = useRef<HTMLInputElement>(null);
  const error = err ?? state?.errors?.[name];
  const mime = accept === "image" ? "image/jpeg,image/png,image/webp,image/gif" : accept === "video" ? "video/mp4,video/webm" : "image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm";

  async function pick(f: File | undefined) {
    if (!f) return;
    setBusy(true);
    setErr(null);
    try {
      const r = await uploadFile(f, accept);
      setUrl(r.url);
      setPid(r.publicId ?? "");
      onKind?.(r.kind);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setBusy(false);
      if (file.current) file.current.value = "";
    }
  }

  return (
    <Field label={label} name={name} error={error} hint={hint}>
      <div
        className="flex flex-wrap items-center gap-4 rounded-xl border border-dashed border-line bg-white p-3"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          pick(e.dataTransfer.files[0]);
        }}
      >
        <div className="relative grid size-24 shrink-0 place-items-center overflow-hidden rounded-lg bg-paper">
          {url ? (
            isVideo(url) ? (
              <video src={url} muted playsInline className="size-full object-cover" />
            ) : (
              <Image src={url} alt="" fill sizes="96px" className="object-contain" unoptimized={url.startsWith("/media/")} />
            )
          ) : accept === "video" ? (
            <Film className="size-6 text-mute" aria-hidden />
          ) : (
            <ImageUp className="size-6 text-mute" aria-hidden />
          )}
          {busy && (
            <span className="absolute inset-0 grid place-items-center bg-white/80">
              <Loader2 className="size-5 animate-spin text-teal" aria-label="Uploading" />
            </span>
          )}
        </div>
        <div className="grid min-w-0 flex-1 gap-2">
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => file.current?.click()} disabled={busy} className="rounded-full bg-lime px-4 py-2 text-sm font-semibold text-charcoal hover:bg-fresh disabled:opacity-60">
              {url ? "Replace file" : "Upload file"}
            </button>
            {optional && url && (
              <button type="button" onClick={() => { setUrl(""); setPid(""); }} className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-sm font-semibold text-mute hover:text-red-600">
                <X className="size-4" aria-hidden /> Remove
              </button>
            )}
          </div>
          <input
            id={name}
            name={name}
            value={url}
            onChange={(e) => { setUrl(e.target.value); setPid(""); }}
            placeholder="or paste /path or https:// link"
            aria-invalid={!!error}
            className={inputCls + " py-2 text-sm"}
          />
          <p className="text-xs text-mute">Drop a file here. {accept !== "video" && "Images up to 10 MB."} {accept !== "image" && "Videos up to 100 MB."}</p>
        </div>
      </div>
      <input ref={file} type="file" accept={mime} hidden onChange={(e) => pick(e.target.files?.[0])} />
      {publicIdName && <input type="hidden" name={publicIdName} value={pid} />}
    </Field>
  );
}
