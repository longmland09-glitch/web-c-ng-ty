import type { MetadataRoute } from "next";

const siteUrl = process.env.SITE_URL || "https://web-c-ng-ty.vercel.app";

/** Search engines and AI answer engines (GEO) are all welcome; only the upload API is closed. */
const aiBots = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "PerplexityBot", "Google-Extended", "Applebot-Extended", "Bingbot"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: "/api/" }, ...aiBots.map((userAgent) => ({ userAgent, allow: "/", disallow: "/api/" }))],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
