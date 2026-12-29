import { useState } from "react";
import { Link } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { formatPrice } from "@/lib/academy";

const cls = "inline-flex items-center justify-center gap-2 w-full px-6 min-h-[48px] font-semibold bg-academy-gold text-academy-night hover:bg-academy-ink disabled:opacity-60";

export default function EnrollButton({ course, enrolled }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (enrolled || course.is_free) {
    return <Link to={`/academy/learn/${course.slug}`} className={cls}>{enrolled ? "Continue learning" : "Start learning free"}</Link>;
  }

  const buy = async () => {
    setError("");
    const framed = window.self !== window.top;
    const tab = framed ? window.open("", "_blank") : null;
    if (framed && !tab) { setError("Allow pop-ups to continue to checkout."); return; }
    if (tab) tab.opener = null;
    setBusy(true);
    try {
      const { data } = await base44.functions.invoke("academyCheckout", { slug: course.slug });
      if (tab) tab.location.replace(data.url);
      else window.location.assign(data.url);
    } catch (e) {
      tab?.close();
      setError(e.response?.data?.error || "Checkout could not start. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <button onClick={buy} disabled={busy} className={cls}>
        {busy && <Loader2 size={16} className="animate-spin" />}Enroll for {formatPrice(course)}
      </button>
      {error && <p role="alert" className="text-sm text-academy-gold mt-2">{error}</p>}
    </div>
  );
}