"use client";

import { useRouter } from "next/navigation";
import { deleteProject } from "@/lib/actions/projects";
import { ConfirmAction } from "@/components/admin/ActionButtons";

export function DeleteProject({ id, title }: { id: string; title: string }) {
  const router = useRouter();
  return (
    <ConfirmAction
      action={async () => {
        await deleteProject(id);
        router.replace("/admin/projects?deleted=1");
      }}
      confirm={`Delete “${title}” and all its uploaded media? This cannot be undone.`}
      className="border border-line"
    >
      Delete
    </ConfirmAction>
  );
}
