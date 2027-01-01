"use client";

import { useState } from "react";
import type { Project, ProjectImage } from "@/generated/prisma/client";
import { saveProject } from "@/lib/actions/projects";
import { CATEGORIES } from "@/lib/utils";
import { useAdminForm, Checkbox, FormMessage, Panel, Select, SubmitButton, TextArea, TextInput } from "@/components/admin/fields";
import { ProjectSeo } from "./ProjectSeo";
import { GalleryManager } from "@/components/admin/GalleryManager";

export function ProjectForm({ project: p }: { project: (Project & { images: ProjectImage[] }) | null }) {
  const { state, pending, onSubmit } = useAdminForm(saveProject.bind(null, p?.id ?? null));
  const [uploading, setUploading] = useState(false);
  return (
    <form onSubmit={onSubmit} className="grid gap-6">
      <FormMessage state={state} />
      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <Panel title="Details">
          <TextInput label="Title" name="title" defaultValue={p?.title} state={state} required />
          <TextInput label="URL slug" name="slug" defaultValue={p?.slug} state={state} hint="Leave empty to generate from the title. Used in /portfolio/slug." />
          <TextArea label="Description" name="description" defaultValue={p?.description} state={state} rows={6} required />
        </Panel>
        <Panel title="Information">
          <Select label="Category" name="category" defaultValue={p?.category ?? "EVENTS"} options={CATEGORIES.map((c) => ({ value: c.value, label: c.label }))} state={state} />
          <TextInput label="Client" name="client" defaultValue={p?.client ?? ""} state={state} />
          <TextInput label="Location" name="location" defaultValue={p?.location ?? ""} state={state} />
          <TextInput label="Date" name="date" type="date" defaultValue={p?.date ? p.date.toISOString().slice(0, 10) : ""} state={state} />
          <Checkbox label="Published" name="published" defaultChecked={p?.published ?? true} hint="Drafts are hidden from the website." />
          <Checkbox label="Featured" name="featured" defaultChecked={p?.featured ?? false} hint="Show in the home page showcase." />
        </Panel>
      </div>
      <Panel title="Gallery" description="Images and videos shown on the project page and in the lightbox.">
        <GalleryManager
          key={(p?.images ?? []).map((i) => i.id).join()}
          initial={(p?.images ?? []).map((i) => ({ id: i.id, key: i.id, url: i.url, publicId: i.publicId, kind: i.kind, alt: i.alt, width: i.width, height: i.height, bytes: i.bytes }))}
          state={state}
          onBusy={setUploading}
        />
      </Panel>
      <ProjectSeo project={p} state={state} />
      <div className="sticky bottom-4 z-10 flex items-center justify-end gap-3">
        {uploading && <span className="rounded-full bg-white px-3 py-1.5 text-sm text-mute shadow">Waiting for uploads to finish…</span>}
        <SubmitButton pending={pending} disabled={uploading} className="shadow-lg">{p ? "Save project" : "Create project"}</SubmitButton>
      </div>
    </form>
  );
}
