"use client";

import type { AboutContent } from "@/generated/prisma/client";
import { saveAbout } from "@/lib/actions/content";
import { asList } from "@/lib/utils";
import { useAdminForm, FormMessage, Panel, SubmitButton, TextArea, TextInput } from "@/components/admin/fields";
import { MediaInput } from "@/components/admin/MediaInput";
import { ListEditor } from "@/components/admin/ListEditor";

export function AboutForm({ about: a }: { about: AboutContent | null }) {
  const { state, pending, onSubmit } = useAdminForm(saveAbout);
  return (
    <form onSubmit={onSubmit} className="grid gap-6">
      <FormMessage state={state} />
      <Panel title="Introduction" description="Wrap words in *asterisks* to highlight them.">
        <TextInput label="Heading" name="heading" defaultValue={a?.heading} state={state} required />
        <TextArea label="Intro" name="intro" defaultValue={a?.intro} state={state} rows={3} required />
        <TextArea label="Main text" name="body" defaultValue={a?.body} state={state} rows={6} required hint="Revealed word by word as visitors scroll." />
        <div className="grid gap-4 md:grid-cols-2">
          <MediaInput label="Main image" name="imageUrl" defaultValue={a?.imageUrl} state={state} />
          <MediaInput label="Second image" name="secondImageUrl" defaultValue={a?.secondImageUrl} optional state={state} />
        </div>
      </Panel>
      <Panel title="Mission & vision">
        <TextArea label="Mission" name="mission" defaultValue={a?.mission} state={state} rows={2} />
        <TextArea label="Vision" name="vision" defaultValue={a?.vision} state={state} rows={2} />
      </Panel>
      <Panel title="Why BrandBox">
        <TextInput label="Heading" name="whyHeading" defaultValue={a?.whyHeading} state={state} hint="e.g. Details make the difference." />
        <ListEditor label="Points" name="highlights" columns={[{ key: "title", label: "Title" }, { key: "text", label: "Text", multiline: true }]} initial={asList<Record<string, string>>(a?.highlights)} max={12} state={state} addLabel="Add highlight" />
      </Panel>
      <Panel title="Process">
        <TextInput label="Heading" name="processHeading" defaultValue={a?.processHeading} state={state} required />
        <ListEditor label="Steps" name="processSteps" columns={[{ key: "title", label: "Step" }, { key: "text", label: "Description", multiline: true }]} initial={asList<Record<string, string>>(a?.processSteps)} max={10} state={state} addLabel="Add step" />
      </Panel>
      <div className="sticky bottom-4 z-10 flex justify-end">
        <SubmitButton pending={pending} className="shadow-lg">Save about page</SubmitButton>
      </div>
    </form>
  );
}
