"use server";

import { after } from "next/server";
import { db } from "@/lib/db";
import { sendAcknowledgementMail, sendEnquiryMail } from "@/lib/mail";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { enquirySchema, type ActionState } from "@/lib/validation";
import { fail, parseForm } from "./helpers";

/** The customer's copy. Its failure is only logged: the enquiry itself has already arrived. */
const acknowledge = (email?: string | null) =>
  sendAcknowledgementMail(email).catch((e: unknown) => {
    console.error("Acknowledgement email failed:", e instanceof Error ? e.message : e);
  });

export async function submitEnquiry(_: ActionState, fd: FormData): Promise<ActionState> {
  const p = parseForm(enquirySchema, fd);
  if (!p.ok) return p.state;
  if (p.data.website) return { ok: true, message: "Thanks! We'll be in touch shortly." }; // bot filled the honeypot

  const ip = await clientIp();
  const rl = rateLimit(`enquiry:${ip}`, 5, 60 * 60_000);
  if (!rl.ok) return fail("You've sent several enquiries already. Please call or WhatsApp us instead.");

  const { website: _w, ...data } = p.data;
  const thanks = { ok: true, message: "Thanks! Your enquiry has reached our team. We'll call you back shortly." };
  const enquiry = await db.enquiry
    .create({ data: { ...data, ip, history: { create: { toStatus: "NEW", note: "Enquiry received from the website" } } } })
    .catch((e: unknown) => {
      console.error("Enquiry could not be saved:", e instanceof Error ? e.message : e);
      return null;
    });
  // Database down: the email is the only copy, so wait for it and only say thanks when it really went out.
  if (!enquiry) {
    const sent = await sendEnquiryMail(data).catch((e: unknown) => {
      console.error("Enquiry email failed:", e instanceof Error ? e.message : e);
      return false;
    });
    if (sent) after(() => acknowledge(data.email));
    return sent ? thanks : fail("Sorry, we couldn't send your enquiry just now. Please call or WhatsApp us instead.");
  }
  // The enquiry is already safe in the admin; the email goes out after the visitor has their answer.
  after(async () => {
    try {
      await sendEnquiryMail(enquiry);
    } catch (e) {
      console.error("Enquiry email failed:", e instanceof Error ? e.message : e);
      await db.enquiryHistory.create({ data: { enquiryId: enquiry.id, note: "The email to the team could not be sent. Check the app logs." } }).catch(() => {});
    }
    await acknowledge(enquiry.email);
  });
  return thanks;
}
