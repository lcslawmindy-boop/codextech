import { useState } from "react";

export default function Quiz({ questions }) {
  const [answers, setAnswers] = useState({});
  if (!questions?.length) return null;
  const done = Object.keys(answers).length;
  const right = questions.filter((q, i) => answers[i] === q.answer_index).length;

  return (
    <section>
      <h2 className="font-academyhead text-2xl mb-4">Check your understanding</h2>
      <div className="space-y-7">
        {questions.map((q, i) => {
          const picked = answers[i];
          const answered = picked !== undefined;
          return (
            <fieldset key={i}>
              <legend className="font-semibold mb-2">{q.question}</legend>
              <div className="grid sm:grid-cols-2 gap-2">
                {q.options.map((option, n) => {
                  const correct = answered && n === q.answer_index;
                  const wrong = answered && n === picked && n !== q.answer_index;
                  return (
                    <button key={n} disabled={answered} aria-pressed={picked === n} onClick={() => setAnswers({ ...answers, [i]: n })}
                      className={`text-left px-4 py-2 border ${correct ? "border-academy-teal bg-academy-teal/15" : wrong ? "border-academy-gold bg-academy-gold/10" : "border-academy-line enabled:hover:border-academy-teal"}`}>
                      {option}{correct && <span className="text-academy-teal"> (correct)</span>}{wrong && <span className="text-academy-gold"> (your answer)</span>}
                    </button>
                  );
                })}
              </div>
              {answered && <p role="status" className="text-academy-dim mt-2">{q.explanation}</p>}
            </fieldset>
          );
        })}
      </div>
      {done === questions.length && (
        <p className="mt-6">
          You got {right} of {questions.length} right.{" "}
          <button onClick={() => setAnswers({})} className="text-academy-teal underline underline-offset-4">Try again</button>
        </p>
      )}
    </section>
  );
}