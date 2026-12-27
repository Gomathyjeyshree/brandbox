"use client";

import type { Service } from "@/generated/prisma/client";
import { saveService } from "@/lib/actions/services";
import { asList, CATEGORIES } from "@/lib/utils";
import { useAdminForm, Checkbox, FormMessage, Panel, Select, SubmitButton, TextArea, TextInput } from "@/components/admin/fields";
import { MediaInput } from "@/components/admin/MediaInput";

export function ServiceForm({ service: s }: { service: Service | null }) {
  const { state, pending, onSubmit } = useAdminForm(saveService.bind(null, s?.id ?? null));
  return (
    <form onSubmit={onSubmit} className="grid gap-6">
      <FormMessage state={state} />
      <Panel>
        <div className="grid gap-4 md:grid-cols-2">
          <TextInput label="Title" name="title" defaultValue={s?.title} state={state} required />
          <TextInput label="URL anchor (slug)" name="slug" defaultValue={s?.slug} state={state} hint="Leave empty to generate from the title." />
        </div>
        <TextInput label="Short description" name="shortDescription" defaultValue={s?.shortDescription} state={state} hint="One line, used on cards." required />
        <TextArea label="Full description" name="description" defaultValue={s?.description} state={state} rows={6} required />
        <TextArea label="What's included" name="points" defaultValue={asList<string>(s?.points).join("\n")} state={state} rows={5} hint="One item per line, shown as a checklist." />
        <Select label="Linked project category" name="category" defaultValue={s?.category ?? "EVENTS"} options={CATEGORIES.map((c) => ({ value: c.value, label: c.label }))} state={state} hint="“View projects” opens Our Work filtered to this category." />
        <MediaInput label="Image" name="imageUrl" publicIdName="imagePublicId" defaultValue={s?.imageUrl} defaultPublicId={s?.imagePublicId} state={state} />
        <MediaInput label="Service video (plays silently on the home and Services pages)" name="videoUrl" publicIdName="videoPublicId" defaultValue={s?.videoUrl} defaultPublicId={s?.videoPublicId} accept="video" optional state={state} hint="A short landscape MP4 (4–10 s), looped without sound. Leave empty to show only the image." />
        <Checkbox label="Published" name="published" defaultChecked={s?.published ?? true} hint="Hidden services are not shown on the website." />
      </Panel>
      <div className="flex justify-end">
        <SubmitButton pending={pending}>{s ? "Save service" : "Create service"}</SubmitButton>
      </div>
    </form>
  );
}
