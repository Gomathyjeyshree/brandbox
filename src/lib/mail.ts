import "server-only";
import nodemailer from "nodemailer";

type EnquiryMail = { /** Missing when the enquiry could not be saved. */ id?: string; name: string; phone: string; email?: string | null; service?: string | null; eventDate?: string | null; guests?: string | null; budget?: string | null; message: string };

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

type Mail = { to: string[]; subject: string; text: string; html: string; replyTo?: string };

/** GoDaddy Node.js Hosting blocks outgoing SMTP and gives each deployed app this local email gateway instead. */
const GATEWAY = "http://127.0.0.1:2525/api/email/send";

const addresses = (s?: string) => (s ?? "").split(",").map((a) => a.trim()).filter(Boolean);
const team = () => addresses(process.env.ENQUIRY_TO || process.env.SMTP_USER);

/** Production uses the hosting gateway; elsewhere SMTP is used when it is set up. Returns false when there is no way to send; throws when sending fails. */
async function send(m: Mail) {
  if (process.env.NODE_ENV === "production") {
    // MAIL_FROM is optional: empty sends from the app's own address on the hosting.
    const from = process.env.MAIL_FROM || undefined;
    const res = await fetch(GATEWAY, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...m, from }), cache: "no-store", signal: AbortSignal.timeout(30_000) });
    if (!res.ok) throw new Error(`email gateway answered ${res.status}: ${(await res.text()).slice(0, 300)}`);
    return true;
  }
  const { SMTP_HOST: host, SMTP_USER: user, SMTP_PASSWORD: pass } = process.env;
  if (!host || !user || !pass) return false;
  const port = Number(process.env.SMTP_PORT) || 465;
  const mailer = nodemailer.createTransport({ host, port, secure: port === 465, auth: { user, pass }, connectionTimeout: 15_000, greetingTimeout: 15_000, socketTimeout: 30_000 });
  await mailer.sendMail({ ...m, from: { name: "Brandbox website", address: user } });
  return true;
}

/** Emails a new enquiry to the team. Replying to it writes to the customer. Returns false when no recipient or mail service is set up; throws when sending fails. */
export async function sendEnquiryMail(e: EnquiryMail) {
  const to = team();
  if (!to.length) return false;
  const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const rows = ([["Name", e.name], ["Phone", e.phone], ["Email", e.email], ["Needs", e.service], ["Event date", e.eventDate], ["Guests", e.guests], ["Budget", e.budget], ["Message", e.message]] as const)
    .filter((r): r is readonly [(typeof r)[0], string] => !!r[1]);
  const link = `${site.replace(/\/$/, "")}/admin/enquiries${e.id ? `/${e.id}` : ""}`;

  return send({
    to,
    replyTo: e.email || undefined,
    subject: `New enquiry: ${e.name}${e.service ? ` (${e.service})` : ""}`.replace(/\s+/g, " "),
    text: `${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\nOpen in the admin: ${link}`,
    html: `<div style="font-family:Arial,sans-serif;max-width:600px;color:#1a1f14"><div style="height:6px;background:#a0d422"></div><h2 style="margin:20px 0 12px">New enquiry from the website</h2><table cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;font-size:15px">${rows
      .map(([k, v]) => `<tr><td style="padding:10px 14px 10px 0;border-bottom:1px solid #e4e8dc;color:#5c6650;vertical-align:top;white-space:nowrap">${k}</td><td style="padding:10px 0;border-bottom:1px solid #e4e8dc;font-weight:bold">${esc(v).replace(/\n/g, "<br>")}</td></tr>`)
      .join("")}</table><p style="margin:22px 0"><a href="${esc(link)}" style="background:#a0d422;color:#0c1005;padding:12px 20px;border-radius:24px;text-decoration:none;font-weight:bold">Open in the admin</a></p></div>`,
  });
}

/**
 * Tells the customer their enquiry arrived. Does nothing when they left no email.
 * Nothing they typed is repeated here, so the form cannot be used to send someone else a message.
 */
export async function sendAcknowledgementMail(email?: string | null) {
  if (!email) return false;
  const site = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
  return send({
    to: [email],
    replyTo: team()[0],
    subject: "We have received your enquiry | Brandbox",
    text: `Hello,\n\nThank you for contacting Brandbox. Your enquiry has reached our team, and we reply within one working day.\n\nIf you have anything to add, just reply to this email.\n\nBrandbox Ads & Events\n${site}`,
    html: `<div style="font-family:Arial,sans-serif;max-width:600px;color:#1a1f14;font-size:15px;line-height:1.6"><div style="height:6px;background:#a0d422"></div><h2 style="margin:20px 0 12px">Thank you for your enquiry</h2><p>Hello,</p><p>Thank you for contacting Brandbox. Your enquiry has reached our team, and we reply within one working day.</p><p>If you have anything to add, just reply to this email.</p><p style="margin-top:22px"><strong>Brandbox Ads &amp; Events</strong><br><a href="${esc(site)}" style="color:#4f6b10">${esc(site.replace(/^https?:\/\//, ""))}</a></p></div>`,
  });
}
