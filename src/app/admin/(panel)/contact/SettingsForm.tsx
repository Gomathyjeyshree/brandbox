"use client";

import type { SiteSettings, SocialLink } from "@/generated/prisma/client";
import { saveSettings } from "@/lib/actions/content";
import { Checkbox, useAdminForm, FormMessage, Panel, SubmitButton, TextArea, TextInput } from "@/components/admin/fields";
import { ListEditor } from "@/components/admin/ListEditor";

/** Always offered in the list, ready for a link. */
const USUAL = ["Instagram", "Facebook", "LinkedIn", "YouTube"];

export function SettingsForm({ s }: { s: (SiteSettings & { socialLinks: SocialLink[] }) | null }) {
  const { state, pending, onSubmit } = useAdminForm(saveSettings);
  return (
    <form onSubmit={onSubmit} className="grid gap-6">
      <FormMessage state={state} />
      <Panel title="Company">
        <div className="grid gap-4 md:grid-cols-2">
          <TextInput label="Company name" name="companyName" defaultValue={s?.companyName} state={state} required />
          <TextInput label="Tagline" name="tagline" defaultValue={s?.tagline} state={state} required />
        </div>
        <TextArea label="Footer text" name="footerText" defaultValue={s?.footerText} state={state} rows={2} required />
        <TextInput label="Business hours" name="hours" defaultValue={s?.hours} state={state} hint="e.g. Monday–Saturday, 10 AM–6 PM" />
        <Checkbox label="Show the Portfolio pages on the site" name="showPortfolio" defaultChecked={s?.showPortfolio ?? false} hint="Off: the portfolio and project pages are hidden, nothing links to them, and old links open the Services page. Projects stay editable here." />
      </Panel>
      <Panel title="Contact details">
        <div className="grid gap-4 md:grid-cols-2">
          <TextInput label="Contact person" name="contactPerson" defaultValue={s?.contactPerson} state={state} required />
          <TextInput label="Email" name="email" type="email" defaultValue={s?.email ?? ""} state={state} hint="Optional. Hidden on the site when empty." />
          <TextInput label="Phone" name="phone" type="tel" defaultValue={s?.phone} state={state} required />
          <TextInput label="WhatsApp number" name="whatsapp" type="tel" defaultValue={s?.whatsapp} state={state} hint="Include the country code, e.g. +91 99940 82714" required />
        </div>
        <TextArea label="Head office address" name="address" defaultValue={s?.address} state={state} rows={2} required />
        <TextInput label="Head office Google Maps link" name="mapsUrl" type="url" defaultValue={s?.mapsUrl ?? ""} state={state} hint="Opens when visitors click the address." />
        <TextInput label="Google Maps embed link" name="mapsEmbedUrl" defaultValue={s?.mapsEmbedUrl ?? ""} state={state} hint="Optional. In Google Maps: Share → Embed a map → copy the src link. Without it, the map is found from the head office address." />
        <TextArea label="Branch office address" name="branchAddress" defaultValue={s?.branchAddress ?? ""} state={state} rows={2} hint="Optional. Leave empty to show one office only." />
        <TextInput label="Branch office Google Maps link" name="branchMapsUrl" type="url" defaultValue={s?.branchMapsUrl ?? ""} state={state} />
      </Panel>
      <Panel title="Social links" description="Shown as icons in the footer. Paste the full https:// link of each profile; rows without a link are not shown.">
        <ListEditor
          label="Profiles"
          name="socialLinks"
          columns={[{ key: "platform", label: "Platform", placeholder: "Instagram" }, { key: "url", label: "Link", placeholder: "https://instagram.com/…" }]}
          initial={[
            ...(s?.socialLinks ?? []).map((l) => ({ platform: l.platform, url: l.url })),
            ...USUAL.filter((p) => !s?.socialLinks.some((l) => l.platform.toLowerCase() === p.toLowerCase())).map((platform) => ({ platform, url: "" })),
          ].slice(0, 12)}
          max={12}
          state={state}
          addLabel="Add social link"
        />
      </Panel>
      <div className="sticky bottom-4 z-10 flex justify-end">
        <SubmitButton pending={pending} className="shadow-lg">Save contact details</SubmitButton>
      </div>
    </form>
  );
}
