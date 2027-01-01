"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Palette } from "lucide-react";
import { ACCENTS, switchAccent, useAccent } from "@/components/site/theme";
import { cn } from "@/lib/utils";

/**
 * Colour switch on the right edge of every public page: one hexagon per accent.
 * All of them show where the margin is wide enough; otherwise they fold into a small tab.
 */
export function AccentSwitch() {
  const accent = useAccent();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("pointerdown", away);
    window.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("pointerdown", away);
      window.removeEventListener("keydown", esc);
    };
  }, [open]);

  return (
    <div ref={box} className="fixed right-0 top-1/2 z-[80] flex -translate-y-1/2 items-center">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="accent-colours"
        aria-label="Site colour"
        className={cn("grid h-14 w-6 place-items-center rounded-l-xl bg-coral text-on-accent shadow-soft sm:w-9 sm:rounded-l-2xl min-[1800px]:hidden", open && "hidden")}
      >
        <Palette className="size-4 sm:size-5" aria-hidden />
      </button>
      <div id="accent-colours" role="group" aria-label="Site colour" className={cn("gap-1.5 rounded-l-[22px] bg-card py-3 pl-2.5 pr-2 shadow-soft ring-1 ring-line min-[1800px]:grid", open ? "grid" : "hidden")}>
        {ACCENTS.map((a) => {
          const on = a.id === accent;
          return (
            <button
              key={a.id}
              type="button"
              aria-pressed={on}
              aria-label={a.label}
              title={a.label}
              onClick={(e) => {
                switchAccent(a.id, e.currentTarget);
                setOpen(false);
              }}
              className="group grid size-11 place-items-center"
            >
              <span className={cn("hex grid h-[42px] w-9 place-items-center transition-transform duration-500 group-hover:scale-110", on ? "bg-white" : "scale-[.84]")}>
                <span className="hex grid h-[36px] w-[31px] place-items-center text-black/80" style={{ background: a.swatch }}>
                  {on && <Check className="size-4" strokeWidth={3.5} aria-hidden />}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
