import type { MetadataRoute } from "next";
import { base, defaultLocale, locales } from "@/lib/i18n";

const siteUrl = process.env.SITE_URL || "https://web-c-ng-ty.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  return locales.map((l) => ({ url: `${siteUrl}${base(l)}/`, changeFrequency: "monthly", priority: l === defaultLocale ? 1 : 0.9 }));
}
