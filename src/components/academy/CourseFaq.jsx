import { Link } from "react-router-dom";

export default function CourseFaq({ course }) {
  const items = [
    ["How do I access the course?", course.is_free
      ? "Open any lesson straight away. Sign in if you want your progress and notes saved."
      : "After checkout, sign in with the same email you used to pay and the course appears under My Courses."],
    ["Do I get a certificate?", "You can download a certificate of completion after finishing every lesson. It records that you completed this course. It is not an accredited degree or professional license."],
    ["Can I print the lessons?", "Yes. Each course has a printable guide in full color or low ink, in US Letter or A4."],
    ["Is this professional advice?", "No. Courses are educational. They are not medical, legal or engineering advice."],
  ];
  if (!course.is_free) items.push(["What if it isn't right for me?", <>See the <Link to="/refund-policy" className="text-academy-teal underline underline-offset-4">refund policy</Link>.</>]);

  return (
    <section className="max-w-6xl mx-auto px-5 pt-14">
      <h2 className="font-academyhead text-3xl">Questions</h2>
      {items.map(([q, a]) => (
        <details key={q} className="border-b border-academy-line py-3">
          <summary className="cursor-pointer font-semibold min-h-[44px] flex items-center">{q}</summary>
          <p className="text-academy-dim pb-2 max-w-[68ch]">{a}</p>
        </details>
      ))}
    </section>
  );
}