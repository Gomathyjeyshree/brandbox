"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertTriangle, ExternalLink } from "lucide-react";
import { saveSeo } from "@/lib/actions/seo";
import { DESCRIPTION_MAX, DESCRIPTION_MIN, SEO_PAGES, TITLE_MAX, type Seo, type SeoPage, type SeoPageKey } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { useAdminForm, Checkbox, FormMessage, Panel, SubmitButton, TextArea, TextInput } from "@/components/admin/fields";
import { MediaInput } from "@/components/admin/MediaInput";
import { LengthHint, SearchPreview } from "@/components/admin/SearchPreview";

export function SeoForm({ seo, shareImagePublicId }: { seo: Seo; shareImagePublicId: string | null }) {
  const { state, pending, onSubmit } = useAdminForm(saveSeo);
  const [tab, setTab] = useState<SeoPageKey>("home");
  const [pages, setPages] = useState(seo.pages);
  const edit = (key: SeoPageKey, patch: Partial<SeoPage>) => setPages((p) => ({ ...p, [key]: { ...p[key], ...patch } }));
  const hasError = (key: string) => Object.keys(state?.errors ?? {}).some((k) => k.startsWith(`pages.${key}.`));
  const isLocal = /\/\/(localhost|127\.)/.test(seo.siteUrl);

  return (
    <form onSubmit={onSubmit} className="grid gap-6">
      <FormMessage state={state} />
      {(isLocal || !seo.indexing) && (
        <div className="grid gap-1.5 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">
          {isLocal && <Warning>The website address is still {seo.siteUrl}. Enter your real domain below before going live, or Google and WhatsApp will get wrong links.</Warning>}
          {!seo.indexing && <Warning>The website is hidden from search engines.</Warning>}
        </div>
      )}

      <Panel title="Pages" description="Title, description and keywords for each page. Clear a field and save to go back to the suggested text.">
        <div role="tablist" aria-label="Pages" className="flex flex-wrap gap-2">
          {SEO_PAGES.map((p) => (
            <button
              key={p.key}
              type="button"
              role="tab"
              id={`tab-${p.key}`}
              aria-selected={tab === p.key}
              aria-controls={`panel-${p.key}`}
              onClick={() => setTab(p.key)}
              className={cn("rounded-full border px-4 py-2 text-sm font-semibold transition", tab === p.key ? "border-charcoal bg-charcoal text-white" : "border-line bg-white hover:border-teal hover:text-teal", hasError(p.key) && "border-red-500 text-red-600")}
            >
              {p.label}
              {hasError(p.key) && " (fix)"}
            </button>
          ))}
        </div>
        {SEO_PAGES.map((p) => {
          const v = pages[p.key];
          const n = (f: string) => `pages.${p.key}.${f}`;
          const title = v.title.trim() || p.title;
          const description = v.description.trim() || p.description;
          return (
            <div key={p.key} role="tabpanel" id={`panel-${p.key}`} aria-labelledby={`tab-${p.key}`} hidden={tab !== p.key}>
              <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
                <div className="grid content-start gap-4">
                  <div>
                    <TextInput label="Meta title" name={n("title")} value={v.title} onChange={(e) => edit(p.key, { title: e.target.value })} placeholder={p.title} maxLength={120} state={state} />
                    <LengthHint value={title} max={TITLE_MAX} />
                  </div>
                  <div>
                    <TextArea label="Meta description" name={n("description")} value={v.description} onChange={(e) => edit(p.key, { description: e.target.value })} placeholder={p.description} maxLength={320} rows={4} state={state} />
                    <LengthHint value={description} min={DESCRIPTION_MIN} max={DESCRIPTION_MAX} />
                  </div>
                  <TextArea label="Keywords" name={n("keywords")} value={v.keywords} onChange={(e) => edit(p.key, { keywords: e.target.value })} placeholder={p.keywords} maxLength={500} rows={3} state={state} hint="Separate with commas. Google does not rank by this tag, so use the same words in the title and description too." />
                </div>
                <div className="grid content-start gap-4">
                  <SearchPreview url={seo.siteUrl + (p.path === "/" ? "" : p.path)} siteName={seo.siteName} title={title} description={description} />
                  <MediaInput label="Share image for this page" name={n("image")} defaultValue={v.image} optional state={state} hint="Shown when the link is shared on WhatsApp or social media. Empty uses the main share image." />
                  <Checkbox label="Hide this page from search engines" name={n("noindex")} defaultChecked={v.noindex} />
                </div>
              </div>
            </div>
          );
        })}
        <p className="text-sm text-mute">
          Each project has its own SEO fields: open it under <Link href="/admin/projects" className="font-semibold text-teal hover:underline">Projects</Link>.
        </p>
      </Panel>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Panel title="Whole website">
          <TextInput label="Website address" name="siteUrl" type="url" defaultValue={isLocal ? "" : seo.siteUrl} placeholder="https://www.yourdomain.com" state={state} hint="Your live domain. Used in the sitemap, page links and share previews." />
          <TextInput label="Site name" name="siteName" defaultValue={seo.siteName} state={state} />
          <MediaInput label="Main share image" name="shareImageUrl" publicIdName="shareImagePublicId" defaultValue={seo.shareImage} defaultPublicId={shareImagePublicId} optional state={state} hint="Best size: 1200 × 630 px." />
          <Checkbox label="Show the website on search engines" name="indexing" defaultChecked={seo.indexing} hint="Turn off only while the site is not ready." />
        </Panel>
        <Panel title="Search engine tools" description="Connect the site to Google Search Console and Bing Webmaster Tools.">
          <TextInput label="Google verification code" name="googleVerification" defaultValue={seo.googleVerification} state={state} hint="In Search Console choose “HTML tag” and paste the whole tag or only its code." />
          <TextInput label="Bing verification code" name="bingVerification" defaultValue={seo.bingVerification} state={state} hint="Paste the msvalidate.01 tag or only its code." />
          <div className="grid gap-2 text-sm">
            <p className="font-semibold">Made automatically</p>
            {[["/sitemap.xml", "Sitemap: submit this in Search Console"], ["/robots.txt", "Robots file"]].map(([href, label]) => (
              <a key={href} href={href} target="_blank" className="inline-flex w-fit items-center gap-1.5 text-teal hover:underline">
                {label} <ExternalLink className="size-3.5" aria-hidden />
              </a>
            ))}
            <p className="text-xs text-mute">The business name, phone and address that Google reads come from Contact &amp; social.</p>
          </div>
        </Panel>
      </div>

      <div className="sticky bottom-4 z-10 flex justify-end">
        <SubmitButton pending={pending} className="shadow-lg">Save SEO</SubmitButton>
      </div>
    </form>
  );
}

function Warning({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-start gap-2">
      <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
      <span>{children}</span>
    </p>
  );
}
