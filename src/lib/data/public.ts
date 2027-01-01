import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { connection } from "next/server";
import { db } from "@/lib/db";
import { resolveSeo } from "@/lib/seo";
import { starter } from "@/lib/data/starter";
import type { ProjectCategory } from "@/generated/prisma/enums";

/**
 * GoDaddy gives the app its database only when it runs, not while it builds, so public pages are
 * rendered on request. The queries stay cached (see the "use cache" functions), so this costs little.
 */
async function atRequest<T>(read: () => Promise<T>, starterContent: T): Promise<T> {
  await connection();
  return (await imported()) ? read() : starterContent;
}

/** False until the database has its tables. Asked outside "use cache", so an import shows at once. */
let ready = false;
async function imported() {
  if (!ready) {
    try {
      await db.siteSettings.count();
      ready = true;
    } catch (e) {
      if ((e as { code?: string }).code !== "P2021") throw e; // P2021: the table does not exist
    }
  }
  return ready;
}

/** Cache tags. Admin mutations call updateTag() with these. */
export const TAG = {
  settings: "settings",
  home: "home",
  about: "about",
  services: "services",
  projects: "projects",
  clients: "clients",
  seo: "seo",
} as const;

export const getSettings = () => atRequest(readSettings, starter.settings);
async function readSettings() {
  "use cache";
  cacheLife("hours");
  cacheTag(TAG.settings);
  return db.siteSettings.findUnique({
    where: { id: 1 },
    include: { socialLinks: { where: { published: true }, orderBy: { order: "asc" } } },
  });
}

export const getSeo = () => atRequest(readSeo, resolveSeo(null, process.env.NEXT_PUBLIC_SITE_URL));
async function readSeo() {
  "use cache";
  cacheLife("hours");
  cacheTag(TAG.seo);
  return resolveSeo(await db.seoSettings.findUnique({ where: { id: 1 } }), process.env.NEXT_PUBLIC_SITE_URL);
}

export const getHome = () => atRequest(readHome, starter.home);
async function readHome() {
  "use cache";
  cacheLife("hours");
  cacheTag(TAG.home);
  return db.homeContent.findUnique({ where: { id: 1 } });
}

export const getAbout = () => atRequest(readAbout, starter.about);
async function readAbout() {
  "use cache";
  cacheLife("hours");
  cacheTag(TAG.about);
  return db.aboutContent.findUnique({ where: { id: 1 } });
}

export const getServices = () => atRequest(readServices, starter.services);
async function readServices() {
  "use cache";
  cacheLife("hours");
  cacheTag(TAG.services);
  return db.service.findMany({ where: { published: true }, orderBy: [{ order: "asc" }, { createdAt: "asc" }] });
}

const cover = { images: { orderBy: { order: "asc" as const }, take: 1 } };

export const getProjects = (category?: ProjectCategory) => atRequest(() => readProjects(category), []);
async function readProjects(category?: ProjectCategory) {
  "use cache";
  cacheLife("hours");
  cacheTag(TAG.projects);
  return db.project.findMany({
    where: { published: true, ...(category ? { category } : {}) },
    orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    include: { ...cover, _count: { select: { images: true } } },
  });
}

export const getFeaturedProjects = () => atRequest(readFeaturedProjects, []);
async function readFeaturedProjects() {
  "use cache";
  cacheLife("hours");
  cacheTag(TAG.projects);
  return db.project.findMany({
    where: { published: true, featured: true },
    orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    include: cover,
    take: 12,
  });
}

export const getProject = (slug: string) => atRequest(() => readProject(slug), null);
async function readProject(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(TAG.projects);
  return db.project.findFirst({
    where: { slug, published: true },
    include: { images: { orderBy: { order: "asc" } } },
  });
}

export const getRelatedProjects = (category: ProjectCategory, exceptSlug: string) => atRequest(() => readRelatedProjects(category, exceptSlug), []);
async function readRelatedProjects(category: ProjectCategory, exceptSlug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(TAG.projects);
  return db.project.findMany({
    where: { published: true, category, NOT: { slug: exceptSlug } },
    orderBy: [{ order: "asc" }],
    include: cover,
    take: 3,
  });
}

export const getClients = () => atRequest(readClients, starter.clients);
async function readClients() {
  "use cache";
  cacheLife("hours");
  cacheTag(TAG.clients);
  return db.client.findMany({ where: { published: true }, orderBy: [{ order: "asc" }, { createdAt: "asc" }] });
}

/** Copyright year for the footer, cached so pages can still be prerendered. */
export async function currentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}
