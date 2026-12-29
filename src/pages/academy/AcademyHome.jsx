import { Link } from "react-router-dom";
import HeroField from "@/components/academy/HeroField";
import CourseCard from "@/components/academy/CourseCard";
import GuideSignup from "@/components/academy/GuideSignup";
import AcademyBenefits from "@/components/academy/AcademyBenefits";
import { useAcademyCourses } from "@/hooks/useAcademyCourses";
import { useAcademySeo } from "@/lib/academy";

const PATH = ["Discover", "Understand", "Visualize", "Apply", "Assess", "Master"];

export default function AcademyHome() {
  const { courses, isLoading } = useAcademyCourses({ featured: true });
  const { courses: free } = useAcademyCourses({ is_free: true });
  const featured = courses.slice(0, 3);
  const freeCourse = free[0];
  useAcademySeo({
    title: "Science courses made understandable",
    description: "Visual, source-cited courses in physics and engineering, with interactive simulations, quizzes and printable guides. Start with a free course.",
  });

  return (
    <>
      <section className="relative overflow-hidden border-b border-academy-line">
        <HeroField />
        <div className="absolute inset-0 bg-gradient-to-r from-academy-night via-academy-night/90 to-academy-night/10" />
        <div className="relative max-w-6xl mx-auto px-5 py-20 md:py-32">
          <p className="text-academy-teal font-semibold tracking-wide">Explore. Understand. Engineer. Innovate.</p>
          <h1 className="font-academyhead text-5xl md:text-7xl leading-[1.05] mt-5 max-w-3xl text-balance">Extraordinary knowledge. Complex science. Made understandable.</h1>
          <p className="text-lg text-academy-dim mt-6 max-w-xl">Physics and engineering through visual explanations, interactive simulations and clearly sourced lessons, at whatever depth suits you.</p>
          <div className="flex flex-wrap gap-3 mt-9">
            <Link to="/academy/courses" className="inline-flex items-center px-6 font-semibold bg-academy-gold text-academy-night hover:bg-academy-ink">Explore the course library</Link>
            {freeCourse && <Link to={`/academy/learn/${freeCourse.slug}`} className="inline-flex items-center px-6 font-semibold border border-academy-ink/40 hover:border-academy-teal">Start a free lesson</Link>}
            <a href="#free-guide" className="inline-flex items-center px-2 text-academy-teal underline underline-offset-4">Download a free learning guide</a>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-5 pt-20">
        <h2 className="font-academyhead text-4xl">Featured courses</h2>
        {isLoading ? <p className="text-academy-dim mt-6">Loading courses…</p> : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">{featured.map((c) => <CourseCard key={c.id} course={c} />)}</div>
        )}
      </section>

      <AcademyBenefits />

      <section className="max-w-6xl mx-auto px-5 pt-24">
        <h2 className="font-academyhead text-4xl">How every course is built</h2>
        <ol className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 mt-8 border-t border-academy-line">
          {PATH.map((step, i) => (
            <li key={step} className="pt-5 pr-4 pb-6">
              <span className="font-academyhead text-4xl text-academy-gold">{i + 1}</span>
              <p className="font-semibold mt-1">{step}</p>
            </li>
          ))}
        </ol>
      </section>

      {freeCourse && (
        <section id="free-guide" className="max-w-6xl mx-auto px-5 pt-20 scroll-mt-20">
          <div className="grid md:grid-cols-2 gap-10 border border-academy-line bg-academy-panel/60 p-6 md:p-10">
            <div>
              <h2 className="font-academyhead text-4xl">Free printable guide</h2>
              <p className="text-academy-dim mt-4">{freeCourse.title}: every lesson at three reading levels, with figures, questions and an answer key. Choose full color or low ink, US Letter or A4.</p>
            </div>
            <GuideSignup course={freeCourse} />
          </div>
        </section>
      )}

      <section className="max-w-6xl mx-auto px-5 pt-24 text-center">
        <h2 className="font-academyhead text-5xl text-balance">Your next discovery starts here.</h2>
        <div className="flex flex-wrap justify-center gap-3 mt-8">
          <Link to="/academy/courses" className="inline-flex items-center px-6 font-semibold bg-academy-gold text-academy-night hover:bg-academy-ink">Explore all courses</Link>
          <Link to="/academy/courses?level=beginner" className="inline-flex items-center px-6 font-semibold border border-academy-line hover:border-academy-teal">Find your learning path</Link>
        </div>
      </section>
    </>
  );
}