import { useEffect, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { prefersReducedMotion } from "@/lib/academy";

// Shared clock for the simulations. Starts paused for visitors who prefer reduced motion.
export function useSimClock() {
  const [time, setTime] = useState(0);
  const [running, setRunning] = useState(() => !prefersReducedMotion());
  useEffect(() => {
    if (!running) return;
    let frame;
    let last = performance.now();
    const tick = (now) => {
      const step = (now - last) / 1000;
      last = now;
      setTime((t) => t + step);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running]);
  return { time, running, toggle: () => setRunning((r) => !r), restart: () => setTime(0) };
}

export function Slider({ label, value, unit, onChange, ...range }) {
  return (
    <label className="block text-sm">
      <span className="flex justify-between"><span className="text-academy-dim">{label}</span><span className="tabular-nums">{value} {unit}</span></span>
      <input type="range" value={value} onChange={(e) => onChange(Number(e.target.value))} {...range} className="w-full h-11 accent-academy-gold" />
    </label>
  );
}

export default function SimFrame({ title, objective, clock, onReset, controls, readout, assumptions, children }) {
  return (
    <section className="border border-academy-line bg-academy-panel/60 p-5" aria-label={title}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-xl">
          <h3 className="font-academyhead text-2xl">{title}</h3>
          <p className="text-academy-dim text-sm mt-1">{objective}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={clock.toggle} className="inline-flex items-center gap-2 px-4 text-sm border border-academy-line hover:border-academy-teal">
            {clock.running ? <Pause size={15} /> : <Play size={15} />}{clock.running ? "Pause" : "Play"}
          </button>
          <button onClick={onReset} className="inline-flex items-center gap-2 px-4 text-sm border border-academy-line hover:border-academy-teal"><RotateCcw size={15} />Reset</button>
        </div>
      </div>
      <div className="my-5 bg-academy-night border border-academy-line">{children}</div>
      <div className="grid sm:grid-cols-3 gap-x-6 gap-y-2">{controls}</div>
      <p className="mt-3 tabular-nums text-academy-gold" aria-live="polite">{readout}</p>
      <p className="mt-3 text-sm text-academy-dim">{assumptions}</p>
    </section>
  );
}