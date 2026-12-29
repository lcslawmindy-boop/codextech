import { jsPDF } from "jspdf";
import { EVIDENCE_LABEL } from "@/lib/academy";

// The PDF fonts only cover Latin characters, so science symbols are spelled out.
const SYMBOLS = {
  "λ": "lambda", "ω": "omega", "φ": "phi", "π": "pi", "θ": "theta", "μ": "mu", "ε": "epsilon", "Δ": "delta ",
  "₀": "0", "₁": "1", "₂": "2", "⁸": "^8", "⁵": "^5", "∂": "d", "√": "sqrt", "≈": "~", "−": "-", "→": "->", "…": "...",
  "’": "'", "‘": "'", "“": '"', "”": '"', "–": "-", "—": "-", "∇": "grad ", "÷": "/",
};
const clean = (s) => (s || "").replace(/[^\u0000-\u00ff]/g, (c) => SYMBOLS[c] ?? "").replace(/\*\*|\*|`/g, "");

export default function generateAcademyPdf({ title, subtitle, lessons, paper = "letter", lowInk = false }) {
  const doc = new jsPDF({ unit: "mm", format: paper });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const M = 20;
  const width = W - M * 2;
  const accent = lowInk ? [40, 40, 40] : [18, 118, 122];
  let y = M;
  let figure = 0;

  const room = (h) => { if (y + h > H - 22) { doc.addPage(); y = M; } };
  const text = (value, { size = 10.5, style = "normal", font = "helvetica", color = [35, 38, 50], indent = 0, gap = 3 } = {}) => {
    const lh = size * 0.5;
    const lines = () => { doc.setFont(font, style); doc.setFontSize(size); doc.setTextColor(...color); };
    lines();
    doc.splitTextToSize(clean(value), width - indent).forEach((line) => { room(lh); lines(); doc.text(line, M + indent, y); y += lh; });
    y += gap;
  };
  const heading = (value) => { room(18); y += 3; text(value, { size: 13, style: "bold", font: "times", color: accent, gap: 2 }); };
  const markdown = (value) => {
    let code = false;
    (value || "").split("\n").forEach((line) => {
      if (line.startsWith("```")) { code = !code; if (!code) y += 2; return; }
      if (code) return text(line, { font: "courier", size: 10, indent: 8, gap: 0.5 });
      if (!line.trim()) return;
      if (line.startsWith("#")) return heading(line.replace(/^#+\s*/, ""));
      if (/^[-*] /.test(line)) return text(`\u00b7 ${line.slice(2)}`, { indent: 4, gap: 1.5 });
      text(line);
    });
  };
  const curve = (fn, mid, color, thick) => {
    doc.setDrawColor(...color); doc.setLineWidth(thick);
    for (let i = 0; i < 120; i++) {
      doc.line(M + (i / 120) * width, mid - fn(i / 120), M + ((i + 1) / 120) * width, mid - fn((i + 1) / 120));
    }
  };
  const drawFigure = (kind) => {
    if (kind !== "wave" && kind !== "interference") return;
    room(48); figure += 1; const mid = y + 16;
    const wave = (phase, amp) => (u) => amp * Math.sin(u * Math.PI * 6 + phase);
    const grey = [150, 150, 150];
    if (kind === "wave") curve(wave(0, 11), mid, accent, 0.7);
    else {
      curve(wave(0, 7), mid, accent, 0.4); curve(wave(1, 7), mid, grey, 0.4);
      curve((u) => wave(0, 7)(u) + wave(1, 7)(u), mid, lowInk ? [0, 0, 0] : [178, 132, 40], 0.9);
    }
    y = mid + 20;
    text(kind === "wave" ? `Figure ${figure}. An ideal sine wave. One full repeat along the line is one wavelength.` : `Figure ${figure}. Two overlapping waves (thin lines) and their sum (thick line).`, { size: 9, style: "italic", color: [90, 90, 90], gap: 5 });
  };

  // Cover
  if (!lowInk) { doc.setFillColor(9, 13, 28); doc.rect(0, 0, W, H, "F"); }
  const ink = lowInk ? [20, 20, 20] : [245, 241, 232];
  const gold = lowInk ? [60, 60, 60] : [222, 184, 94];
  [0, 0.4, 0.8, 1.2, 1.6].forEach((p, i) => curve((u) => (24 - i * 4) * Math.sin(u * Math.PI * 4 + p), H * 0.62, i % 2 ? [60, 190, 185] : gold, 0.4));
  y = 45;
  text("ZARP Academy", { size: 14, font: "times", color: gold, gap: 12 });
  text(title, { size: 30, font: "times", color: ink, gap: 4 });
  text(subtitle, { size: 13, color: ink });
  y = H - 34;
  text("Mindy Marie Moore, Founder. Powered by Aethon Apex IP Holdings LLC.", { size: 9, color: ink, gap: 1 });
  text(`Version 1.0, ${new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}. For education only.`, { size: 9, color: ink });

  // Contents, filled in once page numbers are known
  doc.addPage();
  const starts = [];
  lessons.forEach((lesson) => {
    doc.addPage(); y = M; starts.push(doc.getNumberOfPages());
    text(lesson.title, { size: 21, font: "times", gap: 3 });
    text(`Goal: ${lesson.objective}`, { style: "italic", gap: 4 });
    heading("Simplified explanation"); markdown(lesson.simplified);
    drawFigure(lesson.simulation);
    heading("Technical explanation"); markdown(lesson.technical);
    heading("Advanced discussion"); markdown(lesson.advanced);
    heading("Where you meet it"); markdown(lesson.applications);
    heading("Common misconceptions"); markdown(lesson.misconceptions);
    heading("In short"); text(lesson.summary);
    heading("Knowledge check");
    (lesson.quiz || []).forEach((q, i) => {
      room(30); text(`${i + 1}. ${q.question}`, { style: "bold", gap: 1 });
      q.options.forEach((o, n) => text(`${"ABCDEF"[n]}. ${o}`, { indent: 6, gap: 0.5 })); y += 3;
    });
    heading("Reflection"); text("Explain this lesson's main idea in your own words.");
    doc.setDrawColor(190, 190, 190); doc.setLineWidth(0.2);
    for (let i = 0; i < 4; i++) { room(9); y += 8; doc.line(M, y, W - M, y); }
    y += 6; heading("Sources");
    (lesson.citations || []).forEach((c, i) => text(`[${i + 1}] ${c.label} ${c.url || ""} (${EVIDENCE_LABEL[c.kind] || "Unclassified"}${c.verified ? "" : ", not yet verified"})`, { size: 9, gap: 1.5 }));
  });

  doc.addPage(); y = M; const keyPage = doc.getNumberOfPages();
  text("Answer key", { size: 21, font: "times", gap: 4 });
  lessons.forEach((lesson) => {
    heading(lesson.title);
    (lesson.quiz || []).forEach((q, i) => text(`${i + 1}. ${"ABCDEF"[q.answer_index]}. ${q.explanation}`, { gap: 1.5 }));
  });

  const pages = doc.getNumberOfPages();
  doc.setPage(2); y = M;
  text("Contents", { size: 21, font: "times", gap: 6 });
  [...lessons.map((l, i) => [l.title, starts[i]]), ["Answer key", keyPage]].forEach(([label, page]) => {
    doc.setFont("helvetica", "normal"); doc.setFontSize(11); doc.setTextColor(35, 38, 50);
    doc.textWithLink(clean(label), M, y, { pageNumber: page });
    doc.text(String(page), W - M, y, { align: "right" }); y += 9;
  });
  for (let p = 2; p <= pages; p++) {
    doc.setPage(p); doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(110, 110, 110);
    doc.text(`ZARP Academy: ${clean(title)}`, M, H - 10); doc.text(`${p} of ${pages}`, W - M, H - 10, { align: "right" });
  }
  doc.save(`${clean(title).replace(/[^a-z0-9]+/gi, "-")}-${paper}${lowInk ? "-low-ink" : ""}.pdf`);
}