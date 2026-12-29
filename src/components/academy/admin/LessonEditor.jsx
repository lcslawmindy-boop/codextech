import { useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { EVIDENCE_LABEL } from "@/lib/academy";
import AdminField from "./AdminField";
import QuizEditor from "./QuizEditor";

const BODY = [["simplified", "Simplified", 10], ["technical", "Technical", 12], ["advanced", "Advanced", 12], ["applications", "Where you meet it", 5], ["misconceptions", "Common misconceptions", 5], ["summary", "Summary", 3]];
const btn = "inline-flex items-center gap-2 px-4 text-sm border border-academy-line hover:border-academy-teal disabled:opacity-50";

// What still blocks approval. Nothing reaches students until this list is empty.
function blockers(l) {
  const list = [];
  if (!l.simplified || !l.technical || !l.advanced || !l.summary) list.push("write all three levels and the summary");
  if (!l.citations?.length) list.push("add at least one source");
  if (l.citations?.some((c) => !c.verified)) list.push("verify every source");
  if (l.claims_to_review?.length) list.push("resolve the flagged claims");
  return list;
}

export default function LessonEditor({ lesson, onSaved }) {
  const [f, setF] = useState(lesson);
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState("");
  const set = (k) => (v) => setF((old) => ({ ...old, [k]: v }));
  const cite = (i, changes) => set("citations")(f.citations.map((c, n) => (n === i ? { ...c, ...changes } : c)));
  const blocked = blockers(f);

  const run = async (name, work) => {
    setBusy(name);
    setMsg("");
    try { await work(); await onSaved(); setMsg("Saved."); }
    catch (e) { setMsg(e.response?.data?.error || e.message); }
    finally { setBusy(""); }
  };
  const save = (status) => run(status, async () => {
    const { id, created_date, updated_date, created_by_id, created_by, is_sample, ...fields } = f;
    await base44.entities.AcademyLesson.update(id, { ...fields, minutes: Number(f.minutes) || 0, status });
    set("status")(status);
  });
  const generate = () => {
    if (f.simplified && !window.confirm("Replace this lesson's text with a new AI draft?")) return;
    run("ai", async () => { const { data } = await base44.functions.invoke("academyDraft", { lesson_id: f.id }); setF(data.lesson); });
  };

  return (
    <div className="space-y-4 py-4">
      <div className="grid sm:grid-cols-[1fr_120px_160px] gap-3">
        <AdminField label="Title" value={f.title} onChange={set("title")} />
        <AdminField label="Minutes" type="number" value={f.minutes} onChange={set("minutes")} />
        <AdminField label="Simulation" value={f.simulation || "none"} onChange={set("simulation")} options={[["none", "None"], ["wave", "Travelling wave"], ["interference", "Interference"]]} />
      </div>
      <AdminField label="Goal" value={f.objective} onChange={set("objective")} />
      <button onClick={generate} disabled={!!busy} className={btn}>{busy === "ai" && <Loader2 size={15} className="animate-spin" />}{busy === "ai" ? "Writing, this can take a minute…" : "Write AI draft"}</button>
      {BODY.map(([k, label, rows]) => <AdminField key={k} label={label} rows={rows} value={f[k]} onChange={set(k)} />)}
      <QuizEditor quiz={f.quiz || []} onChange={set("quiz")} />

      <div>
        <h4 className="font-semibold">Sources</h4>
        {(f.citations || []).map((c, i) => (
          <div key={i} className="grid sm:grid-cols-[2fr_2fr_1fr_auto_auto] gap-3 items-end mt-2">
            <AdminField label={`[${i + 1}] Reference`} value={c.label} onChange={(v) => cite(i, { label: v, verified: false })} />
            <AdminField label="Link or DOI" value={c.url} onChange={(v) => cite(i, { url: v, verified: false })} />
            <AdminField label="Type" value={c.kind} onChange={(v) => cite(i, { kind: v })} options={Object.entries(EVIDENCE_LABEL)} />
            <label className="flex items-center gap-2 min-h-[44px] text-sm"><input type="checkbox" checked={!!c.verified} onChange={(e) => cite(i, { verified: e.target.checked })} className="w-5 h-5 accent-academy-gold" />I checked it</label>
            <button aria-label={`Remove source ${i + 1}`} onClick={() => set("citations")(f.citations.filter((_, n) => n !== i))} className="px-3 text-academy-dim hover:text-academy-gold"><Trash2 size={16} /></button>
          </div>
        ))}
        <button onClick={() => set("citations")([...(f.citations || []), { label: "", url: "", kind: "unverified", verified: false }])} className={`${btn} mt-3`}>Add source</button>
      </div>

      {f.claims_to_review?.length > 0 && (
        <div className="border border-academy-gold p-4">
          <h4 className="font-semibold text-academy-gold">Claims to check</h4>
          <ul className="mt-2 space-y-2">
            {f.claims_to_review.map((claim, i) => (
              <li key={i} className="flex items-center justify-between gap-4"><span>{claim}</span>
                <button onClick={() => set("claims_to_review")(f.claims_to_review.filter((_, n) => n !== i))} className="text-sm text-academy-teal whitespace-nowrap">Resolved</button></li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button onClick={() => save("draft")} disabled={!!busy} className={btn}>Save as draft</button>
        <button onClick={() => save("approved")} disabled={!!busy || blocked.length > 0} className="px-5 text-sm font-semibold bg-academy-gold text-academy-night disabled:opacity-40">Approve lesson</button>
        <span className="text-sm text-academy-dim" role="status">{msg || (blocked.length ? `Before approval: ${blocked.join(", ")}.` : "")}</span>
      </div>
    </div>
  );
}