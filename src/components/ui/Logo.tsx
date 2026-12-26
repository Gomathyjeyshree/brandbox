import Image from "next/image";
import { cn } from "@/lib/utils";

// The original BrandBox artwork, straight on the page: no backing, shadow or outline, and the same colours in every theme.
// The files are small and ready-made (scripts/make-logo.mjs), so the logo never waits behind the photos.

/** The hexagon cube on its own. */
export function LogoMark({ className }: { className?: string }) {
  return <Image src="/brand/brandbox-mark.webp" alt="" width={300} height={300} unoptimized className={cn("object-contain", className)} />;
}

/** The full logo; give it a height, the width follows. */
export function Logo({ className, title = "BrandBox" }: { className?: string; title?: string }) {
  return (
    <span className={cn("inline-flex h-10 items-center", className)}>
      <Image src="/brand/brandbox-logo.webp" alt={title} width={600} height={140} unoptimized loading="eager" className="h-full w-auto max-w-none" />
    </span>
  );
}
