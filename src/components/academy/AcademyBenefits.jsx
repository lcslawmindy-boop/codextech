import { Eye, BookMarked, SlidersHorizontal, Layers, FileDown, Compass } from "lucide-react";

const ITEMS = [
  [Eye, "Seen, not just read", "Figures and live simulations show what the equations mean."],
  [Layers, "Three depths per lesson", "Switch between simplified, technical and advanced at any time."],
  [BookMarked, "Sources you can check", "Each lesson lists its sources and labels how well established each one is."],
  [SlidersHorizontal, "Learn by adjusting", "Change a variable, watch the result and read the governing equation."],
  [FileDown, "Print what you learn", "Download guides in full color or low ink, in US Letter or A4."],
  [Compass, "Your pace", "Self-paced lessons with quizzes and saved progress."],
];

export default function AcademyBenefits() {
  return (
    <section className="max-w-6xl mx-auto px-5 pt-24">
      <h2 className="font-academyhead text-4xl max-w-xl">Why learn with ZARP Academy?</h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-10 mt-10">
        {ITEMS.map(([Icon, title, text]) => (
          <div key={title} className="border-t border-academy-line pt-5">
            <Icon className="text-academy-teal" size={26} aria-hidden="true" />
            <h3 className="font-semibold text-lg mt-3">{title}</h3>
            <p className="text-academy-dim mt-1">{text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}