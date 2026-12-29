import { Link, useParams } from "react-router-dom";
import { Lock, PlayCircle } from "lucide-react";
import CourseCover from "@/components/academy/CourseCover";
import EnrollButton from "@/components/academy/EnrollButton";
import AcademyNotFound from "@/components/academy/AcademyNotFound";
import CourseFaq from "@/components/academy/CourseFaq";
import { useAcademyCourse } from "@/hooks/useAcademyCourses";
import { LEVEL_LABEL, formatDuration, formatPrice, useAcademySeo } from "@/lib/academy";

export default function CourseSalesPage() {
  const { slug } = useParams();
  const { data, isLoading } = useAcademyCourse(slug);
  const course = data?.course;
  useAcademySeo({
    title: course?.title, description: course?.summary,
    jsonLd: course && { "@context": "https://schema.org", "@type": "Course", name: course.title, description: course.summary, provider: { "@type": "Organization", name: "ZARP Academy" }, offers: { "@type": "Offer", category: course.is_free ? "Free" : "Paid", price: (course.price_cents || 0) / 100, priceCurrency: "USD" } },
  });

  if (isLoading) return <p className="max-w-6xl mx-auto px-5 py-24 text-academy-dim">Loading course…</p>;
  if (!course) return <AcademyNotFound />;
  const modules = [...new Set(data.lessons.map((l) => l.module))];

  return (
    <div className="pb-24 md:pb-0">
      <section className="border-b border-academy-line">
        <div className="max-w-6xl mx-auto px-5 py-14 grid md:grid-cols-[1fr_380px] gap-10 items-start">
          <div>
            <p className="text-academy-teal">{course.subject}</p>
            <h1 className="font-academyhead text-5xl leading-tight mt-2 text-balance">{course.title}</h1>
            <p className="text-lg text-academy-dim mt-5 max-w-2xl">{course.description}</p>
            {course.evidence_note && <p className="mt-6 border-l-2 border-academy-gold pl-4 max-w-2xl"><span className="font-semibold">About the evidence: </span>{course.evidence_note}</p>}
          </div>
          <aside className="border border-academy-line bg-academy-panel/60">
            <CourseCover course={course} className="w-full h-48" />
            <div className="p-5 space-y-4">
              <p className="font-academyhead text-4xl text-academy-gold">{formatPrice(course)}</p>
              <ul className="text-academy-dim space-y-1">
                <li>{LEVEL_LABEL[course.level]} level</li>
                <li>{data.lessons.length} lessons, {formatDuration(course.total_minutes)}</li>
                <li>Three reading levels in every lesson</li>
                <li>Quizzes, sources and a printable guide</li>
              </ul>
              <div className="hidden md:block"><EnrollButton course={course} enrolled={data.enrolled} /></div>
            </div>
          </aside>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-5 pt-14 grid md:grid-cols-2 gap-12">
        <div>
          <h2 className="font-academyhead text-3xl">What you'll learn</h2>
          <ul className="mt-5 space-y-3">{(course.objectives || []).map((o) => <li key={o} className="border-l-2 border-academy-teal pl-4">{o}</li>)}</ul>
        </div>
        <div className="space-y-6">
          <div><h2 className="font-academyhead text-3xl">Who it's for</h2><p className="text-academy-dim mt-3">{course.audience}</p></div>
          <div><h2 className="font-academyhead text-3xl">Before you start</h2><p className="text-academy-dim mt-3">{course.prerequisites}</p></div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-5 pt-14">
        <h2 className="font-academyhead text-3xl">Curriculum</h2>
        {modules.map((m) => (
          <details key={m} open className="border-b border-academy-line py-4">
            <summary className="cursor-pointer font-semibold text-lg min-h-[44px] flex items-center">{m}</summary>
            <ul className="mt-2">
              {data.lessons.filter((l) => l.module === m).map((l) => (
                <li key={l.id} className="flex items-center justify-between gap-4 py-2">
                  {l.locked
                    ? <span className="flex items-center gap-3 text-academy-dim"><Lock size={16} aria-label="Locked" />{l.title}</span>
                    : <Link to={`/academy/learn/${course.slug}?lesson=${l.id}`} className="flex items-center gap-3 hover:text-academy-gold"><PlayCircle size={16} className="text-academy-teal" />{l.title}{l.is_preview && !course.is_free && <span className="text-sm text-academy-teal">Free preview</span>}</Link>}
                  <span className="text-sm text-academy-dim whitespace-nowrap">{l.minutes} min</span>
                </li>
              ))}
            </ul>
          </details>
        ))}
      </section>

      <CourseFaq course={course} />

      <div className="md:hidden fixed bottom-0 inset-x-0 z-30 p-3 bg-academy-night border-t border-academy-line safe-bottom">
        <EnrollButton course={course} enrolled={data.enrolled} />
      </div>
    </div>
  );
}