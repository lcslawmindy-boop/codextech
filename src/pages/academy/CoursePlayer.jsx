import { useEffect } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ChevronLeft, ChevronRight, Lock } from "lucide-react";
import CurriculumNav from "@/components/academy/CurriculumNav";
import LessonBody from "@/components/academy/LessonBody";
import LessonTools from "@/components/academy/LessonTools";
import EnrollButton from "@/components/academy/EnrollButton";
import WorkbookDownload from "@/components/academy/WorkbookDownload";
import AcademyNotFound from "@/components/academy/AcademyNotFound";
import { useAcademyCourse } from "@/hooks/useAcademyCourses";
import { useAcademyProgress } from "@/hooks/useAcademyProgress";
import { useAcademySeo } from "@/lib/academy";

export default function CoursePlayer() {
  const { slug } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { data: outline, isLoading } = useAcademyCourse(slug);
  const course = outline?.course;
  const lessons = outline?.lessons || [];
  const progress = useAcademyProgress(course, lessons.length);
  const requested = params.get("lesson");
  const lessonId = requested || progress.record?.last_lesson_id || lessons.find((l) => !l.locked)?.id;
  const meta = lessons.find((l) => l.id === lessonId);
  const { data: open, isLoading: loadingLesson } = useAcademyCourse(slug, meta && !meta.locked ? lessonId : null);
  useAcademySeo({ title: meta ? `${meta.title}: ${course?.title}` : course?.title, description: meta?.objective, noindex: !!meta?.locked });

  // Wait for saved progress before choosing a lesson, so returning students resume where they stopped.
  useEffect(() => {
    if (!requested && progress.ready && lessonId) navigate(`?lesson=${lessonId}`, { replace: true });
  }, [requested, progress.ready, lessonId]);

  useEffect(() => {
    if (requested && meta && !meta.locked && progress.signedIn && progress.record.last_lesson_id !== requested) {
      progress.save({ last_lesson_id: requested });
    }
    window.scrollTo(0, 0);
  }, [requested, meta?.id, progress.signedIn]);

  if (isLoading) return <p className="max-w-6xl mx-auto px-5 py-24 text-academy-dim">Loading course…</p>;
  if (!course) return <AcademyNotFound />;
  if (lessons.length && requested && !meta) return <AcademyNotFound what="lesson" />;

  const index = lessons.findIndex((l) => l.id === lessonId);
  const prev = lessons[index - 1];
  const next = lessons[index + 1];
  const step = (l, Icon, label) => l && (
    <Link to={`?lesson=${l.id}`} className="inline-flex items-center gap-2 px-4 border border-academy-line hover:border-academy-teal">
      {Icon === ChevronLeft && <Icon size={16} />}{label}{Icon === ChevronRight && <Icon size={16} />}
    </Link>
  );

  return (
    <div className="max-w-6xl mx-auto px-5 pt-8 lg:grid lg:grid-cols-[260px_1fr] gap-12">
      <details className="lg:hidden border border-academy-line px-4 mb-6">
        <summary className="cursor-pointer min-h-[48px] flex items-center font-semibold">Lessons</summary>
        <div className="pb-4"><CurriculumNav course={course} lessons={lessons} currentId={lessonId} done={progress.record?.completed_lesson_ids} /></div>
      </details>
      <aside className="hidden lg:block sticky top-20 self-start max-h-[calc(100vh-6rem)] overflow-y-auto pb-8">
        <Link to={`/academy/course/${course.slug}`} className="font-academyhead text-lg text-academy-gold leading-snug">{course.title}</Link>
        <div className="mt-6"><CurriculumNav course={course} lessons={lessons} currentId={lessonId} done={progress.record?.completed_lesson_ids} /></div>
      </aside>

      <article className="min-w-0 space-y-10">
        {!meta ? <p className="text-academy-dim">This course has no lessons yet.</p> : (
          <>
            <header>
              <p className="text-academy-teal text-sm">{meta.module}</p>
              <h1 className="font-academyhead text-4xl md:text-5xl leading-tight mt-1 text-balance">{meta.title}</h1>
            </header>
            {meta.locked ? (
              <div className="border border-academy-line p-6 max-w-lg">
                <p className="flex items-center gap-2 font-semibold"><Lock size={18} />This lesson is part of the full course.</p>
                <div className="mt-4"><EnrollButton course={course} enrolled={false} /></div>
              </div>
            ) : loadingLesson || !open?.lesson ? <p className="text-academy-dim">Loading lesson…</p> : <LessonBody key={lessonId} lesson={open.lesson} />}
            {!meta.locked && <LessonTools lessonId={lessonId} progress={progress} />}
            <div className="flex justify-between gap-3 border-t border-academy-line pt-6">
              <span>{step(prev, ChevronLeft, "Previous")}</span>
              <span>{step(next, ChevronRight, "Next lesson")}</span>
            </div>
            {lessons.every((l) => !l.locked) && <WorkbookDownload course={course} lessons={lessons} />}
          </>
        )}
      </article>
    </div>
  );
}