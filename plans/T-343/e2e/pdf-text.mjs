// In text từng dòng của PDF (gom theo toạ độ y) — node pdf-text.mjs <tệp.pdf>
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const base = 'C:/Users/thuongtd6/Desktop/FPT/DTNN/code/fe-angular/node_modules/pdfjs-dist/legacy/build/pdf.mjs';
const pdfjs = await import('file:///' + base);
const data = new Uint8Array(fs.readFileSync(process.argv[2]));
const doc = await pdfjs.getDocument({ data, useSystemFonts: true }).promise;
for (let p = 1; p <= Math.min(doc.numPages, 2); p++) {
  const page = await doc.getPage(p);
  const tc = await page.getTextContent();
  const rows = new Map();
  for (const it of tc.items) {
    const y = Math.round(it.transform[5]);
    if (!rows.has(y)) rows.set(y, []);
    rows.get(y).push({ x: it.transform[4], s: it.str });
  }
  console.log(`=== trang ${p}`);
  for (const y of [...rows.keys()].sort((a, b) => b - a)) {
    const line = rows.get(y).sort((a, b) => a.x - b.x).map((r) => r.s).join(' ').replace(/\s+/g, ' ').trim();
    if (line) console.log(`y=${y}\t${line}`);
  }
}
