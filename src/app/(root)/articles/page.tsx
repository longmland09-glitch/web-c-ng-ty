import type { Metadata } from "next";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { articles } from "@/lib/articles";
import { dictionaries } from "@/lib/i18n";
import { siteUrl } from "@/lib/seo";

const title = "技術專欄｜線切割、CNC 加工與治具設計知識｜芯淼國際";
const description = "芯淼國際技術專欄：線切割報價、IC／SMT 載具材料、真空吸盤設計、製程選擇與詢價資料準備等精密加工實務知識。";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  alternates: { canonical: "/articles/" },
  openGraph: { type: "website", locale: "zh_TW", title, description, url: "/articles/" },
};

export default function Page() {
  const t = dictionaries["zh-tw"];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: title,
    description,
    url: `${siteUrl}/articles/`,
    inLanguage: "zh-Hant-TW",
    hasPart: articles.map((a) => ({ "@type": "Article", headline: a.h1, url: `${siteUrl}${a.path}`, datePublished: a.published })),
  };
  return (
    <>
      <Header locale="zh-tw" t={t} home="/" />
      <main id="main" className="guide">
        <div className="wrap">
          <nav className="crumbs" aria-label="麵包屑">
            <a href="/">首頁</a>
            <span aria-hidden="true">›</span>
            <span aria-current="page">技術專欄</span>
          </nav>
          <header className="sec-head">
            <p className="eyebrow">KNOWLEDGE BASE</p>
            <h1 className="articles-h1">技術專欄</h1>
            <p>{description}</p>
          </header>
          <ul className="article-grid">
            {articles.map((a) => (
              <li key={a.slug}>
                <a className="article-card spot" href={a.path}>
                  <time dateTime={a.published}>{a.published}</time>
                  <h2>{a.h1}</h2>
                  <p>{a.description}</p>
                  <span className="article-more">閱讀全文 →</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </main>
      <Footer t={t} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
