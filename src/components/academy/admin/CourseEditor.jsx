import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { LEVEL_LABEL } from "@/lib/academy";
import AdminField from "./AdminField";
import LessonEditor from "./LessonEditor";

const btn = "inline-flex items-center px-4 text-sm border border-academy-line hover:border-academy-teal disabled:opacity-50";

export default function CourseEditor({ course, lessons, onBack, onChanged }) {
  const [f, setF] = useState({ ...course, price: course.price_cents ? course.price_cents / 100 : "", goals: (course.objectives || []).join("\n") });
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (v) => setF((old) => ({ ...old, [k]: v }));
  const approved = lessons.filter((l) => l.status === "approved").length;
  const cents = Math.round(Number(f.price) * 100) || 0;
  const ready = lessons.length > 0 && approved === lessons.length && (f.is_free || cents >= 50);

  const act = async (work, done) => {
    setBusy(true);
    setMsg("");
    try { await work(); await onChanged(); setMsg(done); }
    catch (e) { setMsg(e.message); }
    finally { setBusy(false); }
  };
  const save = (status, done) => act(() => base44.entities.AcademyCourse.update(course.id, {
    title: f.title, subject: f.subject, summary: f.summary, description: f.description, audience: f.audience,
    prerequisites: f.prerequisites, evidence_note: f.evidence_note, level: f.level, cover_style: f.cover_style,
    objectives: f.goals.split("\n").map((g) => g.trim()).filter(Boolean),
    is_free: !!f.is_free, featured: !!f.featured, price_cents: f.is_free ? 0 : cents, status,
    lesson_count: lessons.length, total_minutes: lessons.reduce((n, l) => n + (l.minutes || 0), 0),
  }), done);
  const addLesson = () => act(() => base44.entities.AcademyLesson.create({
    course_id: course.id, position: Math.max(0, ...lessons.map((l) => l.position || 0)) + 1, module: lessons.at(-1)?.module || "Module 1", title: "New lesson", minutes: 15, status: "outline",
  }), "Lesson added.");
  const removeLesson = (l) => window.confirm(`Delete "${l.title}"?`) && act(() => base44.entities.AcademyLesson.delete(l.id), "Lesson deleted.");
  const removeCourse = () => window.confirm("Delete this draft and its lessons? Your original catalog item stays.") && act(async () => {
    await base44.entities.AcademyLesson.deleteMany({ course_id: course.id });
    if (course.inventory_id) await base44.entities.AcademyInventory.update(course.inventory_id, { course_id: "" });
    await base44.entities.AcademyCourse.delete(course.id);
    onBack();
  }, "");

  return (
    <div className="space-y-6">
      <button onClick={onBack} className="inline-flex items-center gap-2 text-academy-teal"><ArrowLeft size={16} />All courses</button>
      <div className="grid sm:grid-cols-2 gap-4">
        <AdminField label="Title" value={f.title} onChange={set("title")} />
        <AdminField label="Subject" value={f.subject} onChange={set("subject")} />
        <AdminField label="Level" value={f.level} onChange={set("level")} options={Object.entries(LEVEL_LABEL)} />
        <AdminField label="Cover figure" value={f.cover_style} onChange={set("cover_style")} options={[["wave", "Waves"], ["field", "Field lines"], ["network", "Network"], ["orbit", "Orbits"], ["lattice", "Crystal lattice"]]} />
        <AdminField label="Price in USD" type="number" value={f.price} onChange={set("price")} />
        <div className="flex gap-6 items-end">
          {[["is_free", "Free course"], ["featured", "Featured"]].map(([k, l]) => (
            <label key={k} className="flex items-center gap-2 min-h-[44px]"><input type="checkbox" checked={!!f[k]} onChange={(e) => set(k)(e.target.checked)} className="w-5 h-5 accent-academy-gold" />{l}</label>
          ))}
        </div>
      </div>
      <AdminField label="Card summary" rows={2} value={f.summary} onChange={set("summary")} />
      <AdminField label="Description" rows={5} value={f.description} onChange={set("description")} />
      <AdminField label="What students will learn, one per line" rows={5} value={f.goals} onChange={set("goals")} />
      <div className="grid sm:grid-cols-2 gap-4">
        <AdminField label="Who it's for" rows={3} value={f.audience} onChange={set("audience")} />
        <AdminField label="Prerequisites" rows={3} value={f.prerequisites} onChange={set("prerequisites")} />
      </div>
      <AdminField label="About the evidence (shown to buyers)" rows={3} value={f.evidence_note} onChange={set("evidence_note")} />

      <div className="flex flex-wrap items-center gap-3">
        <button disabled={busy} onClick={() => save(f.status, "Saved.")} className={btn}>Save details</button>
        {course.status === "published"
          ? <button disabled={busy} onClick={() => { set("status")("draft"); save("draft", "Taken off the storefront."); }} className={btn}>Unpublish</button>
          : <button disabled={busy || !ready} onClick={() => { set("status")("published"); save("published", "Published."); }} className="px-5 text-sm font-semibold bg-academy-gold text-academy-night disabled:opacity-40">Publish course</button>}
        <Link to={`/academy/course/${course.slug}`} className={btn}>View page</Link>
        {course.status !== "published" && <button disabled={busy} onClick={removeCourse} className={btn}>Delete draft</button>}
        <span role="status" className="text-sm text-academy-dim">{msg || `${approved} of ${lessons.length} lessons approved. Publishing needs all of them, plus a price or the free setting.`}</span>
      </div>

      <div>
        <h3 className="font-academyhead text-2xl">Lessons</h3>
        {lessons.map((l) => (
          <details key={l.id} className="border-b border-academy-line">
            <summary className="cursor-pointer min-h-[52px] flex items-center justify-between gap-4"><span>{l.position}. {l.title}</span><span className={`text-sm ${l.status === "approved" ? "text-academy-teal" : "text-academy-gold"}`}>{l.status === "approved" ? "Approved" : l.status === "draft" ? "Draft" : "Outline only"}</span></summary>
            <LessonEditor lesson={l} onSaved={onChanged} />
            <button onClick={() => removeLesson(l)} className="text-sm text-academy-dim hover:text-academy-gold mb-3">Delete lesson</button>
          </details>
        ))}
        <button disabled={busy} onClick={addLesson} className={`${btn} mt-4`}>Add lesson</button>
      </div>
    </div>
  );
}