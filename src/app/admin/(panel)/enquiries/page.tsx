import { requireAdmin } from "@/lib/auth/dal";
import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { cn } from "@/lib/utils";
import { PageTitle, Empty, Notice } from "@/components/admin/PageTitle";
import { StatusBadge, STATUS_OPTIONS } from "@/components/admin/StatusBadge";
import { inputCls } from "@/components/admin/fields";
import { EnquiryRowActions } from "./EnquiryRowActions";

export const metadata: Metadata = { title: "Enquiries" };

const PER_PAGE = 25;
const fmt = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });
const STATUSES = ["NEW", "CONTACTED", "COMPLETED"] as const;

export default async function Enquiries({ searchParams }: PageProps<"/admin/enquiries">) {
  await requireAdmin(); // pages render in parallel with the layout, so each one checks the session itself
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 100) : "";
  const status = STATUSES.find((s) => s === sp.status);
  const page = Math.max(1, Number(sp.page) || 1);

  const where: Prisma.EnquiryWhereInput = {
    ...(status && { status }),
    ...(q && {
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { phone: { contains: q } },
        { email: { contains: q, mode: "insensitive" } },
        { message: { contains: q, mode: "insensitive" } },
        { service: { contains: q, mode: "insensitive" } },
      ],
    }),
  };
  const [rows, total, counts] = await Promise.all([
    db.enquiry.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * PER_PAGE, take: PER_PAGE }),
    db.enquiry.count({ where }),
    db.enquiry.groupBy({ by: ["status"], _count: true }),
  ]);
  const countOf = (s: string) => counts.find((c) => c.status === s)?._count ?? 0;
  const all = counts.reduce((n, c) => n + c._count, 0);
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const qs = (o: Record<string, string | number | undefined>) => {
    const p = new URLSearchParams();
    const merged = { q: q || undefined, status, page: undefined as number | undefined, ...o };
    for (const [k, v] of Object.entries(merged)) if (v !== undefined && v !== "") p.set(k, String(v));
    const s = p.toString();
    return `/admin/enquiries${s ? `?${s}` : ""}`;
  };

  return (
    <>
      {sp.deleted && <Notice>Enquiry deleted.</Notice>}
      <PageTitle title="Enquiries" description="Messages submitted through the contact form." />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <form className="relative min-w-60 flex-1" action="/admin/enquiries">
          {status && <input type="hidden" name="status" value={status} />}
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-mute" aria-hidden />
          <input name="q" defaultValue={q} placeholder="Search name, phone, email or message" aria-label="Search enquiries" className={cn(inputCls, "pl-9")} />
        </form>
        <nav className="flex flex-wrap gap-1.5" aria-label="Filter by status">
          <Link href={qs({ status: undefined })} aria-current={!status ? "page" : undefined} className={cn("rounded-full px-3.5 py-2 text-sm font-semibold", !status ? "bg-charcoal text-white" : "bg-white text-mute hover:text-charcoal")}>
            All <span className="opacity-70">{all}</span>
          </Link>
          {STATUS_OPTIONS.map((o) => (
            <Link key={o.value} href={qs({ status: o.value })} aria-current={status === o.value ? "page" : undefined} className={cn("rounded-full px-3.5 py-2 text-sm font-semibold", status === o.value ? "bg-charcoal text-white" : "bg-white text-mute hover:text-charcoal")}>
              {o.label} <span className="opacity-70">{countOf(o.value)}</span>
            </Link>
          ))}
        </nav>
      </div>

      {rows.length === 0 ? (
        <Empty>{q || status ? "No enquiries match your search." : "No enquiries yet. They appear here when someone submits the contact form."}</Empty>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-line text-xs uppercase tracking-wider text-mute">
              <tr>
                <th className="px-4 py-3 font-semibold">From</th>
                <th className="px-4 py-3 font-semibold">Message</th>
                <th className="px-4 py-3 font-semibold">Received</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((e) => (
                <tr key={e.id} className={cn("align-top", e.status === "NEW" && "bg-lime/[0.06]")}>
                  <td className="px-4 py-3">
                    <Link href={`/admin/enquiries/${e.id}`} className="font-semibold hover:text-teal">{e.name}</Link>
                    <p className="text-mute">{e.phone}</p>
                    {e.email && <p className="text-mute">{e.email}</p>}
                  </td>
                  <td className="max-w-sm px-4 py-3">
                    {e.service && <p className="text-xs font-semibold text-teal">{e.service}</p>}
                    <p className="line-clamp-2 text-mute">{e.message}</p>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-mute">{fmt.format(e.createdAt)}</td>
                  <td className="px-4 py-3"><StatusBadge status={e.status} /></td>
                  <td className="px-4 py-3"><EnquiryRowActions id={e.id} name={e.name} status={e.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pages > 1 && (
        <nav className="mt-4 flex items-center justify-between text-sm" aria-label="Pagination">
          <span className="text-mute">Page {page} of {pages} · {total} enquiries</span>
          <div className="flex gap-2">
            {page > 1 && <Link href={qs({ page: page - 1 })} className="rounded-full bg-white px-4 py-2 font-semibold hover:text-teal">Previous</Link>}
            {page < pages && <Link href={qs({ page: page + 1 })} className="rounded-full bg-white px-4 py-2 font-semibold hover:text-teal">Next</Link>}
          </div>
        </nav>
      )}
    </>
  );
}
