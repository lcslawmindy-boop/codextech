import { useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { formatPrice } from "@/lib/academy";
import CourseEditor from "./CourseEditor";

export default function CoursesTab({ courseId, onOpen }) {
  const client = useQueryClient();
  const { data: courses = [], isLoading } = useQuery({
    queryKey: ["academy-admin-courses"],
    queryFn: async () => (await base44.entities.AcademyCourse.list({ sort: "-updated_date", limit: 100 })).items,
  });
  const { data: lessons } = useQuery({
    queryKey: ["academy-admin-lessons", courseId],
    queryFn: async () => (await base44.entities.AcademyLesson.filter({ course_id: courseId }, { sort: "position", limit: 200 })).items,
    enabled: !!courseId,
  });
  const refresh = () => Promise.all(["academy-admin-courses", "academy-admin-lessons", "academy-courses", "academy-course", "academy-subjects", "academy-inventory"].map((k) => client.invalidateQueries({ queryKey: [k] })));

  if (isLoading) return <p className="text-academy-dim">Loading courses…</p>;
  const course = courses.find((c) => c.id === courseId);
  if (courseId && (!course || !lessons)) return <p className="text-academy-dim">Loading course…</p>;
  if (course) return <CourseEditor key={course.id} course={course} lessons={lessons} onBack={() => onOpen(null)} onChanged={refresh} />;

  return (
    <ul className="divide-y divide-academy-line border-y border-academy-line">
      {courses.map((c) => (
        <li key={c.id} className="py-4 flex flex-wrap items-center justify-between gap-4">
          <div><p className="font-semibold">{c.title}</p><p className="text-sm text-academy-dim">{c.status === "published" ? "Published" : "Draft"}, {c.lesson_count} lessons, {formatPrice(c)}</p></div>
          <button onClick={() => onOpen(c.id)} className="px-4 text-sm border border-academy-line hover:border-academy-teal">Edit</button>
        </li>
      ))}
    </ul>
  );
}