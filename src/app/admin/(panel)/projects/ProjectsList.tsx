"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Film, Pencil, Search } from "lucide-react";
import { deleteProject, reorderProjects, toggleProject } from "@/lib/actions/projects";
import { CATEGORIES, categoryLabel, cn } from "@/lib/utils";
import { SortableList } from "@/components/admin/SortableList";
import { ConfirmAction, Toggle } from "@/components/admin/ActionButtons";
import { inputCls } from "@/components/admin/fields";

type P = {
  id: string;
  title: string;
  slug: string;
  category: string;
  client: string | null;
  featured: boolean;
  published: boolean;
  images: { url: string; kind: "IMAGE" | "VIDEO" }[];
  _count: { images: number };
};

export function ProjectsList({ projects }: { projects: P[] }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("ALL");
  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    return projects.filter((p) => (cat === "ALL" || p.category === cat) && (!t || p.title.toLowerCase().includes(t) || p.client?.toLowerCase().includes(t)));
  }, [projects, q, cat]);
  const filtering = q.trim() !== "" || cat !== "ALL";

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-60 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-mute" aria-hidden />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search projects or clients" aria-label="Search projects" className={cn(inputCls, "pl-9")} />
        </div>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by category">
          {[{ value: "ALL", label: "All" }, ...CATEGORIES].map((c) => (
            <button key={c.value} type="button" onClick={() => setCat(c.value)} aria-pressed={cat === c.value} className={cn("rounded-full px-3.5 py-2 text-sm font-semibold transition", cat === c.value ? "bg-charcoal text-white" : "bg-white text-mute hover:text-charcoal")}>
              {c.label}
            </button>
          ))}
        </div>
      </div>
      <p className="text-sm text-mute">
        {filtered.length} of {projects.length} projects{filtering && " · clear the search and filter to drag and reorder"}
      </p>
      {filtered.length === 0 ? (
        <p className="rounded-2xl bg-white p-8 text-center text-mute">No projects match.</p>
      ) : (
        <SortableList
          key={filtering ? "f" : "all"}
          items={filtered}
          disabled={filtering}
          onReorder={reorderProjects}
          render={(p) => (
            <>
              <div className="relative grid h-14 w-20 shrink-0 place-items-center overflow-hidden rounded-lg bg-paper">
                {p.images[0]?.kind === "IMAGE" ? (
                  <Image src={p.images[0].url} alt="" fill sizes="80px" className="object-cover" unoptimized={p.images[0].url.startsWith("/media/")} />
                ) : p.images[0] ? (
                  <Film className="size-5 text-mute" aria-hidden />
                ) : null}
              </div>
              <div className="min-w-0 flex-1">
                <Link href={`/admin/projects/${p.id}`} className="font-semibold hover:text-teal">{p.title}</Link>
                <p className="text-xs text-mute">
                  {categoryLabel(p.category)}
                  {p.client && ` · ${p.client}`} · {p._count.images} media
                </p>
              </div>
              <Toggle checked={p.featured} label="Featured" action={(v) => toggleProject(p.id, "featured", v)} />
              <Toggle checked={p.published} label={p.published ? "Published" : "Draft"} action={(v) => toggleProject(p.id, "published", v)} />
              <Link href={`/admin/projects/${p.id}`} className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold hover:bg-paper"><Pencil className="size-4" aria-hidden /> Edit</Link>
              <ConfirmAction action={() => deleteProject(p.id)} confirm={`Delete “${p.title}” and all its uploaded media? This cannot be undone.`} label={`Delete ${p.title}`} />
            </>
          )}
        />
      )}
    </div>
  );
}
