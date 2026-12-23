"use client";

import { btnClass } from "@/components/ui/Button";

export default function SiteError({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="wrap grid min-h-[70vh] place-items-center pt-24 text-center">
      <div>
        <h1 className="text-4xl font-extrabold">Something went wrong.</h1>
        <p className="mt-3 text-mute">Please try again. If it keeps happening, call us instead.</p>
        <button onClick={reset} className={btnClass("coral", "mt-6")}>
          Try again
        </button>
      </div>
    </section>
  );
}
