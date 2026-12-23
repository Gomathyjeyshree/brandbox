import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export function PageTitle({ title, description, back, actions }: { title: string; description?: string; back?: { href: string; label: string }; actions?: React.ReactNode }) {
  return (
    <header className="mb-8">
      {back && (
        <Link href={back.href} className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-mute hover:text-teal">
          <ArrowLeft className="size-4" aria-hidden /> {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">{title}</h1>
          {description && <p className="mt-1.5 max-w-2xl text-mute">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
    </header>
  );
}

export const primaryBtn = "inline-flex min-h-11 items-center gap-2 rounded-full bg-charcoal px-5 text-sm font-semibold text-white transition hover:bg-teal";

export function Empty({ children }: { children: React.ReactNode }) {
  return <div className="rounded-2xl border border-dashed border-line bg-white p-10 text-center text-mute">{children}</div>;
}

export function Notice({ children, tone = "ok" }: { children: React.ReactNode; tone?: "ok" | "warn" }) {
  return <div role="status" className={`mb-6 rounded-xl px-4 py-3 text-sm font-medium ${tone === "ok" ? "bg-lime/20 text-[#2f5a0c]" : "bg-amber-50 text-amber-800"}`}>{children}</div>;
}
