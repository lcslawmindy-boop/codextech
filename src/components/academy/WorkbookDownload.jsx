import { useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import generateAcademyPdf from "@/lib/generateAcademyPdf";

export default function WorkbookDownload({ course, lessons }) {
  const [paper, setPaper] = useState("letter");
  const [lowInk, setLowInk] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const download = async () => {
    setBusy(true);
    setError("");
    try {
      const full = await Promise.all(lessons.map((l) => base44.functions.invoke("academyContent", { slug: course.slug, lesson_id: l.id })));
      generateAcademyPdf({ title: course.title, subtitle: "Student workbook", lessons: full.map((r) => r.data.lesson), paper, lowInk });
    } catch {
      setError("The workbook couldn't be prepared. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="border border-academy-line p-5">
      <h2 className="font-academyhead text-2xl">Course workbook</h2>
      <p className="text-academy-dim mt-1">Every lesson with questions, writing space, sources and an answer key.</p>
      <div className="flex flex-wrap items-center gap-4 mt-4">
        <select aria-label="Paper size" value={paper} onChange={(e) => setPaper(e.target.value)} className="h-11 px-3 bg-academy-night border border-academy-line">
          <option value="letter">US Letter</option><option value="a4">A4</option>
        </select>
        <label className="flex items-center gap-2 min-h-[44px]"><input type="checkbox" checked={lowInk} onChange={(e) => setLowInk(e.target.checked)} className="w-5 h-5 accent-academy-gold" />Low ink</label>
        <button onClick={download} disabled={busy} className="inline-flex items-center gap-2 px-5 font-semibold border border-academy-gold text-academy-gold disabled:opacity-60">
          {busy ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}Download PDF
        </button>
      </div>
      {error && <p role="alert" className="text-academy-gold mt-3">{error}</p>}
    </section>
  );
}