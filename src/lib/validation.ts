import { z } from "zod";
import { SEO_PAGES } from "@/lib/seo";

const text = (max: number, min = 1) => z.string().trim().min(min, "Required").max(max, `Max ${max} characters`);
const optText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Max ${max} characters`)
    .optional()
    .transform((v) => (v ? v : null));
/** A site-relative path ("/portfolio/x.jpg", "/media/...") or an https URL. */
const mediaUrl = z
  .string()
  .trim()
  .min(1, "Required")
  .max(1000)
  .refine((v) => /^\/(?!\/)[\w\-./%]+$/.test(v) || /^https:\/\/[^\s]+$/.test(v), "Must be an uploaded file or an https link");
const optMediaUrl = z
  .string()
  .trim()
  .max(1000)
  .optional()
  .transform((v) => (v ? v : null))
  .refine((v) => v === null || /^\/(?!\/)[\w\-./%]+$/.test(v) || /^https:\/\/[^\s]+$/.test(v), "Must be an uploaded file or an https link");
const href = z
  .string()
  .trim()
  .max(300)
  .refine((v) => /^\/[\w\-/#?=&]*$/.test(v) || /^https?:\/\//.test(v) || /^(tel|mailto):/.test(v), "Use a path like /work or a full link");
const bool = z.preprocess((v) => v === "on" || v === "true" || v === true, z.boolean());
const json = <T extends z.ZodTypeAny>(schema: T) =>
  z.string().transform((s, ctx) => {
    try {
      return JSON.parse(s);
    } catch {
      ctx.addIssue({ code: "custom", message: "Invalid list" });
      return z.NEVER;
    }
  }).pipe(schema);

/** One item per line in a textarea → trimmed, non-empty strings. */
const lines = (maxItems: number, maxLen: number) =>
  z
    .string()
    .max(maxItems * (maxLen + 2))
    .optional()
    .transform((v) => (v ?? "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean))
    .pipe(z.array(z.string().max(maxLen, `Each line: max ${maxLen} characters`)).max(maxItems, `At most ${maxItems} lines`));

export const titleText = z.object({ title: text(120), text: z.string().trim().max(400, "Max 400 characters").default("") });
export const touchpoint = z.object({ title: text(80), text: z.string().trim().max(300, "Max 300 characters").default(""), image: optMediaUrl.transform((v) => v ?? "") });
export const stat = z.object({ value: text(20), label: text(80) });
export const slug = z
  .string()
  .trim()
  .toLowerCase()
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens")
  .optional()
  .or(z.literal(""));
export const category = z.enum(["EVENTS", "EXHIBITIONS", "BTL", "BRANDING"]);

export const loginSchema = z.object({ email: z.email().max(200), password: z.string().min(1).max(200) });

export const enquirySchema = z.object({
  name: text(100, 2),
  phone: z.string().trim().min(7, "Enter a valid phone number").max(20).regex(/^[+\d][\d\s\-()]+$/, "Enter a valid phone number"),
  email: z
    .string()
    .trim()
    .max(200)
    .optional()
    .transform((v) => (v ? v : null))
    .pipe(z.email("Enter a valid email").nullable()),
  service: optText(80),
  eventDate: z
    .string()
    .trim()
    .max(10)
    .optional()
    .transform((v) => (v ? v : null))
    .refine((v) => v === null || /^\d{4}-\d{2}-\d{2}$/.test(v), "Pick a date"),
  guests: optText(40),
  budget: optText(40),
  message: text(2000, 5),
  website: z.string().max(0).optional(), // honeypot
});

export const homeSchema = z.object({
  heroEyebrow: optText(80).transform((v) => v ?? ""),
  heroTags: lines(10, 40),
  heroHeading: text(160),
  heroDescription: text(600),
  heroMediaUrl: mediaUrl,
  heroMediaType: z.enum(["IMAGE", "VIDEO"]),
  heroPosterUrl: optMediaUrl,
  primaryCtaText: text(40),
  primaryCtaHref: href,
  secondaryCtaText: text(40),
  secondaryCtaHref: href,
  aboutHeading: text(160),
  aboutText: text(1200),
  stats: json(z.array(stat).max(6)),
  featuredHeading: text(120),
  storyIntro: text(160),
  whyHeading: text(160),
  whyItems: json(z.array(titleText).max(8)),
  brandingEyebrow: optText(60).transform((v) => v ?? ""),
  brandingHeading: optText(160).transform((v) => v ?? ""),
  brandingText: optText(500).transform((v) => v ?? ""),
  brandingItems: json(z.array(touchpoint).max(8)),
  ctaHeading: text(160),
  ctaText: text(400),
  ctaButtonText: text(40),
  featuredIds: json(z.array(z.string().max(40)).max(200)),
});

export const aboutSchema = z.object({
  heading: text(160),
  intro: text(800),
  body: text(3000),
  imageUrl: mediaUrl,
  secondImageUrl: optMediaUrl,
  highlights: json(z.array(titleText).max(12)),
  processHeading: text(160),
  processSteps: json(z.array(titleText).max(10)),
  mission: optText(400).transform((v) => v ?? ""),
  vision: optText(400).transform((v) => v ?? ""),
  whyHeading: optText(160).transform((v) => v ?? ""),
});

export const settingsSchema = z.object({
  companyName: text(120),
  tagline: text(120),
  contactPerson: text(120),
  phone: text(30),
  whatsapp: text(30),
  email: z
    .string()
    .trim()
    .max(200)
    .optional()
    .transform((v) => (v ? v : null))
    .pipe(z.email("Enter a valid email").nullable()),
  address: text(400),
  mapsUrl: z.string().trim().max(1000).optional().transform((v) => (v ? v : null)).pipe(z.url({ protocol: /^https$/ }).nullable()),
  mapsEmbedUrl: z
    .string()
    .trim()
    .max(2000)
    .optional()
    .transform((v) => (v ? v : null))
    .refine((v) => v === null || /^https:\/\/(www\.)?google\.[a-z.]+\/maps/.test(v), "Paste the https://www.google.com/maps/embed?... link"),
  footerText: text(400),
  hours: optText(120).transform((v) => v ?? ""),
  socialLinks: json(z.array(z.object({ platform: text(40), url: z.url({ protocol: /^https$/ }) })).max(12)),
});

/** Accepts a bare verification code or the whole <meta ... content="code"> tag. */
const verification = z
  .string()
  .trim()
  .max(500)
  .default("")
  .transform((v) => v.match(/content=["']([^"']+)["']/i)?.[1] ?? v)
  .refine((v) => /^[\w\-=.]{0,200}$/.test(v), "Paste the code or the full meta tag");
const seoPage = z.object({
  title: optText(120).transform((v) => v ?? ""),
  description: optText(320).transform((v) => v ?? ""),
  keywords: optText(500).transform((v) => v ?? ""),
  image: optMediaUrl.transform((v) => v ?? ""),
  noindex: bool,
});
export const seoSchema = z.object({
  siteUrl: z
    .string()
    .trim()
    .max(200)
    .optional()
    .transform((v) => (v ? v.replace(/\/+$/, "") : null))
    .refine((v) => v === null || /^https?:\/\/[a-z0-9.-]+(:\d+)?$/i.test(v), "Enter only the domain, like https://www.yourdomain.com"),
  siteName: optText(80).transform((v) => v ?? ""),
  shareImageUrl: optMediaUrl,
  shareImagePublicId: optText(300),
  indexing: bool,
  googleVerification: verification,
  bingVerification: verification,
  pages: json(z.object(Object.fromEntries(SEO_PAGES.map((p) => [p.key, seoPage])))),
});

export const serviceSchema = z.object({
  title: text(120),
  slug,
  shortDescription: text(240),
  description: text(3000),
  imageUrl: mediaUrl,
  imagePublicId: optText(300),
  videoUrl: optMediaUrl,
  videoPublicId: optText(300),
  category,
  points: lines(12, 80),
  published: bool,
});

export const eventSchema = z.object({
  title: text(160),
  slug,
  category: text(60),
  date: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a date")
    .transform((v) => new Date(v + "T00:00:00Z")),
  timeLabel: optText(40),
  venue: text(200),
  description: optText(2000).transform((v) => v ?? ""),
  imageUrl: optMediaUrl,
  imagePublicId: optText(300),
  featured: bool,
  published: bool,
});

export const bookingSchema = z.object({
  eventId: z.string().trim().min(1).max(40),
  name: text(100, 2),
  phone: z.string().trim().min(7, "Enter a valid phone number").max(20).regex(/^[+\d][\d\s\-()]+$/, "Enter a valid phone number"),
  email: z
    .string()
    .trim()
    .max(200)
    .optional()
    .transform((v) => (v ? v : null))
    .pipe(z.email("Enter a valid email").nullable()),
  guests: optText(40),
  message: optText(1000),
  website: z.string().max(0).optional(), // honeypot
});

export const galleryItem = z.object({
  id: z.string().max(40).optional(),
  url: mediaUrl,
  publicId: z.string().max(300).nullable().optional(),
  kind: z.enum(["IMAGE", "VIDEO"]),
  alt: z.string().trim().max(200).default(""),
  width: z.number().int().positive().nullable().optional(),
  height: z.number().int().positive().nullable().optional(),
  bytes: z.number().int().nonnegative().nullable().optional(),
});

export const projectSchema = z.object({
  title: text(160),
  slug,
  category,
  client: optText(120),
  description: text(5000),
  location: optText(160),
  date: z
    .string()
    .optional()
    .transform((v) => (v ? new Date(v + "T00:00:00Z") : null))
    .refine((d) => d === null || !isNaN(d.getTime()), "Invalid date"),
  featured: bool,
  published: bool,
  metaTitle: optText(120),
  metaDescription: optText(320),
  metaKeywords: optText(500),
  images: json(z.array(galleryItem).max(60)),
});

export const clientSchema = z.object({
  name: text(120),
  logoUrl: mediaUrl,
  logoPublicId: optText(300),
  website: z.string().trim().max(300).optional().transform((v) => (v ? v : null)).pipe(z.url({ protocol: /^https?$/ }).nullable()),
  published: bool,
});

export const passwordSchema = z
  .object({ current: z.string().min(1).max(200), next: z.string().min(10, "Use at least 10 characters").max(200), confirm: z.string() })
  .refine((v) => v.next === v.confirm, { message: "Passwords do not match", path: ["confirm"] });

export const profileSchema = z.object({ name: text(120), email: z.email().max(200) });

export const userSchema = z.object({
  name: text(120),
  email: z.email().max(200),
  role: z.enum(["ADMIN", "EDITOR"]),
  password: z.string().min(10, "Use at least 10 characters").max(200),
});

export const enquiryUpdateSchema = z.object({
  status: z.enum(["NEW", "CONTACTED", "COMPLETED"]),
  note: optText(2000),
});

export type ActionState = { ok?: boolean; message?: string; errors?: Record<string, string> } | undefined;

export function fieldErrors(err: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const i of err.issues) {
    const k = i.path.join(".") || "form";
    out[k] ??= i.message;
  }
  return out;
}
