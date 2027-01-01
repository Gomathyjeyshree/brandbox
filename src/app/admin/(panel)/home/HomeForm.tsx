"use client";

import { useState } from "react";
import type { HomeContent } from "@/generated/prisma/client";
import { saveHome } from "@/lib/actions/content";
import { asList } from "@/lib/utils";
import { useAdminForm, FormMessage, Panel, Select, SubmitButton, TextArea, TextInput } from "@/components/admin/fields";
import { MediaInput } from "@/components/admin/MediaInput";
import { ListEditor } from "@/components/admin/ListEditor";

type P = { id: string; title: string; featured: boolean; published: boolean };

export function HomeForm({ home, projects }: { home: HomeContent | null; projects: P[] }) {
  const { state, pending, onSubmit } = useAdminForm(saveHome);
  const [featured, setFeatured] = useState(() => new Set(projects.filter((p) => p.featured).map((p) => p.id)));
  const [mediaType, setMediaType] = useState<string>(home?.heroMediaType ?? "VIDEO");
  const h = home;

  return (
    <form onSubmit={onSubmit} className="grid gap-6">
      <FormMessage state={state} />
      <Panel title="Hero" description="The full-screen opening section. Wrap words in *asterisks* to highlight them. The banner plays the built-in 3D film on its own, so the background and poster below are saved but not shown.">
        <TextInput label="Small label above the heading" name="heroEyebrow" defaultValue={h?.heroEyebrow} state={state} hint="e.g. Ideas, built live" />
        <TextInput label="Heading" name="heroHeading" defaultValue={h?.heroHeading} state={state} required />
        <TextArea label="Description" name="heroDescription" defaultValue={h?.heroDescription} state={state} rows={3} required />
        <TextArea label="Scrolling tags" name="heroTags" defaultValue={asList<string>(h?.heroTags).join("\n")} state={state} rows={4} hint="One per line, e.g. Events, Branding, Activations" />
        <div className="grid gap-4 md:grid-cols-[200px_1fr]">
          <Select label="Background type" name="heroMediaType" value={mediaType} onChange={(e) => setMediaType(e.target.value)} options={[{ value: "VIDEO", label: "Video" }, { value: "IMAGE", label: "Image" }]} state={state} />
          <MediaInput key={mediaType} label={mediaType === "VIDEO" ? "Background video" : "Background image"} name="heroMediaUrl" defaultValue={h?.heroMediaType === mediaType ? h?.heroMediaUrl : ""} accept={mediaType === "VIDEO" ? "video" : "image"} state={state} />
        </div>
        {mediaType === "VIDEO" && <MediaInput label="Video poster (shown while the video loads)" name="heroPosterUrl" defaultValue={h?.heroPosterUrl} optional state={state} />}
        <div className="grid gap-4 md:grid-cols-2">
          <TextInput label="Primary button text" name="primaryCtaText" defaultValue={h?.primaryCtaText} state={state} required />
          <TextInput label="Primary button link" name="primaryCtaHref" defaultValue={h?.primaryCtaHref} state={state} hint="e.g. /portfolio or /contact" required />
          <TextInput label="Secondary button text" name="secondaryCtaText" defaultValue={h?.secondaryCtaText} state={state} required />
          <TextInput label="Secondary button link" name="secondaryCtaHref" defaultValue={h?.secondaryCtaHref} state={state} required />
        </div>
      </Panel>

      <Panel title="About introduction">
        <TextInput label="Heading" name="aboutHeading" defaultValue={h?.aboutHeading} state={state} required />
        <TextArea label="Text" name="aboutText" defaultValue={h?.aboutText} state={state} rows={4} required />
        <ListEditor
          label="Statistics"
          name="stats"
          hint="Only use verified figures. Values animate as counters (e.g. 4, 24, 9). Leave empty to hide the row."
          columns={[{ key: "value", label: "Value", placeholder: "e.g. 24" }, { key: "label", label: "Label", placeholder: "e.g. projects in the portfolio" }]}
          initial={asList<Record<string, string>>(h?.stats)}
          max={6}
          state={state}
          addLabel="Add statistic"
        />
      </Panel>

      <Panel title="Event formats" description="Core capabilities are the cards under the introduction; choosing one opens the enquiry popup with it filled in. Specialist formats run in the scrolling strip under the banner, after the scrolling tags.">
        <TextInput label="Heading" name="formatsHeading" defaultValue={h?.formatsHeading} state={state} hint="Wrap words in *stars* to colour them" />
        <div className="grid gap-4 md:grid-cols-2">
          <TextArea label="Core capabilities" name="coreServices" defaultValue={asList<string>(h?.coreServices).join("\n")} state={state} rows={8} hint="One per line" />
          <TextArea label="Specialist event formats" name="eventFormats" defaultValue={asList<string>(h?.eventFormats).join("\n")} state={state} rows={8} hint="One per line" />
        </div>
      </Panel>

      <Panel title="Services panels" description="The photo panels under “Our Services”. Titles, text, photos and videos come from Services.">
        <TextInput label="Intro line" name="storyIntro" defaultValue={h?.storyIntro} state={state} required />
      </Panel>

      <Panel title="Featured projects" description="Shown in the moving strip of project photos. Only published projects appear on the site.">
        <TextInput label="Section heading" name="featuredHeading" defaultValue={h?.featuredHeading} state={state} required />
        <input type="hidden" name="featuredIds" value={JSON.stringify([...featured])} />
        <div className="grid max-h-80 gap-1 overflow-y-auto rounded-xl border border-line bg-white p-2 sm:grid-cols-2">
          {projects.map((p) => (
            <label key={p.id} className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm hover:bg-paper">
              <input
                type="checkbox"
                className="size-4 accent-teal"
                checked={featured.has(p.id)}
                onChange={(e) =>
                  setFeatured((s) => {
                    const n = new Set(s);
                    if (e.target.checked) n.add(p.id);
                    else n.delete(p.id);
                    return n;
                  })
                }
              />
              <span className="flex-1 truncate">{p.title}</span>
              {!p.published && <span className="text-xs text-mute">draft</span>}
            </label>
          ))}
        </div>
        <p className="text-xs text-mute">{featured.size} selected · up to 12 are shown.</p>
      </Panel>

      <Panel title="Why choose BrandBox">
        <TextInput label="Heading" name="whyHeading" defaultValue={h?.whyHeading} state={state} required />
        <ListEditor
          label="Reasons"
          name="whyItems"
          columns={[{ key: "title", label: "Title" }, { key: "text", label: "Text", multiline: true }]}
          initial={asList<Record<string, string>>(h?.whyItems)}
          max={8}
          state={state}
          addLabel="Add reason"
        />
      </Panel>

      <Panel title="Branding section" description="The large statement and the brand touchpoints showcase. Each touchpoint can have its own video, which should show what its title says. Leave the heading empty to hide it.">
        <TextInput label="Small label" name="brandingEyebrow" defaultValue={h?.brandingEyebrow} state={state} hint="e.g. Branding" />
        <TextInput label="Heading" name="brandingHeading" defaultValue={h?.brandingHeading} state={state} hint="Wrap words in *stars* to colour them" />
        <TextArea label="Statement" name="brandingText" defaultValue={h?.brandingText} state={state} rows={3} hint="Shown large; the words light up one after another" />
        <ListEditor
          label="Touchpoints"
          name="brandingItems"
          columns={[{ key: "title", label: "Title" }, { key: "text", label: "Text", multiline: true }, { key: "image", label: "Image", placeholder: "Image link, e.g. /ai/svc-live.jpg" }, { key: "video", label: "Video", placeholder: "Video link (optional), e.g. /video/event-branding.mp4" }]}
          initial={asList<Record<string, string>>(h?.brandingItems)}
          max={8}
          state={state}
          addLabel="Add touchpoint"
        />
      </Panel>

      <Panel title="Call to action">
        <TextInput label="Heading" name="ctaHeading" defaultValue={h?.ctaHeading} state={state} required />
        <TextArea label="Text" name="ctaText" defaultValue={h?.ctaText} state={state} rows={2} required />
        <TextInput label="Button text" name="ctaButtonText" defaultValue={h?.ctaButtonText} state={state} required />
      </Panel>

      <div className="sticky bottom-4 z-10 flex justify-end">
        <SubmitButton pending={pending} className="shadow-lg">Save home page</SubmitButton>
      </div>
    </form>
  );
}
