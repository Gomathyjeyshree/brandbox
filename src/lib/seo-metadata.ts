import "server-only";
import type { Metadata } from "next";
import { getSeo } from "@/lib/data/public";
import { SEO_PAGES, type Seo, type SeoPageKey } from "@/lib/seo";

/** Full metadata for one URL. Titles are absolute: what the admin types is exactly what search engines get. */
export function buildMetadata(seo: Seo, p: { path: string; title: string; description: string; keywords: string; image?: string; noindex?: boolean; type?: "website" | "article" }): Metadata {
  const images = [p.image || seo.shareImage];
  const hidden = !seo.indexing || p.noindex;
  return {
    metadataBase: new URL(seo.siteUrl),
    title: { absolute: p.title },
    description: p.description,
    keywords: p.keywords,
    alternates: { canonical: p.path },
    robots: hidden ? { index: false, follow: seo.indexing } : { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
    openGraph: { type: p.type ?? "website", locale: "en_IN", siteName: seo.siteName, url: p.path, title: p.title, description: p.description, images },
    twitter: { card: "summary_large_image", title: p.title, description: p.description, images },
    verification: {
      google: seo.googleVerification || undefined,
      other: seo.bingVerification ? { "msvalidate.01": seo.bingVerification } : undefined,
    },
  };
}

export async function pageMetadata(key: SeoPageKey): Promise<Metadata> {
  const seo = await getSeo();
  return buildMetadata(seo, { path: SEO_PAGES.find((p) => p.key === key)!.path, ...seo.pages[key] });
}
