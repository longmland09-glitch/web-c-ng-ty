import { company } from "@/lib/data";
import { guide, type GuideBlock } from "@/lib/guide";
import { dictionaries } from "@/lib/i18n";
import { siteUrl } from "@/lib/seo";
import Footer from "./Footer";
import Header from "./Header";

const t = dictionaries["zh-tw"];
const url = `${siteUrl}/${guide.slug}/`;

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

/** Long-form Traditional Chinese article for search (SEO) and AI answer engines (GEO). */
export default function Guide() {
  const org = { "@id": `${siteUrl}/#org` };
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${url}#article`,
        headline: guide.h1,
        description: guide.description,
        inLanguage: "zh-Hant-TW",
        datePublished: guide.published,
        dateModified: guide.modified,
        mainEntityOfPage: url,
        image: `${siteUrl}/images/about-machines.webp`,
        author: org,
        publisher: org,
        about: guide.table.rows.map(([name]) => ({ "@type": "Thing", name })),
        keywords: guide.keywords.join(", "),
      },
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        inLanguage: "zh-Hant-TW",
        mainEntity: guide.faq.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "首頁", item: `${siteUrl}/` },
          { "@type": "ListItem", position: 2, name: guide.breadcrumb, item: url },
        ],
      },
      {
        "@type": "OfferCatalog",
        "@id": `${url}#services`,
        name: guide.table.h2.replace(/^.、/, ""),
        provider: org,
        itemListElement: guide.table.rows.map(([cat, items]) => ({
          "@type": "Offer",
          itemOffered: { "@type": "Service", name: cat, description: items, provider: org, areaServed: "TW" },
        })),
      },
    ],
  };

  return (
    <>
      <Header locale="zh-tw" t={t} home="/" />
      <main id="main" className="guide">
        <article className="wrap guide-wrap">
          <nav className="crumbs" aria-label="麵包屑">
            <a href="/">首頁</a>
            <span aria-hidden="true">›</span>
            <span aria-current="page">{guide.breadcrumb}</span>
          </nav>
          <header className="guide-head">
            <h1>{guide.h1}</h1>
            <p className="guide-meta">
              {company.nameZh} · 更新於 <time dateTime={guide.modified}>{guide.modified}</time>
            </p>
          </header>

          <section className="guide-summary" aria-labelledby="summary-title">
            <h2 id="summary-title">重點摘要</h2>
            <ul>
              {guide.summary.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </section>

          <nav className="guide-toc" aria-label="目錄">
            <h2>目錄</h2>
            <ol>
              {[...guide.sections.map((s) => [s.id, s.h2]), [guide.table.id, guide.table.h2], ["faq", guide.faqTitle], ["contact", guide.contact.h2]].map(([id, h]) => (
                <li key={id}>
                  <a href={`#${id}`}>{h}</a>
                </li>
              ))}
            </ol>
          </nav>

          {guide.intro.map((p) => (
            <p key={p} className="guide-lead">
              {p}
            </p>
          ))}

          {guide.sections.map((s) => (
            <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`}>
              <h2 id={`${s.id}-h`}>{s.h2}</h2>
              {s.blocks.map((b, i) => (
                <Block key={i} b={b as GuideBlock} />
              ))}
            </section>
          ))}

          <section id={guide.table.id} aria-labelledby="overview-h">
            <h2 id="overview-h">{guide.table.h2}</h2>
            <div className="guide-table">
              <table>
                <thead>
                  <tr>
                    {guide.table.head.map((h) => (
                      <th key={h} scope="col">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {guide.table.rows.map(([a, b]) => (
                    <tr key={a}>
                      <th scope="row">{a}</th>
                      <td>{b}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section id="faq" aria-labelledby="faq-h" className="guide-faq">
            <h2 id="faq-h">{guide.faqTitle}</h2>
            {guide.faq.map((f) => (
              <div key={f.q} className="faq-item">
                <h3>{f.q}</h3>
                <p>{f.a}</p>
              </div>
            ))}
          </section>

          <section id="contact" aria-labelledby="contact-h" className="guide-contact">
            <h2 id="contact-h">{guide.contact.h2}</h2>
            {guide.contact.body.map((p) => (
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
              {guide.contact.cta}
            </a>
          </section>
        </article>
      </main>
      <Footer t={t} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
