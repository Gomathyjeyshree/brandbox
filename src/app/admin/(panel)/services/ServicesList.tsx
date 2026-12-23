"use client";

import Image from "next/image";
import Link from "next/link";
import { Pencil } from "lucide-react";
import { deleteService, reorderServices, toggleServicePublished } from "@/lib/actions/services";
import { categoryLabel } from "@/lib/utils";
import { SortableList } from "@/components/admin/SortableList";
import { ConfirmAction, Toggle } from "@/components/admin/ActionButtons";

type S = { id: string; title: string; slug: string; imageUrl: string; category: string; published: boolean };

export function ServicesList({ services }: { services: S[] }) {
  return (
    <SortableList
      items={services}
      onReorder={reorderServices}
      render={(s) => (
        <>
          <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-paper">
            <Image src={s.imageUrl} alt="" fill sizes="80px" className="object-cover" unoptimized={s.imageUrl.startsWith("/media/")} />
          </div>
          <div className="min-w-0 flex-1">
            <Link href={`/admin/services/${s.id}`} className="font-semibold hover:text-teal">{s.title}</Link>
            <p className="text-xs text-mute">/services#{s.slug} · projects: {categoryLabel(s.category)}</p>
          </div>
          <Toggle checked={s.published} label={s.published ? "Published" : "Hidden"} action={(v) => toggleServicePublished(s.id, v)} />
          <Link href={`/admin/services/${s.id}`} className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold hover:bg-paper"><Pencil className="size-4" aria-hidden /> Edit</Link>
          <ConfirmAction action={() => deleteService(s.id)} confirm={`Delete the service “${s.title}”? This cannot be undone.`} label={`Delete ${s.title}`} />
        </>
      )}
    />
  );
}
