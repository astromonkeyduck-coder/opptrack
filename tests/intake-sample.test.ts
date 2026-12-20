import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import IntakeForm from "../app/intake/upload-form";
import { samplePdf } from "../lib/intake/sample-pdf";
import { appendIntakeFiles, setIntakeFiles } from "../lib/intake/client";
import { validateUpload, validateUploadSet } from "../lib/intake/validation";

test("PDF example is opt-in and never preselects or submits a file", () => {
  assert.doesNotMatch(renderToStaticMarkup(createElement(IntakeForm, {})), /Load sample PDF/);
  const sample = renderToStaticMarkup(createElement(IntakeForm, { showSample: true }));
  assert.match(sample, /type="button"[^>]*>Load sample PDF/);
  assert.match(sample, /No files selected/);
  assert.match(sample, /daily reading allowance/);
});

test("two distinct synthetic pages survive the regular intake selection and validation path", async () => {
  const file = samplePdf();
  const form = new FormData();
  setIntakeFiles(form, appendIntakeFiles([], [file]));
  const files = form.getAll("files") as File[];
  validateUploadSet(files);
  assert.equal(files.length, 1);
  const bytes = new Uint8Array(await files[0].arrayBuffer());
  assert.equal(validateUpload(bytes, file.type).extension, "pdf");
  const pdf = await file.text();
  assert.equal(pdf.match(/\/Type \/Page\b/g)?.length, 2);
  assert.match(pdf, /ORCHARD[\s\S]*HARBOR/);
  const xref = Number(pdf.split("startxref\n")[1].split("\n")[0]);
  assert.ok(pdf.startsWith("xref\n0 8", xref));
  pdf.slice(xref).split("\n").slice(3, 10).forEach((line, index) => {
    assert.ok(pdf.startsWith(`${index + 1} 0 obj`, Number(line.slice(0, 10))));
  });
  assert.doesNotMatch(pdf, /\/JavaScript|\/OpenAction|\/URI|\/Launch/);
});
