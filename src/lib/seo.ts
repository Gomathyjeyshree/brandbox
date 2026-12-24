/** SEO defaults and types, safe to import from client and server code. Everything here can be overridden in Admin → SEO. */

export const SEO_PAGES = [
  {
    key: "home",
    path: "/",
    label: "Home",
    title: "Event Management & Branding Company in Chennai | Brandbox",
    description: "Brandbox Ads & Events is a Chennai event management and branding company for corporate events, exhibition stalls, BTL activation and vehicle branding.",
    keywords: "event management company in Chennai, branding company in Chennai, corporate event organisers, exhibition stall design, BTL activation agency, vehicle branding, Brandbox Ads & Events",
  },
  {
    key: "about",
    path: "/about",
    label: "About",
    title: "About Brandbox | Event & Branding Company in Chennai",
    description: "Launched in 2022, Brandbox Ads & Events is a Chennai team bringing creativity and practical execution together for events, branding and activations.",
    keywords: "about Brandbox, Brandbox Ads & Events, event company Chennai, branding agency Chennai, event planners in Chennai, event production team",
  },
  {
    key: "services",
    path: "/services",
    label: "Services",
    title: "Event, Branding & Stall Services in Chennai | Brandbox",
    description: "Event planning, ACP and acrylic branding, exhibition stall design, BTL activation, vehicle branding and digital marketing in Chennai, from one team.",
    keywords: "event planning services Chennai, exhibition stall design and construction, ACP branding, acrylic sign boards, in-shop branding, BTL activation, van branding, digital marketing Chennai",
  },
  {
    key: "work",
    path: "/work",
    label: "Our work",
    title: "Our Work: Events, Stalls & Branding | Brandbox Chennai",
    description: "See corporate events, exhibition stalls, mall activations, showroom signage and outdoor branding delivered by Brandbox Ads & Events, Chennai.",
    keywords: "event portfolio, corporate event photos, exhibition stall designs, showroom branding, mall activation, outdoor branding projects, Brandbox work",
  },
  {
    key: "events",
    path: "/events",
    label: "Events calendar",
    title: "Upcoming Events in Tamil Nadu | Brandbox Events Calendar",
    description: "Browse upcoming corporate events, brand activations and live entertainment on the Brandbox calendar, and reserve your place online in a minute.",
    keywords: "upcoming events Tamil Nadu, corporate events calendar, live entertainment events, brand activation events, book event place, Brandbox events",
  },
  {
    key: "clients",
    path: "/clients",
    label: "Clients",
    title: "Our Clients | Brands That Trust Brandbox, Chennai",
    description: "From jewellery and banking to real estate and tiles, meet the brands that trust Brandbox Ads & Events with their events, stalls and branding.",
    keywords: "Brandbox clients, event management clients, corporate branding clients, exhibition stall clients, retail branding Chennai",
  },
  {
    key: "contact",
    path: "/contact",
    label: "Contact",
    title: "Contact Brandbox | Event Management Company in Chennai",
    description: "Planning an event, exhibition stall or branding project? Call, WhatsApp or send your brief to Brandbox Ads & Events in Ayapakkam, Chennai.",
    keywords: "contact Brandbox, event management company contact Chennai, event organisers near me, exhibition stall enquiry, branding quote Chennai",
  },
] as const;

export type SeoPageKey = (typeof SEO_PAGES)[number]["key"];
export type SeoPage = { title: string; description: string; keywords: string; image: string; noindex: boolean };
export type Seo = {
  siteUrl: string;
  siteName: string;
  shareImage: string;
  indexing: boolean;
  googleVerification: string;
  bingVerification: string;
  pages: Record<SeoPageKey, SeoPage>;
};

export const SEO_DEFAULTS = { siteName: "Brandbox Ads & Events", shareImage: "/ai/hero-show.jpg" };

/** What Google usually shows before cutting text off. */
export const TITLE_MAX = 60;
export const DESCRIPTION_MIN = 70;
export const DESCRIPTION_MAX = 160;

type StoredSeo = { siteUrl: string | null; siteName: string; shareImageUrl: string | null; indexing: boolean; googleVerification: string; bingVerification: string; pages: unknown };

/** Saved settings on top of the defaults; an empty field falls back to its default. */
export function resolveSeo(row: StoredSeo | null, envUrl?: string): Seo {
  const saved = (row?.pages ?? {}) as Partial<Record<SeoPageKey, Partial<SeoPage>>>;
  return {
    siteUrl: (row?.siteUrl || envUrl || "http://localhost:3000").replace(/\/+$/, ""),
    siteName: row?.siteName || SEO_DEFAULTS.siteName,
    shareImage: row?.shareImageUrl || SEO_DEFAULTS.shareImage,
    indexing: row?.indexing ?? true,
    googleVerification: row?.googleVerification ?? "",
    bingVerification: row?.bingVerification ?? "",
    pages: Object.fromEntries(
      SEO_PAGES.map((d) => {
        const s = saved[d.key] ?? {};
        return [d.key, { title: s.title || d.title, description: s.description || d.description, keywords: s.keywords || d.keywords, image: s.image || "", noindex: s.noindex ?? false }];
      }),
    ) as Record<SeoPageKey, SeoPage>,
  };
}

/** Cuts at a word boundary so descriptions never end mid-word. */
export function clip(s: string, max = DESCRIPTION_MAX) {
  const t = s.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  return t.slice(0, max - 1).replace(/\s+\S*$/, "").replace(/[,.;:–-]+$/, "") + "…";
}

type ProjectSeoInput = { title: string; description: string; client: string | null; location: string | null; metaTitle: string | null; metaDescription: string | null; metaKeywords: string | null };

/** Meta tags for a project page: the project's own SEO fields, or text built from its details. */
export function projectSeo(p: ProjectSeoInput, category: string, siteName: string) {
  const more = ` ${category} project by ${siteName}, Chennai.`;
  const words = [p.title, p.client, category, p.location, siteName];
  return {
    title: p.metaTitle || (p.title.length + siteName.length + 3 <= 70 ? `${p.title} | ${siteName}` : p.title),
    description: p.metaDescription || clip(p.description.length + more.length <= DESCRIPTION_MAX ? p.description.trim() + more : p.description),
    keywords: p.metaKeywords || [...new Set(words.filter(Boolean))].join(", "),
  };
}
