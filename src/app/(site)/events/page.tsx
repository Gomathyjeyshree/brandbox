import type { Metadata } from "next";
import { getEvents, getSettings } from "@/lib/data/public";
import { PageHead } from "@/components/site/PageHead";
import { EventsCalendar } from "@/components/site/EventsCalendar";
import { CtaBand } from "@/components/site/CtaBand";
import { Decor } from "@/components/site/Decor";

export const metadata: Metadata = { title: "Upcoming Events Calendar", description: "What's coming up at Brandbox: browse upcoming events and reserve your place in a minute." };

export default async function EventsPage() {
  const [events, settings] = await Promise.all([getEvents(), getSettings()]);
  return (
    <>
      <PageHead tone="teal" image="/ai/ev-live-night.jpg" crumb="Events" eyebrow="Events calendar" title="What’s coming up *at Brandbox.*" lead="Browse upcoming events, tap a highlighted date for the full details, and reserve your place in a minute." />
      <section className="section-y tint-mint relative isolate overflow-hidden">
        <Decor corner="tr" />
        <div className="wrap">
          {events.length === 0 ? (
            <p className="rounded-3xl bg-white p-12 text-center text-mute ring-1 ring-line">New events will be announced here soon.</p>
          ) : (
            <EventsCalendar
              events={events.map((e) => ({ id: e.id, title: e.title, category: e.category, date: e.startsAt.toISOString().slice(0, 10), timeLabel: e.timeLabel, venue: e.venue, description: e.description, imageUrl: e.imageUrl, featured: e.featured }))}
            />
          )}
        </div>
      </section>
      {settings && <CtaBand eyebrow="Planning your own?" heading="Let’s put your event on the calendar." button="Start a project" phone={settings.phone} whatsapp={settings.whatsapp} />}
    </>
  );
}
