"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Pencil, Plus, X } from "lucide-react";
import { deleteClient, reorderClients, saveClient, toggleClientPublished } from "@/lib/actions/clients";
import { SortableList } from "@/components/admin/SortableList";
import { ConfirmAction, Toggle } from "@/components/admin/ActionButtons";
import { useAdminForm, Checkbox, FormMessage, SubmitButton, TextInput } from "@/components/admin/fields";
import { MediaInput } from "@/components/admin/MediaInput";
import { Empty } from "@/components/admin/PageTitle";

type C = { id: string; name: string; logoUrl: string; logoPublicId: string | null; website: string | null; published: boolean; updatedAt: string };

export function ClientsManager({ clients }: { clients: C[] }) {
  const [editing, setEditing] = useState<C | "new" | null>(null);
  return (
    <div className="grid gap-6">
      {editing ? (
        <ClientForm key={editing === "new" ? "new" : editing.id + editing.updatedAt} client={editing === "new" ? null : editing} onDone={() => setEditing(null)} />
      ) : (
        <button type="button" onClick={() => setEditing("new")} className="inline-flex w-fit items-center gap-2 rounded-full bg-charcoal px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal">
          <Plus className="size-4" aria-hidden /> Add client
        </button>
      )}
      {clients.length === 0 ? (
        <Empty>No clients yet.</Empty>
      ) : (
        <SortableList
          items={clients}
          onReorder={reorderClients}
          render={(c) => (
            <>
              <div className="relative h-14 w-24 shrink-0 overflow-hidden rounded-lg bg-paper">
                <Image src={c.logoUrl} alt="" fill sizes="96px" className="object-contain p-1.5" unoptimized={c.logoUrl.startsWith("/media/")} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{c.name}</p>
                {c.website && <p className="truncate text-xs text-mute">{c.website}</p>}
              </div>
              <Toggle checked={c.published} label={c.published ? "Shown" : "Hidden"} action={(v) => toggleClientPublished(c.id, v)} />
              <button type="button" onClick={() => { setEditing(c); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold hover:bg-paper">
                <Pencil className="size-4" aria-hidden /> Edit
              </button>
              <ConfirmAction action={() => deleteClient(c.id)} confirm={`Remove ${c.name} from the clientele?`} label={`Delete ${c.name}`} />
            </>
          )}
        />
      )}
    </div>
  );
}

function ClientForm({ client: c, onDone }: { client: C | null; onDone: () => void }) {
  const { state, pending, onSubmit } = useAdminForm(saveClient.bind(null, c?.id ?? null));
  useEffect(() => {
    if (state?.ok) onDone();
  }, [state, onDone]);
  return (
    <form onSubmit={onSubmit} className="grid gap-4 rounded-2xl border border-line bg-white/70 p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold">{c ? `Edit ${c.name}` : "Add client"}</h2>
        <button type="button" onClick={onDone} aria-label="Cancel" className="rounded-lg p-1.5 text-mute hover:bg-paper"><X className="size-5" /></button>
      </div>
      <FormMessage state={state} />
      <div className="grid gap-4 md:grid-cols-2">
        <TextInput label="Name" name="name" defaultValue={c?.name} state={state} required />
        <TextInput label="Website" name="website" type="url" defaultValue={c?.website ?? ""} state={state} hint="Optional" />
      </div>
      <MediaInput label="Logo" name="logoUrl" publicIdName="logoPublicId" defaultValue={c?.logoUrl} defaultPublicId={c?.logoPublicId} state={state} />
      <Checkbox label="Show on website" name="published" defaultChecked={c?.published ?? true} />
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onDone} className="rounded-full px-5 py-2.5 text-sm font-semibold hover:bg-paper">Cancel</button>
        <SubmitButton pending={pending}>{c ? "Save client" : "Add client"}</SubmitButton>
      </div>
    </form>
  );
}
