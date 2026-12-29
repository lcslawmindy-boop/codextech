import { useState } from "react";
import InventoryTab from "@/components/academy/admin/InventoryTab";
import CoursesTab from "@/components/academy/admin/CoursesTab";
import ActivityTab from "@/components/academy/admin/ActivityTab";
import { useAcademySeo } from "@/lib/academy";

const TABS = [["courses", "Courses"], ["inventory", "Existing catalog"], ["activity", "Activity"]];

export default function AcademyAdmin() {
  const [tab, setTab] = useState("courses");
  const [courseId, setCourseId] = useState(null);
  useAcademySeo({ title: "Course administration", noindex: true });
  const open = (id) => { setCourseId(id); setTab("courses"); };

  return (
    <div className="max-w-6xl mx-auto px-5 pt-12">
      <h1 className="font-academyhead text-4xl">Course administration</h1>
      <div className="flex gap-6 border-b border-academy-line mt-6 mb-8" role="tablist">
        {TABS.map(([key, label]) => (
          <button key={key} role="tab" aria-selected={tab === key} onClick={() => setTab(key)} className={`border-b-2 -mb-px ${tab === key ? "border-academy-gold text-academy-gold" : "border-transparent text-academy-dim"}`}>{label}</button>
        ))}
      </div>
      {tab === "courses" && <CoursesTab courseId={courseId} onOpen={setCourseId} />}
      {tab === "inventory" && <InventoryTab onOpenCourse={open} />}
      {tab === "activity" && <ActivityTab />}
    </div>
  );
}