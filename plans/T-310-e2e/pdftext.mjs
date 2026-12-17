// Trích text PDF bằng pdfjs-dist của fe-angular (chỉ đọc). node pdftext.mjs <file.pdf>...
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
const lib = await import(pathToFileURL(String.raw`C:\Users\thuongtd6\Desktop\FPT\DTNN\code\fe-angular\node_modules\pdfjs-dist\legacy\build\pdf.mjs`).href);
for (const f of process.argv.slice(2)) {
  const doc = await lib.getDocument({ data: new Uint8Array(fs.readFileSync(f)), useSystemFonts: true }).promise;
  let txt = '';
  for (let p = 1; p <= doc.numPages; p++) {
    const c = await (await doc.getPage(p)).getTextContent();
    txt += c.items.map((i) => i.str + (i.hasEOL ? '\n' : '')).join('') + '\n--- trang ' + p + ' ---\n';
  }
  fs.writeFileSync(f.replace(/\.pdf$/, '.txt'), txt);
  console.log('FILE', f, 'pages', doc.numPages, '| có "Mã QHNS" (không phân biệt hoa/thường) =', /mã\s*qhns/i.test(txt), '| có "QHNS" =', /QHNS/i.test(txt));
  const lines = txt.split('\n');
  lines.forEach((l, i) => { if (/QHNS|Đơn vị/i.test(l)) console.log('  L' + (i + 1) + ':', l.trim().slice(0, 200)); });
}
