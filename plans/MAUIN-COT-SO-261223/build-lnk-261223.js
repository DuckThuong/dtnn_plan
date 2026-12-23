'use strict';
/*
 * 23/12/2026 (RV4 issue 3 + 4, chị Lương xác nhận): dựng LNK-3chan-261223.docx từ LNK-3chan-261209.docx — chỉ sửa word/document.xml.
 *   node build-lnk-261223.js <LNK-3chan-261209.docx> <LNK-3chan-261223.docx>
 * - Issue 3: chia lại độ rộng cột bảng hàng (2 biến thể) để Thành tiền / Đơn giá không gãy dòng; tổng bề ngang giữ 7531 twip.
 * - Issue 4: chân ký "Phòng TCKT" -> "Phòng Tài chính – Kế toán" (anh chốt 23/12).
 */
const fs = require('node:fs');
const zlib = require('node:zlib');
// ---------- zip tối giản (đọc central directory, ghi lại STORE/DEFLATE) ----------
function readZip(buf) {
  const eocd = buf.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  const count = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  const entries = [];
  for (let i = 0; i < count; i++) {
    const method = buf.readUInt16LE(p + 10);
    const time = buf.readUInt16LE(p + 12); const date = buf.readUInt16LE(p + 14);
    const csize = buf.readUInt32LE(p + 20);
    const nlen = buf.readUInt16LE(p + 28); const xlen = buf.readUInt16LE(p + 30); const clen = buf.readUInt16LE(p + 32);
    const off = buf.readUInt32LE(p + 42);
    const name = buf.slice(p + 46, p + 46 + nlen).toString('utf8');
    const lnl = buf.readUInt16LE(off + 26); const lxl = buf.readUInt16LE(off + 28);
    const raw = buf.slice(off + 30 + lnl + lxl, off + 30 + lnl + lxl + csize);
    const data = method === 0 ? raw : zlib.inflateRawSync(raw);
    entries.push({ name, data, time, date, method });
    p += 46 + nlen + xlen + clen;
  }
  return entries;
}
function crc32(b) {
  let c; const t = crc32.t || (crc32.t = Array.from({ length: 256 }, (_, n) => { c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; }));
  let crc = 0xffffffff; for (const x of b) crc = t[(crc ^ x) & 0xff] ^ (crc >>> 8); return (crc ^ 0xffffffff) >>> 0;
}
function writeZip(entries) {
  const locals = []; const centrals = []; let off = 0;
  for (const e of entries) {
    const name = Buffer.from(e.name, 'utf8');
    const comp = e.method === 0 ? e.data : zlib.deflateRawSync(e.data);
    const crc = crc32(e.data);
    const lh = Buffer.alloc(30); lh.writeUInt32LE(0x04034b50, 0); lh.writeUInt16LE(20, 4); lh.writeUInt16LE(0x0800, 6);
    lh.writeUInt16LE(e.method, 8); lh.writeUInt16LE(e.time, 10); lh.writeUInt16LE(e.date, 12); lh.writeUInt32LE(crc, 14);
    lh.writeUInt32LE(comp.length, 18); lh.writeUInt32LE(e.data.length, 22); lh.writeUInt16LE(name.length, 26); lh.writeUInt16LE(0, 28);
    const ch = Buffer.alloc(46); ch.writeUInt32LE(0x02014b50, 0); ch.writeUInt16LE(20, 4); ch.writeUInt16LE(20, 6); ch.writeUInt16LE(0x0800, 8);
    ch.writeUInt16LE(e.method, 10); ch.writeUInt16LE(e.time, 12); ch.writeUInt16LE(e.date, 14); ch.writeUInt32LE(crc, 16);
    ch.writeUInt32LE(comp.length, 20); ch.writeUInt32LE(e.data.length, 24); ch.writeUInt16LE(name.length, 28); ch.writeUInt32LE(off, 42);
    locals.push(lh, name, comp); centrals.push(ch, name); off += 30 + name.length + comp.length;
  }
  const cd = Buffer.concat(centrals);
  const end = Buffer.alloc(22); end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(entries.length, 8); end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(off, 16);
  return Buffer.concat([...locals, cd, end]);
}

const must = (ok, msg) => { if (!ok) throw new Error('Không khớp mẫu gốc: ' + msg); };

// Cột bảng hàng (không tính 2 cột trái 1700 + 180). Cộng = gộp các cột đầu tới hết ĐVT.
const LAYOUT = {
  // có cột Ký hiệu: STT · Tên · Ký hiệu · ĐVT · SL · Đơn giá · Thành tiền · Ghi chú (cũ 600·1360·700·600·850·1200·1450·771)
  8: { cols: [550, 1161, 650, 600, 1000, 1250, 1600, 720], sumSpan: 4 },
  // không Ký hiệu: STT · Tên · ĐVT · SL · Đơn giá · Thành tiền · Ghi chú (cũ 600·1760·600·1000·1200·1450·921)
  7: { cols: [550, 1461, 600, 1100, 1250, 1700, 870], sumSpan: 3 },
};
for (const k of Object.keys(LAYOUT)) must(LAYOUT[k].cols.reduce((a, b) => a + b, 0) === 7531, `tổng cột ${k}`);

function setCell(tc, w, span) {
  must(/<w:tcW w:w="\d+" w:type="dxa"\/>/.test(tc), 'tcW');
  let out = tc.replace(/<w:gridSpan w:val="\d+"\/>/, '');
  out = out.replace(/<w:tcW w:w="\d+" w:type="dxa"\/>/, `<w:tcW w:w="${w}" w:type="dxa"/>${span > 1 ? `<w:gridSpan w:val="${span}"/>` : ''}`);
  return out;
}

function fixGoodsTable(t) {
  const rows = t.split(/(?=<w:tr[ >])/);
  const head = rows.shift();
  must(rows.length === 7, 'số dòng bảng hàng');
  const hdrCells = rows[2].split(/(?=<w:tc>)/).slice(1);
  const n = hdrCells.length - 2;
  const L = LAYOUT[n];
  must(L, 'số cột bảng hàng ' + n);
  const newHead = head.replace(/<w:tblGrid>.*?<\/w:tblGrid>/,
    `<w:tblGrid>${[1700, 180, ...L.cols].map((w) => `<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>`);
  must(newHead !== head, 'tblGrid');
  const sumW = L.cols.slice(0, L.sumSpan).reduce((a, b) => a + b, 0);
  const out = rows.map((r, ri) => {
    const parts = r.split(/(?=<w:tc>)/);
    const pre = parts.shift();
    must(parts.length >= 3, `dòng ${ri}`);
    let cells;
    if (ri === 2 || ri === 3) {
      must(parts.length === n + 2, `số ô dòng ${ri}`);
      cells = parts.map((c, ci) => (ci < 2 ? c : setCell(c, L.cols[ci - 2], 1)));
    } else if (ri === 4) {
      must(parts.length === n + 2 - L.sumSpan + 1 && /Cộng/.test(parts[2]), 'dòng Cộng');
      cells = parts.map((c, ci) => (ci < 2 ? c : ci === 2 ? setCell(c, sumW, L.sumSpan) : setCell(c, L.cols[L.sumSpan + ci - 3], 1)));
    } else {
      must(parts.length === 3, `dòng gộp ${ri}`);
      cells = parts.map((c, ci) => (ci < 2 ? c : setCell(c, 7531, n)));
    }
    return pre + cells.join('');
  });
  return newHead + out.join('');
}

function transform(xml) {
  // bảng cấp cao nhất
  const parts = []; let last = 0; let depth = 0; let start = -1; const re = /<w:tbl>|<\/w:tbl>/g; let m; let goods = 0;
  while ((m = re.exec(xml))) {
    if (m[0] === '<w:tbl>') { if (depth++ === 0) start = m.index; continue; }
    if (--depth !== 0) continue;
    const end = m.index + m[0].length;
    const t = xml.slice(start, end);
    parts.push(xml.slice(last, start));
    if (t.includes('${GOODS_AMOUNT}')) { parts.push(fixGoodsTable(t)); goods++; } else parts.push(t);
    last = end;
  }
  parts.push(xml.slice(last));
  must(goods === 2, 'phải có 2 biến thể bảng hàng');
  let out = parts.join('');
  const OLD = '<w:t>Phòng TCKT</w:t>';
  must(out.split(OLD).length === 2, 'chân ký Phòng TCKT');
  out = out.replace(OLD, '<w:t>Phòng Tài chính – Kế toán</w:t>');
  return out;
}

const [src, dst] = process.argv.slice(2);
const entries = readZip(fs.readFileSync(src));
const doc = entries.find((e) => e.name === 'word/document.xml');
doc.data = Buffer.from(transform(doc.data.toString('utf8')), 'utf8');
fs.writeFileSync(dst, writeZip(entries));
console.log('OK', dst, fs.statSync(dst).size, 'byte');
