"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteEnquiry, quickStatus } from "@/lib/actions/enquiries";
import { ConfirmAction } from "@/components/admin/ActionButtons";
import { STATUS_OPTIONS } from "@/components/admin/StatusBadge";

export function EnquiryRowActions({ id, name, status }: { id: string; name: string; status: "NEW" | "CONTACTED" | "COMPLETED" }) {
  const [pending, start] = useTransition();
  const router = useRouter();
  return (
    <div className="flex items-center justify-end gap-1">
      <select
        aria-label={`Status for ${name}`}
        value={status}
        disabled={pending}
        onChange={(e) => {
          const v = e.target.value as typeof status;
          start(async () => {
            try {
              await quickStatus(id, v);
              router.refresh();
            } catch (err) {
              alert(err instanceof Error ? err.message : "Could not update status.");
            }
          });
        }}
        className="rounded-lg border border-line bg-white px-2 py-1.5 text-xs font-semibold disabled:opacity-50"
      >
        {STATUS_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
      <ConfirmAction action={() => deleteEnquiry(id)} confirm={`Delete the enquiry from ${name}? This cannot be undone.`} label={`Delete enquiry from ${name}`} className="px-2" />
    </div>
  );
}
