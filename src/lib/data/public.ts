import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/lib/db";
import { resolveSeo } from "@/lib/seo";
import type { ProjectCategory } from "@/generated/prisma/enums";

/** Cache tags. Admin mutations call updateTag() with these. */
export const TAG = {
  settings: "settings",
  home: "home",
  about: "about",
  services: "services",
  projects: "projects",
  clients: "clients",
  events: "events",
  seo: "seo",
} as const;

export async function getSettings() {
  "use cache";
  cacheLife("hours");
  cacheTag(TAG.settings);
  return db.siteSettings.findUnique({
    where: { id: 1 },
    include: { socialLinks: { where: { published: true }, orderBy: { order: "asc" } } },
  });
}

export async function getSeo() {
  "use cache";
  cacheLife("hours");
  cacheTag(TAG.seo);
  return resolveSeo(await db.seoSettings.findUnique({ where: { id: 1 } }), process.env.NEXT_PUBLIC_SITE_URL);
}

export async function getHome() {
  "use cache";
  cacheLife("hours");
  cacheTag(TAG.home);
  return db.homeContent.findUnique({ where: { id: 1 } });
}

export async function getAbout() {
  "use cache";
  cacheLife("hours");
  cacheTag(TAG.about);
  return db.aboutContent.findUnique({ where: { id: 1 } });
}

export async function getServices() {
  "use cache";
  cacheLife("hours");
  cacheTag(TAG.services);
  return db.service.findMany({ where: { published: true }, orderBy: [{ order: "asc" }, { createdAt: "asc" }] });
}

const cover = { images: { orderBy: { order: "asc" as const }, take: 1 } };

export async function getProjects(category?: ProjectCategory) {
  "use cache";
  cacheLife("hours");
  cacheTag(TAG.projects);
  return db.project.findMany({
    where: { published: true, ...(category ? { category } : {}) },
    orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    include: { ...cover, _count: { select: { images: true } } },
  });
}

export async function getFeaturedProjects() {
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

export async function getProject(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(TAG.projects);
  return db.project.findFirst({
    where: { slug, published: true },
    include: { images: { orderBy: { order: "asc" } } },
  });
}

export async function getProjectSlugs() {
  "use cache";
  cacheLife("hours");
  cacheTag(TAG.projects);
  return db.project.findMany({ where: { published: true }, select: { slug: true } });
}

export async function getRelatedProjects(category: ProjectCategory, exceptSlug: string) {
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

export async function getClients() {
  "use cache";
  cacheLife("hours");
  cacheTag(TAG.clients);
  return db.client.findMany({ where: { published: true }, orderBy: [{ order: "asc" }, { createdAt: "asc" }] });
}

/** Published events from 120 days ago onwards, soonest first (recent past events are shown as completed). */
export async function getEvents() {
  "use cache";
  cacheLife("hours");
  cacheTag(TAG.events);
  const from = new Date(Date.now() - 120 * 86_400_000);
  from.setUTCHours(0, 0, 0, 0);
  return db.event.findMany({ where: { published: true, startsAt: { gte: from } }, orderBy: { startsAt: "asc" }, take: 80 });
}

/** Copyright year for the footer, cached so pages can still be prerendered. */
export async function currentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}
