import type { Metadata } from "next";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth/dal";
import { db } from "@/lib/db";
import { AdminNav } from "@/components/admin/AdminNav";

export const metadata: Metadata = { title: { default: "Dashboard", template: "%s · BrandBox Admin" }, robots: { index: false } };

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<Loading />}>
      <Shell>{children}</Shell>
    </Suspense>
  );
}

async function Shell({ children }: { children: React.ReactNode }) {
  const me = await requireAdmin();
  const newEnquiries = await db.enquiry.count({ where: { status: "NEW" } });
  return (
    <div className="min-h-svh bg-paper lg:grid lg:grid-cols-[260px_1fr]">
      <AdminNav name={me.name} email={me.email} role={me.role} newEnquiries={newEnquiries} />
      <main id="main" className="min-w-0 px-4 py-6 md:px-8 md:py-10">
        <div className="mx-auto max-w-6xl">
          <Suspense fallback={<Loading />}>{children}</Suspense>
        </div>
      </main>
    </div>
  );
}

function Loading() {
  return (
    <div className="grid min-h-[50vh] place-items-center" role="status">
      <span className="hex size-10 animate-spin bg-gradient-to-br from-lime to-teal" />
      <span className="sr-only">Loading</span>
    </div>
  );
}
