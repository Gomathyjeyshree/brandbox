"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { deleteEnquiry, updateEnquiry } from "@/lib/actions/enquiries";
import { useAdminForm, FormMessage, Select, SubmitButton, TextArea } from "@/components/admin/fields";
import { ConfirmAction } from "@/components/admin/ActionButtons";
import { STATUS_OPTIONS } from "@/components/admin/StatusBadge";

export function EnquiryUpdate({ id, status, name }: { id: string; status: string; name: string }) {
  const { state, pending, onSubmit } = useAdminForm(updateEnquiry.bind(null, id));
  const note = useRef<HTMLTextAreaElement>(null);
  const router = useRouter();
  useEffect(() => {
    if (state?.ok && note.current) note.current.value = "";
  }, [state]);
  return (
    <div className="grid content-start gap-4">
      <form onSubmit={onSubmit} className="grid gap-4 rounded-2xl border border-line bg-white p-6">
        <h2 className="text-lg font-bold">Update</h2>
        <FormMessage state={state} />
        <Select label="Status" name="status" defaultValue={status} options={STATUS_OPTIONS} state={state} />
        <TextArea ref={note} label="Note" name="note" rows={4} placeholder="e.g. Called, sending a quote on Monday" state={state} hint="Notes are saved to the history." />
        <SubmitButton pending={pending}>Save update</SubmitButton>
      </form>
      <ConfirmAction action={async () => {
          await deleteEnquiry(id);
          router.replace("/admin/enquiries?deleted=1");
        }} confirm={`Delete the enquiry from ${name}? This cannot be undone.`} className="w-fit">
        Delete enquiry
      </ConfirmAction>
    </div>
  );
}
