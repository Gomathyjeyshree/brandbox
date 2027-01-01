import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { connection } from "next/server";
import { db } from "@/lib/db";
import { checkDb } from "@/lib/db-check";
import { resolveSeo } from "@/lib/seo";
import type { ProjectCategory } from "@/generated/prisma/enums";

/**
 * GoDaddy gives the app its database only when it runs, not while it builds, so public pages are
 * rendered on request. The queries stay cached (see the "use cache" functions), so this costs little.
 */
async function atRequest<T>(read: () => Promise<T>): Promise<T> {
  await connection();
  try {
    return await read();
  } catch (e) {
    await checkDb();
    throw e;
  }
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

export const getSettings = () => atRequest(readSettings);
async function readSettings() {
  "use cache";
  cacheLife("hours");
  cacheTag(TAG.settings);
  return db.siteSettings.findUnique({
    where: { id: 1 },
    include: { socialLinks: { where: { published: true }, orderBy: { order: "asc" } } },
  });
}

export const getSeo = () => atRequest(readSeo);
async function readSeo() {
  "use cache";
  cacheLife("hours");
  cacheTag(TAG.seo);
  return resolveSeo(await db.seoSettings.findUnique({ where: { id: 1 } }), process.env.NEXT_PUBLIC_SITE_URL);
}

export const getHome = () => atRequest(readHome);
async function readHome() {
  "use cache";
  cacheLife("hours");
  cacheTag(TAG.home);
  return db.homeContent.findUnique({ where: { id: 1 } });
}

export const getAbout = () => atRequest(readAbout);
async function readAbout() {
  "use cache";
  cacheLife("hours");
  cacheTag(TAG.about);
  return db.aboutContent.findUnique({ where: { id: 1 } });
}

export const getServices = () => atRequest(readServices);
async function readServices() {
  "use cache";
  cacheLife("hours");
  cacheTag(TAG.services);
  return db.service.findMany({ where: { published: true }, orderBy: [{ order: "asc" }, { createdAt: "asc" }] });
}

const cover = { images: { orderBy: { order: "asc" as const }, take: 1 } };

export const getProjects = (category?: ProjectCategory) => atRequest(() => readProjects(category));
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

export const getFeaturedProjects = () => atRequest(readFeaturedProjects);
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

export const getProject = (slug: string) => atRequest(() => readProject(slug));
async function readProject(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(TAG.projects);
  return db.project.findFirst({
    where: { slug, published: true },
    include: { images: { orderBy: { order: "asc" } } },
  });
}

export const getRelatedProjects = (category: ProjectCategory, exceptSlug: string) => atRequest(() => readRelatedProjects(category, exceptSlug));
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

export const getClients = () => atRequest(readClients);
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
