import { Link } from "react-router-dom";
import { CheckCircle2, Circle, Lock } from "lucide-react";

export default function CurriculumNav({ course, lessons, currentId, done = [] }) {
  const modules = [...new Set(lessons.map((l) => l.module))];
  return (
    <nav aria-label="Course lessons" className="space-y-6">
      {modules.map((m) => (
        <div key={m}>
          <p className="text-sm text-academy-dim mb-2">{m}</p>
          <ul>
            {lessons.filter((l) => l.module === m).map((l) => {
              const Icon = l.locked ? Lock : done.includes(l.id) ? CheckCircle2 : Circle;
              const current = l.id === currentId;
              return (
                <li key={l.id}>
                  <Link to={`/academy/learn/${course.slug}?lesson=${l.id}`} aria-current={current ? "page" : undefined}
                    className={`flex items-center gap-3 py-2 px-2 -mx-2 ${current ? "bg-academy-panel text-academy-gold" : l.locked ? "text-academy-dim" : "hover:text-academy-gold"}`}>
                    <Icon size={16} className={done.includes(l.id) ? "text-academy-teal shrink-0" : "shrink-0"} aria-hidden="true" />
                    <span className="text-sm">{l.title}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}