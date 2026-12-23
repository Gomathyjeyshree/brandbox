"use client";

import { useEffect, useState } from "react";
import { CalendarDays, Pencil, Plus, Star, X } from "lucide-react";
import { deleteEvent, saveEvent, toggleEventPublished } from "@/lib/actions/events";
import { ConfirmAction, Toggle } from "@/components/admin/ActionButtons";
import { useAdminForm, Checkbox, FormMessage, SubmitButton, TextArea, TextInput } from "@/components/admin/fields";
import { MediaInput } from "@/components/admin/MediaInput";
import { Empty } from "@/components/admin/PageTitle";

type E = {
  id: string; slug: string; title: string; category: string; date: string; timeLabel: string | null; venue: string;
  description: string; imageUrl: string | null; imagePublicId: string | null; featured: boolean; published: boolean; updatedAt: string;
};

const fmt = (d: string) => new Date(d + "T00:00:00Z").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export function EventsManager({ events }: { events: E[] }) {
  const [editing, setEditing] = useState<E | "new" | null>(null);
  const today = new Date().toISOString().slice(0, 10);
  return (
    <div className="grid gap-6">
      {editing ? (
        <EventForm key={editing === "new" ? "new" : editing.id + editing.updatedAt} ev={editing === "new" ? null : editing} onDone={() => setEditing(null)} />
      ) : (
        <button type="button" onClick={() => setEditing("new")} className="inline-flex w-fit items-center gap-2 rounded-full bg-charcoal px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal">
          <Plus className="size-4" aria-hidden /> Add event
        </button>
      )}
      {events.length === 0 ? (
        <Empty>No events yet.</Empty>
      ) : (
        <ul className="grid gap-2">
          {events.map((e) => (
            <li key={e.id} className={`flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-white p-3 ${e.date < today ? "opacity-60" : ""}`}>
              <div className="grid size-14 shrink-0 place-items-center rounded-xl bg-paper text-center leading-tight">
                <CalendarDays className="size-4 text-teal" aria-hidden />
                <span className="text-xs font-bold">{fmt(e.date).split(" ").slice(0, 2).join(" ")}</span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 font-semibold">{e.title}{e.featured && <Star className="size-4 fill-amber-400 text-amber-400" aria-label="Featured" />}</p>
                <p className="truncate text-xs text-mute">{e.category} · {fmt(e.date)}{e.timeLabel ? ` · ${e.timeLabel}` : ""} · {e.venue}{e.date < today ? " · past" : ""}</p>
              </div>
              <Toggle checked={e.published} label={e.published ? "Shown" : "Hidden"} action={(v) => toggleEventPublished(e.id, v)} />
              <button type="button" onClick={() => { setEditing(e); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold hover:bg-paper">
                <Pencil className="size-4" aria-hidden /> Edit
              </button>
              <ConfirmAction action={() => deleteEvent(e.id)} confirm={`Delete ${e.title}?`} label={`Delete ${e.title}`} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function EventForm({ ev: e, onDone }: { ev: E | null; onDone: () => void }) {
  const { state, pending, onSubmit } = useAdminForm(saveEvent.bind(null, e?.id ?? null));
  useEffect(() => {
    if (state?.ok) onDone();
  }, [state, onDone]);
  return (
    <form onSubmit={onSubmit} className="grid gap-4 rounded-2xl border border-line bg-white/70 p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold">{e ? `Edit ${e.title}` : "Add event"}</h2>
        <button type="button" onClick={onDone} aria-label="Cancel" className="rounded-lg p-1.5 text-mute hover:bg-paper"><X className="size-5" /></button>
      </div>
      <FormMessage state={state} />
      <div className="grid gap-4 md:grid-cols-2">
        <TextInput label="Title" name="title" defaultValue={e?.title} state={state} required />
        <TextInput label="Category" name="category" defaultValue={e?.category} state={state} hint="e.g. Corporate, Brand Activation, Live & Entertainment" required />
        <TextInput label="Date" name="date" type="date" defaultValue={e?.date} state={state} required />
        <TextInput label="Time" name="timeLabel" defaultValue={e?.timeLabel ?? ""} state={state} hint="Optional, e.g. 9:30 AM" />
        <TextInput label="Venue" name="venue" defaultValue={e?.venue} state={state} required className="md:col-span-2" />
      </div>
      <TextArea label="Description" name="description" defaultValue={e?.description} state={state} rows={3} />
      <MediaInput label="Image" name="imageUrl" publicIdName="imagePublicId" defaultValue={e?.imageUrl ?? ""} defaultPublicId={e?.imagePublicId} optional state={state} />
      <input type="hidden" name="slug" value={e?.slug ?? ""} />
      <div className="flex flex-wrap gap-6">
        <Checkbox label="Feature at the top of the Events page" name="featured" defaultChecked={e?.featured ?? false} />
        <Checkbox label="Show on website" name="published" defaultChecked={e?.published ?? true} />
      </div>
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onDone} className="rounded-full px-5 py-2.5 text-sm font-semibold hover:bg-paper">Cancel</button>
        <SubmitButton pending={pending}>{e ? "Save event" : "Add event"}</SubmitButton>
      </div>
    </form>
  );
}
