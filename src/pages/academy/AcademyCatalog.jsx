import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { LayoutGrid, List } from "lucide-react";
import { base44 } from "@/api/base44Client";
import CourseCard from "@/components/academy/CourseCard";
import { useAcademyCourses } from "@/hooks/useAcademyCourses";
import { LEVEL_LABEL, useAcademySeo } from "@/lib/academy";

const field = "h-12 px-3 max-w-full bg-academy-panel border border-academy-line text-academy-ink focus:outline-none focus:border-academy-teal";
const DURATION = { short: { $lte: 120 }, medium: { $gt: 120, $lte: 360 }, long: { $gt: 360 } };

export default function AcademyCatalog() {
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [view, setView] = useState("grid");
  const get = (key) => params.get(key) || "";
  const set = (key) => (e) => {
    const next = new URLSearchParams(params);
    if (e.target.value) next.set(key, e.target.value);
    else next.delete(key);
    setParams(next, { replace: true });
  };
  useEffect(() => { const id = setTimeout(() => setSearch(query.trim()), 300); return () => clearTimeout(id); }, [query]);
  useAcademySeo({ title: "Course library", description: "Browse ZARP Academy science and engineering courses by subject, level, length and price." });

  const { data: subjects = [] } = useQuery({
    queryKey: ["academy-subjects"],
    queryFn: async () => (await base44.entities.AcademyCourse.filter({ status: "published" }, { distinct: "subject" })).items,
  });
  const { courses, isLoading, isError, hasNextPage, fetchNextPage } = useAcademyCourses({
    ...(get("level") && { level: get("level") }),
    ...(get("subject") && { subject: get("subject") }),
    ...(get("price") && { is_free: get("price") === "free" }),
    ...(DURATION[get("length")] && { total_minutes: DURATION[get("length")] }),
    ...(search && { title: { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" } }),
  });

  return (
    <div className="max-w-6xl mx-auto px-5 pt-14">
      <h1 className="font-academyhead text-5xl">Course library</h1>
      <div className="flex flex-wrap gap-3 mt-8">
        <input type="search" aria-label="Search course titles" placeholder="Search course titles" value={query} onChange={(e) => setQuery(e.target.value)} className={`${field} flex-1 min-w-[220px]`} />
        <select aria-label="Subject" value={get("subject")} onChange={set("subject")} className={field}>
          <option value="">All subjects</option>
          {subjects.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select aria-label="Level" value={get("level")} onChange={set("level")} className={field}>
          <option value="">All levels</option>
          {Object.entries(LEVEL_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </select>
        <select aria-label="Length" value={get("length")} onChange={set("length")} className={field}>
          <option value="">Any length</option><option value="short">Up to 2 hours</option><option value="medium">2 to 6 hours</option><option value="long">Over 6 hours</option>
        </select>
        <select aria-label="Price" value={get("price")} onChange={set("price")} className={field}>
          <option value="">Any price</option><option value="free">Free</option><option value="paid">Paid</option>
        </select>
        <div className="flex border border-academy-line" role="group" aria-label="Layout">
          {[["grid", LayoutGrid, "Grid view"], ["list", List, "List view"]].map(([key, Icon, label]) => (
            <button key={key} aria-label={label} aria-pressed={view === key} onClick={() => setView(key)} className={`w-12 flex items-center justify-center ${view === key ? "bg-academy-teal text-academy-night" : "text-academy-dim"}`}><Icon size={18} /></button>
          ))}
        </div>
      </div>
      {isLoading && <p className="text-academy-dim mt-8">Loading courses…</p>}
      {isError && <p role="alert" className="mt-8">Courses couldn't load. Refresh the page to try again.</p>}
      {!isLoading && !isError && courses.length === 0 && <p className="mt-8">No courses match these filters. Try clearing one.</p>}
      <div className={`mt-8 grid gap-6 ${view === "grid" ? "md:grid-cols-2 lg:grid-cols-3" : ""}`}>
        {courses.map((c) => <CourseCard key={c.id} course={c} list={view === "list"} />)}
      </div>
      {hasNextPage && <button onClick={() => fetchNextPage()} className="mt-8 px-6 border border-academy-line hover:border-academy-teal">Load more courses</button>}
    </div>
  );
}