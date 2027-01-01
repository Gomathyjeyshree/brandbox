import { CalendarDays, Megaphone, Smartphone, Store, Tag, type LucideIcon } from "lucide-react";

type Look = {
  icon: LucideIcon;
  /** Headline on the Services page. The part after * is shown in lime. */
  line?: string;
  /** Three-beat label on the photo. */
  tagline?: string;
  /** Longer film behind the play button; without one there is no button. */
  film?: string;
  /** Where its button goes, when there are no projects to show for it yet. */
  link?: { text: string; href: string };
};

const BY_CATEGORY: Record<string, Look> = {
  EVENTS: { icon: CalendarDays, line: "Unforgettable *Moments", tagline: "Plan. Produce. Perform.", film: "/reels/events-film.mp4" },
  BRANDING: { icon: Tag, line: "Build a Stronger *Brand Identity", tagline: "Design. Build. Stand Out.", film: "/reels/branding-film.mp4" },
  EXHIBITIONS: { icon: Store, line: "Showcase Your *Innovation", tagline: "Design. Construct. Showcase.", film: "/reels/exhibitions-film.mp4" },
  BTL: { icon: Megaphone, line: "Connect Directly *with Your Audience", tagline: "Engage. Promote. Connect.", film: "/reels/activation-film.mp4" },
};

/** Services that need their own look rather than their category's. */
const BY_SLUG: Record<string, Look> = {
  "digital-marketing": { icon: Smartphone, line: "Grow Your *Brand Online", tagline: "Create. Share. Grow.", link: { text: "Start a Campaign", href: "/contact" } },
};

/** The built-in clips have a small version for the home panels, where several play at once. Clips set in the admin are used as they are. */
export const panelClip = (url: string) => url.replace(/^(\/reels\/(?:events|branding|exhibitions|activation)|\/video\/work-digital)\.mp4$/, "$1-sm.mp4");

/** What each shot of a built-in clip shows, in order (scripts/service-clips.mjs). Clips set in the admin have no captions, and the digital one labels itself. */
const SHOTS: Record<string, string[]> = {
  "/reels/events.mp4": ["Awards evenings", "Conferences", "Corporate summits", "Gala nights", "Live performances", "Dealer meets"],
  "/reels/branding.mp4": ["Building front branding", "Store front signs", "Showroom branding", "Store launches", "Mall branding"],
  "/reels/exhibitions.mp4": ["Custom stall builds", "Lit signage and counters", "Product display stalls", "Branded stall interiors", "Outdoor stalls", "Bank and finance stalls"],
  "/reels/activation.mp4": ["Walking board campaigns", "Mobile van campaigns", "Event promoters", "Kiosks, desks and demos", "On-ground promotions"],
};
export const clipShots = (url: string | null) => (url ? SHOTS[url] : undefined);

/** Icon, headline and film for a service. A service added in the admin falls back to its category. */
export const serviceLook = (s: { slug: string; category: string }): Look => BY_SLUG[s.slug] ?? BY_CATEGORY[s.category] ?? { icon: Tag };
