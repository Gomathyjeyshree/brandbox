"use client";

import { animate, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

/** Counts up the leading number of a value like "24" or "10+" when it scrolls into view. */
export function Counter({ value, className }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const reduce = useReducedMotion();
  const m = value.match(/^(\D*)(\d+(?:\.\d+)?)(.*)$/);
  const [shown, setShown] = useState(m ? `${m[1]}${"0".repeat(m[2].split(".")[0].length)}${m[3]}` : value); // same on server and client; reduced motion jumps to the value after mount

  useEffect(() => {
    if (!m) return;
    if (!inView && !reduce) return;
    const target = parseFloat(m[2]);
    const decimals = m[2].includes(".") ? m[2].split(".")[1].length : 0;
    const c = animate(0, target, { duration: reduce ? 0 : 1.8, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => setShown(`${m[1]}${v.toFixed(decimals).padStart(m[2].length, "0")}${m[3]}`) });
    return () => c.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, value, reduce]);

  return (
    <span ref={ref} className={className} aria-label={value}>
      {shown}
    </span>
  );
}
