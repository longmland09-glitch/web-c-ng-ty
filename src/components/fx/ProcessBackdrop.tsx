"use client";

import { useEffect, useState } from "react";

/**
 * Fixed photo layer behind the page: one photo of the shop's process per section,
 * cross-fading as the visitor scrolls (drawing -> wire EDM -> milling -> EDM drilling
 * -> sinker EDM -> grinding -> press -> inspection). A slow zoom keeps the active photo
 * alive; reduced motion keeps the cross-fade instant and drops the zoom.
 */
const steps: { section: string; src: string; pos?: string }[] = [
  { section: "hero", src: "/images/mv1200s-shop.webp", pos: "60% 40%" },
  { section: "cases", src: "/images/mill-e-1800.webp" },
  { section: "machinery", src: "/images/drill-edm.webp", pos: "70% center" },
  { section: "design3d", src: "/images/sinker-sv8p.webp" },
  { section: "capabilities", src: "/images/grinder-dsg-3060and.webp", pos: "65% center" },
  { section: "rfq", src: "/images/mv2400s-shop.webp" },
  { section: "about", src: "/images/press-c1n-110.webp" },
  { section: "contact", src: "/images/keyence-vr.webp", pos: "35% center" },
];

export default function ProcessBackdrop() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const els = steps.map((s) => (s.section === "hero" ? document.querySelector(".hero") : document.getElementById(s.section)));
    // the current section is the one under the middle of the viewport; checked on
    // scroll and resize (rAF-throttled) so late layout changes cannot desync it
    let raf = 0;
    const pick = () => {
      raf = 0;
      const mid = window.innerHeight / 2;
      let idx = 0;
      els.forEach((el, i) => {
        if (el && el.getBoundingClientRect().top <= mid) idx = i;
      });
      setActive(idx);
    };
    const queue = () => (raf ||= requestAnimationFrame(pick));
    pick();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, []);

  return (
    <div className="process-bg" aria-hidden="true">
      {steps.map((s, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={s.src}
          src={s.src}
          alt=""
          decoding="async"
          loading={i < 2 ? "eager" : "lazy"}
          data-on={i === active || undefined}
          style={{ objectPosition: s.pos }}
        />
      ))}
    </div>
  );
}
