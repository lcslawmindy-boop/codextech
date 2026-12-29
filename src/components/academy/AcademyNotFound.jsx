import { useEffect } from "react";
import { Link } from "react-router-dom";

export default function AcademyNotFound({ what = "course" }) {
  useEffect(() => {
    const tag = document.createElement("meta");
    tag.name = "prerender-status-code";
    tag.content = "404";
    document.head.appendChild(tag);
    return () => tag.remove();
  }, []);
  return (
    <div className="max-w-6xl mx-auto px-5 py-24">
      <h1 className="font-academyhead text-4xl">We couldn't find that {what}.</h1>
      <Link to="/academy/courses" className="inline-flex items-center mt-6 text-academy-teal underline underline-offset-4">Browse the course library</Link>
    </div>
  );
}