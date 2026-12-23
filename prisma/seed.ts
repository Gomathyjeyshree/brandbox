/**
 * Seeds the database: site copy from prisma/content.ts, projects and clients from the BrandBox portfolio PDF.
 * Safe to re-run: singletons are upserted, lists are only created when empty.
 */
import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, type ProjectCategory } from "../src/generated/prisma/client";
import { ABOUT, EVENTS, HOME, SERVICES, SETTINGS } from "./content";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
const P = (f: string) => `/portfolio/${f}.jpg`;

type Seed = { slug: string; title: string; cat: ProjectCategory; client?: string; desc: string; imgs: string[]; featured?: boolean };
const projects: Seed[] = [
  { slug: "workday-unwind-26", title: "Workday unWinD'26", cat: "EVENTS", client: "Workday", featured: true, imgs: ["workday-unwind-stage"], desc: "Stage for Workday's unWinD'26 evening: an LED backdrop with masquerade artwork, matching side panels, moving-head lighting on truss and a lit stage edge." },
  { slug: "colgate-ballroom-event", title: "Colgate ballroom event", cat: "EVENTS", client: "Colgate", imgs: ["colgate-ballroom-1", "colgate-ballroom-2"], desc: "Ballroom set-up with a branded curved stage, LED screens and theatre seating for a large audience." },
  { slug: "tata-motors-shell-gala", title: "Tata Motors and Shell gala", cat: "EVENTS", client: "Tata Motors · Shell", featured: true, imgs: ["tata-motors-shell-gala"], desc: "Gala stage with backlit panels, twin podiums and banquet seating, plus a branded walk-through with inspiration panels." },
  { slug: "leap-conference", title: "LEAP conference", cat: "EVENTS", client: "LEAP", imgs: ["leap-conference"], desc: "Conference stage with an LED backdrop, lit side panels with event artwork and a podium for speakers." },
  { slug: "soft-suave-13-years", title: "Soft Suave 13 years celebration", cat: "EVENTS", client: "Soft Suave", imgs: ["soft-suave-13-years"], desc: "Anniversary stage with branded backdrop panels, overhead truss lighting and stage sound." },
  { slug: "live-band-night", title: "Live band night", cat: "EVENTS", featured: true, imgs: ["live-band-night"], desc: "Truss stage with a starlight backdrop, beam lighting effects and full sound for a live band performance." },
  { slug: "property-expo-hall", title: "Property expo hall", cat: "EVENTS", imgs: ["property-expo-hall"], desc: "Expo hall set-up with city-wise project panels, consultation tables and draped seating." },
  { slug: "psg-international-stone", title: "PSG International Stone stall", cat: "EXHIBITIONS", client: "PSG International Stone", featured: true, imgs: ["psg-stall-front", "psg-stall-corner"], desc: "Corner exhibition stall with an illuminated fascia, stone sample display walls, a reception counter and a seating area." },
  { slug: "praj-stall", title: "Praj stall", cat: "EXHIBITIONS", client: "Praj", imgs: ["praj-stall"], desc: "Exhibition stall with curved end walls, printed information panels, a mascot cut-out and a meeting table." },
  { slug: "shruti-stall", title: "Shruti stall", cat: "EXHIBITIONS", client: "Shruti", featured: true, imgs: ["shruti-stall"], desc: "Wood-finish stall with LED edge lighting, panel samples, brand signage and a lit reception counter." },
  { slug: "karur-vysya-bank-stall", title: "Karur Vysya Bank stall", cat: "EXHIBITIONS", client: "Karur Vysya Bank", imgs: ["kvb-stall"], desc: "Stall in the bank's green and yellow colours with an arched frame, branded counter and seating." },
  { slug: "beadco-sovitec-stall", title: "BeadCo by Sovitec stall", cat: "EXHIBITIONS", client: "Sovitec", imgs: ["beadco-stall"], desc: "Compact stall with a raised 3D logo fascia, backlit product posters and a curved reception counter." },
  { slug: "mall-activations", title: "Mall activations", cat: "BTL", featured: true, imgs: ["btl-mall-kiosk", "btl-car-display", "btl-insta-pickup", "btl-qr-stand"], desc: "In-mall activations: a property enquiry kiosk, a car display with a promoter, a ride experience zone and a QR engagement stand." },
  { slug: "retail-promotions", title: "Retail and street promotions", cat: "BTL", imgs: ["btl-value-month", "btl-whiskas", "btl-street-promoters", "btl-newspaper", "btl-car-sampling"], desc: "One-on-one promotions with uniformed promoters: in-store desks, product sampling, newspaper inserts and street-level outreach." },
  { slug: "south-india-home-fest", title: "South India Home Fest campaign", cat: "BTL", client: "Provident", imgs: ["home-fest-vans", "home-fest-walking-boards"], desc: "Branded van campaign and walking-board promoters announcing the South India Home Fest." },
  { slug: "kajaria-eternity-showroom", title: "Kajaria Eternity showroom", cat: "BRANDING", client: "Kajaria", featured: true, imgs: ["kajaria-eternity-facade"], desc: "Full showroom facade signage for Uni Terra, The Ultima, Kajaria Eternity and Kerovit in English and Tamil, with flags and welcome standees." },
  { slug: "uni-terra-kajaria-interiors", title: "Uni Terra and Kajaria interiors", cat: "BRANDING", client: "Kajaria", imgs: ["uni-terra-wall", "kajaria-feature-wall"], desc: "In-shop branding: a backlit Uni Terra logo wall and a Kajaria feature wall with a patterned lit panel." },
  { slug: "kajaria-dealer-branding", title: "Kajaria dealer branding", cat: "BRANDING", client: "Kajaria", imgs: ["kajaria-dealer-signage", "kajaria-prima-reception"], desc: "Glow-sign boards for an authorised Kajaria dealer and a 3D logo wall for a Kajaria Prima reception." },
  { slug: "novascape-banquet", title: "Novascape banquet", cat: "BRANDING", client: "Novascape", imgs: ["novascape-banquet"], desc: "Banquet branding with a colour-panel backdrop, draped ceiling and themed chair covers." },
  { slug: "vista-heights-letters", title: "I love Vista Heights", cat: "BRANDING", client: "Vista Heights", imgs: ["vista-heights-letters"], desc: "Illuminated 3D letters with a red heart for a residential project entrance." },
  { slug: "visala-agencies-pylon", title: "Visala Agencies pylon", cat: "BRANDING", client: "Visala Agencies", imgs: ["visala-pylon"], desc: "Roadside multi-brand pylon sign for a tiles and sanitaryware showroom." },
  { slug: "brides-of-india", title: "Brides of India", cat: "BRANDING", client: "Brides of India", featured: true, imgs: ["brides-of-india-standee", "brides-of-india-arch"], desc: "Arch-shaped backlit standee with a metal lattice base, and a floral entrance arch on a red carpet." },
  { slug: "malabar-express-avenue", title: "Malabar Gold & Diamonds bus shelter", cat: "BRANDING", client: "Malabar Gold & Diamonds", imgs: ["malabar-bus-shelter"], desc: "Bus-shelter branding announcing the Express Avenue store." },
  { slug: "sobha-palacia-hoardings", title: "Sobha Palacia site branding", cat: "BRANDING", client: "Sobha", imgs: ["sobha-palacia-hoardings"], desc: "Site hoardings and flags along a project boundary." },
  { slug: "yale-digital-safe", title: "Yale Digital Safe display", cat: "BRANDING", client: "Yale", imgs: ["yale-digital-safe"], desc: "Large-format window graphic for Yale digital safes." },
];

const clients = [
  ["Lubi", "lubi"], ["Malabar Gold & Diamonds", "malabar"], ["Karur Vysya Bank", "kvb"], ["Puravankara", "puravankara"], ["Provident", "provident"],
  ["Yale", "yale"], ["Tata Value Homes", "tata-value-homes"], ["Metro Brands", "metro-brands"], ["Kajaria", "kajaria"],
] as const;

async function main() {
  const email = process.env.SEED_ADMIN_EMAIL, password = process.env.SEED_ADMIN_PASSWORD;
  if (email && password) {
    const exists = await db.adminUser.findUnique({ where: { email } });
    if (!exists) {
      await db.adminUser.create({ data: { email, name: process.env.SEED_ADMIN_NAME || "Admin", role: "ADMIN", passwordHash: await bcrypt.hash(password, 12) } });
      console.log("Created admin", email);
    }
  }

  await db.siteSettings.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      contactPerson: "Dinesh Kumar",
      address: "#27, 49L, T.N.B.H, Thiruvalluvar Apartments, Ayapakkam, Chennai – 600 077",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=Thiruvalluvar+Apartments+Ayapakkam+Chennai+600077",
      mapsEmbedUrl: null,
      ...SETTINGS,
    },
  });

  await db.homeContent.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1, ...HOME },
  });

  await db.aboutContent.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1, ...ABOUT },
  });

  if ((await db.service.count()) === 0) {
    for (const [i, s] of SERVICES.entries())
      await db.service.create({ data: { slug: s.slug, title: s.title, category: s.category, shortDescription: s.short, description: s.description, points: s.points, imageUrl: s.img, videoUrl: s.video, order: i } });
  }

  if ((await db.event.count()) === 0) {
    for (const e of EVENTS)
      await db.event.create({ data: { slug: e.slug, title: e.title, category: e.category, startsAt: new Date(e.date + "T00:00:00Z"), timeLabel: e.timeLabel ?? null, venue: e.venue, description: e.description ?? "", imageUrl: e.imageUrl ?? null, featured: !!e.featured } });
  }

  if ((await db.project.count()) === 0) {
    for (const [i, p] of projects.entries())
      await db.project.create({
        data: {
          slug: p.slug, title: p.title, category: p.cat, client: p.client, description: p.desc, featured: !!p.featured, order: i,
          images: { create: p.imgs.map((f, j) => ({ url: P(f), alt: `${p.title}${p.imgs.length > 1 ? ` (${j + 1})` : ""}`, order: j })) },
        },
      });
  }

  if ((await db.client.count()) === 0) {
    for (const [i, [name, file]] of clients.entries()) await db.client.create({ data: { name, logoUrl: `/clients/${file}.png`, order: i } });
  }

  if ((await db.socialLink.count()) === 0) {
    // No social accounts are listed in the portfolio; add them from the admin panel.
  }
  console.log("Seed complete");
}

main().finally(() => db.$disconnect());
