import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { CLAIM_LABEL } from "@/lib/academy";

export default function InventoryTab({ onOpenCourse }) {
  const client = useQueryClient();
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState("");
  const { data: items = [], isLoading } = useQuery({
    queryKey: ["academy-inventory"],
    queryFn: async () => (await base44.entities.AcademyInventory.list({ sort: "position", limit: 200 })).items,
  });

  const draft = async (item) => {
    setBusy(item.id);
    setError("");
    try {
      const { data } = await base44.functions.invoke("academyDraft", { inventory_id: item.id });
      client.invalidateQueries({ queryKey: ["academy-inventory"] });
      client.invalidateQueries({ queryKey: ["academy-admin-courses"] });
      onOpenCourse(data.course.id);
    } catch (e) {
      setError(e.response?.data?.error || "The draft could not be created.");
    } finally {
      setBusy(null);
    }
  };

  if (isLoading) return <p className="text-academy-dim">Loading inventory…</p>;
  return (
    <div>
      <p className="text-academy-dim max-w-3xl">Every course and document in your existing catalog, with its original title, price and named source. Labels were assigned from titles and descriptions, so treat them as a starting point for your review.</p>
      {error && <p role="alert" className="text-academy-gold mt-4">{error}</p>}
      <ul className="divide-y divide-academy-line border-y border-academy-line mt-6">
        {items.map((item) => (
          <li key={item.id} className="py-4 flex flex-wrap gap-4 items-center justify-between">
            <div className="flex-1 min-w-[260px]">
              <p className="font-semibold">{item.original_title}</p>
              <p className="text-sm text-academy-dim mt-1">{item.kind === "course" ? `Course, ${item.module_titles?.length || 0} section titles` : "Document"}, {item.price_text}. Source: {item.source}</p>
              <p className="text-sm text-academy-violet mt-1">{CLAIM_LABEL[item.claim_flag]}</p>
            </div>
            {item.course_id
              ? <button onClick={() => onOpenCourse(item.course_id)} className="px-4 text-sm border border-academy-teal text-academy-teal">Open draft</button>
              : item.kind === "course" && (
                <button onClick={() => draft(item)} disabled={!!busy} className="inline-flex items-center gap-2 px-4 text-sm border border-academy-line hover:border-academy-gold disabled:opacity-50">
                  {busy === item.id && <Loader2 size={15} className="animate-spin" />}{busy === item.id ? "Drafting outline…" : "Draft outline"}
                </button>
              )}
          </li>
        ))}
      </ul>
    </div>
  );
}