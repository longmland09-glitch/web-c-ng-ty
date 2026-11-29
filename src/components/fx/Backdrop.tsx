"use client";

import { useEffect, useRef } from "react";

/**
 * Site-wide animated background, fixed behind all content.
 *  - molten glow fields: three large orange / amber / steel-blue light pools drifting slowly
 *  - toolpath contours: flowing parallel lines, like a CNC surface toolpath, that bend
 *    around the pointer and shift with scroll
 *  - embers: sparks rising from the bottom edge, flickering, with short trails
 *  - pointer light: a soft spotlight that follows the mouse
 * Renders at reduced resolution for speed, pauses when the tab is hidden, and draws a
 * single static frame under prefers-reduced-motion.
 */
export default function Backdrop() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const SCALE = 0.6; // render below CSS resolution; the glow is soft anyway
    let w = 0, h = 0, raf = 0;
    const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999 };
    let scroll = 0;

    const embers = Array.from({ length: 90 }, () => spawn(true));
    function spawn(initial = false) {
      return {
        x: Math.random(),
        y: initial ? Math.random() : 1.05,
        vy: 0.018 + Math.random() * 0.05,
        vx: (Math.random() - 0.5) * 0.01,
        r: 0.6 + Math.random() * 1.8,
        life: Math.random() * Math.PI * 2,
        hot: Math.random() < 0.25,
      };
    }

    const resize = () => {
      w = Math.round(window.innerWidth * SCALE);
      h = Math.round(window.innerHeight * SCALE);
      canvas.width = w;
      canvas.height = h;
    };

    const pool = (x: number, y: number, r: number, c: string, a: number) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, c.replace("A", String(a)));
      g.addColorStop(1, c.replace("A", "0"));
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    };

    const draw = (t: number) => {
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#111214";
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";

      // 1. molten glow fields on slow Lissajous paths
      const m = Math.max(w, h);
      pool(w * (0.72 + 0.12 * Math.sin(t * 0.07)), h * (0.28 + 0.14 * Math.cos(t * 0.05)) - scroll * 0.02, m * 0.6, "rgba(255,120,20,A)", 0.34);
      pool(w * (0.18 + 0.1 * Math.cos(t * 0.06)), h * (0.78 + 0.1 * Math.sin(t * 0.08)), m * 0.5, "rgba(255,170,60,A)", 0.18);
      pool(w * (0.45 + 0.2 * Math.sin(t * 0.045 + 2)), h * (0.55 + 0.2 * Math.cos(t * 0.04)), m * 0.45, "rgba(60,120,190,A)", 0.16);

      // 2. toolpath contour lines
      const lines = 16, seg = 70;
      const mx = mouse.x * SCALE, my = mouse.y * SCALE;
      for (let i = 0; i < lines; i++) {
        const base = (i / (lines - 1)) * 1.3 - 0.15;
        const a = 0.07 + 0.14 * Math.sin(t * 0.6 + i * 0.7) ** 2;
        ctx.strokeStyle = `rgba(255,150,60,${a})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        for (let s = 0; s <= seg; s++) {
          const u = s / seg;
          const x = u * w;
          let y = (base + 0.06 * Math.sin(u * 6 + t * 0.35 + i * 0.45) + 0.03 * Math.sin(u * 13 - t * 0.5 + i)) * h + ((scroll * 0.08) % (h / lines));
          // bend around the pointer like a probe pushing the field
          const dx = x - mx, dy = y - my, d2 = dx * dx + dy * dy, R = 120 * SCALE * 1.8;
          if (d2 < R * R) y += (dy >= 0 ? 1 : -1) * (R - Math.sqrt(d2)) * 0.45;
          s === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // 3. embers with short trails
      for (const e of embers) {
        const fl = 0.55 + 0.45 * Math.sin(e.life * 3);
        const x = e.x * w, y = e.y * h;
        const col = e.hot ? `rgba(255,220,160,${0.9 * fl})` : `rgba(255,140,40,${0.7 * fl})`;
        ctx.strokeStyle = col;
        ctx.lineWidth = e.r * 0.8;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - e.vx * h * 0.6, y + e.vy * h * 0.35);
        ctx.stroke();
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(x, y, e.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. pointer light
      if (mouse.x > -999) pool(mx, my, 260 * SCALE, "rgba(255,150,60,A)", 0.22);

      // vignette keeps text contrast at the edges
      ctx.globalCompositeOperation = "source-over";
      const v = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, m * 0.75);
      v.addColorStop(0, "rgba(17,18,20,0)");
      v.addColorStop(1, "rgba(17,18,20,0.55)");
      ctx.fillStyle = v;
      ctx.fillRect(0, 0, w, h);
    };

    let last = performance.now(), t = 0;
    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      t += dt;
      mouse.x += (mouse.tx - mouse.x) * 0.12;
      mouse.y += (mouse.ty - mouse.y) * 0.12;
      for (let i = 0; i < embers.length; i++) {
        const e = embers[i];
        e.y -= e.vy * dt;
        e.x += e.vx * dt + Math.sin(t + i) * 0.0004;
        e.life += dt;
        if (e.y < -0.05) embers[i] = spawn();
      }
      draw(t);
      raf = requestAnimationFrame(frame);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mouse.tx = e.clientX;
      mouse.ty = e.clientY;
      if (mouse.x < -999) {
        mouse.x = mouse.tx;
        mouse.y = mouse.ty;
      }
    };
    const onScroll = () => (scroll = window.scrollY);
    const onVis = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden && !reduce) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };

    resize();
    window.addEventListener("resize", () => (resize(), reduce && draw(0)));
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVis);
    if (reduce) draw(0);
    else raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return <canvas ref={ref} className="backdrop" aria-hidden="true" />;
}
