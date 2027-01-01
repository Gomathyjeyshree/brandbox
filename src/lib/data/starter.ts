import "server-only";
import { ABOUT, CLIENTS, HOME, SERVICES, SETTINGS } from "../../../prisma/content";

/** Site copy from the repository, shown until the database has been imported. Same rows as prisma/seed.ts would create. */
const date = new Date("2027-01-01T00:00:00Z");
const row = { createdAt: date, updatedAt: date };

export const starter = {
  settings: { id: 1, contactPerson: "Dinesh Kumar", showPortfolio: false, updatedAt: date, ...SETTINGS, socialLinks: [] },
  home: { id: 1, updatedAt: date, ...HOME },
  about: { id: 1, updatedAt: date, ...ABOUT },
  services: SERVICES.map((s, order) => ({ id: s.slug, slug: s.slug, title: s.title, category: s.category, shortDescription: s.short, description: s.description, points: s.points, imageUrl: s.img, imagePublicId: null, videoUrl: s.video, videoPublicId: null, order, published: true, ...row })),
  clients: CLIENTS.map(([name, file], order) => ({ id: file, name, logoUrl: `/clients/${file}.png`, logoPublicId: null, website: null, order, published: true, ...row })),
};
