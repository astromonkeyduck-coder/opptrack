/** A fixed, inert PDF for an owner-initiated end-to-end test. No device files or external requests. */
export function samplePdf(): File {
  // Keep the PDF ASCII so the cross-reference offsets equal the string lengths.
  const page = (stream: number) => `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> >> /Contents ${stream} 0 R >>`;
  const content = (marker: string) => {
    const text = [
      "BT /F1 24 Tf 56 676 Td (SYNTHETIC PDF CHECK) Tj",
      "/F1 16 Tf 0 -48 Td (No real event or deadline. No action required.) Tj",
      `0 -52 Td (${marker}) Tj ET\n`
    ].join("\n");
    return `<< /Length ${text.length} >>\nstream\n${text}endstream`;
  };
  const entries = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Count 2 /Kids [4 0 R 6 0 R] >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    page(5), content("Page 1 of 2 - ORCHARD"),
    page(7), content("Page 2 of 2 - HARBOR")
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = ["0000000000 65535 f "];
  entries.forEach((object, index) => {
    offsets.push(String(pdf.length).padStart(10, "0") + " 00000 n ");
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });
  const start = pdf.length;
  pdf += `xref\n0 ${offsets.length}\n${offsets.join("\n")}\ntrailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${start}\n%%EOF\n`;
  return new File([pdf], "synthetic-two-page-check.pdf", { type: "application/pdf" });
}
