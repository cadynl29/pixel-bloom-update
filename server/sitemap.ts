import { Request, Response } from "express";
import { getDb } from "./db";
import { sql } from "drizzle-orm";

const SITE_URL = "https://www.pixelbloomltd.com";
const TODAY = new Date().toISOString().split("T")[0];

interface SitemapURL {
  loc: string;
  lastmod?: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: number;
  images?: Array<{ loc: string; caption?: string; title?: string }>;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function buildSitemapXML(urls: SitemapURL[]): string {
  const urlEntries = urls
    .map((url) => {
      const imageEntries =
        url.images
          ?.map(
            (img) => `
    <image:image>
      <image:loc>${escapeXml(img.loc)}</image:loc>
      ${img.caption ? `<image:caption>${escapeXml(img.caption)}</image:caption>` : ""}
      ${img.title ? `<image:title>${escapeXml(img.title)}</image:title>` : ""}
    </image:image>`
          )
          .join("") ?? "";

      return `
  <url>
    <loc>${escapeXml(url.loc)}</loc>
    ${url.lastmod ? `<lastmod>${url.lastmod}</lastmod>` : ""}
    ${url.changefreq ? `<changefreq>${url.changefreq}</changefreq>` : ""}
    ${url.priority !== undefined ? `<priority>${url.priority.toFixed(1)}</priority>` : ""}
    ${imageEntries}
  </url>`;
    })
    .join("");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset
  xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
  xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urlEntries}
</urlset>`;
}

export async function generateSitemap(_req: Request, res: Response) {
  try {
    const urls: SitemapURL[] = [];

    // ── Static pages ─────────────────────────────────────────────────────────
    urls.push(
      { loc: `${SITE_URL}/`, changefreq: "weekly", priority: 1.0, lastmod: TODAY },
      { loc: `${SITE_URL}/about`, changefreq: "monthly", priority: 0.8, lastmod: TODAY },
      { loc: `${SITE_URL}/work`, changefreq: "weekly", priority: 0.9, lastmod: TODAY },
      { loc: `${SITE_URL}/services`, changefreq: "monthly", priority: 0.9, lastmod: TODAY },
      { loc: `${SITE_URL}/models`, changefreq: "weekly", priority: 0.7, lastmod: TODAY },
      { loc: `${SITE_URL}/blog`, changefreq: "daily", priority: 0.8, lastmod: TODAY },
      { loc: `${SITE_URL}/contact`, changefreq: "monthly", priority: 0.7, lastmod: TODAY },
      { loc: `${SITE_URL}/production-hub`, changefreq: "monthly", priority: 0.8, lastmod: TODAY },
      { loc: `${SITE_URL}/strategy`, changefreq: "monthly", priority: 0.7, lastmod: TODAY },
      { loc: `${SITE_URL}/booking`, changefreq: "monthly", priority: 0.6, lastmod: TODAY }
    );

    const db = await getDb();
    if (!db) {
      const xml = buildSitemapXML(urls);
      res.set({ "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" });
      return res.send(xml);
    }

    // ── Portfolio items ───────────────────────────────────────────────────────
    try {
      const portfolioRows = await db.execute(
        sql`SELECT id, title, description, image, updated_at FROM portfolio ORDER BY sort_order ASC, created_at DESC`
      );
      const portfolioItems = (portfolioRows as any[])[0] as any[];
      for (const item of portfolioItems) {
        const images: SitemapURL["images"] = [];
        if (item.image) {
          images.push({
            loc: item.image,
            caption: item.description?.substring(0, 100) || item.title,
            title: `${item.title} - Pixel Bloom Portfolio`,
          });
        }
        urls.push({
          loc: `${SITE_URL}/work/${item.id}`,
          lastmod: item.updated_at ? new Date(item.updated_at).toISOString().split("T")[0] : TODAY,
          changefreq: "monthly",
          priority: 0.7,
          images: images.length > 0 ? images : undefined,
        });
      }
    } catch {
      // Portfolio table query failed
    }

    // ── Blog posts ────────────────────────────────────────────────────────────
    try {
      const blogRows = await db.execute(
        sql`SELECT id, slug, title, excerpt, image, published_at, updated_at FROM blog WHERE published = 1 ORDER BY published_at DESC`
      );
      const blogPosts = (blogRows as any[])[0] as any[];
      for (const post of blogPosts) {
        const images: SitemapURL["images"] = [];
        if (post.image) {
          images.push({
            loc: post.image,
            caption: post.excerpt?.substring(0, 100) || post.title,
            title: `${post.title} - Pixel Bloom Blog`,
          });
        }
        const slug = post.slug || post.id;
        urls.push({
          loc: `${SITE_URL}/blog/${slug}`,
          lastmod: post.updated_at
            ? new Date(post.updated_at).toISOString().split("T")[0]
            : post.published_at
            ? new Date(post.published_at).toISOString().split("T")[0]
            : TODAY,
          changefreq: "monthly",
          priority: 0.6,
          images: images.length > 0 ? images : undefined,
        });
      }
    } catch {
      // Blog table query failed
    }

    // ── Models ────────────────────────────────────────────────────────────────
    try {
      const modelRows = await db.execute(
        sql`SELECT id, name, bio, profile_image, updated_at FROM models WHERE active = 1 ORDER BY sort_order ASC`
      );
      const models = (modelRows as any[])[0] as any[];
      for (const model of models) {
        const images: SitemapURL["images"] = [];
        if (model.profile_image) {
          images.push({
            loc: model.profile_image,
            caption: `${model.name} - Professional Model at Pixel Bloom Ghana`,
            title: `${model.name} Model Profile - Pixel Bloom`,
          });
        }
        urls.push({
          loc: `${SITE_URL}/models/${model.id}`,
          lastmod: model.updated_at ? new Date(model.updated_at).toISOString().split("T")[0] : TODAY,
          changefreq: "monthly",
          priority: 0.5,
          images: images.length > 0 ? images : undefined,
        });
      }
    } catch {
      // Models table query failed
    }

    // ── Services ──────────────────────────────────────────────────────────────
    try {
      const serviceRows = await db.execute(
        sql`SELECT id, slug, title, updated_at FROM services WHERE active = 1`
      );
      const services = (serviceRows as any[])[0] as any[];
      for (const service of services) {
        const slug = service.slug || service.id;
        const serviceTitle = service.title || service.name;
        urls.push({
          loc: `${SITE_URL}/services/${slug}`,
          lastmod: service.updated_at ? new Date(service.updated_at).toISOString().split("T")[0] : TODAY,
          changefreq: "monthly",
          priority: 0.6,
        });
      }
    } catch {
      // Services table query failed
    }

    const xml = buildSitemapXML(urls);
    res.set({
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    });
    res.send(xml);
  } catch (error) {
    console.error("[Sitemap] Error generating sitemap:", error);
    res.status(500).send("Error generating sitemap");
  }
}
