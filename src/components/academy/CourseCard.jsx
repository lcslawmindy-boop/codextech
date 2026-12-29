import { Link } from "react-router-dom";
import CourseCover from "./CourseCover";
import { LEVEL_LABEL, formatDuration, formatPrice } from "@/lib/academy";

export default function CourseCard({ course, list = false }) {
  return (
    <article className={`border border-academy-line bg-academy-panel/60 ${list ? "sm:flex" : "flex flex-col"}`}>
      <CourseCover course={course} className={list ? "w-full h-44 sm:w-60 sm:h-auto shrink-0" : "w-full h-44"} />
      <div className="p-5 flex flex-col flex-1">
        <p className="text-sm text-academy-teal">{course.subject}</p>
        <h3 className="font-academyhead text-2xl leading-tight mt-1 text-balance">
          <Link to={`/academy/course/${course.slug}`} className="hover:text-academy-gold">{course.title}</Link>
        </h3>
        <p className="text-academy-dim mt-2">{course.summary}</p>
        <p className="text-sm text-academy-dim mt-4">
          {LEVEL_LABEL[course.level]}, {course.lesson_count} lessons, {formatDuration(course.total_minutes)}
        </p>
        <div className="flex flex-wrap items-center justify-between gap-3 mt-auto pt-5">
          <span className="font-academyhead text-2xl text-academy-gold">{formatPrice(course)}</span>
          <div className="flex gap-2">
            <Link to={`/academy/learn/${course.slug}`} className="inline-flex items-center px-4 text-sm font-semibold border border-academy-line hover:border-academy-teal">{course.is_free ? "Start learning" : "Preview lesson"}</Link>
            <Link to={`/academy/course/${course.slug}`} className="inline-flex items-center px-4 text-sm font-semibold bg-academy-gold text-academy-night hover:bg-academy-ink">View course</Link>
          </div>
        </div>
      </div>
    </article>
  );
}