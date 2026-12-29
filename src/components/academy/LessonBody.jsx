import { useState } from "react";
import Md from "./Md";
import Quiz from "./Quiz";
import WaveSim from "./WaveSim";
import InterferenceSim from "./InterferenceSim";
import { EVIDENCE_LABEL } from "@/lib/academy";

const LEVELS = [["simplified", "Simplified"], ["technical", "Technical"], ["advanced", "Advanced"]];
const SIMS = { wave: WaveSim, interference: InterferenceSim };

export default function LessonBody({ lesson }) {
  const [level, setLevel] = useState("simplified");
  const Sim = SIMS[lesson.simulation];

  return (
    <div className="space-y-12">
      <div>
        <p className="text-academy-dim max-w-[68ch]"><span className="text-academy-ink font-semibold">Goal: </span>{lesson.objective}</p>
        <div role="group" aria-label="Explanation level" className="inline-flex border border-academy-line my-6">
          {LEVELS.map(([key, label]) => (
            <button key={key} aria-pressed={level === key} onClick={() => setLevel(key)} className={`px-4 text-sm font-semibold ${level === key ? "bg-academy-teal text-academy-night" : "text-academy-dim hover:text-academy-ink"}`}>{label}</button>
          ))}
        </div>
        <Md>{lesson[level]}</Md>
      </div>

      {Sim && <Sim />}

      <div className="grid md:grid-cols-2 gap-10">
        {lesson.applications && <section><h2 className="font-academyhead text-2xl mb-3">Where you meet it</h2><Md>{lesson.applications}</Md></section>}
        {lesson.misconceptions && <section><h2 className="font-academyhead text-2xl mb-3">Common misconceptions</h2><Md>{lesson.misconceptions}</Md></section>}
      </div>

      <Quiz questions={lesson.quiz} />

      <section><h2 className="font-academyhead text-2xl mb-3">In short</h2><p className="max-w-[68ch]">{lesson.summary}</p></section>

      {lesson.citations?.length > 0 && (
        <section>
          <h2 className="font-academyhead text-2xl mb-3">Sources</h2>
          <ol className="space-y-3 list-decimal pl-5 max-w-[75ch]">
            {lesson.citations.map((c, i) => (
              <li key={i} id={`source-${i + 1}`} className="scroll-mt-24">
                {c.url ? <a href={c.url} target="_blank" rel="noreferrer" className="text-academy-teal underline underline-offset-4 break-words">{c.label}</a> : c.label}
                <span className="block text-sm text-academy-dim">{EVIDENCE_LABEL[c.kind] || "Unclassified"}{c.verified ? "" : ", not yet verified"}</span>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}