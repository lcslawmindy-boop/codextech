import { useState } from "react";
import SimFrame, { Slider, useSimClock } from "./SimFrame";

const START = { amplitude: 1, frequency: 1, speed: 2 };
const LENGTH = 8; // metres shown across the graph

export default function WaveSim() {
  const [p, setP] = useState(START);
  const clock = useSimClock();
  const wavelength = p.speed / p.frequency;
  const y = (x) => p.amplitude * Math.sin(2 * Math.PI * (x / wavelength - p.frequency * clock.time));
  const px = (x) => (x / LENGTH) * 640;
  const py = (v) => 110 - v * 42;
  const path = Array.from({ length: 321 }, (_, i) => { const x = (i / 320) * LENGTH; return `${i ? "L" : "M"}${px(x)} ${py(y(x))}`; }).join("");
  const set = (k) => (v) => setP({ ...p, [k]: v });

  return (
    <SimFrame
      title="Travelling wave"
      objective="Change the frequency and watch the wavelength respond. Follow the gold marker: it moves up and down but never along."
      clock={clock}
      onReset={() => { setP(START); clock.restart(); }}
      controls={<>
        <Slider label="Amplitude" unit="m" min={0.2} max={2} step={0.1} value={p.amplitude} onChange={set("amplitude")} />
        <Slider label="Frequency" unit="Hz" min={0.5} max={3} step={0.1} value={p.frequency} onChange={set("frequency")} />
        <Slider label="Wave speed (set by the medium)" unit="m/s" min={1} max={4} step={0.5} value={p.speed} onChange={set("speed")} />
      </>}
      readout={`wavelength = speed ÷ frequency = ${p.speed} ÷ ${p.frequency} = ${wavelength.toFixed(2)} m`}
      assumptions="Model: an ideal sine wave, y = A sin(2π(x/λ − ft)), with no energy loss and the same speed at every frequency. Real waves fade, and in some materials speed depends on frequency."
    >
      <svg viewBox="0 0 640 220" className="w-full h-auto" role="img" aria-label={`Sine wave with wavelength ${wavelength.toFixed(2)} metres`}>
        <line x1="0" x2="640" y1="110" y2="110" className="stroke-academy-line" />
        <path d={path} fill="none" strokeWidth="3" className="stroke-academy-teal" />
        <line x1={px(3)} x2={px(3)} y1={py(p.amplitude)} y2={py(-p.amplitude)} className="stroke-academy-dim" strokeDasharray="4 4" />
        <circle cx={px(3)} cy={py(y(3))} r="8" className="fill-academy-gold" />
      </svg>
    </SimFrame>
  );
}