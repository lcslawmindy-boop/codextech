import { jsPDF } from "jspdf";

export default function generateCertificatePdf({ name, courseTitle, date }) {
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "letter" });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  doc.setDrawColor(190, 150, 70); doc.setLineWidth(1.2); doc.rect(12, 12, W - 24, H - 24);
  doc.setLineWidth(0.3); doc.rect(16, 16, W - 32, H - 32);
  const line = (text, y, size, font = "times", style = "normal", color = [30, 30, 40]) => {
    doc.setFont(font, style); doc.setFontSize(size); doc.setTextColor(...color);
    doc.text(doc.splitTextToSize(text, W - 60), W / 2, y, { align: "center" });
  };
  line("ZARP Academy", 40, 20, "times", "normal", [160, 120, 40]);
  line("Certificate of Completion", 58, 34);
  line("This certifies that", 78, 13, "helvetica");
  line(name, 96, 28, "times", "italic");
  line("has completed every lesson of", 112, 13, "helvetica");
  line(courseTitle, 128, 20);
  line(`Completed ${date}`, 152, 11, "helvetica");
  line("Mindy Marie Moore, Founder. Aethon Apex IP Holdings LLC.", 166, 10, "helvetica");
  line("A course completion certificate. Not an accredited academic degree or professional license.", H - 24, 9, "helvetica", "normal", [110, 110, 110]);
  doc.save(`Certificate-${courseTitle.replace(/[^a-z0-9]+/gi, "-")}.pdf`);
}