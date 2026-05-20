import type { MetadataRoute } from "next";
import { getNewsPosts, getPages } from "@/lib/cms/queries";

function siteUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return "http://localhost:3000";
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const [pages, news] = await Promise.all([getPages(), getNewsPosts()]);
  const staticRoutes = ["", "/news", "/structure", "/feedback"];

  return [
    ...staticRoutes.map((path) => ({ url: `${base}${path}` })),
    ...pages.map((page) => ({ url: `${base}/${page.slugMn}` })),
    ...news.map((post) => ({ url: `${base}/news/${post.slugMn}` })),
  ];
}
