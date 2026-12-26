export function cn(...parts: (string | false | null | undefined)[]) {
  return parts.filter(Boolean).join(" ");
}

export function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export const CATEGORIES = [
  { value: "EVENTS", label: "Events", slug: "events" },
  { value: "EXHIBITIONS", label: "Exhibitions", slug: "exhibitions" },
  { value: "BTL", label: "Brand Activation", slug: "brand-activation" },
  { value: "BRANDING", label: "Branding", slug: "branding" },
] as const;
export type CategoryValue = (typeof CATEGORIES)[number]["value"];

/** The site's enquiry call: header button, mobile menu and popup title. */
export const CTA_TEXT = "Let’s make it happen";

/** One logo colour per portfolio category (filters, tiles, category cards). */
export const CATEGORY_COLOR: Record<string, string> = { EVENTS: "#fec951", EXHIBITIONS: "#3fbfae", BTL: "#f76046", BRANDING: "#5b9bd5" };
export const categoryLabel = (v: string) => CATEGORIES.find((c) => c.value === v)?.label ?? v;
export const categorySlug = (v: string) => CATEGORIES.find((c) => c.value === v)?.slug ?? "all";

export function telHref(phone: string) {
  return "tel:" + phone.replace(/[^\d+]/g, "");
}
export function waHref(phone: string, text?: string) {
  const n = phone.replace(/\D/g, "");
  return `https://wa.me/${n}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}
export function mapsEmbed(address: string, embedUrl?: string | null) {
  if (embedUrl && /^https:\/\/(www\.)?google\.[a-z.]+\/maps/.test(embedUrl)) return embedUrl;
  return `https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed`;
}

export type Stat = { value: string; label: string };
export type TitleText = { title: string; text: string };
export function asList<T>(v: unknown): T[] {
  return Array.isArray(v) ? (v as T[]) : [];
}
