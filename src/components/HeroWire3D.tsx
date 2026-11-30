"use client";

import { useEffect, useRef, useState } from "react";
import type { Dict } from "@/lib/i18n";

/**
 * Hero scene: the shop's wire EDM machine, modelled from a photo of it.
 * Back: wire supply cabinet with spool and rollers, tension unit, louvred cover,
 * flow-meter column. Front: the upper guide head (black, red stripe) above a
 * stainless work tank filled with dielectric fluid. The wire is fixed; the table
 * carries the plate in X/Y so the wire cuts a die opening from a start hole.
 * When the contour closes, the slug lifts out and the cycle repeats.
 * EDM spark flashes and bubbles at the cut. Auto-rotate / wireframe / section toggles.
 */

type P2 = [number, number];

export default function HeroWire3D({ t }: { t: Dict["hero"] }) {
  const host = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [rotate, setRotate] = useState(true);
  const [wire, setWire] = useState(false);
  const [section, setSection] = useState(false);
  const api = useRef<{ rotate(on: boolean): void; wire(on: boolean): void; section(on: boolean): void } | null>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let disposed = false;
    let cleanup = () => {};

    (async () => {
      const THREE = await import("three");
      const { OrbitControls } = await import("three/examples/jsm/controls/OrbitControls.js");
      const { RoomEnvironment } = await import("three/examples/jsm/environments/RoomEnvironment.js");
      if (disposed) return;
      type O3 = import("three").Object3D;
      type Mt = import("three").Material;
      type G = import("three").BufferGeometry;

      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.localClippingEnabled = true;
      renderer.domElement.setAttribute("aria-hidden", "true");
      el.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const pmrem = new THREE.PMREMGenerator(renderer);
      scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environmentIntensity = 0.8;

      const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60);
      camera.position.set(4.3, 4.4, 5.8);
      const controls = new OrbitControls(camera, renderer.domElement);
      controls.target.set(0, 1.2, -0.2);
      controls.enableDamping = true;
      controls.enableZoom = false;
      controls.enablePan = false;
      controls.minPolarAngle = 0.45;
      controls.maxPolarAngle = 1.45;
      controls.autoRotate = !reduce;
      controls.autoRotateSpeed = 0.55;

      const textures: import("three").Texture[] = [];
      const mat = (color: number, metalness: number, roughness: number, extra: Partial<import("three").MeshStandardMaterialParameters> = {}) =>
        new THREE.MeshStandardMaterial({ color, metalness, roughness, ...extra });
      const panel = mat(0xd9dcdd, 0.15, 0.5); // off-white machine panels
      const panelGrey = mat(0xb4b8bb, 0.3, 0.45);
      const black = mat(0x16181b, 0.35, 0.5);
      const charcoal = mat(0x33373c, 0.45, 0.45);
      const steel = mat(0xa7abaf, 0.85, 0.32); // stainless tank
      const tankFloor = mat(0x2a2620, 0.5, 0.5);
      const fixture = mat(0x8d9196, 0.8, 0.38);
      const plateMat = mat(0x5b6066, 0.85, 0.3); // ground tool steel
      const slugMat = mat(0x666b71, 0.85, 0.28);
      const roller = mat(0xf2f2ef, 0.05, 0.35);
      const orange = mat(0xd9772a, 0.2, 0.45);
      const brass = mat(0xc9a14a, 1, 0.3);
      const red = mat(0xd4202a, 0.2, 0.4);
      const yellow = mat(0xf2c200, 0.1, 0.5);
      const glass = mat(0xdfe8ee, 0.0, 0.05, { transparent: true, opacity: 0.35 });
      const amber = mat(0x7a4a3a, 0.0, 0.1, { transparent: true, opacity: 0.45 });
      const water = mat(0x4a4230, 0.15, 0.06, { transparent: true, opacity: 0.26, depthWrite: false, side: THREE.DoubleSide });
      const mats: import("three").Material[] = [panel, panelGrey, black, charcoal, steel, tankFloor, fixture, plateMat, slugMat, roller, orange, brass, red, yellow, glass, amber, water];
      const edge = new THREE.LineBasicMaterial({ color: 0xff8a1f, transparent: true, opacity: 0.22 });

      const add = (g: G, m: Mt, parent: O3, edges = true) => {
        const mesh = new THREE.Mesh(g, m);
        parent.add(mesh);
        if (edges) mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(g, 30), edge));
        return mesh;
      };
      /** box from min/max corners */
      const box = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, m: Mt, parent: O3, edges = true) => {
        const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0);
        g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
        return add(g, m, parent, edges);
      };
      /** cylinder whose axis runs along Z (rollers, spool, gauge) */
      const disc = (r: number, w: number, x: number, y: number, z: number, m: Mt, parent: O3, seg = 32) => {
        const g = new THREE.CylinderGeometry(r, r, w, seg);
        g.rotateX(Math.PI / 2);
        const mesh = add(g, m, parent, false);
        mesh.position.set(x, y, z);
        return mesh;
      };
      const decal = (w: number, h: number, draw: (g: CanvasRenderingContext2D, cw: number, ch: number) => void) => {
        const c = document.createElement("canvas");
        c.width = 256;
        c.height = Math.max(8, Math.round((256 * h) / w));
        draw(c.getContext("2d")!, c.width, c.height);
        const tex = new THREE.CanvasTexture(c);
        tex.colorSpace = THREE.SRGBColorSpace;
        textures.push(tex);
        const m = new THREE.MeshBasicMaterial({ map: tex, transparent: true });
        mats.push(m);
        return new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
      };
      const warning = (s: number) =>
        decal(s, s, (g, w, h) => {
          g.fillStyle = "#f2c200";
          g.strokeStyle = "#111";
          g.lineWidth = 14;
          g.beginPath();
          g.moveTo(w / 2, 14);
          g.lineTo(w - 12, h - 16);
          g.lineTo(12, h - 16);
          g.closePath();
          g.fill();
          g.stroke();
          g.fillStyle = "#111";
          g.beginPath(); // lightning bolt
          g.moveTo(w * 0.55, h * 0.3);
          g.lineTo(w * 0.42, h * 0.6);
          g.lineTo(w * 0.52, h * 0.6);
          g.lineTo(w * 0.45, h * 0.82);
          g.lineTo(w * 0.6, h * 0.5);
          g.lineTo(w * 0.5, h * 0.5);
          g.closePath();
          g.fill();
        });
      const notice = (w: number, h: number) =>
        decal(w, h, (g, cw, ch) => {
          g.fillStyle = "#f4f4f0";
          g.fillRect(0, 0, cw, ch);
          g.fillStyle = "#222";
          g.font = "bold 22px Arial";
          g.fillText("CAUTION", 70, 30);
          g.fillStyle = "#888";
          for (let i = 0; i < 5; i++) g.fillRect(16, 46 + i * 16, cw - 32 - (i % 2) * 40, 5);
          g.fillStyle = "#f2c200";
          g.fillRect(16, 12, 40, 24);
        });

      // ───────────── machine body (fixed) ─────────────
      const body = new THREE.Group();
      scene.add(body);
      box(-2.0, -0.4, -1.7, 2.0, 0.0, 1.25, charcoal, body); // base
      // back frame
      box(-1.95, 0.0, -1.75, 1.95, 3.05, -1.15, panelGrey, body);
      box(-2.05, 3.05, -1.8, 2.05, 3.22, -0.45, panelGrey, body); // top hood (the cover in the photo)
      box(-2.05, 2.98, -0.6, 2.05, 3.05, -0.45, black, body, false);
      // left: wire supply cabinet (upper, with rollers) and spool bay (lower)
      box(-1.9, 1.95, -1.15, -0.95, 2.8, -0.88, panel, body);
      box(-1.9, 0.95, -1.15, -0.95, 1.95, -0.92, panel, body);
      const rollers: import("three").Mesh[] = [];
      const pr = (r: number, x: number, y: number, m: Mt = roller) => {
        const d = disc(r, 0.07, x, y, -0.84, m, body);
        d.add(new THREE.Mesh(new THREE.CylinderGeometry(r * 0.28, r * 0.28, 0.09, 16).rotateX(Math.PI / 2), black));
        rollers.push(d);
        return d;
      };
      pr(0.13, -1.66, 2.55);
      pr(0.09, -1.33, 2.62, orange);
      pr(0.1, -1.08, 2.58, panelGrey);
      pr(0.12, -1.42, 2.22);
      // wire spool (dark flanges, brass wire)
      const spool = new THREE.Group();
      spool.position.set(-1.46, 1.42, -0.72);
      body.add(spool);
      disc(0.31, 0.04, 0, 0, -0.12, black, spool, 40);
      disc(0.31, 0.04, 0, 0, 0.12, black, spool, 40);
      disc(0.24, 0.2, 0, 0, 0, brass, spool, 40);
      for (let i = 0; i < 10; i++) {
        const sp = new THREE.BoxGeometry(0.02, 0.5, 0.015);
        const m = new THREE.Mesh(sp, charcoal);
        m.rotation.z = (i * Math.PI) / 10;
        m.position.z = 0.145;
        spool.add(m);
      }
      box(-1.5, 1.38, -0.92, -1.42, 1.46, -0.72, steel, body, false); // spindle
      // centre: tension unit plate with rollers, labels
      box(-0.88, 1.22, -1.15, 0.88, 2.15, -0.98, charcoal, body);
      pr(0.15, -0.62, 1.86);
      pr(0.17, 0.02, 1.98, panelGrey);
      pr(0.12, 0.3, 1.98);
      pr(0.11, 0.1, 1.68);
      pr(0.06, 0.32, 1.66, panelGrey);
      const w1 = warning(0.16);
      w1.position.set(-0.66, 1.45, -0.975);
      const n1 = notice(0.36, 0.15);
      n1.position.set(-0.28, 1.5, -0.975);
      const n2 = notice(0.36, 0.15);
      n2.position.set(0.6, 1.5, -0.975);
      body.add(w1, n1, n2);
      // louvred cover above the tension unit
      box(-0.88, 2.15, -1.15, 0.88, 2.98, -1.0, black, body, false);
      for (let i = 0; i < 9; i++) box(-0.86, 2.2 + i * 0.085, -1.0, 0.86, 2.24 + i * 0.085, -0.95, charcoal, body, false);
      // right: flow-meter column with gauge
      box(0.95, 0.95, -1.15, 1.4, 2.95, -0.88, panel, body);
      box(0.98, 1.8, -0.88, 1.37, 2.75, -0.86, panelGrey, body, false); // scale strip
      for (const x of [1.07, 1.27]) {
        const tube = new THREE.CylinderGeometry(0.05, 0.05, 0.36, 20);
        tube.translate(x, 2.22, -0.8);
        add(tube, glass, body, false);
        const fl = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 12), red);
        fl.position.set(x, 2.18, -0.8);
        body.add(fl);
      }
      disc(0.1, 0.04, 1.17, 1.92, -0.84, black, body);
      disc(0.08, 0.05, 1.17, 1.92, -0.83, roller, body);
      // upper guide arm and head: black body with the red stripe
      box(-0.32, 1.5, -1.0, 0.32, 1.86, 0.12, charcoal, body);
      box(-0.24, 0.6, -0.26, 0.24, 1.5, 0.16, black, body);
      box(-0.05, 0.66, 0.16, 0.05, 1.46, 0.172, red, body, false);
      box(0.24, 0.6, -0.1, 0.46, 0.98, 0.16, black, body); // side block
      const w2 = warning(0.15);
      w2.position.set(0.35, 0.79, 0.165);
      body.add(w2);
      box(-0.46, 0.62, -0.12, -0.26, 0.98, 0.12, amber, body, false); // flushing reservoir
      {
        const n = new THREE.CylinderGeometry(0.06, 0.08, 0.06, 24);
        n.translate(0, 0.57, 0);
        add(n, steel, body, false); // upper nozzle
      }
      // hoses from the head
      for (const s of [-1, 1]) {
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.2 * s, 1.2, 0.05),
          new THREE.Vector3(0.55 * s, 1.0, 0.25),
          new THREE.Vector3(0.62 * s, 0.75, 0.0),
          new THREE.Vector3(0.5 * s, 0.9, -0.6),
        ]);
        add(new THREE.TubeGeometry(curve, 24, 0.018, 8), black, body, false);
      }

      // ── work tank, fluid ──
      const tankX = 1.62, tankZ0 = -1.12, tankZ1 = 1.05, tankH = 0.72;
      const tank = new THREE.Group();
      scene.add(tank);
      box(-tankX, 0.0, tankZ0, tankX, 0.04, tankZ1, tankFloor, tank, false);
      box(-tankX - 0.06, 0, tankZ0 - 0.06, tankX + 0.06, tankH, tankZ0, steel, tank);
      box(-tankX - 0.06, 0, tankZ1, tankX + 0.06, tankH * 0.82, tankZ1 + 0.06, steel, tank);
      box(-tankX - 0.06, 0, tankZ0, -tankX, tankH, tankZ1, steel, tank);
      box(tankX, 0, tankZ0, tankX + 0.06, tankH, tankZ1, steel, tank);
      const WL = 0.62; // fluid level
      const waterGeo = new THREE.PlaneGeometry(tankX * 2, tankZ1 - tankZ0, 40, 28);
      waterGeo.rotateX(-Math.PI / 2);
      waterGeo.translate(0, WL, (tankZ0 + tankZ1) / 2);
      const waterMesh = new THREE.Mesh(waterGeo, water);
      waterMesh.renderOrder = 2;
      tank.add(waterMesh);
      const wPos = waterGeo.attributes.position as import("three").BufferAttribute;
      const wBase = Float32Array.from(wPos.array as Float32Array);
      // lower arm from the back wall, lower guide pointing up at the wire
      box(-0.09, 0.1, -1.12, 0.09, 0.22, 0.05, steel, tank);
      {
        const g = new THREE.CylinderGeometry(0.05, 0.07, 0.08, 20);
        g.translate(0, 0.26, 0);
        add(g, steel, tank, false);
      }

      // ── table (moves X/Y): rails, clamps and the plate being cut ──
      const table = new THREE.Group();
      scene.add(table);
      const plateW = 1.5, plateD = 1.08, PB = 0.35, PT = 0.47; // plate bottom / top
      for (const x of [-0.72, 0.72]) {
        box(x - 0.07, 0.05, -0.68, x + 0.07, PB, 0.68, fixture, table);
        for (let i = 0; i < 6; i++) {
          const h = new THREE.CylinderGeometry(0.018, 0.018, 0.005, 12);
          h.translate(x, PB + 0.003, -0.55 + i * 0.22);
          add(h, black, table, false);
        }
        for (const z of [-0.36, 0.36]) {
          box(x - 0.09, PT, z - 0.05, x + 0.09, PT + 0.05, z + 0.05, fixture, table); // clamp
          const bolt = new THREE.CylinderGeometry(0.022, 0.022, 0.06, 6);
          bolt.translate(x, PT + 0.08, z);
          add(bolt, steel, table, false);
        }
      }

      // die opening contour (x, z in plate coordinates), starting at the left edge
      const contour: P2[] = [];
      const arc = (cx: number, cz: number, r: number, a0: number, a1: number, n: number) => {
        for (let i = 1; i <= n; i++) {
          const a = a0 + ((a1 - a0) * i) / n;
          contour.push([cx + r * Math.cos(a), cz + r * Math.sin(a)]);
        }
      };
      const A = 0.42, B = 0.28, R = 0.08;
      contour.push([-A, 0], [-A, -B + R]);
      arc(-A + R, -B + R, R, Math.PI, Math.PI * 1.5, 6);
      contour.push([A - R, -B]);
      arc(A - R, -B + R, R, -Math.PI / 2, 0, 6);
      contour.push([A, -0.14]);
      arc(A, 0, 0.14, -Math.PI / 2, Math.PI / 2, 14);
      contour.push([A, B - R]);
      arc(A - R, B - R, R, 0, Math.PI / 2, 6);
      contour.push([0.1, B], [0, 0.15], [-0.1, B], [-A + R, B]);
      arc(-A + R, B - R, R, Math.PI / 2, Math.PI, 6);
      contour.push([-A, 0]);
      const START: P2 = [-0.2, 0];
      const path: P2[] = [START, ...contour];

      // plate with the opening as a hole; the slug fills it until it is cut free
      const toShape = (pts: P2[], k = 1) => pts.map(([x, z]) => new THREE.Vector2(x * k, -z * k));
      {
        const s = new THREE.Shape();
        s.moveTo(-plateW / 2, -plateD / 2);
        s.lineTo(plateW / 2, -plateD / 2);
        s.lineTo(plateW / 2, plateD / 2);
        s.lineTo(-plateW / 2, plateD / 2);
        s.closePath();
        s.holes.push(new THREE.Path(toShape(contour.slice(0, -1))));
        const g = new THREE.ExtrudeGeometry(s, { depth: PT - PB, bevelEnabled: false });
        g.rotateX(-Math.PI / 2);
        g.translate(0, PB, 0);
        const outline = new THREE.EdgesGeometry(new THREE.BoxGeometry(plateW, PT - PB, plateD).translate(0, (PB + PT) / 2, 0));
        const pm = new THREE.Mesh(g, plateMat);
        pm.add(new THREE.LineSegments(outline, edge));
        table.add(pm);
      }
      const slug = new THREE.Group();
      table.add(slug);
      {
        const g = new THREE.ExtrudeGeometry(new THREE.Shape(toShape(contour.slice(0, -1), 0.992)), { depth: PT - PB - 0.002, bevelEnabled: false });
        g.rotateX(-Math.PI / 2);
        g.translate(0, PB + 0.001, 0);
        slug.add(new THREE.Mesh(g, slugMat));
        const hole = new THREE.CylinderGeometry(0.025, 0.025, PT - PB + 0.004, 16);
        hole.translate(START[0], (PB + PT) / 2, START[1]);
        slug.add(new THREE.Mesh(hole, black)); // start hole
      }
      // programmed path (faint) and kerf trail (hot)
      const progMat = new THREE.LineDashedMaterial({ color: 0x8fc4ff, dashSize: 0.03, gapSize: 0.025, transparent: true, opacity: 0.55 });
      const prog = new THREE.Line(new THREE.BufferGeometry().setFromPoints(path.map(([x, z]) => new THREE.Vector3(x, PT + 0.003, z))), progMat);
      prog.computeLineDistances();
      prog.renderOrder = 3;
      table.add(prog);
      const trailPos = new Float32Array(path.length * 3);
      const trailGeo = new THREE.BufferGeometry();
      trailGeo.setAttribute("position", new THREE.BufferAttribute(trailPos, 3));
      trailGeo.setDrawRange(0, 0);
      const trailMat = new THREE.LineBasicMaterial({ color: 0xffa040, transparent: true, opacity: 1 });
      const trail = new THREE.Line(trailGeo, trailMat);
      trail.renderOrder = 4;
      table.add(trail);

      const segLen: number[] = [];
      let total = 0;
      for (let i = 0; i < path.length - 1; i++) {
        const l = Math.hypot(path[i + 1][0] - path[i][0], path[i + 1][1] - path[i][1]);
        segLen.push(l);
        total += l;
      }

      // ── the wire: supply path (fixed) and the bright cutting span ──
      const wireMat = new THREE.LineBasicMaterial({ color: 0xd9b35a });
      const wirePts = [
        [-1.46, 1.72, -0.72],
        [-1.66, 2.68, -0.8],
        [-1.33, 2.71, -0.8],
        [-1.08, 2.68, -0.8],
        [-0.62, 2.01, -0.8],
        [0.02, 2.15, -0.8],
        [0.3, 2.1, -0.8],
        [0.1, 1.79, -0.8],
        [0.0, 1.62, -0.6],
        [0.0, 1.62, 0.0],
        [0.0, 0.56, 0.0],
      ].map(([x, y, z]) => new THREE.Vector3(x, y, z));
      body.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(wirePts), wireMat));
      const spanMat = new THREE.LineBasicMaterial({ color: 0xffe2a0, transparent: true });
      const span = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0.56, 0), new THREE.Vector3(0, 0.27, 0)]), spanMat);
      scene.add(span);
      const waste = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0.27, 0), new THREE.Vector3(0, 0.17, 0.02), new THREE.Vector3(0, 0.17, -1.12)]),
        wireMat,
      );
      scene.add(waste);

      // ── lights, spark glow, bubbles ──
      const key = new THREE.DirectionalLight(0xe6eeff, 1.1);
      key.position.set(3, 5, 4);
      const work = new THREE.PointLight(0xffffff, 1.2, 4, 2);
      work.position.set(0.6, 2.2, 0.9);
      const spark = new THREE.PointLight(0x9fc8ff, 0, 1.2, 2);
      spark.position.set(0, PT + 0.05, 0);
      scene.add(key, work, spark, new THREE.AmbientLight(0x3a4250, 0.6));
      const glowTex = (() => {
        const c = document.createElement("canvas");
        c.width = c.height = 64;
        const g = c.getContext("2d")!;
        const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        r.addColorStop(0, "rgba(255,255,255,1)");
        r.addColorStop(0.25, "rgba(160,205,255,0.85)");
        r.addColorStop(0.6, "rgba(255,150,60,0.25)");
        r.addColorStop(1, "rgba(255,120,20,0)");
        g.fillStyle = r;
        g.fillRect(0, 0, 64, 64);
        const tex = new THREE.CanvasTexture(c);
        textures.push(tex);
        return tex;
      })();
      const glowMat = new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, transparent: true });
      const glow = new THREE.Sprite(glowMat);
      glow.position.set(0, PT + 0.01, 0);
      glow.renderOrder = 3;
      scene.add(glow);

      // spark flashes along the wire inside the cut (short-lived points)
      const SN = 90;
      const sPos = new Float32Array(SN * 3), sLife = new Float32Array(SN);
      for (let i = 0; i < SN; i++) sPos[i * 3 + 1] = -10;
      const sGeo = new THREE.BufferGeometry();
      sGeo.setAttribute("position", new THREE.BufferAttribute(sPos, 3));
      const sMat = new THREE.PointsMaterial({ color: 0xcfe4ff, size: 0.035, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
      scene.add(new THREE.Points(sGeo, sMat));
      // bubbles rising from the cut to the fluid surface
      const BN = 70;
      const bPos = new Float32Array(BN * 3), bVel = new Float32Array(BN);
      for (let i = 0; i < BN; i++) bPos[i * 3 + 1] = -10;
      const bGeo = new THREE.BufferGeometry();
      bGeo.setAttribute("position", new THREE.BufferAttribute(bPos, 3));
      const bMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.022, transparent: true, opacity: 0.7, depthWrite: false });
      scene.add(new THREE.Points(bGeo, bMat));

      // ── toggles ──
      const clip = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0.0);
      const clipped = [steel, plateMat, slugMat, water, tankFloor, fixture];
      const setWire = (on: boolean) => {
        mats.forEach((m) => "wireframe" in m && ((m as import("three").MeshStandardMaterial).wireframe = on));
        edge.opacity = on ? 0.08 : 0.22;
      };
      const setSection = (on: boolean) => {
        clipped.forEach((m) => {
          m.clippingPlanes = on ? [clip] : [];
          m.side = on || m === water ? THREE.DoubleSide : THREE.FrontSide;
          m.needsUpdate = true;
        });
        edge.clippingPlanes = on ? [clip] : [];
      };

      const resize = () => {
        const w = el.clientWidth, h = el.clientHeight;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      const ro = new ResizeObserver(resize);
      ro.observe(el);
      resize();

      // ── motion: cut the contour, lift the slug out, reset ──
      const CUT_SPEED = 0.22, LIFT = 2.6, HOLD = 0.8;
      const cycle = total / CUT_SPEED + LIFT + HOLD;
      let time = reduce ? total / CUT_SPEED + LIFT * 0.7 : 0;
      let cutting = false;
      const place = (tm: number) => {
        const d = Math.min(total, tm * CUT_SPEED);
        let i = 0, acc = 0;
        while (i < segLen.length - 1 && acc + segLen[i] < d) acc += segLen[i++];
        const u = segLen[i] ? Math.min(1, (d - acc) / segLen[i]) : 0;
        const x = path[i][0] + (path[i + 1][0] - path[i][0]) * u;
        const z = path[i][1] + (path[i + 1][1] - path[i][1]) * u;
        cutting = d < total;
        // the table moves the plate under the fixed wire
        table.position.set(-x, 0, -z);
        for (let k = 0; k <= i; k++) trailPos.set([path[k][0], PT + 0.004, path[k][1]], k * 3);
        trailPos.set([x, PT + 0.004, z], (i + 1) * 3);
        trailGeo.setDrawRange(0, i + 2);
        trailGeo.attributes.position.needsUpdate = true;
        // slug: free once the contour closes, then lifted out
        const lt = tm - total / CUT_SPEED;
        if (lt > 0) {
          const k = Math.min(1, lt / LIFT), e = k * k * (3 - 2 * k);
          // lift clear of the head, then out toward the operator
          slug.position.set(e * 0.15, Math.min(1, k * 2.2) * 0.32, Math.max(0, k * 1.6 - 0.6) * 0.55);
          slug.rotation.z = e * 0.18;
          slug.visible = true;
        } else {
          slug.position.set(0, 0, 0);
          slug.rotation.z = 0;
        }
      };
      place(time);

      const clock = new THREE.Clock();
      let raf = 0, visible = true, wt = 0;
      const frame = () => {
        const dt = Math.min(clock.getDelta(), 0.05);
        wt += dt;
        if (!reduce) {
          time += dt;
          if (time >= cycle) time = 0;
          place(time);
          rollers.forEach((r, k) => (r.rotation.z -= dt * (k % 2 ? 2.4 : 1.8)));
          spool.rotation.z -= dt * 0.35;
          // fluid ripples
          for (let i = 0; i < wPos.count; i++) {
            const x = wBase[i * 3], z = wBase[i * 3 + 2];
            const r = Math.hypot(x, z);
            wPos.setY(i, WL + 0.004 * Math.sin(r * 18 - wt * 5) * Math.exp(-r * 1.6) + 0.0025 * Math.sin(x * 4 + wt * 0.9));
          }
          wPos.needsUpdate = true;
          waterGeo.computeVertexNormals();
          // EDM sparks: flicker at the cut, flashes along the wire through the plate
          const f = cutting ? 0.55 + Math.random() * 0.9 : 0;
          spark.intensity = 3 * f;
          glowMat.opacity = f;
          glow.scale.setScalar(0.12 + 0.16 * f);
          spanMat.opacity = cutting ? 0.75 + Math.random() * 0.25 : 0.9;
          for (let i = 0; i < SN; i++) {
            sLife[i] -= dt;
            if (sLife[i] <= 0) {
              if (cutting && Math.random() < 0.35) {
                const a = Math.random() * Math.PI * 2, r = Math.random() * 0.03;
                sPos.set([Math.cos(a) * r, PB + Math.random() * (PT - PB + 0.03), Math.sin(a) * r], i * 3);
                sLife[i] = 0.03 + Math.random() * 0.08;
              } else sPos[i * 3 + 1] = -10;
            }
          }
          sGeo.attributes.position.needsUpdate = true;
          for (let i = 0; i < BN; i++) {
            if (bPos[i * 3 + 1] < 0) {
              if (cutting && Math.random() < 0.05) {
                bPos.set([(Math.random() - 0.5) * 0.05, PT, (Math.random() - 0.5) * 0.05], i * 3);
                bVel[i] = 0.12 + Math.random() * 0.2;
              }
              continue;
            }
            bPos[i * 3 + 1] += bVel[i] * dt;
            bPos[i * 3] += Math.sin(wt * 6 + i) * 0.0015;
            if (bPos[i * 3 + 1] > WL) bPos[i * 3 + 1] = -10;
          }
          bGeo.attributes.position.needsUpdate = true;
        } else {
          glowMat.opacity = 0;
        }
        controls.update();
        renderer.render(scene, camera);
        raf = visible && !document.hidden ? requestAnimationFrame(frame) : 0;
      };
      const play = () => {
        if (!raf && visible && !document.hidden) {
          clock.getDelta();
          raf = requestAnimationFrame(frame);
        }
      };
      const io = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        play();
      });
      io.observe(el);
      const onVis = () => play();
      document.addEventListener("visibilitychange", onVis);
      controls.addEventListener("change", play);

      api.current = {
        rotate: (on) => ((controls.autoRotate = on && !reduce), play()),
        wire: (on) => (setWire(on), play()),
        section: (on) => (setSection(on), play()),
      };
      play();
      setReady(true);

      cleanup = () => {
        cancelAnimationFrame(raf);
        io.disconnect();
        ro.disconnect();
        document.removeEventListener("visibilitychange", onVis);
        scene.traverse((o) => (o as unknown as { geometry?: { dispose(): void } }).geometry?.dispose());
        [...mats, edge, trailMat, progMat, wireMat, spanMat, glowMat, sMat, bMat].forEach((m) => m.dispose());
        textures.forEach((x) => x.dispose());
        pmrem.dispose();
        controls.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
    })();

    return () => {
      disposed = true;
      cleanup();
      api.current = null;
    };
  }, []);

  useEffect(() => api.current?.rotate(rotate), [rotate]);
  useEffect(() => api.current?.wire(wire), [wire]);
  useEffect(() => api.current?.section(section), [section]);

  return (
    <figure className="viewer3d">
      <div className="viewer3d-stage" ref={host} role="img" aria-label={t.viewerLabel}>
        {!ready && <p className="viewer3d-loading">{t.loading}</p>}
        <span className="viewer3d-hint" aria-hidden="true">
          {t.dragHint} · 360°
        </span>
      </div>
      <figcaption>
        <span className="viewer3d-caption">{t.viewerLabel}</span>
        <span className="viewer3d-controls">
          <button type="button" aria-pressed={rotate} onClick={() => setRotate((v) => !v)}>
            {t.controls.rotate}
          </button>
          <button type="button" aria-pressed={wire} onClick={() => setWire((v) => !v)}>
            {t.controls.wireframe}
          </button>
          <button type="button" aria-pressed={section} onClick={() => setSection((v) => !v)}>
            {t.controls.section}
          </button>
        </span>
      </figcaption>
    </figure>
  );
}
