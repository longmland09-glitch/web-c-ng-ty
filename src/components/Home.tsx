import type { Locale } from "@/lib/i18n";
import { dictionaries } from "@/lib/i18n";
import { company, history, machines } from "@/lib/data";
import Cases from "./Cases";
import Design3D from "./Design3D";
import Footer from "./Footer";
import Header from "./Header";
import Hero3D from "./Hero3D";
import Machinery from "./Machinery";
import RemoteImg from "./RemoteImg";
import RfqForm from "./RfqForm";
import Fx from "./fx/Fx";
import Backdrop from "./fx/Backdrop";
import ProcessBackdrop from "./fx/ProcessBackdrop";
import CopyButton from "./fx/CopyButton";
import ContactRail from "./ContactRail";
import { articles } from "@/lib/articles";

const photo = (id: string, i = 0) => machines.find((m) => m.id === id)!.photos[i].src;

export default function Home({ locale }: { locale: Locale }) {
  const t = dictionaries[locale];
  const tiles = [
    // photos that are not a machinery-card cover, so nothing repeats on the page
    { id: "wire", img: photo("wire", 3) },
    { id: "milling", img: photo("milling", 1) },
    { id: "drill", img: photo("drill", 1) },
    { id: "grinding", img: photo("grinding", 1) },
  ];

  return (
    <>
      <ProcessBackdrop />
      <Backdrop />
      <Header locale={locale} t={t} />
      <main id="main">
        {/* ───── Hero ───── */}
        <section className="hero" aria-labelledby="hero-title">
          <div className="wrap hero-grid">
            <div className="hero-copy">
              <p className="pill">
                <span className="pill-dot" aria-hidden="true" />
                {t.hero.kicker}
              </p>
              <h1 id="hero-title" data-reveal>
                <span>{t.hero.title1}</span>
                <span className="accent grad-text">{t.hero.title2}</span>
              </h1>
              <p className="lead">{t.hero.lead}</p>
              <div className="actions">
                <a className="btn btn-primary btn-star" href="#cases">
                  {t.hero.ctaProof}
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6" /></svg>
                </a>
                <a className="btn btn-ghost" href="#rfq">
                  {t.hero.cta}
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5M5 20h14" /></svg>
                </a>
              </div>
              <ul className="trust-bar">
                {t.ui.trust.map((x) => (
                  <li key={x}>
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5 9-10" /></svg>
                    {x}
                  </li>
                ))}
              </ul>
            </div>
            <Hero3D t={t.hero} />
          </div>
          <div className="wrap">
            <dl className="stats">
              <div>
                <dd className="grad-text" data-count="34">34</dd>
                <dt>{t.hero.stats.wire}</dt>
              </div>
              <div>
                <dd className="grad-text" data-count="27">27</dd>
                <dt>{t.hero.stats.mill}</dt>
              </div>
              <div>
                <dd className="grad-text" data-count="0.2" data-prefix="Ø" data-suffix=" mm">Ø0.2 mm</dd>
                <dt>{t.hero.stats.hole}</dt>
              </div>
              <div>
                <dd className="grad-text">{company.founded}</dd>
                <dt>{t.hero.stats.since}</dt>
              </div>
            </dl>
            <div className="marquee" aria-label={t.hero.brands}>
              <p className="marquee-label">{t.hero.brands}</p>
              <div className="marquee-track" aria-hidden="true">
                {[0, 1].map((k) => (
                  <ul key={k}>
                    {["Mitsubishi Electric", "Keyence", "Goanwin", "Dowell", "SY-CNC 晏陽", "River 歐群", "e-750", "e-1800"].map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                ))}
              </div>
              <p className="sr-only">Mitsubishi Electric, Keyence, Goanwin, Dowell, 晏陽, 歐群</p>
            </div>
          </div>
        </section>

        {/* ───── Case studies ───── */}
        <section id="cases" className="section" aria-labelledby="cases-title">
          <div className="wrap">
            <header className="sec-head">
              <p className="eyebrow">CASE STUDIES</p>
              <h2 id="cases-title">{t.cases.title}</h2>
              <p>{t.cases.intro}</p>
            </header>
            <Cases t={t.cases} captions={t.captions} />
          </div>
        </section>

        {/* ───── Machinery ───── */}
        <section id="machinery" className="section" aria-labelledby="mach-title">
          <div className="wrap">
            <header className="sec-head">
              <p className="eyebrow">EQUIPMENT CENTER</p>
              <h2 id="mach-title">{t.machinery.title}</h2>
              <p>{t.machinery.intro}</p>
            </header>
            <Machinery t={t.machinery} f={t.ui.filter} cases={t.cases} captions={t.captions} />
          </div>
        </section>

        {/* ───── Workshop: real photos and video ───── */}
        <section id="workshop" className="section" aria-labelledby="ws-title">
          <div className="wrap">
            <header className="sec-head">
              <p className="eyebrow">WORKSHOP · REAL PHOTOS</p>
              <h2 id="ws-title">{t.ui.workshop.title}</h2>
              <p>{t.ui.workshop.intro}</p>
            </header>
            <ul className="workshop">
              <li className="ws-video">
                <figure>
                  <video src="/videos/wire-edm.mp4" poster="/images/wire-edm-video-poster.webp" autoPlay muted loop playsInline preload="metadata" aria-label={t.ui.workshop.video} />
                  <figcaption>{t.ui.workshop.video}</figcaption>
                </figure>
              </li>
              <li>
                <figure>
                  <img src="/images/wire-edm-real.webp" alt={t.ui.workshop.photo} loading="lazy" decoding="async" width={844} height={1125} />
                  <figcaption>{t.ui.workshop.photo}</figcaption>
                </figure>
              </li>
              <li>
                <figure>
                  <img src="/images/vacuum-base-real.webp" alt={t.ui.workshop.part} loading="lazy" decoding="async" />
                  <figcaption>{t.ui.workshop.part}</figcaption>
                </figure>
              </li>
            </ul>
          </div>
        </section>

        {/* ───── 3D design ───── */}
        <section id="design3d" className="section design-section" aria-labelledby="d3-title">
          <div className="wrap">
            <header className="sec-head">
              <p className="eyebrow">3D DESIGN</p>
              <h2 id="d3-title">{t.design.title}</h2>
              <p>{t.design.intro}</p>
            </header>
            <Design3D t={t.design} />
          </div>
        </section>

        {/* ───── Capabilities ───── */}
        <section id="capabilities" className="section" aria-labelledby="cap-title">
          <div className="wrap">
            <header className="sec-head">
              <p className="eyebrow">CAPABILITIES</p>
              <h2 id="cap-title">{t.services.title}</h2>
              <p>{t.services.intro}</p>
            </header>
            <ul className="tiles">
              {tiles.map((tile) => (
                <li key={tile.id}>
                  <a href="#machinery" className="tile spot">
                    <RemoteImg src={tile.img} alt="" />
                    <span>{t.machinery.groups[tile.id]}</span>
                  </a>
                </li>
              ))}
            </ul>
            <ul className="services">
              {t.services.items.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
        </section>

        {/* ───── Process ───── */}
        <section id="process" className="section" aria-labelledby="proc-title">
          <div className="wrap">
            <header className="sec-head">
              <p className="eyebrow">SERVICE PROCESS</p>
              <h2 id="proc-title">{t.ui.process.title}</h2>
              <p>{t.ui.process.intro}</p>
            </header>
            <ol className="process" data-draw>
              {t.ui.process.steps.map(([title, text], i) => (
                <li key={title} className="spot">
                  <span className="process-no grad-text">{String(i + 1).padStart(2, "0")}</span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
            <a className="btn btn-primary process-cta" href="#rfq">
              {t.ui.process.cta}
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </a>
          </div>
        </section>

        {/* ───── RFQ ───── */}
        <section id="rfq" className="section rfq-section" aria-labelledby="rfq-title">
          <div className="wrap rfq-grid">
            <header className="sec-head rfq-head">
              <p className="eyebrow">RFQ · DRAWING UPLOAD</p>
              <h2 id="rfq-title">{t.rfq.title}</h2>
              <p>{t.rfq.intro}</p>
              <ul className="formats" aria-label={t.rfq.accepted}>
                {[".STEP", ".IGES", ".DXF", ".DWG", ".PDF"].map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </header>
            <RfqForm t={t.rfq} locale={locale} />
          </div>
        </section>

        {/* ───── Knowledge base (Traditional Chinese articles) ───── */}
        <section id="articles" className="section" aria-labelledby="art-title">
          <div className="wrap">
            <header className="sec-head">
              <p className="eyebrow">KNOWLEDGE BASE</p>
              <h2 id="art-title">{t.ui.articles.title}</h2>
              <p>{t.ui.articles.intro}</p>
            </header>
            <ul className="article-grid">
              {articles.slice(1, 4).map((a) => (
                <li key={a.slug}>
                  <a className="article-card spot" href={a.path} lang="zh-Hant-TW">
                    <time dateTime={a.published}>{a.published}</time>
                    <h3>{a.h1}</h3>
                    <p>{a.summary[0]}</p>
                    <span className="article-more">{t.ui.articles.read} →</span>
                  </a>
                </li>
              ))}
            </ul>
            <a className="btn btn-ghost process-cta" href="/articles/">
              {t.ui.articles.more}
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </a>
          </div>
        </section>

        {/* ───── About ───── */}
        <section id="about" className="section about" aria-labelledby="about-title">
          <div className="wrap about-grid">
            <div>
              <p className="eyebrow">ABOUT XINMIAO</p>
              <h2 id="about-title">{t.about.title}</h2>
              {t.about.body.map((p) => (
                <p key={p} className="about-p">
                  {p}
                </p>
              ))}
              <h3 className="sub">{t.about.principlesTitle}</h3>
              <ul className="principles">
                {t.about.principles.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
            <div className="about-media">
              {/* e-1800 + wire EDM composited onto the shop floor; the two lower photos are from Unsplash (free licence) */}
              <RemoteImg src="/images/about-machines.webp" alt={company.nameEn} />
              <RemoteImg src="/images/products-pcb.webp" alt="" />
              <RemoteImg src="/images/shop-sparks.webp" alt="" />
            </div>
          </div>
          <div className="wrap">
            <h3 className="sub">{t.about.historyTitle}</h3>
            <ol className="timeline" data-draw>
              {history.map((y) => (
                <li key={y}>
                  <span className="year">{y}</span>
                  <p>{t.about.history[y]}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ───── Contact ───── */}
        <section id="contact" className="section contact" aria-labelledby="contact-title">
          <div className="wrap contact-grid">
            <div>
              <p className="eyebrow">CONTACT</p>
              <h2 id="contact-title">{t.contact.title}</h2>
              <dl className="contact-list">
                <div>
                  <dt>{t.contact.address}</dt>
                  <dd>
                    <span lang="zh-Hant-TW">{company.addressZh}</span>
                    <br />
                    <span lang="en">{company.addressEn}</span>
                  </dd>
                </div>
                <div>
                  <dt>{t.contact.phone}</dt>
                  <dd>
                    <a href={`tel:${company.phone.replace(/[^+\d]/g, "")}`}>{company.phone}</a>
                    <CopyButton value={company.phone} label={t.contact.copy} done={t.contact.copied} />
                  </dd>
                </div>
                <div>
                  <dt>{t.contact.fax}</dt>
                  <dd>{company.fax}</dd>
                </div>
                <div>
                  <dt>{t.contact.email}</dt>
                  <dd>
                    <a href={`mailto:${company.email}`}>{company.email}</a>
                    <CopyButton value={company.email} label={t.contact.copy} done={t.contact.copied} />
                  </dd>
                </div>
                <div>
                  <dt>{t.contact.hours}</dt>
                  <dd>{t.contact.hoursValue}</dd>
                </div>
              </dl>
            </div>
            <div className="map">
              <iframe
                title={t.contact.map}
                src={`https://www.google.com/maps?q=${encodeURIComponent(company.mapQuery)}&output=embed`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <a
                className="map-link"
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(company.mapQuery)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t.contact.openMap}
              </a>
            </div>
          </div>
        </section>
        {/* ───── Closing call to action ───── */}
        <section className="cta-band" aria-labelledby="band-title">
          <div className="wrap cta-band-inner">
            <dl className="band-facts">
              <div>
                <dt className="grad-text">34</dt>
                <dd>{t.hero.stats.wire}</dd>
              </div>
              <div>
                <dt className="grad-text">27</dt>
                <dd>{t.hero.stats.mill}</dd>
              </div>
              <div>
                <dt className="grad-text">Ø0.2</dt>
                <dd>{t.hero.stats.hole}</dd>
              </div>
              <div>
                <dt className="grad-text">VR-6000</dt>
                <dd>Keyence 3D</dd>
              </div>
            </dl>
            <div className="band-cta">
              <h2 id="band-title">{t.ui.band.title}</h2>
              <p>{t.ui.band.text}</p>
              <a className="btn btn-primary btn-star" href="#rfq">
                {t.ui.band.cta}
              </a>
            </div>
          </div>
        </section>
      </main>
      <ContactRail t={t.ui.float} />
      <Footer t={t} />
      <Fx />
    </>
  );
}
