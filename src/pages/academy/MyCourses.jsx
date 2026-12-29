import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Award } from "lucide-react";
import { base44 } from "@/api/base44Client";
import generateCertificatePdf from "@/lib/generateCertificatePdf";
import { formatPrice, useAcademySeo } from "@/lib/academy";

export default function MyCourses() {
  const [params] = useSearchParams();
  const [state, setState] = useState(null);
  useAcademySeo({ title: "My courses", noindex: true });

  useEffect(() => {
    (async () => {
      const me = await base44.auth.me().catch((e) => (e.status === 401 || e.status === 403 ? null : Promise.reject(e)));
      if (!me) return base44.auth.redirectToLogin(window.location.href);
      const [enrolled, progress] = await Promise.all([
        base44.entities.AcademyEnrollment.filter({ user_email: me.email.toLowerCase(), status: "active" }, { sort: "-created_date", limit: 100 }),
        base44.entities.AcademyProgress.filter({ created_by_id: me.id }, { sort: "-updated_date", limit: 100 }),
      ]);
      setState({ me, enrolled: enrolled.items, progress: progress.items });
    })();
  }, []);

  if (!state) return <p className="max-w-6xl mx-auto px-5 py-24 text-academy-dim">Loading your courses…</p>;
  const owned = new Set(state.enrolled.map((e) => e.course_id));
  const rows = [
    ...state.enrolled.map((e) => ({ id: e.course_id, title: e.course_title, slug: e.course_slug, paid: e.amount_cents, date: e.created_date })),
    ...state.progress.filter((p) => !owned.has(p.course_id)).map((p) => ({ id: p.course_id, title: p.course_title, slug: p.course_slug })),
  ].map((r) => ({ ...r, progress: state.progress.find((p) => p.course_id === r.id) }));

  return (
    <div className="max-w-6xl mx-auto px-5 pt-14">
      <h1 className="font-academyhead text-5xl">My courses</h1>
      {params.get("purchase") && (
        <p role="status" className="mt-6 border-l-2 border-academy-teal pl-4 max-w-2xl">Thank you. Your course appears here once Stripe confirms the payment, usually within a minute. Refresh this page if it isn't listed yet. Use the same email you paid with.</p>
      )}
      {rows.length === 0 ? (
        <p className="mt-8 text-academy-dim">No courses yet. <Link to="/academy/courses" className="text-academy-teal underline underline-offset-4">Browse the library</Link></p>
      ) : (
        <ul className="mt-8 divide-y divide-academy-line border-y border-academy-line">
          {rows.map((r) => {
            const total = r.progress?.lesson_total || 0;
            const done = r.progress?.completed_lesson_ids?.length || 0;
            const pct = total ? Math.round((done / total) * 100) : 0;
            return (
              <li key={r.id} className="py-5 flex flex-wrap items-center gap-4 justify-between">
                <div className="min-w-0 flex-1">
                  <p className="font-academyhead text-2xl">{r.title}</p>
                  <div className="h-1.5 bg-academy-line mt-3 max-w-sm" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={`${r.title} progress`}>
                    <div className="h-full bg-academy-teal" style={{ width: `${pct}%` }} />
                  </div>
                  <p className="text-sm text-academy-dim mt-2">{done} of {total || "?"} lessons complete{r.paid ? `. Paid ${formatPrice({ price_cents: r.paid })} on ${new Date(r.date).toLocaleDateString()}` : ""}</p>
                </div>
                <div className="flex gap-2">
                  {total > 0 && done >= total && (
                    <button onClick={() => generateCertificatePdf({ name: state.me.full_name || state.me.email, courseTitle: r.title, date: new Date(r.progress.updated_date).toLocaleDateString("en-US", { dateStyle: "long" }) })}
                      className="inline-flex items-center gap-2 px-4 border border-academy-gold text-academy-gold"><Award size={16} />Certificate</button>
                  )}
                  <Link to={`/academy/learn/${r.slug}`} className="inline-flex items-center px-5 font-semibold bg-academy-gold text-academy-night hover:bg-academy-ink">{done ? "Continue" : "Start"}</Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}