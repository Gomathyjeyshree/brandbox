import { requireAdmin } from "@/lib/auth/dal";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { db } from "@/lib/db";
import { telHref, waHref } from "@/lib/utils";
import { PageTitle } from "@/components/admin/PageTitle";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { EnquiryUpdate } from "./EnquiryUpdate";

export const metadata: Metadata = { title: "Enquiry" };

const fmt = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });
const label = { NEW: "New", CONTACTED: "Contacted", COMPLETED: "Completed" } as const;

export default async function EnquiryDetail({ params }: PageProps<"/admin/enquiries/[id]">) {
  await requireAdmin(); // pages render in parallel with the layout, so each one checks the session itself
  const { id } = await params;
  const e = await db.enquiry.findUnique({
    where: { id },
    include: { history: { orderBy: { createdAt: "desc" }, include: { actor: { select: { name: true } } } } },
  });
  if (!e) notFound();

  return (
    <>
      <PageTitle title={e.name} description={`Received ${fmt.format(e.createdAt)}`} back={{ href: "/admin/enquiries", label: "Enquiries" }} actions={<StatusBadge status={e.status} />} />
      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <div className="grid content-start gap-6">
          <section className="rounded-2xl border border-line bg-white p-6">
            {e.service && <p className="text-sm font-semibold text-teal">Interested in: {e.service}</p>}
            {(e.eventDate || e.guests || e.budget) && (
              <dl className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-sm">
                {e.eventDate && <div><dt className="inline text-mute">Event date: </dt><dd className="inline font-semibold">{e.eventDate}</dd></div>}
                {e.guests && <div><dt className="inline text-mute">Guests: </dt><dd className="inline font-semibold">{e.guests}</dd></div>}
                {e.budget && <div><dt className="inline text-mute">Budget: </dt><dd className="inline font-semibold">{e.budget}</dd></div>}
              </dl>
            )}
            <p className="mt-3 whitespace-pre-wrap leading-relaxed">{e.message}</p>
            <div className="mt-6 flex flex-wrap gap-2">
              <a href={telHref(e.phone)} className="inline-flex items-center gap-2 rounded-full bg-charcoal px-4 py-2 text-sm font-semibold text-white hover:bg-teal"><Phone className="size-4" aria-hidden /> {e.phone}</a>
              <a href={waHref(e.phone, `Hi ${e.name}, this is BrandBox following up on your enquiry.`)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-lime px-4 py-2 text-sm font-semibold text-charcoal hover:bg-fresh"><MessageCircle className="size-4" aria-hidden /> WhatsApp</a>
              {e.email && <a href={`mailto:${e.email}`} className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm font-semibold hover:border-teal"><Mail className="size-4" aria-hidden /> {e.email}</a>}
            </div>
          </section>
          <section className="rounded-2xl border border-line bg-white p-6">
            <h2 className="text-lg font-bold">History</h2>
            <ol className="mt-4 grid gap-4 border-l-2 border-line pl-5">
              {e.history.map((h) => (
                <li key={h.id} className="relative">
                  <span className="absolute -left-[27px] top-1 size-3 rounded-full bg-teal ring-4 ring-white" />
                  <p className="text-sm font-semibold">
                    {h.toStatus ? (h.fromStatus ? `${label[h.fromStatus]} → ${label[h.toStatus]}` : `Received as ${label[h.toStatus]}`) : "Note added"}
                  </p>
                  {h.note && <p className="mt-1 whitespace-pre-wrap text-sm text-charcoal/80">{h.note}</p>}
                  <p className="mt-0.5 text-xs text-mute">{fmt.format(h.createdAt)}{h.actor ? ` · ${h.actor.name}` : ""}</p>
                </li>
              ))}
            </ol>
          </section>
        </div>
        <EnquiryUpdate id={e.id} status={e.status} name={e.name} />
      </div>
    </>
  );
}
