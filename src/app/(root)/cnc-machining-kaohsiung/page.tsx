import type { Metadata } from "next";
import Guide from "@/components/Guide";
import { guide } from "@/lib/guide";
import { siteUrl } from "@/lib/seo";

const path = `/${guide.slug}/`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: guide.title,
  description: guide.description,
  keywords: [...guide.keywords],
  alternates: { canonical: path, languages: { "zh-Hant-TW": path, "x-default": path } },
  openGraph: {
    type: "article",
    locale: "zh_TW",
    title: guide.title,
    description: guide.description,
    url: path,
    siteName: "芯淼國際 Xinmiao International",
    images: ["/images/about-machines.webp"],
    publishedTime: guide.published,
    modifiedTime: guide.modified,
  },
  robots: { index: true, follow: true, "max-snippet": -1, "max-image-preview": "large" },
};

export default function Page() {
  return <Guide />;
}
