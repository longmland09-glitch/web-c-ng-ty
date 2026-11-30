import type { MetadataRoute } from "next";
import { base, defaultLocale, locales } from "@/lib/i18n";
import { articles } from "@/lib/articles";

const siteUrl = process.env.SITE_URL || "https://web-c-ng-ty.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...locales.map((l) => ({ url: `${siteUrl}${base(l)}/`, changeFrequency: "monthly" as const, priority: l === defaultLocale ? 1 : 0.9 })),
    { url: `${siteUrl}/articles/`, changeFrequency: "weekly", priority: 0.7 },
    ...articles.map((a) => ({ url: `${siteUrl}${a.path}`, lastModified: a.modified, changeFrequency: "monthly" as const, priority: 0.7 })),
  ];
}
