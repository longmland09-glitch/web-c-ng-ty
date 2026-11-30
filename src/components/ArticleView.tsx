import { company } from "@/lib/data";
import type { Article, GuideBlock } from "@/lib/guide";
import { articles } from "@/lib/articles";
import { dictionaries } from "@/lib/i18n";
import { siteUrl } from "@/lib/seo";
import Footer from "./Footer";
import Header from "./Header";

const t = dictionaries["zh-tw"];

function Block({ b }: { b: GuideBlock }) {
  if ("h3" in b) return <h3>{b.h3}</h3>;
  if ("ul" in b)
    return (
      <ul>
        {b.ul.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
    );
  if ("ol" in b)
    return (
      <ol className="guide-steps">
        {b.ol.map(([h, p]) => (
          <li key={h}>
            <h3>{h}</h3>
            <p>{p}</p>
          </li>
        ))}
      </ol>
    );
  return <p>{b.p}</p>;
}

/** Traditional Chinese article page for search (SEO) and AI answer engines (GEO). */
export default function ArticleView({ a }: { a: Article }) {
  const url = `${siteUrl}${a.path}`;
  const related = articles.filter((x) => x.slug !== a.slug);
  const org = { "@id": `${siteUrl}/#org` };
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${url}#article`,
        headline: a.h1,
        description: a.description,
        inLanguage: "zh-Hant-TW",
        datePublished: a.published,
        dateModified: a.modified,
        mainEntityOfPage: url,
        image: `${siteUrl}/images/about-machines.webp`,
        author: org,
        publisher: org,
        about: a.keywords.slice(0, 6).map((name) => ({ "@type": "Thing", name })),
        keywords: a.keywords.join(", "),
      },
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        inLanguage: "zh-Hant-TW",
        mainEntity: a.faq.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "首頁", item: `${siteUrl}/` },
          { "@type": "ListItem", position: 2, name: "技術專欄", item: `${siteUrl}/articles/` },
          { "@type": "ListItem", position: 3, name: a.breadcrumb, item: url },
        ],
      },
      // the guide's table is the service overview; other articles' tables are not offers
      a.slug === "cnc-machining-kaohsiung" && a.table && {
        "@type": "OfferCatalog",
        "@id": `${url}#services`,
        name: a.table?.h2.replace(/^.、/, ""),
        provider: org,
        itemListElement: a.table?.rows.map(([cat, items]) => ({
          "@type": "Offer",
          itemOffered: { "@type": "Service", name: cat, description: items, provider: org, areaServed: "TW" },
        })),
      },
    ].filter(Boolean),
  };

  return (
    <>
      <Header locale="zh-tw" t={t} home="/" />
      <main id="main" className="guide">
        <article className="wrap guide-wrap">
          <nav className="crumbs" aria-label="麵包屑">
            <a href="/">首頁</a>
            <span aria-hidden="true">›</span>
            <a href="/articles/">技術專欄</a>
            <span aria-hidden="true">›</span>
            <span aria-current="page">{a.breadcrumb}</span>
          </nav>
          <header className="guide-head">
            <h1>{a.h1}</h1>
            <p className="guide-meta">
              {company.nameZh} · 更新於 <time dateTime={a.modified}>{a.modified}</time>
            </p>
          </header>

          <section className="guide-summary" aria-labelledby="summary-title">
            <h2 id="summary-title">重點摘要</h2>
            <ul>
              {a.summary.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </section>

          <nav className="guide-toc" aria-label="目錄">
            <h2>目錄</h2>
            <ol>
              {[...a.sections.map((s) => [s.id, s.h2]), ...(a.table ? [[a.table.id, a.table.h2]] : []), ["faq", a.faqTitle], ["contact", a.contact.h2]].map(([id, h]) => (
                <li key={id}>
                  <a href={`#${id}`}>{h}</a>
                </li>
              ))}
            </ol>
          </nav>

          {a.intro.map((p) => (
            <p key={p} className="guide-lead">
              {p}
            </p>
          ))}

          {a.sections.map((s) => (
            <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`}>
              <h2 id={`${s.id}-h`}>{s.h2}</h2>
              {s.blocks.map((b, i) => (
                <Block key={i} b={b} />
              ))}
            </section>
          ))}

          {a.table && (
          <section id={a.table!.id} aria-labelledby="overview-h">
            <h2 id="overview-h">{a.table!.h2}</h2>
            <div className="guide-table">
              <table>
                <thead>
                  <tr>
                    {a.table!.head.map((h) => (
                      <th key={h} scope="col">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {a.table!.rows.map(([k, v]) => (
                    <tr key={k}>
                      <th scope="row">{k}</th>
                      <td>{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
          )}

          <section id="faq" aria-labelledby="faq-h" className="guide-faq">
            <h2 id="faq-h">{a.faqTitle}</h2>
            {a.faq.map((f) => (
              <div key={f.q} className="faq-item">
                <h3>{f.q}</h3>
                <p>{f.a}</p>
              </div>
            ))}
          </section>

          <section id="contact" aria-labelledby="contact-h" className="guide-contact">
            <h2 id="contact-h">{a.contact.h2}</h2>
            {a.contact.body.map((p) => (
              <p key={p}>{p}</p>
            ))}
            <address>
              <strong>{company.nameZh}</strong>
              <dl>
                <div>
                  <dt>地址</dt>
                  <dd>{company.addressZh}</dd>
                </div>
                <div>
                  <dt>電話</dt>
                  <dd>
                    <a href="tel:+88677815377">{company.phoneLocal}</a>
                  </dd>
                </div>
                <div>
                  <dt>傳真</dt>
                  <dd>07-7818071</dd>
                </div>
                <div>
                  <dt>電子郵件</dt>
                  <dd>
                    <a href={`mailto:${company.email}`}>{company.email}</a>
                  </dd>
                </div>
                <div>
                  <dt>服務時間</dt>
                  <dd>週一至週五 08:00–18:00</dd>
                </div>
              </dl>
            </address>
            <a className="btn btn-primary" href="/#rfq">
              {a.contact.cta}
            </a>
          </section>
          <nav className="guide-related" aria-labelledby="related-h">
            <h2 id="related-h">延伸閱讀</h2>
            <ul>
              {related.map((x) => (
                <li key={x.slug}>
                  <a href={x.path}>{x.h1}</a>
                </li>
              ))}
            </ul>
          </nav>
        </article>
      </main>
      <Footer t={t} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
