import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";

function Row({ label, children, color = "text-cyan-400" }) {
  return (
    <div>
      <p className={`${color} font-bold text-[10px] uppercase tracking-wider`}>{label}</p>
      <div className="text-slate-300 text-xs leading-relaxed mt-0.5">{children}</div>
    </div>
  );
}

export default function RestorationInventionCard({ inv }) {
  const [open, setOpen] = useState(false);
  const accent = inv.domain === "Human healing" ? "#10b981" : "#06b6d4";
  return (
    <div className="rounded-xl border bg-slate-900/60 overflow-hidden" style={{ borderColor: accent + "40" }}>
      <button onClick={() => setOpen(!open)} className="w-full text-left p-3 flex items-start gap-2">
        {open ? <ChevronDown size={14} className="text-slate-500 mt-0.5" /> : <ChevronRight size={14} className="text-slate-500 mt-0.5" />}
        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded" style={{ color: accent, background: accent + "20" }}>{inv.code}</span>
        <div className="flex-1 min-w-0">
          <p className="text-white text-sm font-bold">{inv.name}</p>
          <p className="text-slate-500 text-[11px] mt-0.5">{inv.domain} · inspired by {inv.inspiredBy}</p>
        </div>
        <span className="text-xs font-black text-amber-400">{inv.score}</span>
      </button>
      {open && (
        <div className="px-3 pb-4 pt-3 border-t border-slate-800 space-y-3">
          <Row label="Problem">{inv.problem}</Row>
          <Row label="Invention">{inv.solution}</Row>
          <Row label="What's new" color="text-emerald-400">{inv.novelty}</Row>
          <Row label="Published science it stands on">{inv.science}</Row>
          <Row label="Draft independent claim" color="text-violet-400"><span className="italic">{inv.claim}</span></Row>
          <Row label="Market">{inv.market}</Row>
          <Row label="Likely licensees or partners">{inv.licensees.join(" · ")}</Row>
          <Row label="Path to a deal">{inv.pathway}</Row>
          <Row label="First proof experiment" color="text-emerald-400">{inv.firstStep}</Row>
          <Row label="Main risk" color="text-amber-400">{inv.risk}</Row>
        </div>
      )}
    </div>
  );
}