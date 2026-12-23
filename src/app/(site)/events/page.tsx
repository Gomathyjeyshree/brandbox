import type { Metadata } from "next";
import { getEvents, getSettings } from "@/lib/data/public";
import { EventsHero } from "@/components/site/EventsHero";
import { PageFlow } from "@/components/site/PageFlow";
import { EventsCalendar } from "@/components/site/EventsCalendar";
import { CtaBand } from "@/components/site/CtaBand";

export const metadata: Metadata = { title: "Upcoming Events Calendar", description: "What's coming up at Brandbox: browse upcoming events and reserve your place in a minute." };

export default async function EventsPage() {
  const [events, settings] = await Promise.all([getEvents(), getSettings()]);
  const list = events.map((e) => ({ id: e.id, title: e.title, category: e.category, date: e.startsAt.toISOString().slice(0, 10), timeLabel: e.timeLabel, venue: e.venue, description: e.description, imageUrl: e.imageUrl, featured: e.featured }));
  return (
    <>
      <EventsHero title="What’s coming up *at Brandbox.*" lead="Browse upcoming events, tap a highlighted date for the full details, and reserve your place in a minute." events={list} />
      <PageFlow>
        {list.length === 0 ? (
          <section id="calendar" className="section-y relative isolate"><p className="wrap text-center text-[20px] text-mute">New events will be announced here soon.</p></section>
        ) : (
          <EventsCalendar events={list} />
        )}
        {settings && <CtaBand eyebrow="Planning your own?" heading="Let’s put your event on the calendar." button="Start a project" phone={settings.phone} whatsapp={settings.whatsapp} />}
      </PageFlow>
    </>
  );
}
