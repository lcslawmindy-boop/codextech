import { useEffect } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";

const LINKS = [
  ["/academy/courses", "Courses"],
  ["/academy/lab", "Learning Lab"],
  ["/academy/my-courses", "My Courses"],
];

export default function AcademyLayout() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  return (
    <div className="min-h-screen bg-academy-night text-academy-ink font-academybody text-base antialiased">
      <a href="#academy-main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-academy-gold focus:text-academy-night focus:px-4 focus:py-3">Skip to content</a>
      <header className="sticky top-0 z-40 bg-academy-night/95 border-b border-academy-line safe-header">
        <div className="max-w-6xl mx-auto px-5 flex flex-wrap items-center justify-between gap-x-6">
          <Link to="/academy" className="flex items-center font-academyhead text-xl text-academy-gold whitespace-nowrap">ZARP Academy</Link>
          <nav aria-label="Academy" className="flex gap-5 sm:gap-7 text-sm">
            {LINKS.map(([to, label]) => (
              <NavLink key={to} to={to} className={({ isActive }) => `flex items-center whitespace-nowrap hover:text-academy-ink ${isActive ? "text-academy-teal" : "text-academy-dim"}`}>{label}</NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main id="academy-main"><Outlet /></main>
      <footer className="border-t border-academy-line mt-20">
        <div className="max-w-6xl mx-auto px-5 py-10 text-sm text-academy-dim grid gap-6 sm:grid-cols-2">
          <div>
            <p className="font-academyhead text-lg text-academy-ink">Explore. Understand. Engineer. Innovate.</p>
            <p className="mt-2">Founded by Mindy Marie Moore. Powered by Aethon Apex IP Holdings LLC.</p>
          </div>
          <div className="sm:text-right">
            <p>Courses are for education only. They are not medical, legal or engineering advice, and completing one is not an accredited qualification.</p>
            <div className="flex sm:justify-end gap-5 mt-1">
              <Link to="/terms" className="flex items-center hover:text-academy-ink">Terms</Link>
              <Link to="/refund-policy" className="flex items-center hover:text-academy-ink">Refund policy</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}