"use client";

import type { SiteSettings, SocialLink } from "@/generated/prisma/client";
import { saveSettings } from "@/lib/actions/content";
import { useAdminForm, FormMessage, Panel, SubmitButton, TextArea, TextInput } from "@/components/admin/fields";
import { ListEditor } from "@/components/admin/ListEditor";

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
        <TextInput label="Business hours" name="hours" defaultValue={s?.hours} state={state} hint="e.g. Monday–Saturday, 9 AM–6 PM" />
      </Panel>
      <Panel title="Contact details">
        <div className="grid gap-4 md:grid-cols-2">
          <TextInput label="Contact person" name="contactPerson" defaultValue={s?.contactPerson} state={state} required />
          <TextInput label="Email" name="email" type="email" defaultValue={s?.email ?? ""} state={state} hint="Optional. Hidden on the site when empty." />
          <TextInput label="Phone" name="phone" type="tel" defaultValue={s?.phone} state={state} required />
          <TextInput label="WhatsApp number" name="whatsapp" type="tel" defaultValue={s?.whatsapp} state={state} hint="Include the country code, e.g. +91 99940 82714" required />
        </div>
        <TextArea label="Address" name="address" defaultValue={s?.address} state={state} rows={2} required />
        <TextInput label="Google Maps link" name="mapsUrl" type="url" defaultValue={s?.mapsUrl ?? ""} state={state} hint="Opens when visitors click the address." />
        <TextInput label="Google Maps embed link" name="mapsEmbedUrl" defaultValue={s?.mapsEmbedUrl ?? ""} state={state} hint="Optional. In Google Maps: Share → Embed a map → copy the src link. Without it, the map is found from the address." />
      </Panel>
      <Panel title="Social links" description="Shown in the footer. Use full https:// links.">
        <ListEditor
          label="Profiles"
          name="socialLinks"
          columns={[{ key: "platform", label: "Platform", placeholder: "Instagram" }, { key: "url", label: "Link", placeholder: "https://instagram.com/…" }]}
          initial={(s?.socialLinks ?? []).map((l) => ({ platform: l.platform, url: l.url }))}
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
