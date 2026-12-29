// Each cover is a drawn scientific figure, varied per course by a seed from its slug.
const seedOf = (s) => [...s].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7);

function Wave({ seed }) {
  const freq = 2 + (seed % 3);
  const path = (phase, amp) => Array.from({ length: 81 }, (_, i) => `${i ? "L" : "M"}${i * 4} ${90 + amp * Math.sin((i / 80) * Math.PI * 2 * freq + phase)}`).join("");
  return Array.from({ length: 9 }, (_, i) => (
    <path key={i} d={path(i * 0.35, 52 - i * 5)} fill="none" strokeWidth="1.6" className={i % 3 === 0 ? "stroke-academy-gold" : "stroke-academy-teal"} opacity={1 - i * 0.09} />
  ));
}

function Field({ seed }) {
  const tilt = (seed % 40) - 20;
  return (
    <g transform={`rotate(${tilt} 160 90)`}>
      {[18, 34, 52, 72, 94].map((r, i) => (
        <g key={r} fill="none" strokeWidth="1.6" className={i % 2 ? "stroke-academy-violet" : "stroke-academy-teal"}>
          <ellipse cx="160" cy={90 - r * 0.62} rx={r * 1.5} ry={r * 0.6} />
          <ellipse cx="160" cy={90 + r * 0.62} rx={r * 1.5} ry={r * 0.6} />
        </g>
      ))}
      <rect x="138" y="84" width="44" height="12" className="fill-academy-gold" />
    </g>
  );
}

function Network({ seed }) {
  const pts = Array.from({ length: 14 }, (_, i) => [((seed * (i + 3) * 17) % 280) + 20, ((seed * (i + 5) * 29) % 140) + 20]);
  return (
    <>
      {pts.flatMap(([x, y], i) => pts.slice(i + 1).filter(([a, b]) => Math.hypot(a - x, b - y) < 90).map(([a, b]) => (
        <line key={`${x}-${y}-${a}-${b}`} x1={x} y1={y} x2={a} y2={b} className="stroke-academy-violet" strokeWidth="1" opacity="0.6" />
      )))}
      {pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 4 === 0 ? 6 : 3.5} className={i % 4 === 0 ? "fill-academy-gold" : "fill-academy-teal"} />)}
    </>
  );
}

function Orbit({ seed }) {
  return (
    <>
      {[0, 60, 120].map((a, i) => (
        <g key={a} transform={`rotate(${a + (seed % 30)} 160 90)`}>
          <ellipse cx="160" cy="90" rx="110" ry="34" fill="none" strokeWidth="1.6" className={i === 1 ? "stroke-academy-violet" : "stroke-academy-teal"} />
          <circle cx="270" cy="90" r="5" className="fill-academy-teal" />
        </g>
      ))}
      <circle cx="160" cy="90" r="12" className="fill-academy-gold" />
    </>
  );
}

function Lattice({ seed }) {
  const skew = 14 + (seed % 14);
  const rows = [0, 1, 2, 3];
  const cols = [0, 1, 2, 3, 4, 5];
  const at = (r, c) => [50 + c * 38 + r * skew * 0.6, 32 + r * 38];
  return (
    <>
      {rows.flatMap((r) => cols.map((c) => {
        const [x, y] = at(r, c);
        const right = c < 5 && at(r, c + 1);
        const down = r < 3 && at(r + 1, c);
        return (
          <g key={`${r}-${c}`} className="stroke-academy-teal" strokeWidth="1.2">
            {right && <line x1={x} y1={y} x2={right[0]} y2={right[1]} />}
            {down && <line x1={x} y1={y} x2={down[0]} y2={down[1]} />}
            <circle cx={x} cy={y} r="5.5" stroke="none" className={(r + c + seed) % 3 ? "fill-academy-violet" : "fill-academy-gold"} />
          </g>
        );
      }))}
    </>
  );
}

const STYLES = { wave: Wave, field: Field, network: Network, orbit: Orbit, lattice: Lattice };

export default function CourseCover({ course, className = "" }) {
  const Figure = STYLES[course.cover_style] || Wave;
  return (
    <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className={`bg-academy-panel ${className}`}>
      <Figure seed={seedOf(course.slug || course.title)} />
    </svg>
  );
}