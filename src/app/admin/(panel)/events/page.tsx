import { requireAdmin } from "@/lib/auth/dal";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { PageTitle } from "@/components/admin/PageTitle";
import { EventsManager } from "./EventsManager";

export const metadata: Metadata = { title: "Events calendar" };

export default async function EventsAdmin() {
  await requireAdmin(); // pages render in parallel with the layout, so each one checks the session itself
  const events = await db.event.findMany({ orderBy: { startsAt: "asc" } });
  return (
    <>
      <PageTitle title="Events calendar" description="Upcoming events on the public Events page. Past dates drop off the site automatically; booking requests arrive in Enquiries." />
      <EventsManager
        events={events.map((e) => ({
          id: e.id, slug: e.slug, title: e.title, category: e.category, date: e.startsAt.toISOString().slice(0, 10), timeLabel: e.timeLabel, venue: e.venue,
          description: e.description, imageUrl: e.imageUrl, imagePublicId: e.imagePublicId, featured: e.featured, published: e.published, updatedAt: e.updatedAt.toISOString(),
        }))}
      />
    </>
  );
}
