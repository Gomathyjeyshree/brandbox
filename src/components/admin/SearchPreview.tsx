import { clip, DESCRIPTION_MAX, TITLE_MAX } from "@/lib/seo";
import { cn } from "@/lib/utils";

/** Approximates a Google result so editors see what gets cut off. */
export function SearchPreview({ url, siteName, title, description }: { url: string; siteName: string; title: string; description: string }) {
  return (
    <div className="grid content-start gap-1.5">
      <p className="text-sm font-semibold">Google preview</p>
      <div className="min-w-0 rounded-xl border border-line bg-white p-4">
        <p className="truncate text-sm text-[#202124]">{siteName}</p>
        <p className="truncate text-xs text-[#4d5156]">{url}</p>
        <p className="mt-1.5 text-lg leading-snug text-[#1a0dab] [overflow-wrap:anywhere]">{clip(title, TITLE_MAX + 5)}</p>
        <p className="mt-1 text-sm leading-relaxed text-[#4d5156] [overflow-wrap:anywhere]">{clip(description, DESCRIPTION_MAX)}</p>
      </div>
    </div>
  );
}

export function LengthHint({ value, min = 20, max }: { value: string; min?: number; max: number }) {
  const n = value.trim().length;
  const ok = n >= min && n <= max;
  return (
    <p className={cn("mt-1.5 text-xs font-medium", ok ? "text-[#2f5a0c]" : "text-amber-700")}>
      {n} characters. {ok ? "Good length." : n > max ? `Google may cut it after about ${max}.` : `A little short: aim for ${min} to ${max}.`}
    </p>
  );
}
