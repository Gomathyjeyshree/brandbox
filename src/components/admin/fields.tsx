"use client";

import { startTransition, useActionState, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
import { useRouter } from "next/navigation";
import { CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import type { ActionState } from "@/lib/validation";
import { cn } from "@/lib/utils";

export const inputCls =
  "w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-[15px] text-charcoal outline-none transition focus:border-teal focus:ring-2 focus:ring-teal/20 aria-[invalid=true]:border-red-500";

export function Field({ label, name, error, hint, children, className }: { label: string; name?: string; error?: string; hint?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("grid gap-1.5", className)}>
      <label htmlFor={name} className="text-sm font-semibold text-charcoal">
        {label}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-mute">{hint}</p>}
      {error && (
        <p id={name ? `${name}-err` : undefined} className="text-xs font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

type Common = { label: string; name: string; state?: ActionState; hint?: string; className?: string };

export function TextInput({ label, name, state, hint, className, ...rest }: Common & React.InputHTMLAttributes<HTMLInputElement>) {
  const err = state?.errors?.[name];
  return (
    <Field label={label} name={name} error={err} hint={hint} className={className}>
      <input id={name} name={name} aria-invalid={!!err} aria-describedby={err ? `${name}-err` : undefined} className={inputCls} {...rest} />
    </Field>
  );
}

export function TextArea({ label, name, state, hint, className, rows = 4, ...rest }: Common & React.TextareaHTMLAttributes<HTMLTextAreaElement> & { ref?: React.Ref<HTMLTextAreaElement> }) {
  const err = state?.errors?.[name];
  return (
    <Field label={label} name={name} error={err} hint={hint} className={className}>
      <textarea id={name} name={name} rows={rows} aria-invalid={!!err} className={cn(inputCls, "resize-y leading-relaxed")} {...rest} />
    </Field>
  );
}

export function Select({ label, name, state, hint, className, options, ...rest }: Common & { options: { value: string; label: string }[] } & React.SelectHTMLAttributes<HTMLSelectElement>) {
  const err = state?.errors?.[name];
  return (
    <Field label={label} name={name} error={err} hint={hint} className={className}>
      <select id={name} name={name} aria-invalid={!!err} className={inputCls} {...rest}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

export function Checkbox({ label, name, defaultChecked, hint }: { label: string; name: string; defaultChecked?: boolean; hint?: string }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-white p-3.5">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="mt-0.5 size-4 accent-teal" />
      <span>
        <span className="block text-sm font-semibold">{label}</span>
        {hint && <span className="block text-xs text-mute">{hint}</span>}
      </span>
    </label>
  );
}

/**
 * Wires a server action to a form without React's automatic form reset, so typed values
 * survive validation errors and stay in place after a successful save.
 */
export function useAdminForm(fn: (prev: ActionState, fd: FormData) => Promise<ActionState>) {
  const [state, dispatch, pending] = useActionState(fn, undefined);
  const router = useRouter();
  useEffect(() => {
    if (state?.ok) router.refresh();
  }, [state, router]);
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(() => dispatch(fd));
  };
  return { state, pending, onSubmit };
}

export function SubmitButton({ children = "Save changes", className, disabled, pending: busy }: { children?: React.ReactNode; className?: string; disabled?: boolean; pending?: boolean }) {
  const status = useFormStatus();
  const pending = busy ?? status.pending;
  return (
    <button
      type="submit"
      disabled={pending || disabled}
      className={cn("inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-charcoal px-6 text-sm font-semibold text-white transition hover:bg-teal disabled:opacity-60", className)}
    >
      {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {pending ? "Saving…" : children}
    </button>
  );
}

/** Shows the action result; scrolls it into view so errors on long forms are noticed. */
export function FormMessage({ state }: { state: ActionState }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (state?.message) ref.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [state]);
  if (!state?.message) return null;
  return (
    <div
      ref={ref}
      role={state.ok ? "status" : "alert"}
      className={cn("flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium", state.ok ? "bg-lime/20 text-[#2f5a0c]" : "bg-red-50 text-red-700")}
    >
      {state.ok ? <CheckCircle2 className="size-4 shrink-0" aria-hidden /> : <AlertCircle className="size-4 shrink-0" aria-hidden />}
      {state.message}
    </div>
  );
}

export function Panel({ title, description, children, className }: { title?: string; description?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-2xl border border-line bg-white/70 p-5 md:p-6", className)}>
      {title && <h2 className="text-lg font-bold">{title}</h2>}
      {description && <p className="mt-1 text-sm text-mute">{description}</p>}
      <div className={cn("grid gap-4", title && "mt-5")}>{children}</div>
    </section>
  );
}
