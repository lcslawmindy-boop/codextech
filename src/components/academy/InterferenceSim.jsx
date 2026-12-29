import { useState } from "react";
import SimFrame, { Slider, useSimClock } from "./SimFrame";

const START = { a1: 1, a2: 1, phase: 60 };

export default function InterferenceSim() {
  const [p, setP] = useState(START);
  const clock = useSimClock();
  const phi = (p.phase * Math.PI) / 180;
  const total = Math.sqrt(Math.max(0, p.a1 ** 2 + p.a2 ** 2 + 2 * p.a1 * p.a2 * Math.cos(phi)));
  const w1 = (x) => p.a1 * Math.sin(x - clock.time * 2);
  const w2 = (x) => p.a2 * Math.sin(x - clock.time * 2 + phi);
  const path = (fn, mid, scale) => Array.from({ length: 241 }, (_, i) => `${i ? "L" : "M"}${(i / 240) * 640} ${mid - fn((i / 240) * Math.PI * 6) * scale}`).join("");
  const set = (k) => (v) => setP({ ...p, [k]: v });

  return (
    <SimFrame
      title="Two waves meeting"
      objective="Slide the phase difference from 0° to 180° and watch the sum grow or vanish."
      clock={clock}
      onReset={() => { setP(START); clock.restart(); }}
      controls={<>
        <Slider label="Wave 1 amplitude" unit="" min={0} max={1.5} step={0.1} value={p.a1} onChange={set("a1")} />
        <Slider label="Wave 2 amplitude" unit="" min={0} max={1.5} step={0.1} value={p.a2} onChange={set("a2")} />
        <Slider label="Phase difference" unit="°" min={0} max={360} step={5} value={p.phase} onChange={set("phase")} />
      </>}
      readout={`combined amplitude = ${total.toFixed(2)}`}
      assumptions="Model: two sine waves of the same frequency in a linear medium, added point by point. Where waves cancel, their energy shows up elsewhere in the full pattern. It is not destroyed or stored."
    >
      <svg viewBox="0 0 640 300" className="w-full h-auto" role="img" aria-label={`Two waves and their sum, which has amplitude ${total.toFixed(2)}`}>
        <path d={path(w1, 60, 28)} fill="none" strokeWidth="2.5" className="stroke-academy-teal" />
        <path d={path(w2, 60, 28)} fill="none" strokeWidth="2.5" className="stroke-academy-violet" />
        <line x1="0" x2="640" y1="125" y2="125" className="stroke-academy-line" />
        <path d={path((x) => w1(x) + w2(x), 212, 26)} fill="none" strokeWidth="4" className="stroke-academy-gold" />
        <text x="10" y="18" className="fill-academy-dim" fontSize="13">Wave 1 (teal) and wave 2 (violet)</text>
        <text x="10" y="145" className="fill-academy-dim" fontSize="13">Their sum (gold)</text>
      </svg>
    </SimFrame>
  );
}