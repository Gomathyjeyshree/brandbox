"use client";

import { ArrowUp } from "lucide-react";
import { scrollToY } from "@/components/motion/SmoothScroll";

/** Hexagon button that glides back to the top of the page. */
export function BackToTop() {
  return (
    <button type="button" onClick={() => scrollToY(0)} aria-label="Back to top" className="hex group grid h-[44px] w-[38px] shrink-0 place-items-center bg-coral text-on-accent transition-transform duration-500 hover:-translate-y-1.5 md:max-[1539px]:mr-[84px]">
      <ArrowUp className="size-5 transition-transform duration-500 group-hover:-translate-y-1" aria-hidden />
    </button>
  );
}
