"use client";

import { useState } from "react";
import type { Dict } from "@/lib/i18n";
import HeroMill3D from "./HeroMill3D";
import HeroWire3D from "./HeroWire3D";

/**
 * Hero 3D viewer with two machine models: the e-750A machining centre (shown first) and the wire EDM.
 * Only the selected model is mounted, so a single WebGL context runs at a time.
 */
export default function Hero3D({ t }: { t: Dict["hero"] }) {
  const [model, setModel] = useState<"wire" | "mill">("mill");
  return (
    <div className="hero-models">
      <div className="model-tabs" role="group" aria-label={t.models.label}>
        {(["mill", "wire"] as const).map((m) => (
          <button key={m} type="button" aria-pressed={model === m} onClick={() => setModel(m)}>
            {t.models[m]}
          </button>
        ))}
      </div>
      {model === "wire" ? <HeroWire3D key="wire" t={t} /> : <HeroMill3D key="mill" t={t} />}
    </div>
  );
}
