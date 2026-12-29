import AdminField from "./AdminField";

export default function QuizEditor({ quiz, onChange }) {
  const edit = (i, changes) => onChange(quiz.map((q, n) => (n === i ? { ...q, ...changes } : q)));
  return (
    <div>
      <h4 className="font-semibold">Knowledge check</h4>
      {quiz.map((q, i) => (
        <div key={i} className="border border-academy-line p-4 mt-3 space-y-3">
          <AdminField label={`Question ${i + 1}`} value={q.question} onChange={(v) => edit(i, { question: v })} />
          <AdminField label="Answers, one per line" rows={4} value={q.options.join("\n")} onChange={(v) => edit(i, { options: v.split("\n") })} />
          <AdminField label="Correct answer" value={q.answer_index} onChange={(v) => edit(i, { answer_index: Number(v) })} options={q.options.map((o, n) => [n, o])} />
          <AdminField label="Explanation" value={q.explanation} onChange={(v) => edit(i, { explanation: v })} />
          <button onClick={() => onChange(quiz.filter((_, n) => n !== i))} className="text-sm text-academy-dim hover:text-academy-gold">Remove question</button>
        </div>
      ))}
      <button onClick={() => onChange([...quiz, { question: "", options: ["", ""], answer_index: 0, explanation: "" }])} className="mt-3 px-4 text-sm border border-academy-line hover:border-academy-teal">Add question</button>
    </div>
  );
}