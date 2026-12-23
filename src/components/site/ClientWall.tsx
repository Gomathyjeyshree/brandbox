"use client";

import { motion, useReducedMotion } from "motion/react";
import { Media } from "@/components/ui/Media";

type C = { id: string; name: string; logoUrl: string; website: string | null };

function Logo({ c }: { c: C }) {
  const img = (
    <div className="relative h-16 w-full">
      <Media src={c.logoUrl} alt={c.name} fill sizes="200px" className="object-contain" />
    </div>
  );
  return c.website ? (
    <a href={c.website} target="_blank" rel="noopener noreferrer" aria-label={c.name}>{img}</a>
  ) : (
    img
  );
}

/** Animated logo wall: staggered pop-in grid; tiles lift and lose their grey tint on hover. */
export function ClientWall({ clients }: { clients: C[] }) {
  const reduce = useReducedMotion();
  return (
    <motion.ul
      className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5"
      initial={reduce ? false : "hidden"}
      whileInView="show"
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }}
    >
      {clients.map((c) => (
        <motion.li
          key={c.id}
          variants={{ hidden: { opacity: 0, scale: 0.85, y: 30 }, show: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] } } }}
          className="group grid aspect-[4/3] place-items-center rounded-[20px] bg-white p-6 shadow-soft ring-1 ring-line transition-all duration-500 hover:-translate-y-2 hover:ring-navy/30"
        >
          <div className="w-full grayscale-[60%] transition-[filter] duration-500 group-hover:grayscale-0">
            <Logo c={c} />
          </div>
          <span className="sr-only">{c.name}</span>
        </motion.li>
      ))}
    </motion.ul>
  );
}

/** Endless logo strip; pauses on hover. */
export function LogoMarquee({ clients }: { clients: C[] }) {
  if (clients.length === 0) return null;
  const row = [...clients, ...clients];
  return (
    <div className="marquee-paused relative overflow-hidden py-2 [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]" aria-label="Our clients">
      <ul className="marquee flex w-max items-center gap-6" style={{ ["--marquee-speed" as string]: `${clients.length * 5}s` }}>
        {row.map((c, i) => (
          <li key={`${c.id}-${i}`} aria-hidden={i >= clients.length} className="grid h-24 w-44 shrink-0 place-items-center rounded-2xl bg-white px-6 shadow-soft ring-1 ring-line">
            <div className="relative h-14 w-full">
              <Media src={c.logoUrl} alt={i < clients.length ? c.name : ""} fill sizes="176px" className="object-contain" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
