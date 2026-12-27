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
  EVENTS: { icon: CalendarDays, line: "Unforgettable *Moments", tagline: "Plan. Produce. Perform.", film: "/video/events-film.mp4" },
  BRANDING: { icon: Tag, line: "Build a Stronger *Brand Identity", tagline: "Design. Build. Stand Out.", film: "/video/branding-film.mp4" },
  EXHIBITIONS: { icon: Store, line: "Showcase Your *Innovation", tagline: "Design. Construct. Showcase.", film: "/video/exhibitions-film.mp4" },
  BTL: { icon: Megaphone, line: "Connect Directly *with Your Audience", tagline: "Engage. Promote. Connect.", film: "/video/brand-activation-film.mp4" },
};

/** Services that need their own look rather than their category's. */
const BY_SLUG: Record<string, Look> = {
  "digital-marketing": { icon: Smartphone, line: "Grow Your *Brand Online", tagline: "Create. Share. Grow.", link: { text: "Start a Campaign", href: "/contact" } },
};

/** The built-in clips have a small version for the home panels, where several play at once. Clips set in the admin are used as they are. */
export const panelClip = (url: string) => url.replace(/^(\/video\/work-(?:events|branding|exhibitions|activation|digital))\.mp4$/, "$1-sm.mp4");

/** What each shot of a built-in clip shows, in order (scripts/service-clips.mjs). Clips set in the admin have no captions, and the digital one labels itself. */
const SHOTS: Record<string, string[]> = {
  "/video/work-events.mp4": ["Corporate events", "Anniversary celebrations", "Live entertainment", "Conferences", "Ballroom setups"],
  "/video/work-branding.mp4": ["Building front branding", "Wall branding", "Acrylic letter signs", "Standees and displays", "Showroom branding"],
  "/video/work-exhibitions.mp4": ["Stall design and build", "Custom booths", "Branded stall interiors", "Lit signage and displays", "Meeting spaces"],
  "/video/work-activation.mp4": ["Walking board campaigns", "Mall kiosks", "Promoters and demos", "On-ground promotions"],
};
export const clipShots = (url: string | null) => (url ? SHOTS[url] : undefined);

/** Icon, headline and film for a service. A service added in the admin falls back to its category. */
export const serviceLook = (s: { slug: string; category: string }): Look => BY_SLUG[s.slug] ?? BY_CATEGORY[s.category] ?? { icon: Tag };
