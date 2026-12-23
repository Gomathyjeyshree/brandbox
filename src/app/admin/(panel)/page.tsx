import { requireAdmin } from "@/lib/auth/dal";
import Link from "next/link";
import { ArrowRight, BriefcaseBusiness, Building2, Inbox, Sparkles } from "lucide-react";
import { db } from "@/lib/db";
import { categoryLabel } from "@/lib/utils";
import { PageTitle, Notice } from "@/components/admin/PageTitle";
import { StatusBadge } from "@/components/admin/StatusBadge";

const fmt = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });

export default async function Dashboard({ searchParams }: PageProps<"/admin">) {
  await requireAdmin(); // pages render in parallel with the layout, so each one checks the session itself
  const sp = await searchParams;
  const [projects, published, services, clients, enquiries, fresh, recent, updated] = await Promise.all([
    db.project.count(),
    db.project.count({ where: { published: true } }),
    db.service.count(),
    db.client.count(),
    db.enquiry.count(),
    db.enquiry.count({ where: { status: "NEW" } }),
    db.enquiry.findMany({ orderBy: { createdAt: "desc" }, take: 6 }),
    db.project.findMany({ orderBy: { updatedAt: "desc" }, take: 5, select: { id: true, title: true, category: true, updatedAt: true, published: true } }),
  ]);

  const cards = [
    { label: "Projects", value: projects, sub: `${published} published`, href: "/admin/projects", icon: BriefcaseBusiness },
    { label: "Services", value: services, sub: "on the services page", href: "/admin/services", icon: Sparkles },
    { label: "Clients", value: clients, sub: "logos in the clientele", href: "/admin/clients", icon: Building2 },
    { label: "Enquiries", value: enquiries, sub: `${fresh} new`, href: "/admin/enquiries", icon: Inbox },
  ];

  return (
    <>
      {sp.denied && <Notice tone="warn">That page is only available to Admin accounts.</Notice>}
      <PageTitle title="Dashboard" description="An overview of your website content and incoming enquiries." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className="group rounded-2xl border border-line bg-white p-5 transition hover:-translate-y-0.5 hover:border-teal">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-mute">{c.label}</span>
              <span className="hex grid size-9 place-items-center bg-lime/30 text-teal transition group-hover:bg-lime">
                <c.icon className="size-4" aria-hidden />
              </span>
            </div>
            <p className="mt-3 font-display text-4xl font-extrabold">{c.value}</p>
            <p className="text-sm text-mute">{c.sub}</p>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section className="rounded-2xl border border-line bg-white p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold">Recent enquiries</h2>
            <Link href="/admin/enquiries" className="inline-flex items-center gap-1 text-sm font-semibold text-teal hover:underline">
              View all <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
          {recent.length === 0 ? (
            <p className="py-8 text-center text-sm text-mute">No enquiries yet. They appear here when someone submits the contact form.</p>
          ) : (
            <ul className="divide-y divide-line">
              {recent.map((e) => (
                <li key={e.id}>
                  <Link href={`/admin/enquiries/${e.id}`} className="flex items-center gap-3 py-3 hover:bg-paper/60">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{e.name}</p>
                      <p className="truncate text-sm text-mute">{e.service ?? "General"} · {e.message}</p>
                    </div>
                    <div className="text-right">
                      <StatusBadge status={e.status} />
                      <p className="mt-1 text-xs text-mute">{fmt.format(e.createdAt)}</p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="rounded-2xl border border-line bg-white p-5">
          <h2 className="mb-4 text-lg font-bold">Recently updated projects</h2>
          <ul className="divide-y divide-line">
            {updated.map((p) => (
              <li key={p.id}>
                <Link href={`/admin/projects/${p.id}`} className="flex items-center justify-between gap-3 py-3 hover:bg-paper/60">
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">{p.title}</span>
                    <span className="text-xs text-mute">{categoryLabel(p.category)} · {fmt.format(p.updatedAt)}</span>
                  </span>
                  {!p.published && <span className="rounded-full bg-paper px-2 py-0.5 text-xs font-semibold text-mute">Draft</span>}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <Link href="/admin/projects/new" className="rounded-xl bg-charcoal px-4 py-3 text-center text-sm font-semibold text-white hover:bg-teal">Add project</Link>
            <Link href="/admin/home" className="rounded-xl border border-line px-4 py-3 text-center text-sm font-semibold hover:border-teal">Edit home page</Link>
          </div>
        </section>
      </div>
    </>
  );
}
