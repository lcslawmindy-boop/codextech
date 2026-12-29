const cls = "mt-1 w-full px-3 py-2 bg-academy-night border border-academy-line text-academy-ink focus:outline-none focus:border-academy-teal";

export default function AdminField({ label, value, onChange, rows, options, type = "text" }) {
  const props = { value: value ?? "", onChange: (e) => onChange(e.target.value), className: cls };
  return (
    <label className="block">
      <span className="text-sm text-academy-dim">{label}</span>
      {options ? <select {...props}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        : rows ? <textarea rows={rows} {...props} />
        : <input type={type} {...props} />}
    </label>
  );
}