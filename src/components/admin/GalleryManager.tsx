"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, arrayMove, rectSortingStrategy, sortableKeyboardCoordinates, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Loader2, Play, Star, Trash2, Upload } from "lucide-react";
import type { ActionState } from "@/lib/validation";
import { uploadFile } from "./upload";

export type GalleryItem = {
  id?: string;
  key: string;
  url: string;
  publicId: string | null;
  kind: "IMAGE" | "VIDEO";
  alt: string;
  width: number | null;
  height: number | null;
  bytes: number | null;
};

/** Multi-file upload + drag-and-drop ordering of a project's images and videos. The first item is the cover. */
export function GalleryManager({ initial, state, onBusy }: { initial: GalleryItem[]; state?: ActionState; onBusy?: (busy: boolean) => void }) {
  const [items, setItems] = useState(initial);
  const [queue, setQueue] = useState<{ name: string; error?: string }[]>([]);
  const [drag, setDrag] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));

  async function add(files: FileList | File[] | null) {
    if (!files) return;
    const list = Array.from(files).slice(0, 30);
    setQueue((q) => [...q.filter((x) => !x.error), ...list.map((f) => ({ name: f.name }))]);
    // Upload a few at a time so a large batch doesn't flood the server.
    const pool = [...list];
    const worker = async () => {
      for (let f = pool.shift(); f; f = pool.shift()) {
        const file = f;
        try {
          const r = await uploadFile(file, "any");
          setItems((cur) => [...cur, { key: crypto.randomUUID(), url: r.url, publicId: r.publicId, kind: r.kind, alt: "", width: r.width ?? null, height: r.height ?? null, bytes: r.bytes }]);
          setQueue((q) => q.filter((x) => x.name !== file.name));
        } catch (e) {
          setQueue((q) => q.map((x) => (x.name === file.name ? { ...x, error: e instanceof Error ? e.message : "Failed" } : x)));
        }
      }
    };
    await Promise.all([worker(), worker(), worker()]);
    if (input.current) input.current.value = "";
  }

  function onDragEnd(e: DragEndEvent) {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    setItems((cur) => arrayMove(cur, cur.findIndex((i) => i.key === active.id), cur.findIndex((i) => i.key === over.id)));
  }

  const payload = JSON.stringify(items.map(({ key, ...rest }) => rest));
  const uploading = queue.some((q) => !q.error);
  useEffect(() => onBusy?.(uploading), [uploading, onBusy]);
  const err = state?.errors?.images;

  return (
    <div className="grid gap-3">
      <input type="hidden" name="images" value={payload} />
      <div
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); add(e.dataTransfer.files); }}
        className={`grid place-items-center rounded-2xl border-2 border-dashed p-8 text-center transition ${drag ? "border-teal bg-teal/5" : "border-line bg-white"}`}
      >
        <Upload className="size-7 text-teal" aria-hidden />
        <p className="mt-2 text-sm font-semibold">Drop photos or videos here</p>
        <p className="text-xs text-mute">JPG, PNG, WebP, GIF up to 10 MB · MP4, WebM up to 100 MB · up to 30 at a time</p>
        <button type="button" onClick={() => input.current?.click()} className="mt-4 rounded-full bg-lime px-5 py-2 text-sm font-semibold text-charcoal hover:bg-fresh">
          Choose files
        </button>
        <input ref={input} type="file" multiple hidden accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm" onChange={(e) => add(e.target.files)} />
      </div>

      {queue.length > 0 && (
        <ul className="grid gap-1 text-sm">
          {queue.map((q) => (
            <li key={q.name} className="flex items-center gap-2">
              {q.error ? <span className="text-red-600">✕ {q.name}: {q.error}</span> : <><Loader2 className="size-4 animate-spin text-teal" aria-hidden /> Uploading {q.name}…</>}
              {q.error && <button type="button" className="text-xs underline" onClick={() => setQueue((x) => x.filter((y) => y !== q))}>dismiss</button>}
            </li>
          ))}
        </ul>
      )}

      {err && <p className="text-sm font-medium text-red-600">{err}</p>}

      {items.length > 0 ? (
        <>
          <p className="text-xs text-mute">Drag to reorder (or focus the handle and use the arrow keys). The first item is the cover image.</p>
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
            <SortableContext items={items.map((i) => i.key)} strategy={rectSortingStrategy}>
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {items.map((it, i) => (
                  <Tile
                    key={it.key}
                    item={it}
                    cover={i === 0}
                    onAlt={(alt) => setItems((cur) => cur.map((x) => (x.key === it.key ? { ...x, alt } : x)))}
                    onRemove={() => setItems((cur) => cur.filter((x) => x.key !== it.key))}
                    onCover={() => setItems((cur) => [it, ...cur.filter((x) => x.key !== it.key)])}
                  />
                ))}
              </ul>
            </SortableContext>
          </DndContext>
        </>
      ) : (
        <p className="rounded-xl bg-white p-4 text-center text-sm text-mute">No media yet. Add at least one image.</p>
      )}
    </div>
  );
}

function Tile({ item, cover, onAlt, onRemove, onCover }: { item: GalleryItem; cover: boolean; onAlt: (v: string) => void; onRemove: () => void; onCover: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item.key });
  return (
    <li ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }} className={`overflow-hidden rounded-xl border bg-white ${isDragging ? "z-10 border-teal shadow-xl" : "border-line"}`}>
      <div className="relative aspect-[4/3] bg-paper">
        {item.kind === "VIDEO" ? (
          <>
            <video src={item.url} muted playsInline preload="metadata" className="size-full object-cover" />
            <Play className="absolute left-2 top-2 size-5 rounded-full bg-charcoal/70 p-1 text-white" aria-label="Video" />
          </>
        ) : (
          <Image src={item.url} alt={item.alt} fill sizes="240px" className="object-cover" unoptimized={item.url.startsWith("/media/")} />
        )}
        {cover && <span className="absolute right-2 top-2 rounded-full bg-lime px-2 py-0.5 text-[11px] font-bold text-charcoal">Cover</span>}
        <button type="button" {...attributes} {...listeners} aria-label="Drag to reorder" className="absolute bottom-2 left-2 cursor-grab rounded-lg bg-white/90 p-1.5 text-charcoal active:cursor-grabbing">
          <GripVertical className="size-4" />
        </button>
        <div className="absolute bottom-2 right-2 flex gap-1">
          {!cover && (
            <button type="button" onClick={onCover} aria-label="Make cover" title="Make cover" className="rounded-lg bg-white/90 p-1.5 text-charcoal hover:text-teal"><Star className="size-4" /></button>
          )}
          <button type="button" onClick={onRemove} aria-label="Remove" title="Remove" className="rounded-lg bg-white/90 p-1.5 text-charcoal hover:text-red-600"><Trash2 className="size-4" /></button>
        </div>
      </div>
      <input value={item.alt} onChange={(e) => onAlt(e.target.value)} placeholder="Alt text (describe the photo)" aria-label="Alt text" maxLength={200} className="w-full border-0 border-t border-line px-3 py-2 text-xs outline-none focus:bg-paper" />
    </li>
  );
}
