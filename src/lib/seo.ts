import type { Metadata } from "next";
import type { Locale } from "./i18n";
import { base, dictionaries, htmlLang, locales } from "./i18n";
import { banners } from "./data";

/** Set SITE_URL on the host (e.g. https://www.xinmiao.com.tw) for absolute canonical URLs. */
export const siteUrl = process.env.SITE_URL || "https://web-c-ng-ty.vercel.app";

export function pageMetadata(locale: Locale): Metadata {
  const t = dictionaries[locale];
  const languages: Record<string, string> = {};
  for (const l of locales) languages[htmlLang[l]] = base(l) + "/";
  languages["x-default"] = "/";
  return {
    metadataBase: new URL(siteUrl),
    title: t.meta.title,
    description: t.meta.description,
    alternates: { canonical: base(locale) + "/", languages },
    openGraph: { type: "website", title: t.meta.title, description: t.meta.description, url: base(locale) + "/", images: [banners.equipment] },
  };
}

/** Metadata for a Traditional Chinese article page. */
export function articleMetadata(a: import("./guide").Article): Metadata {
  return {
    metadataBase: new URL(siteUrl),
    title: a.title,
    description: a.description,
    keywords: a.keywords,
    alternates: { canonical: a.path, languages: { "zh-Hant-TW": a.path, "x-default": a.path } },
    openGraph: {
      type: "article",
      locale: "zh_TW",
      title: a.title,
      description: a.description,
      url: a.path,
      siteName: "芯淼國際 Xinmiao International",
      images: ["/images/about-machines.webp"],
      publishedTime: a.published,
      modifiedTime: a.modified,
    },
    robots: { index: true, follow: true, "max-snippet": -1, "max-image-preview": "large" },
  };
}
