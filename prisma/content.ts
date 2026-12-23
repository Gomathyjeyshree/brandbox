/**
 * Website copy, taken from brandboxadsandevents.vercel.app (Dec 2026).
 * Used by seed.ts for fresh installs and by scripts/apply-site-content.mts to refresh an existing database.
 * Images under /ai/ are AI-generated (see scripts/gen-ai-media.mjs).
 */
import type { ProjectCategory } from "../src/generated/prisma/client";

export const SETTINGS = {
  companyName: "Brandbox Ads & Events",
  tagline: "Built for memorable moments.",
  email: "contactus@brandboxadsandevents.com",
  phone: "+91 99940 82714",
  whatsapp: "+91 99940 82714",
  hours: "Monday–Saturday, 9 AM–6 PM",
  footerText: "Events and brand experiences built to create connection, attention and real business momentum.",
};

const STEPS = [
  { title: "Listen deeply", text: "We begin with the audience, ambition and outcome." },
  { title: "Shape the concept", text: "Creative ideas are built around real-world execution." },
  { title: "Own the production", text: "One accountable team manages every moving piece." },
  { title: "Deliver the moment", text: "Your experience lands with precision and energy." },
];

/** Brand touchpoints, named after the Branding service's scope on the Brandbox site. */
const BRANDING = [
  { title: "Campaign identity", text: "A name, a look and a line for the campaign, built to work in every format it meets.", image: "/showcase/branding-billboard.jpg" },
  { title: "Event branding", text: "Stage backdrops, LED content and entry arches that carry one clear look across the venue.", image: "/showcase/events-show.jpg" },
  { title: "Environmental graphics", text: "Wayfinding, wall graphics and photo moments that turn a hall into your space.", image: "/showcase/branding-facade.jpg" },
  { title: "Promotional collateral", text: "Standees, print and giveaways designed to match and made to last the day.", image: "/showcase/branding-kit.jpg" },
  { title: "Creative direction", text: "One eye on every touchpoint, so the brand looks right from the first post to the final bow.", image: "/showcase/branding-lobby.jpg" },
];

export const HOME = {
  heroEyebrow: "Ideas, built live",
  heroHeading: "We build moments *brands live in.*",
  heroDescription: "Brand strategy meets sharp event execution. One team, from the first idea to the final spotlight.",
  heroTags: ["Events", "Branding", "Activations", "Production", "Live experiences"],
  heroMediaUrl: "/ai/stage-4.jpg",
  heroMediaType: "IMAGE" as const,
  heroPosterUrl: null,
  primaryCtaText: "Plan your event",
  primaryCtaHref: "/contact",
  secondaryCtaText: "Explore our work",
  secondaryCtaHref: "/work",
  aboutHeading: "Big energy. Zero loose ends.",
  aboutText: "We combine creative thinking, practical planning and hands-on production to create experiences people remember.",
  stats: [
    { value: "4+", label: "Years creating impact" },
    { value: "01", label: "Team, end to end" },
  ],
  featuredHeading: "Built to shine in the real world.",
  whyHeading: "One clear path from idea to applause.",
  whyItems: STEPS,
  storyIntro: "Creative Solutions for Unforgettable Experiences",
  brandingEyebrow: "Branding",
  brandingHeading: "Your brand, *everywhere* it matters.",
  brandingText: "Clear creative systems that make your brand recognised and remembered — on stage, on screen, at the entrance and in every hand.",
  brandingItems: BRANDING,
  ctaHeading: "Let’s make it unforgettable.",
  ctaText: "Have an idea in mind?",
  ctaButtonText: "Start a conversation",
};

export const ABOUT = {
  heading: "A childhood ambition. *A calling found live.*",
  intro: "We found our purpose in the moment a client said: “This worked because you made an impact.”",
  body:
    "Brandbox began with an entrepreneurial dream, then found its direction through hands-on brand promotion and event management. Seeing the connection, happiness and results created for clients turned experience into purpose.\n\n" +
    "After learning across the industry, Brandbox Ads & Events launched in 2022 with a simple belief: when our clients grow, we grow. Today, we bring creativity and practical execution together for brands ready to be seen and remembered.",
  imageUrl: "/ai/about-team.jpg",
  secondImageUrl: "/ai/about-moment.jpg",
  mission: "Turn ambitious goals into powerful campaigns and memorable experiences.",
  vision: "Become the trusted creative partner behind lasting audience loyalty.",
  whyHeading: "Details make the *difference.*",
  highlights: [
    { title: "Experiences, not just events", text: "We plan for how the day should feel, then build everything around it." },
    { title: "Events and branding together", text: "The stage, the signage and the giveaways all carry one clear look." },
    { title: "Creative ideas, practical execution", text: "Every concept is shaped by what can be built well on the ground." },
    { title: "Built around every client", text: "Your audience, your goals and your budget set the brief." },
    { title: "One team, concept to completion", text: "The people who plan it with you are there to see it through." },
    { title: "Attention to every detail", text: "From the first light cue to the last lanyard, the small things get checked." },
  ],
  processHeading: "One clear path from idea to applause.",
  processSteps: STEPS,
};

export const SERVICES: { slug: string; title: string; category: ProjectCategory; short: string; description: string; points: string[]; img: string; video: string | null }[] = [
  {
    slug: "event-planning",
    title: "Event Planning",
    category: "EVENTS",
    short: "We create amazing occasions and entertainment events through extraordinary event design, planning and production.",
    description: "We plan and execute extraordinary events that inspire, engage and leave a lasting impact.",
    points: ["Corporate Events & Conferences", "Entertainment & Live Events", "Brand Activation & Promotions", "Event Production & Setup"],
    img: "/showcase/panel-events.jpg",
    video: "/video/service-events.mp4",
  },
  {
    slug: "branding",
    title: "Branding",
    category: "BRANDING",
    short: "We do all kinds of ACP, acrylic, in-shop and customised branding works.",
    description: "Stand out with innovative branding solutions that connect and create impact.",
    points: ["ACP Branding", "Acrylic Branding", "In-shop Branding", "Customised Branding"],
    img: "/showcase/panel-branding.jpg",
    video: "/video/service-branding.mp4",
  },
  {
    slug: "exhibitions",
    title: "Exhibitions",
    category: "EXHIBITIONS",
    short: "Exhibitions are major events for any company, and we fully understand the need for a return on investment. Every stall is designed and constructed by our experienced designers.",
    description: "Design and build stunning exhibition stalls that attract, engage and convert.",
    points: ["Exhibition Stall Design", "Exhibition Stall Construction", "Custom Exhibition Booths", "Branded Exhibition Spaces"],
    img: "/showcase/panel-exhibitions.jpg",
    video: "/video/service-exhibitions.mp4",
  },
  {
    slug: "btl-activation",
    title: "BTL Activation",
    category: "BTL",
    short: "We proudly present our very own BTL segment, ONE ON ONE: subtle marketing techniques that take the product right to where the consumers are.",
    description: "Engage your customers with impactful on-ground activations and promotions.",
    points: ["One-on-One Campaigns", "Retail & Outdoor Activations", "Promotional Activities", "Consumer Engagement"],
    img: "/showcase/btl-walkers.jpg",
    video: "/video/service-btl.mp4",
  },
  {
    slug: "vehicle-branding",
    title: "Vehicle Branding",
    category: "BRANDING",
    short: "Branded vans and vehicles that carry your message across the city, wherever your audience is.",
    description: "Turn vans, cars and trucks into moving billboards that carry your brand across the city.",
    points: ["Van & Truck Branding", "Car Branding", "Mobile Van Campaigns", "Roadshow Vehicles"],
    img: "/showcase/vehicle-van.jpg",
    video: "/video/service-vehicle.mp4",
  },
  {
    slug: "digital-marketing",
    title: "Digital Marketing",
    category: "BRANDING",
    short: "Social media, content and online campaigns that keep your brand in front of people every day.",
    description: "Reach people where they scroll, with content and campaigns that carry your brand online.",
    points: ["Social Media Marketing", "Content & Reels", "Online Ad Campaigns", "Search Visibility"],
    img: "/showcase/digital-marketing.jpg",
    video: "/video/service-digital.mp4",
  },
];

export const EVENTS = [
  {
    slug: "coimbatore-startup-summit", imageUrl: "/ai/ev-summit.jpg",
    title: "Coimbatore Startup Summit",
    category: "Corporate",
    date: "2026-10-16",
    timeLabel: "9:30 AM",
    venue: "Codissia Trade Fair Complex, Coimbatore",
    description: "A full-day summit for founders and marketing leaders, produced end to end by Brandbox — stage design, speaker management, LED production and delegate experience.",
    featured: true,
  },
  { slug: "festive-mall-activation-week", imageUrl: "/ai/ev-mall.jpg", title: "Festive Mall Activation Week", category: "Brand Activation", date: "2026-10-30", venue: "Brookefields Mall, Coimbatore" },
  { slug: "brandbox-live-night", imageUrl: "/ai/ev-live-night.jpg", title: "Brandbox Live Night", category: "Live & Entertainment", date: "2026-11-14", venue: "VOC Park Grounds, Coimbatore" },
  { slug: "annual-dealer-meet-awards", imageUrl: "/ai/ev-dealer-meet.jpg", title: "Annual Dealer Meet & Awards", category: "Corporate", date: "2026-11-28", venue: "Le Meridien, Coimbatore" },
  { slug: "campus-brand-tour", imageUrl: "/ai/ev-campus.jpg", title: "Campus Brand Tour", category: "Brand Activation", date: "2026-12-11", venue: "Select campuses, Tamil Nadu" },
  { slug: "new-year-corporate-gala", imageUrl: "/ai/ev-gala.jpg", title: "New Year Corporate Gala", category: "Live & Entertainment", date: "2026-12-27", venue: "Radisson Blu, Coimbatore" },
] as { slug: string; title: string; category: string; date: string; timeLabel?: string; venue: string; description?: string; imageUrl?: string; featured?: boolean }[];
