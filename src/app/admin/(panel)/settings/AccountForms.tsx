"use client";

import { useEffect, useRef } from "react";
import { changePassword, updateProfile } from "@/lib/actions/auth";
import { useAdminForm, FormMessage, Panel, SubmitButton, TextInput } from "@/components/admin/fields";

export function AccountForms({ name, email }: { name: string; email: string }) {
  const profile = useAdminForm(updateProfile);
  const pw = useAdminForm(changePassword);
  const pwForm = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (pw.state?.ok) pwForm.current?.reset();
  }, [pw.state]);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <form onSubmit={profile.onSubmit}>
        <Panel title="Profile">
          <FormMessage state={profile.state} />
          <TextInput label="Name" name="name" defaultValue={name} state={profile.state} autoComplete="name" required />
          <TextInput label="Email" name="email" type="email" defaultValue={email} state={profile.state} autoComplete="email" required hint="Used to sign in." />
          <SubmitButton pending={profile.pending} className="w-fit">Save profile</SubmitButton>
        </Panel>
      </form>
      <form ref={pwForm} onSubmit={pw.onSubmit}>
        <Panel title="Change password">
          <FormMessage state={pw.state} />
          <TextInput label="Current password" name="current" type="password" state={pw.state} autoComplete="current-password" required />
          <TextInput label="New password" name="next" type="password" state={pw.state} autoComplete="new-password" minLength={10} required hint="At least 10 characters." />
          <TextInput label="Confirm new password" name="confirm" type="password" state={pw.state} autoComplete="new-password" required />
          <SubmitButton pending={pw.pending} className="w-fit">Update password</SubmitButton>
        </Panel>
      </form>
    </div>
  );
}
