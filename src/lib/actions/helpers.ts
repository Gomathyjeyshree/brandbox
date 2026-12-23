import "server-only";
import type { z } from "zod";
import { fieldErrors, type ActionState } from "@/lib/validation";
import { slugify } from "@/lib/utils";

export function parseForm<T extends z.ZodTypeAny>(schema: T, fd: FormData) {
  const obj: Record<string, unknown> = {};
  for (const [k, v] of fd.entries()) if (!k.startsWith("$ACTION")) obj[k] = typeof v === "string" ? v : undefined;
  const r = schema.safeParse(obj);
  return r.success
    ? ({ ok: true, data: r.data as z.infer<T> } as const)
    : ({ ok: false, state: { ok: false, message: "Please fix the highlighted fields.", errors: fieldErrors(r.error) } satisfies ActionState } as const);
}

export function fail(message: string): ActionState {
  return { ok: false, message };
}

export async function uniqueSlug(desired: string | undefined, title: string, exists: (s: string) => Promise<boolean>) {
  const base = slugify(desired || title) || "item";
  let s = base;
  for (let i = 2; await exists(s); i++) s = `${base}-${i}`;
  return s;
}

/** Wraps an action body so auth and unexpected errors come back as a message instead of a crash. */
export async function guard(fn: () => Promise<ActionState>): Promise<ActionState> {
  try {
    return await fn();
  } catch (e) {
    // Let Next.js redirects / notFound propagate.
    if (e && typeof e === "object" && "digest" in e && String((e as { digest: unknown }).digest).startsWith("NEXT_")) throw e;
    console.error(e);
    return fail(e instanceof Error && e.message.length < 140 ? e.message : "Something went wrong. Please try again.");
  }
}
