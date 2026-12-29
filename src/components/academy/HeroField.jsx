import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/academy";

// Real two-source interference, drawn as a field of dots: brightness and size follow
// the sum of two circular waves. Gold where they reinforce upward, teal where downward.
export default function HeroField() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    const css = window.getComputedStyle(document.documentElement);
    const gold = `hsl(${css.getPropertyValue("--academy-gold")})`;
    const teal = `hsl(${css.getPropertyValue("--academy-teal")})`;
    const still = prefersReducedMotion();
    let frame;
    let w = 0;
    let h = 0;

    const draw = (ms) => {
      const t = ms / 1000;
      ctx.clearRect(0, 0, w, h);
      const sources = [[w * 0.62, h * 0.3], [w * 0.88, h * 0.72]];
      for (let y = 9; y < h; y += 18) {
        for (let x = 9; x < w; x += 18) {
          let sum = 0;
          for (const [sx, sy] of sources) {
            const r = Math.hypot(x - sx, y - sy);
            sum += Math.sin(r / 15 - t * 1.6) / (1 + r / 420);
          }
          const strength = Math.min(1, Math.abs(sum) / 1.6);
          ctx.globalAlpha = 0.08 + strength * 0.75;
          ctx.fillStyle = sum > 0 ? gold : teal;
          ctx.beginPath();
          ctx.arc(x, y, 0.7 + strength * 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (!still) frame = requestAnimationFrame(draw);
    };

    const resize = () => {
      cancelAnimationFrame(frame);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(performance.now());
    };
    const observer = new window.ResizeObserver(resize);
    observer.observe(canvas);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="absolute inset-0 w-full h-full" />;
}