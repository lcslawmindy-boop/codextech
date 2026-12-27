import { jsPDF } from "jspdf";
import { PORTFOLIO_NOTE } from "@/lib/restorationPortfolio";

export default function generateRestorationPortfolioPdf(inventions) {
  const doc = new jsPDF({ unit: "mm", format: "letter" });
  const W = 216, M = 16, TW = W - M * 2;
  let y = 0;

  const ensure = (h) => { if (y + h > 265) { doc.addPage(); y = 20; } };
  const para = (label, text, size = 9) => {
    doc.setFont("helvetica", "bold"); doc.setFontSize(8); doc.setTextColor(8, 120, 150);
    ensure(10); doc.text(label.toUpperCase(), M, y); y += 4;
    doc.setFont("helvetica", "normal"); doc.setFontSize(size); doc.setTextColor(30, 30, 30);
    const lines = doc.splitTextToSize(text, TW);
    lines.forEach((l) => { ensure(5); doc.text(l, M, y); y += 4.4; });
    y += 2;
  };

  // Cover
  doc.setFillColor(10, 14, 22); doc.rect(0, 0, W, 279, "F");
  doc.setTextColor(34, 211, 238); doc.setFont("helvetica", "bold"); doc.setFontSize(24);
  doc.text("Restoration Invention Portfolio", M, 70);
  doc.setTextColor(220, 220, 220); doc.setFontSize(12); doc.setFont("helvetica", "normal");
  doc.text("10 invention concepts for healing people and restoring the planet", M, 82);
  doc.setFontSize(9); doc.setTextColor(170, 170, 170);
  doc.splitTextToSize(PORTFOLIO_NOTE, TW).forEach((l, i) => doc.text(l, M, 100 + i * 5));
  doc.text("CONFIDENTIAL · Aethon Apex IP", M, 260);

  // Summary table
  doc.addPage(); y = 20;
  doc.setFont("helvetica", "bold"); doc.setFontSize(14); doc.setTextColor(10, 10, 10);
  doc.text("Portfolio at a glance", M, y); y += 8;
  doc.setFontSize(9);
  inventions.forEach((inv) => {
    ensure(6);
    doc.setFont("helvetica", "bold"); doc.text(inv.code, M, y);
    doc.setFont("helvetica", "normal"); doc.text(doc.splitTextToSize(inv.name, 120)[0], M + 16, y);
    doc.text(inv.domain, M + 140, y); doc.text(String(inv.score), M + 175, y);
    y += 6;
  });

  // One page per invention
  inventions.forEach((inv) => {
    doc.addPage(); y = 20;
    doc.setFont("helvetica", "bold"); doc.setFontSize(13); doc.setTextColor(10, 10, 10);
    doc.splitTextToSize(`${inv.code} · ${inv.name}`, TW).forEach((l) => { doc.text(l, M, y); y += 6; });
    doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(110, 110, 110);
    doc.text(`${inv.domain} · AI score ${inv.score}/100 · Inspired by ${inv.inspiredBy}`.slice(0, 140), M, y); y += 7;
    para("Problem", inv.problem);
    para("Invention", inv.solution);
    para("What's new", inv.novelty);
    para("Published science", inv.science, 8);
    para("Draft independent claim (attorney review required)", inv.claim, 8);
    para("Market", inv.market);
    para("Likely licensees or partners", inv.licensees.join(", "));
    para("Path to a deal", inv.pathway);
    para("First proof experiment", inv.firstStep);
    para("Main risk", inv.risk);
  });

  doc.save("Restoration_Invention_Portfolio.pdf");
}