"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

/** Runs a server action after a confirm() prompt, then refreshes the page data. */
export function ConfirmAction({
  action,
  confirm: question,
  children,
  className,
  label,
}: {
  action: () => Promise<void>;
  confirm: string;
  children?: React.ReactNode;
  className?: string;
  label?: string;
}) {
  const [pending, start] = useTransition();
  const router = useRouter();
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={pending}
      onClick={() => {
        if (!window.confirm(question)) return;
        start(async () => {
          try {
            await action();
            router.refresh();
          } catch (e) {
            if (e && typeof e === "object" && "digest" in e) throw e; // redirects
            alert(e instanceof Error ? e.message : "Something went wrong.");
          }
        });
      }}
      className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold text-mute transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50", className)}
    >
      {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Trash2 className="size-4" aria-hidden />}
      {children}
    </button>
  );
}

/** An on/off switch backed by a server action. */
export function Toggle({ checked, action, label }: { checked: boolean; action: (v: boolean) => Promise<void>; label: string }) {
  const [pending, start] = useTransition();
  const router = useRouter();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={pending}
      onClick={() =>
        start(async () => {
          try {
            await action(!checked);
            router.refresh();
          } catch (e) {
            alert(e instanceof Error ? e.message : "Something went wrong.");
          }
        })
      }
      className="inline-flex items-center gap-2 text-xs font-semibold text-mute disabled:opacity-60"
    >
      <span className={cn("relative h-5 w-9 rounded-full transition-colors", checked ? "bg-teal" : "bg-line")}>
        <span className={cn("absolute top-0.5 size-4 rounded-full bg-white shadow transition-transform", checked ? "translate-x-[18px]" : "translate-x-0.5")} />
      </span>
      {label}
    </button>
  );
}
