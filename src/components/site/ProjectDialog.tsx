"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { ContactForm } from "./ContactForm";

/**
 * "Start a project" popup. Any link marked `data-enquire` opens it; the link still points to /contact,
 * so it works without JavaScript and in a new tab.
 */
export function ProjectDialog() {
  const dialog = useRef<HTMLDialogElement>(null);
  const sent = useRef(false);
  const [form, setForm] = useState(0); // 0 = not opened yet; a new number gives an empty form after one was sent

  useEffect(() => {
    // Capture phase: runs before the link's own navigation, which then sees defaultPrevented.
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (!(e.target as Element).closest?.("a[data-enquire]")) return;
      e.preventDefault();
      setForm((n) => n || 1);
      if (!dialog.current?.open) dialog.current?.showModal();
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  const close = () => dialog.current?.close();

  return (
    <dialog
      ref={dialog}
      aria-label="Start a project"
      data-lenis-prevent
      onClose={() => {
        if (!sent.current) return;
        sent.current = false;
        setForm((n) => n + 1);
      }}
      className="project-dialog fixed inset-0 m-0 size-full max-h-none max-w-none overflow-y-auto overscroll-contain bg-transparent p-0 text-white backdrop:bg-black/75 backdrop:backdrop-blur-sm"
    >
      {/* One pixel taller than the screen, so scrolling always stays inside the popup. */}
      <div onMouseDown={(e) => e.target === e.currentTarget && close()} className="grid min-h-[calc(100%+1px)] place-items-center px-3 py-6 sm:px-6 sm:py-10">
        <div className="relative w-full max-w-[760px]">
          {form > 0 && <ContactForm key={form} title="Start a project" onSent={() => { sent.current = true; }} />}
          <button type="button" onClick={close} aria-label="Close" className="absolute right-4 top-4 grid size-11 place-items-center rounded-full bg-coral text-on-accent transition-transform hover:rotate-90 md:right-6 md:top-6">
            <X className="size-5" aria-hidden />
          </button>
        </div>
      </div>
    </dialog>
  );
}
