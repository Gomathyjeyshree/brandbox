import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

/** Breadcrumb pill at the top of every inner-page banner (light, for the coloured banners). */
export function Crumb({ label, className }: { label: string; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={cn("flex w-fit items-center gap-2 rounded-full bg-[var(--ghost)] px-4 py-1.5 text-[15px] font-semibold text-white/90 ring-1 ring-white/25 backdrop-blur", className)}>
      <Link href="/" className="hover:text-white">Home</Link>
      <ChevronRight className="size-4" aria-hidden />
      <span aria-current="page" className="text-white">{label}</span>
    </nav>
  );
}
