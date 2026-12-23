import "server-only";
import { headers } from "next/headers";

/**
 * Fixed-window, in-memory rate limiter. Good for a single server instance.
 * When running several instances, swap the Map for a shared store (Redis, Upstash).
 */
type Bucket = { count: number; reset: number };
const store: Map<string, Bucket> = ((globalThis as unknown as { __rl?: Map<string, Bucket> }).__rl ??= new Map());

export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const b = store.get(key);
  if (!b || b.reset < now) {
    store.set(key, { count: 1, reset: now + windowMs });
    if (store.size > 10_000) for (const [k, v] of store) if (v.reset < now) store.delete(k);
    return { ok: true, retryAfter: 0 };
  }
  b.count++;
  return b.count > limit ? { ok: false, retryAfter: Math.ceil((b.reset - now) / 1000) } : { ok: true, retryAfter: 0 };
}

export async function clientIp() {
  const h = await headers();
  return (h.get("x-forwarded-for")?.split(",")[0] || h.get("x-real-ip") || "local").trim();
}

/** Rejects cross-site POSTs to route handlers (server actions already check Origin). */
export function sameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host === (req.headers.get("x-forwarded-host") || req.headers.get("host"));
  } catch {
    return false;
  }
}
