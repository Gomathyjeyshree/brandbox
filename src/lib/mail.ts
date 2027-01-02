import "server-only";
import nodemailer from "nodemailer";

type EnquiryMail = { /** Missing when the enquiry could not be saved. */ id?: string; name: string; phone: string; email?: string | null; service?: string | null; eventDate?: string | null; guests?: string | null; budget?: string | null; message: string };

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** Emails a new enquiry to the team. Replying to it writes to the customer. Returns false when SMTP is not set up; throws when sending fails. */
export async function sendEnquiryMail(e: EnquiryMail) {
  const { SMTP_HOST: host, SMTP_USER: user, SMTP_PASSWORD: pass, ENQUIRY_TO, NEXT_PUBLIC_SITE_URL: site = "http://localhost:3000" } = process.env;
  if (!host || !user || !pass) return false;
  const port = Number(process.env.SMTP_PORT) || 465;
  const rows = ([["Name", e.name], ["Phone", e.phone], ["Email", e.email], ["Needs", e.service], ["Event date", e.eventDate], ["Guests", e.guests], ["Budget", e.budget], ["Message", e.message]] as const)
    .filter((r): r is readonly [(typeof r)[0], string] => !!r[1]);
  const link = `${site.replace(/\/$/, "")}/admin/enquiries${e.id ? `/${e.id}` : ""}`;

  const mailer = nodemailer.createTransport({ host, port, secure: port === 465, auth: { user, pass }, connectionTimeout: 15_000, greetingTimeout: 15_000, socketTimeout: 30_000 });
  await mailer.sendMail({
    from: { name: "Brandbox website", address: user },
    to: ENQUIRY_TO || user,
    replyTo: e.email ? { name: e.name, address: e.email } : undefined,
    subject: `New enquiry: ${e.name}${e.service ? ` (${e.service})` : ""}`.replace(/\s+/g, " "),
    text: `${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\nOpen in the admin: ${link}`,
    html: `<div style="font-family:Arial,sans-serif;max-width:600px;color:#1a1f14"><div style="height:6px;background:#a0d422"></div><h2 style="margin:20px 0 12px">New enquiry from the website</h2><table cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;font-size:15px">${rows
      .map(([k, v]) => `<tr><td style="padding:10px 14px 10px 0;border-bottom:1px solid #e4e8dc;color:#5c6650;vertical-align:top;white-space:nowrap">${k}</td><td style="padding:10px 0;border-bottom:1px solid #e4e8dc;font-weight:bold">${esc(v).replace(/\n/g, "<br>")}</td></tr>`)
      .join("")}</table><p style="margin:22px 0"><a href="${esc(link)}" style="background:#a0d422;color:#0c1005;padding:12px 20px;border-radius:24px;text-decoration:none;font-weight:bold">Open in the admin</a></p></div>`,
  });
  return true;
}
