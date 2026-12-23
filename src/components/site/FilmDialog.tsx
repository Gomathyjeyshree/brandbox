"use client";

import { useImperativeHandle, useRef, useState, type Ref } from "react";
import { X } from "lucide-react";

export type FilmHandle = { open: (src: string, label: string) => void };

/** Full-screen film player. Call `ref.current.open("/video/x.mp4", "Label")`; a poster with the same name (.jpg) is used if present. */
export function FilmDialog({ ref, onClose }: { ref: Ref<FilmHandle>; onClose?: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [film, setFilm] = useState<{ src: string; label: string } | null>(null);

  useImperativeHandle(ref, () => ({
    open(src, label) {
      setFilm({ src, label });
      dialog.current?.showModal();
    },
  }));

  return (
    <dialog
      ref={dialog}
      aria-label={film?.label ?? "Video"}
      data-lenis-prevent
      onClose={() => { setFilm(null); onClose?.(); }}
      onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
      className="m-auto w-[min(1100px,94vw)] overflow-visible rounded-[24px] bg-transparent p-0 backdrop:bg-black/85"
    >
      {film && <video key={film.src} src={film.src} poster={film.src.replace(/\.mp4$/, ".jpg")} autoPlay controls playsInline className="block aspect-video w-full rounded-[24px] bg-black ring-2 ring-coral" />}
      <button type="button" onClick={() => dialog.current?.close()} aria-label="Close video" className="absolute -top-14 right-0 grid size-11 place-items-center rounded-full bg-coral text-on-accent"><X className="size-5" aria-hidden /></button>
    </dialog>
  );
}
