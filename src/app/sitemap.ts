import type { MetadataRoute } from "next";
import { base, defaultLocale, locales } from "@/lib/i18n";
import { guide } from "@/lib/guide";

const siteUrl = process.env.SITE_URL || "https://web-c-ng-ty.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...locales.map((l) => ({ url: `${siteUrl}${base(l)}/`, changeFrequency: "monthly" as const, priority: l === defaultLocale ? 1 : 0.9 })),
    { url: `${siteUrl}/${guide.slug}/`, lastModified: guide.modified, changeFrequency: "monthly", priority: 0.8 },
  ];
}
