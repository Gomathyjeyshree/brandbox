"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import type { ActionState } from "@/lib/validation";
import { inputCls } from "./fields";

type Col = { key: string; label: string; multiline?: boolean; placeholder?: string };

/** Edits a small list of objects (stats, highlights, steps, social links) and posts it as JSON. */
export function ListEditor({
  label,
  name,
  columns,
  initial,
  max = 12,
  state,
  hint,
  addLabel = "Add item",
}: {
  label: string;
  name: string;
  columns: Col[];
  initial: Record<string, string>[];
  max?: number;
  state?: ActionState;
  hint?: string;
  addLabel?: string;
}) {
  const [rows, setRows] = useState<Record<string, string>[]>(() => initial.map((r, i) => ({ ...r, _k: String(i) })));
  const blank = () => Object.fromEntries(columns.map((c) => [c.key, ""]));
  const set = (i: number, k: string, v: string) => setRows((r) => r.map((row, j) => (j === i ? { ...row, [k]: v } : row)));
  const move = (i: number, d: number) =>
    setRows((r) => {
      const n = [...r];
      const j = i + d;
      if (j < 0 || j >= n.length) return r;
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    });
  const errorKeys = Object.entries(state?.errors ?? {}).filter(([k]) => k === name || k.startsWith(name + "."));
  const value = JSON.stringify(rows.map(({ _k, ...r }) => r));

  return (
    <fieldset className="grid gap-2">
      <legend className="mb-1.5 text-sm font-semibold">{label}</legend>
      {hint && <p className="-mt-1 mb-1 text-xs text-mute">{hint}</p>}
      <input type="hidden" name={name} value={value} />
      {rows.map((row, i) => (
        <div key={row._k} className="flex gap-2 rounded-xl border border-line bg-white p-3">
          <div className="grid flex-1 gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
            {columns.map((c) =>
              c.multiline ? (
                <textarea key={c.key} aria-label={`${c.label} ${i + 1}`} placeholder={c.placeholder ?? c.label} rows={2} value={row[c.key] ?? ""} onChange={(e) => set(i, c.key, e.target.value)} className={inputCls + " py-2 text-sm"} />
              ) : (
                <input key={c.key} aria-label={`${c.label} ${i + 1}`} placeholder={c.placeholder ?? c.label} value={row[c.key] ?? ""} onChange={(e) => set(i, c.key, e.target.value)} className={inputCls + " py-2 text-sm"} />
              ),
            )}
          </div>
          <div className="flex flex-col gap-1">
            <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up" className="rounded-lg p-1.5 text-mute hover:bg-paper disabled:opacity-30"><ArrowUp className="size-4" /></button>
            <button type="button" onClick={() => move(i, 1)} disabled={i === rows.length - 1} aria-label="Move down" className="rounded-lg p-1.5 text-mute hover:bg-paper disabled:opacity-30"><ArrowDown className="size-4" /></button>
            <button type="button" onClick={() => setRows((r) => r.filter((_, j) => j !== i))} aria-label="Remove" className="rounded-lg p-1.5 text-mute hover:bg-red-50 hover:text-red-600"><Trash2 className="size-4" /></button>
          </div>
        </div>
      ))}
      {rows.length < max && (
        <button type="button" onClick={() => setRows((r) => [...r, { ...blank(), _k: crypto.randomUUID() }])} className="inline-flex w-fit items-center gap-1.5 rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold hover:border-teal hover:text-teal">
          <Plus className="size-4" aria-hidden /> {addLabel}
        </button>
      )}
      {errorKeys.length > 0 && (
        <p className="text-xs font-medium text-red-600">
          {errorKeys.map(([k, m]) => {
            const m2 = k.match(/\.(\d+)\.(\w+)$/);
            return m2 ? `Row ${Number(m2[1]) + 1} ${m2[2]}: ${m}` : m;
          }).join(" · ")}
        </p>
      )}
    </fieldset>
  );
}
