"use client";

import { motion, useReducedMotion } from "motion/react";
import { createElement } from "react";

type Tag = "h1" | "h2" | "h3" | "p" | "span";

/**
 * Word-by-word rising text. Each word sits in an overflow mask and slides up.
 * Words wrapped in *asterisks* get the accent colour.
 */
export function SplitText({
  text,
  as = "h2",
  className,
  delay = 0,
  onLoad = false,
  accentClass = "text-coral",
}: {
  text: string;
  as?: Tag;
  className?: string;
  delay?: number;
  /** Animate immediately on mount instead of when scrolled into view. */
  onLoad?: boolean;
  accentClass?: string;
}) {
  const reduce = useReducedMotion();
  const words = text.split(/\s+/).filter(Boolean);
  // *Accents* may span several words: a word is accented while a pair of asterisks is open.
  const accents = words.map((w, i) => w.includes("*") || (words.slice(0, i).join(" ").match(/\*/g)?.length ?? 0) % 2 === 1);
  const trigger = onLoad ? { animate: "show" } : { whileInView: "show", viewport: { once: true, margin: "0px 0px -8% 0px" } };

  return createElement(
    as,
    { className, "aria-label": text.replace(/\*/g, "") },
    <motion.span
      aria-hidden
      // A real (inline) box: IntersectionObserver never fires for display:contents.
      className="inline"
      initial={reduce ? false : "hidden"}
      {...trigger}
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.055, delayChildren: delay } } }}
    >
      {words.map((w, i) => {
        const accent = accents[i];
        const clean = w.replace(/\*/g, "");
        return (
          <span key={i} className="inline-block overflow-hidden pb-[0.1em] -mb-[0.1em] align-top">
            <motion.span
              className={`inline-block ${accent ? accentClass : ""}`}
              variants={{ hidden: { y: "110%", rotate: 4 }, show: { y: "0%", rotate: 0, transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] } } }}
            >
              {clean}
            </motion.span>
            {i < words.length - 1 ? "\u00a0" : ""}
          </span>
        );
      })}
    </motion.span>,
  );
}
