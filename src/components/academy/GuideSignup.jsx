import { useState } from "react";
import { Link } from "react-router-dom";
import { Download, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import generateAcademyPdf from "@/lib/generateAcademyPdf";

// The guide is a print edition of the free course, so it always matches the approved lessons.
export default function GuideSignup({ course }) {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [lessons, setLessons] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { data } = await base44.functions.invoke("academyContent", { slug: course.slug });
      const full = await Promise.all(data.lessons.map((l) => base44.functions.invoke("academyContent", { slug: course.slug, lesson_id: l.id })));
      await base44.entities.AcademyLead.create({ email: email.trim().toLowerCase(), marketing_consent: consent, source: "free_guide" });
      setLessons(full.map((r) => r.data.lesson));
    } catch {
      setError("We couldn't prepare your guide. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const download = (options) => generateAcademyPdf({ title: course.title, subtitle: "A free printable learning guide", lessons, ...options });
  const alt = "inline-flex items-center px-4 text-sm border border-academy-line hover:border-academy-teal";

  if (lessons) {
    return (
      <div role="status">
        <p className="font-academyhead text-2xl">Your guide is ready.</p>
        <div className="flex flex-wrap gap-2 mt-4">
          <button onClick={() => download({})} className="inline-flex items-center gap-2 px-5 font-semibold bg-academy-gold text-academy-night hover:bg-academy-ink"><Download size={16} />Download full color</button>
          <button onClick={() => download({ lowInk: true })} className={alt}>Low ink</button>
          <button onClick={() => download({ paper: "a4" })} className={alt}>A4 color</button>
          <button onClick={() => download({ paper: "a4", lowInk: true })} className={alt}>A4 low ink</button>
        </div>
        <Link to={`/academy/learn/${course.slug}`} className="inline-flex items-center mt-3 text-academy-teal underline underline-offset-4">Open the interactive version</Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <label className="block">
        <span className="text-sm text-academy-dim">Email address</span>
        <input type="email" required maxLength={200} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" className="mt-1 w-full h-12 px-4 bg-academy-night border border-academy-line text-academy-ink focus:outline-none focus:border-academy-teal" />
      </label>
      <label className="flex gap-3 text-sm text-academy-dim">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 w-5 h-5 shrink-0 accent-academy-gold" />
        Also send me course news. This is optional and doesn't affect your guide.
      </label>
      <button disabled={busy} className="inline-flex items-center gap-2 px-6 min-h-[48px] font-semibold bg-academy-gold text-academy-night hover:bg-academy-ink disabled:opacity-60">
        {busy && <Loader2 size={16} className="animate-spin" />}Get the free guide
      </button>
      {error && <p role="alert" className="text-academy-gold text-sm">{error}</p>}
      <p className="text-sm text-academy-dim">We store your email to record this request. We only send course news if you tick the box.</p>
    </form>
  );
}