"use client";

import { useState } from "react";
import type { Project } from "@/generated/prisma/client";
import type { ActionState } from "@/lib/validation";
import { DESCRIPTION_MAX, DESCRIPTION_MIN, projectSeo, SEO_DEFAULTS, TITLE_MAX } from "@/lib/seo";
import { categoryLabel } from "@/lib/utils";
import { Panel, TextArea, TextInput } from "@/components/admin/fields";
import { LengthHint, SearchPreview } from "@/components/admin/SearchPreview";

export function ProjectSeo({ project: p, siteName = SEO_DEFAULTS.siteName, state }: { project: Project | null; siteName?: string; state: ActionState }) {
  const [title, setTitle] = useState(p?.metaTitle ?? "");
  const [description, setDescription] = useState(p?.metaDescription ?? "");
  const auto = p ? projectSeo({ ...p, metaTitle: null, metaDescription: null, metaKeywords: null }, categoryLabel(p.category), siteName) : null;
  const shownTitle = title.trim() || auto?.title || "";
  const shownDescription = description.trim() || auto?.description || "";
  return (
    <Panel title="SEO" description="Optional. Empty fields are filled automatically from the project's title, client and description.">
      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <div className="grid content-start gap-4">
          <div>
            <TextInput label="Meta title" name="metaTitle" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={auto?.title} maxLength={120} state={state} />
            {shownTitle && <LengthHint value={shownTitle} max={TITLE_MAX} />}
          </div>
          <div>
            <TextArea label="Meta description" name="metaDescription" value={description} onChange={(e) => setDescription(e.target.value)} placeholder={auto?.description} maxLength={320} rows={3} state={state} />
            {shownDescription && <LengthHint value={shownDescription} min={DESCRIPTION_MIN} max={DESCRIPTION_MAX} />}
          </div>
          <TextInput label="Keywords" name="metaKeywords" defaultValue={p?.metaKeywords ?? ""} placeholder={auto?.keywords} maxLength={500} state={state} hint="Separate with commas." />
        </div>
        {p && <SearchPreview url={`/portfolio/${p.slug}`} siteName={siteName} title={shownTitle} description={shownDescription} />}
      </div>
    </Panel>
  );
}
