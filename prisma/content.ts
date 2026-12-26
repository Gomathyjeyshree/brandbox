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
  hours: "Monday–Saturday, 10 AM–6 PM",
  address: "Murugappa St, Police Quarters, Chepauk, Triplicane, Chennai, Tamil Nadu 600005",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=Murugappa+St+Police+Quarters+Chepauk+Triplicane+Chennai+600005",
  mapsEmbedUrl: null,
  branchAddress: "2/72, south, 4th St, KR Puram, Avarampalayam, Ganapathy, Coimbatore, Tamil Nadu 641006",
  branchMapsUrl: "https://www.google.com/maps/search/?api=1&query=4th+St+KR+Puram+Avarampalayam+Ganapathy+Coimbatore+641006",
  footerText: "Events and brand experiences built to create connection, attention and real business momentum.",
};

const STEPS = [
  { title: "Listen deeply", text: "We begin with your audience, your goals and the outcome you want." },
  { title: "Shape the concept", text: "Creative ideas are built around real-world execution." },
  { title: "Own the production", text: "One accountable team manages every moving piece." },
  { title: "Deliver the moment", text: "Your experience lands with precision and energy." },
];

/** Brand touchpoints, each with a clip that shows exactly what its title says. Named after the Branding service's scope on the Brandbox site. */
const BRANDING = [
  { title: "Campaign identity", text: "A name, a look and a line for the campaign, built to work in every format it meets.", image: "/video/campaign-identity.jpg", video: "/video/campaign-identity.mp4" },
  { title: "Event branding", text: "Stage backdrops, LED content and entry arches that carry one clear look across the venue.", image: "/video/event-branding.jpg", video: "/video/event-branding.mp4" },
  { title: "Environmental graphics", text: "Wayfinding, wall graphics and photo moments that turn a hall into your space.", image: "/video/environmental-graphics.jpg", video: "/video/environmental-graphics.mp4" },
  { title: "Promotional collateral", text: "Standees, print and giveaways designed to match and made to last the day.", image: "/video/promotional-collateral.jpg", video: "/video/promotional-collateral.mp4" },
  { title: "Creative direction", text: "One eye on every touchpoint, so the brand looks right from the first post to the final bow.", image: "/video/creative-direction.jpg", video: "/video/creative-direction.mp4" },
];

export const HOME = {
  heroEyebrow: "Ideas, built live",
  heroHeading: "We build moments *brands live in.*",
  heroDescription: "Brand strategy meets sharp event execution. One team, from the first idea to the final spotlight.",
  heroTags: ["Live experiences", "Corporate events", "Exhibitions", "Branding", "Brand activation", "Digital marketing", "Production"],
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
  formatsHeading: "Find the right *event format.*",
  coreServices: ["Corporate events", "MICE solutions", "Brand experiences", "Award nights & gala dinners", "Exhibitions & trade shows", "Social experiences", "Hybrid & virtual events", "Sports & CSR events"],
  eventFormats: ["Corporate conferences", "Dealer meets", "Family Day & Annual Day", "Rewards & Recognition", "Christmas & Pongal celebrations", "Corporate offsite trips", "Product launch events"],
  featuredHeading: "Built to shine in the real world.",
  whyHeading: "One clear path from idea to applause.",
  whyItems: STEPS,
  storyIntro: "Creative Solutions for Unforgettable Experiences",
  brandingEyebrow: "Branding",
  brandingHeading: "Your brand, *everywhere* it matters.",
  brandingText: "We shape how people see, feel and remember your brand: on the stage, at the stall, across the showroom and out on the street.",
  brandingItems: BRANDING,
  ctaHeading: "Let’s make it unforgettable.",
  ctaText: "Have an idea in mind?",
  ctaButtonText: "Start a conversation",
};

export const ABOUT = {
  heading: "A childhood dream. *A calling found live.*",
  intro: "We found our purpose in the moment a client said: “This worked because you made an impact.”",
  body:
    "Every Brandbox story ends the same way: a room full of people, and one moment they can’t stop talking about.\n\n" +
    "Ours began with an entrepreneurial dream and years of hands-on work in brand promotion and live events. The joy on people’s faces, and the results it brought our clients, turned a job into a calling.\n\n" +
    "In 2022 that calling became Brandbox Ads & Events. We believe one simple thing: when our clients grow, we grow. So every stage, stall and street we take on gets big ideas, careful planning and our own hands.",
  imageUrl: "/portfolio/workday-unwind-stage.jpg",
  secondImageUrl: "/portfolio/btl-insta-pickup.jpg",
  mission: "Turn bold ideas into powerful campaigns and memorable experiences.",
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
    slug: "brand-activation",
    title: "Brand Activation",
    category: "BTL",
    short: "Our ONE ON ONE campaigns take your product right to where your customers are, with friendly promoters, demos and street-level outreach.",
    description: "Engage your customers with impactful on-ground activations and promotions.",
    points: ["One-on-One Campaigns", "Retail & Outdoor Activations", "Promotional Activities", "Consumer Engagement"],
    img: "/showcase/panel-btl.jpg",
    video: "/video/service-btl.mp4",
  },
  {
    slug: "digital-marketing",
    title: "Digital Marketing",
    category: "BRANDING",
    short: "Social media, content and online campaigns that keep your brand in front of people every day.",
    description: "Reach people where they scroll, with content and campaigns that carry your brand online.",
    points: ["Social Media Marketing", "Content & Reels", "Online Ad Campaigns", "Search Visibility"],
    img: "/showcase/digital-feed.jpg",
    video: "/video/service-digital.mp4",
  },
];
