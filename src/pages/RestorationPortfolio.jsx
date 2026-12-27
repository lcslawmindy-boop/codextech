import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Download, Loader2, AlertTriangle, GitBranch } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { PORTFOLIO_NOTE } from "@/lib/restorationPortfolio";
import generateRestorationPortfolioPdf from "@/lib/generateRestorationPortfolioPdf";
import RestorationInventionCard from "@/components/restoration/RestorationInventionCard";

const PROJECT_NAME = "Restoration Invention Portfolio";

export default function RestorationPortfolio() {
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null);
  const [inventions, setInventions] = useState(null);

  useEffect(() => {
    base44.entities.RestorationInvention.list({ sort: "code", limit: 50 }).then((page) => setInventions(page.items));
  }, []);

  const addToPipeline = async () => {
    setSaving(true);
    setMsg(null);
    try {
      const E = base44.entities;
      const found = await E.Project.filter({ name: PROJECT_NAME });
      const project = found[0] || await E.Project.create({
        name: PROJECT_NAME, project_type: "humanitarian_rd", status: "active", humanitarian_flag: true,
        description: "Ten invention candidates drawing on published science for human healing and planet restoration.",
      });
      const existing = await E.InventionCandidate.filter({ project_id: project.id });
      const have = new Set(existing.map((c) => c.name));
      const toAdd = inventions.filter((i) => !have.has(i.name)).map((i) => ({
        project_id: project.id, name: i.name, concept_summary: i.solution,
        technical_description: i.claim, novelty_basis: i.novelty, proposed_mechanism: i.science,
        feasibility_summary: `${i.firstStep} Risk: ${i.risk}`,
        readiness_level: "concept", humanitarian_flag: true, status: "candidate",
      }));
      if (toAdd.length) await E.InventionCandidate.bulkCreate(toAdd);
      setMsg(toAdd.length ? `Added ${toAdd.length} candidates to your invention pipeline for review.` : "All 10 are already in your pipeline.");
    } catch (e) {
      setMsg(e.message || "Could not add to pipeline.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="border-b border-slate-800 px-4 py-3 sticky top-0 z-40 bg-slate-950/95 backdrop-blur flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Link to="/zds33-admin" className="text-slate-400 hover:text-white"><ArrowLeft size={18} /></Link>
          <div>
            <h1 className="text-white font-black text-sm">Restoration Invention Portfolio</h1>
            <p className="text-slate-500 text-[10px]">10 candidates for healing humanity and restoring the planet</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={addToPipeline} disabled={saving || !inventions}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 text-xs font-bold">
            {saving ? <Loader2 className="animate-spin" size={13} /> : <GitBranch size={13} />} Add to pipeline
          </button>
          <button onClick={() => generateRestorationPortfolioPdf(inventions)} disabled={!inventions}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold">
            <Download size={13} /> Investor PDF
          </button>
        </div>
      </div>

      <div className="px-4 py-4 max-w-3xl mx-auto">
        <div className="rounded-xl border border-amber-700/40 bg-amber-950/20 p-4 mb-4 flex gap-3">
          <AlertTriangle className="text-amber-400 flex-shrink-0 mt-0.5" size={18} />
          <p className="text-amber-200/90 text-xs leading-relaxed">{PORTFOLIO_NOTE}</p>
        </div>
        {msg && <p className="text-cyan-300 text-xs mb-3">{msg}</p>}
        <p className="text-slate-500 text-[11px] mb-3">Tap any invention for the problem, the new idea, the science, a draft claim, likely licensees and the first experiment. The number is an AI judgment out of 100, not a measured result.</p>
        <div className="space-y-2">
          {!inventions && <Loader2 className="animate-spin text-cyan-400 mx-auto" size={20} />}
          {(inventions || []).map((inv) => <RestorationInventionCard key={inv.code} inv={inv} />)}
        </div>
      </div>
    </div>
  );
}