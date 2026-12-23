"use server";

import { db } from "@/lib/db";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { bookingSchema, enquirySchema, type ActionState } from "@/lib/validation";
import { fail, parseForm } from "./helpers";

export async function submitEnquiry(_: ActionState, fd: FormData): Promise<ActionState> {
  const p = parseForm(enquirySchema, fd);
  if (!p.ok) return p.state;
  if (p.data.website) return { ok: true, message: "Thanks! We'll be in touch shortly." }; // bot filled the honeypot

  const ip = await clientIp();
  const rl = rateLimit(`enquiry:${ip}`, 5, 60 * 60_000);
  if (!rl.ok) return fail("You've sent several enquiries already. Please call or WhatsApp us instead.");

  const { website: _w, ...data } = p.data;
  await db.enquiry.create({
    data: { ...data, ip, history: { create: { toStatus: "NEW", note: "Enquiry received from the website" } } },
  });
  return { ok: true, message: "Thanks! Your enquiry has reached our team. We'll call you back shortly." };
}

/** "Book this event": stored as an enquiry so the team handles it in the same inbox. */
export async function bookEvent(_: ActionState, fd: FormData): Promise<ActionState> {
  const p = parseForm(bookingSchema, fd);
  if (!p.ok) return p.state;
  if (p.data.website) return { ok: true, message: "Thanks! Your place request is in." };

  const ip = await clientIp();
  const rl = rateLimit(`enquiry:${ip}`, 5, 60 * 60_000);
  if (!rl.ok) return fail("You've sent several requests already. Please call or WhatsApp us instead.");

  const ev = await db.event.findFirst({ where: { id: p.data.eventId, published: true } });
  if (!ev) return fail("This event is no longer open for booking.");

  const { name, phone, email, guests, message } = p.data;
  await db.enquiry.create({
    data: {
      name, phone, email, guests,
      service: `Event booking: ${ev.title}`,
      eventDate: ev.startsAt.toISOString().slice(0, 10),
      message: message || `Booking request for ${ev.title} (${ev.venue}).`,
      ip,
      history: { create: { toStatus: "NEW", note: `Booking request for ${ev.title}` } },
    },
  });
  return { ok: true, message: `Thanks! We've received your request for ${ev.title}. Our team will confirm shortly.` };
}
