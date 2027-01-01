// One-off: puts the client's own photos and films (public/gallery, public/reels) on the services, About page, brand
// touchpoints and projects. Projects already there stay in the dashboard; the new ones come first. Safe to run again.
import "dotenv/config";
import sharp from "sharp";
import { dbAdapter } from "../src/lib/db-adapter";
import { PrismaClient } from "../src/generated/prisma/client";
import type { ProjectCategory } from "../src/generated/prisma/enums";

const db = new PrismaClient({ adapter: dbAdapter() });

for (const [slug, reel] of [["event-planning", "events"], ["branding", "branding"], ["exhibitions", "exhibitions"], ["brand-activation", "activation"]])
  await db.service.update({ where: { slug }, data: { imageUrl: `/reels/${reel}.jpg`, videoUrl: `/reels/${reel}.mp4`, imagePublicId: null, videoPublicId: null } });

await db.aboutContent.update({ where: { id: 1 }, data: { imageUrl: "/gallery/about-stage-wide.jpg", secondImageUrl: "/gallery/about-stage-tall.jpg" } });

const home = await db.homeContent.findUniqueOrThrow({ where: { id: 1 } });
const brandingItems = (home.brandingItems as { title: string; text: string; image: string; video?: string }[]).map((it) => {
  const name = it.video?.match(/^\/(?:video|reels)\/(campaign-identity|event-branding|environmental-graphics|promotional-collateral|creative-direction)\.mp4$/)?.[1];
  return name ? { ...it, image: `/reels/${name}.jpg`, video: `/reels/${name}.mp4` } : it;
});
await db.homeContent.update({ where: { id: 1 }, data: { heroMediaUrl: "/gallery/ev-mufg-dance.jpg", heroMediaType: "IMAGE", heroPosterUrl: null, brandingItems } });

type P = { slug: string; title: string; client: string | null; category: ProjectCategory; text: string; photos: string[]; featured?: boolean };
const E = "EVENTS", X = "EXHIBITIONS", B = "BRANDING", A = "BTL";
// Mixed on purpose: the About banner shows the first 18 covers
const NEW: P[] = [
  { slug: "mufg-annual-celebration", title: "MUFG celebration night", client: "MUFG", category: E, text: "Star-framed stage, LED wall and lighting for an evening of performances and team photos.", photos: ["ev-mufg-dance", "ev-mufg-awards", "ev-mufg-hall", "ev-mufg-lights"], featured: true },
  { slug: "3m-stall", title: "3M stall", client: "3M", category: X, text: "Exhibition stall with a lit canopy, product counters and display walls.", photos: ["st-3m"], featured: true },
  { slug: "crocs-store-branding", title: "Crocs store branding", client: "Crocs", category: B, text: "Store front sign, counter graphics and wall lettering for a store opening.", photos: ["br-crocs-facade", "br-crocs-counter", "br-crocs-counter-side", "br-crocs-checkout"], featured: true },
  { slug: "kirloskar-future-power-conclave", title: "Kirloskar Future Power Conclave 2025", client: "Kirloskar", category: E, text: "Curved LED stage, scenic panels and lighting for a one-day conclave.", photos: ["ev-kirloskar-wide", "ev-kirloskar-stage", "ev-kirloskar-purple"], featured: true },
  { slug: "prince-jewellery-walking-boards", title: "Prince Jewellery walking boards", client: "Prince Jewellery", category: A, text: "Board walkers carrying the offer through busy shopping streets in Chennai.", photos: ["act-prince-boards", "act-prince-boards-street"], featured: true },
  { slug: "elcon-tenco-stalls", title: "Elcon and Tenco stalls", client: "Elcon · Tenco", category: X, text: "Two neighbouring exhibition stalls with lit arches, counters and product displays.", photos: ["st-elcon", "st-tenco"], featured: true },
  { slug: "snowflake-events", title: "Snowflake BUILD and Data, Who?", client: "Snowflake", category: E, text: "Wide-screen stages, hall branding and a lit photo booth for a technology audience.", photos: ["ev-snowflake-audience", "ev-snowflake-hall", "ev-snowflake-build-hall", "ev-snowflake-build-booth"], featured: true },
  { slug: "taco-bell-mobile-van", title: "Taco Bell mobile van campaign", client: "Taco Bell", category: A, text: "Branded vans announcing a new outlet on OMR, Chennai.", photos: ["act-taco-bell-van", "act-taco-bell-street", "act-taco-bell-highway"], featured: true },
  { slug: "crif-ace-gala", title: "CRIF ACE Gala 2024", client: "CRIF", category: E, text: "Open-air gala stage with a ring arch, truss lighting and a red carpet.", photos: ["ev-crif-gala", "ev-crif-gala-wide"], featured: true },
  { slug: "holard-stall", title: "Holard stall", client: "Holard", category: X, text: "Symmetrical stall with lit display cases and product shelves.", photos: ["st-holard"], featured: true },
  { slug: "viveks-store-branding", title: "Viveks store branding", client: "Viveks", category: B, text: "Large-format fascia and building graphics for a retail showroom.", photos: ["br-viveks-facade", "br-viveks-building"], featured: true },
  { slug: "baazar-festive-meet", title: "Style Baazar and Express Baazar festive meet", client: "Style Baazar · Express Baazar", category: E, text: "Multi-panel festive stage with LED screens and stepped platforms.", photos: ["ev-baazar-festive-meet"], featured: true },
  { slug: "ultimate-table-tennis", title: "Ultimate Table Tennis promoters", client: "Ultimate Table Tennis", category: A, text: "Event hosts and promoters at the league's fan zone.", photos: ["act-utt-team"] },
  { slug: "essrl-stall", title: "Essrl stall", client: "Essrl", category: X, text: "Blue and white stall with lit branding, product panels and a welcome counter.", photos: ["st-essrl"] },
  { slug: "iac-bollywood-night", title: "IAC Bollywood Night family day", client: "IAC", category: E, text: "Outdoor film-themed stage for a company family day.", photos: ["ev-bollywood-night", "ev-bollywood-lights"] },
  { slug: "campa-bison-stall", title: "Campa Bison outdoor stall", client: "Campa", category: X, text: "Bold outdoor sampling stall with branded standees.", photos: ["st-campa-bison"] },
  { slug: "dalmia-tech-expert-conclave", title: "Dalmia Cement Tech Expert Conclave", client: "Dalmia Cement", category: E, text: "Panel-discussion stage with angled wings and an LED backdrop.", photos: ["ev-dalmia-stage", "ev-dalmia-hall"] },
  { slug: "madhavaram-walking-boards", title: "Madhavaram homes walking boards", client: null, category: A, text: "Walking boards for a residential launch offer.", photos: ["act-madhavaram-boards", "act-madhavaram-boards-close"] },
  { slug: "best-of-ada-india", title: "The Best of ADA India", client: null, category: E, text: "Wide LED stage, session hall and photo booth for a medical conference.", photos: ["ev-ada-stage", "ev-ada-hall", "ev-ada-photo-booth"] },
  { slug: "hpl-stall", title: "HPL Electric & Power stall", client: "HPL", category: X, text: "Long-front stall with lit fascia and open product zones.", photos: ["st-hpl"] },
  { slug: "tricolite-stall", title: "Tricolite stall", client: "Tricolite", category: X, text: "Open stall with a panel display, counter and lit fascia.", photos: ["st-tricolite"] },
  { slug: "u-flex-stall", title: "U-Flex Wires & Cables stall", client: "U-Flex", category: X, text: "Red and white stall with lit product shelves.", photos: ["st-u-flex"] },
  { slug: "remedies-stall", title: "Remedies Earthing Systems stall", client: "Remedies", category: X, text: "Corner stall with product walls and a branded counter.", photos: ["st-remedies"] },
  { slug: "dr-reddys-stall", title: "Dr. Reddy's stall", client: "Dr. Reddy's", category: X, text: "Medical conference stall with lit brand panels.", photos: ["st-dr-reddys"] },
  { slug: "schneider-innovation-day", title: "Schneider Electric Innovation Day 2025", client: "Schneider Electric", category: E, text: "Green-lit stage and LED content for the Hyderabad edition.", photos: ["ev-schneider-innovation-day"] },
  { slug: "accenture-red-carpet", title: "Accenture campus hires red carpet event", client: "Accenture", category: E, text: "Welcome stage and screen for new joiners.", photos: ["ev-accenture-red-carpet"] },
  { slug: "university-of-melbourne-seminar", title: "University of Melbourne seminar", client: "University of Melbourne", category: E, text: "Seminar stage with scenic panels and a presentation screen.", photos: ["ev-melbourne-seminar"] },
  { slug: "volvo-25-and-beyond", title: "Volvo 25 & Beyond", client: "Volvo", category: E, text: "Outdoor evening stage with a curved screen.", photos: ["ev-volvo-25"] },
  { slug: "harro-hofliger-evening", title: "Harro Höfliger evening", client: "Harro Höfliger", category: E, text: "Banquet evening with stage, screen and blue wash lighting.", photos: ["ev-harro-hofliger"] },
  { slug: "hp-technovision", title: "HP Technovision", client: "HP", category: E, text: "Stage and side panels for a technology session.", photos: ["ev-hp-technovision"] },
  { slug: "santa-mansion-christmas", title: "Santa Mansion Christmas show", client: null, category: E, text: "A Christmas house set with live bands in a mall.", photos: ["ev-christmas-band", "ev-christmas-singer"] },
  { slug: "stage-and-concert-setups", title: "Stage and concert setups", client: null, category: E, text: "Truss, lighting, screens and seating, from empty hall to show-ready.", photos: ["ev-led-stage", "ev-concert-hall", "ev-rigging"] },
  { slug: "kajaria-vitronite", title: "Kajaria Vitronite displays", client: "Kajaria", category: B, text: "Showroom wall, product display and outdoor boards for a slab range.", photos: ["br-kajaria-vitronite-wall", "br-kajaria-vitronite-slabs", "br-kajaria-vitronite-outdoor", "br-kajaria-vitronite-pillar"] },
  { slug: "provident-site-branding", title: "Provident Kenworth site branding", client: "Provident", category: B, text: "Hoardings and site-wall graphics for a housing project.", photos: ["br-provident-hoarding", "br-provident-wall", "br-site-hoardings"] },
  { slug: "tata-value-homes-offer", title: "Tata Value Homes offer launch", client: "Tata Value Homes", category: A, text: "Backdrop, stage and standees for a festive housing offer.", photos: ["act-tata-backdrop", "act-tata-backdrop-side", "ev-tata-corner"] },
  { slug: "polycab-infra-safety", title: "Polycab Infra Safety registration", client: "Polycab", category: A, text: "Registration desk and event hosts.", photos: ["act-polycab-desk"] },
  { slug: "promoters-and-demos", title: "Promoters, kiosks and demos", client: null, category: A, text: "Trained promoters and kiosks for food, retail, banking and property brands.", photos: ["act-milkshake-kiosk", "act-campa-team", "act-indusind-promo", "act-reebok-store", "act-timeless-homes-team", "st-home-fest-desk"] },
];
/** More photos of projects that were already there; the first becomes the cover. */
const MORE: Record<string, string[]> = {
  "karur-vysya-bank-stall": ["st-kvb-front", "st-kvb-square", "st-kvb-centre", "st-kvb-angle", "st-kvb-corner", "st-kvb-side", "st-kvb-open-side"],
  "kajaria-eternity-showroom": ["br-eternity-facade", "br-eternity-letters"],
  "uni-terra-kajaria-interiors": ["br-uni-terra", "br-kajaria-screen", "br-kajaria-studio"],
  "brides-of-india": ["ev-brides-stage", "ev-brides-audience", "ev-brides-screening", "ev-brides-standee", "ev-brides-standee-outdoor"],
  "malabar-express-avenue": ["br-malabar-bridge", "br-malabar-bridge-close", "br-malabar-tower-close", "br-malabar-tower", "br-malabar-arch", "br-malabar-mall", "br-malabar-escalators", "br-malabar-atrium", "ev-malabar-opening", "ev-malabar-entrance", "ev-malabar-csr"],
};

const images = (photos: string[], alt: string) =>
  Promise.all(photos.map(async (f, order) => {
    const { width, height, size } = await sharp(`public/gallery/${f}.jpg`).metadata();
    return { url: `/gallery/${f}.jpg`, alt: photos.length > 1 ? `${alt}, photo ${order + 1}` : alt, width, height, bytes: size ?? null, order };
  }));

// First run only: make room in front of the projects already there
if (!(await db.project.findUnique({ where: { slug: NEW[0].slug } }))) await db.project.updateMany({ data: { order: { increment: NEW.length }, featured: false } });
for (const [order, p] of NEW.entries()) {
  const data = { title: p.title, client: p.client, category: p.category, description: p.text, featured: !!p.featured, order };
  await db.project.upsert({ where: { slug: p.slug }, update: {}, create: { slug: p.slug, ...data, images: { create: await images(p.photos, p.title) } } });
}
for (const [slug, photos] of Object.entries(MORE)) {
  const p = await db.project.findUnique({ where: { slug }, include: { images: true } });
  if (!p || p.images.some((i) => i.url === `/gallery/${photos[0]}.jpg`)) continue;
  await db.projectImage.updateMany({ where: { projectId: p.id }, data: { order: { increment: photos.length } } });
  await db.projectImage.createMany({ data: (await images(photos, p.title)).map((i) => ({ ...i, projectId: p.id })) });
}
await db.project.updateMany({ where: { slug: "malabar-express-avenue" }, data: { title: "Malabar Gold & Diamonds branding" } });

await db.seoSettings.updateMany({ where: { shareImageUrl: "/ai/hero-show.jpg" }, data: { shareImageUrl: "/gallery/ev-mufg-dance.jpg", shareImagePublicId: null } });

const used = new Set([...NEW.flatMap((p) => p.photos), ...Object.values(MORE).flat()]);
console.log(`Projects: ${await db.project.count()}, project photos: ${await db.projectImage.count()}, new photos placed: ${used.size}`);
await db.$disconnect();
