import { useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { base44 } from "@/api/base44Client";

// Mark complete and personal notes. Guests are asked to sign in instead.
export default function LessonTools({ lessonId, progress }) {
  const { record, ready, signedIn, save } = progress;
  const [note, setNote] = useState("");
  const [status, setStatus] = useState("");
  useEffect(() => { setNote(record?.notes?.[lessonId] || ""); setStatus(""); }, [lessonId, ready]);

  if (!ready) return null;
  if (!signedIn) {
    return (
      <div className="border border-academy-line p-5">
        <p>Sign in to save your progress and notes.</p>
        <button onClick={() => base44.auth.redirectToLogin(window.location.href)} className="mt-3 inline-flex items-center px-5 font-semibold bg-academy-gold text-academy-night">Sign in</button>
      </div>
    );
  }

  const done = (record.completed_lesson_ids || []).includes(lessonId);
  const toggle = () => save({
    last_lesson_id: lessonId,
    completed_lesson_ids: done ? record.completed_lesson_ids.filter((id) => id !== lessonId) : [...(record.completed_lesson_ids || []), lessonId],
  });
  const saveNote = async () => {
    if (note === (record.notes?.[lessonId] || "")) return;
    setStatus("Saving…");
    try {
      await save({ notes: { ...(record.notes || {}), [lessonId]: note } });
      setStatus("Saved");
    } catch {
      setStatus("Your note didn't save. Click away again to retry.");
    }
  };

  return (
    <div className="border border-academy-line p-5 space-y-4">
      <button onClick={toggle} aria-pressed={done} className={`inline-flex items-center gap-2 px-5 font-semibold ${done ? "bg-academy-teal text-academy-night" : "border border-academy-line hover:border-academy-teal"}`}>
        <CheckCircle2 size={18} />{done ? "Completed" : "Mark complete"}
      </button>
      <label className="block">
        <span className="text-sm text-academy-dim">My notes for this lesson</span>
        <textarea rows={4} value={note} onChange={(e) => { setNote(e.target.value); setStatus(""); }} onBlur={saveNote}
          className="mt-1 w-full p-3 bg-academy-night border border-academy-line text-academy-ink focus:outline-none focus:border-academy-teal selectable" />
      </label>
      <p className="text-sm text-academy-dim" aria-live="polite">{status || "Notes save when you click away."}</p>
    </div>
  );
}