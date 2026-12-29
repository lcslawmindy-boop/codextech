import { useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

export default function ActivityTab() {
  const client = useQueryClient();
  const { data } = useQuery({
    queryKey: ["academy-activity"],
    queryFn: async () => {
      const E = base44.entities;
      const [leads, consented, enrolled, paid, recent] = await Promise.all([
        E.AcademyLead.count({}), E.AcademyLead.count({ marketing_consent: true }), E.AcademyEnrollment.count({ status: "active" }),
        E.AcademyOrder.count({ status: "paid" }), E.AcademyLead.list({ sort: "-created_date", limit: 50 }),
      ]);
      return { stats: [["Guide requests", leads], ["Agreed to course news", consented], ["Active enrollments", enrolled], ["Paid orders", paid]], recent: recent.items };
    },
  });
  const remove = async (lead) => {
    if (!window.confirm(`Delete ${lead.email}?`)) return;
    await base44.entities.AcademyLead.delete(lead.id);
    client.invalidateQueries({ queryKey: ["academy-activity"] });
  };

  if (!data) return <p className="text-academy-dim">Loading activity…</p>;
  return (
    <div>
      <dl className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {data.stats.map(([label, n]) => <div key={label}><dt className="text-sm text-academy-dim">{label}</dt><dd className="font-academyhead text-4xl text-academy-gold">{n}</dd></div>)}
      </dl>
      <h3 className="font-academyhead text-2xl mt-10">Latest guide requests</h3>
      {data.recent.length === 0 ? <p className="text-academy-dim mt-2">None yet.</p> : (
        <ul className="divide-y divide-academy-line mt-3">
          {data.recent.map((l) => (
            <li key={l.id} className="flex flex-wrap items-center justify-between gap-3 py-2"><span>{l.email}</span><span className="text-sm text-academy-dim">{l.marketing_consent ? "Agreed to news" : "Guide only"}, {new Date(l.created_date).toLocaleDateString()}</span><button onClick={() => remove(l)} className="text-sm text-academy-dim hover:text-academy-gold">Delete</button></li>
          ))}
        </ul>
      )}
    </div>
  );
}