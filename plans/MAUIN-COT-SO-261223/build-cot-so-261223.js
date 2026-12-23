'use strict';
/*
 * 23/12/2026 (RV4 issue 3 mở rộng, anh đồng ý sửa PNK, BBGN, QĐ, BBĐC): nới cột số trong mẫu in để số tiền / đơn giá /
 * số lượng không gãy dòng. Chỉ đổi độ rộng cột lưới (gridCol) của đúng bảng có lưới cũ khớp, tính lại tcW từng ô theo số
 * cột nó chiếm; không đổi gộp ô, chữ, placeholder. Tổng bề ngang mỗi bảng giữ nguyên.
 *   node build-cot-so-261223.js <PNK|BBGN|QDNH|BBDC> <mẫu gốc.docx> <mẫu mới.docx>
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

// Mỗi bảng: lưới cũ (khớp đúng) -> lưới mới. Ghi chú cột theo thứ tự lưới.
const SPEC = {
  PNK: [{ // STT · Tên · Mã số · ĐVT · SL theo CT · SL thực nhập · Đơn giá · Thành tiền (11pt, lề 60+60)
    old: [550, 3221, 1250, 800, 1050, 1050, 850, 1150],
    neu: [550, 2431, 1100, 700, 1120, 1120, 1250, 1650],
  }],
  BBGN: [{ // nhập, VT (12pt, lề 108+108): STT · Tên · ĐVT · SL · Đơn giá · Thành tiền · Ghi chú
    old: [737, 2358, 907, 1300, 1077, 2000, 1021],
    neu: [737, 1935, 907, 1350, 1450, 2000, 1021],
  }, { // nhập, LT / muối (12pt): STT · Tên · ĐVT · SL · Số bao · Đơn giá · Thành tiền · Ghi chú
    old: [737, 1641, 850, 1300, 900, 1150, 2000, 822],
    neu: [737, 1591, 850, 1350, 900, 1300, 1850, 822],
  }], // bảng chiều xuất (DIRECTION <> IMPORT) giữ nguyên
  QDNH: [{ // gói thầu (10pt, lề 108+108): STT · Gói thầu · Số HĐ · Nhà thầu · Địa điểm · Tên hàng · ĐVT · SL · Đơn giá · Thành tiền
    old: [676, 845, 1071, 1240, 1071, 1014, 676, 845, 845, 1127],
    neu: [600, 700, 900, 950, 850, 850, 650, 1120, 1220, 1570],
  }, { // giao điểm kho (11pt, lề 57+57): Gói thầu · Số HĐ · Nhà thầu · Địa điểm · SL · Đơn giá · Thành tiền
    old: [850, 1500, 1450, 1861, 1100, 1250, 1400],
    neu: [850, 1500, 1450, 1561, 1150, 1250, 1650],
  }],
  BBDC: [{ // 11pt, lề 70+70: STT · Ngăn kho · ĐVT · SL theo HĐ · SL thực hiện · Tăng · Giảm · Số chứng từ nhập · Số bao bì
    old: [550, 1600, 700, 1000, 1000, 800, 800, 2250, 711],
    neu: [550, 1300, 700, 1200, 1200, 900, 900, 1881, 780],
  }],
};
for (const [k, list] of Object.entries(SPEC)) for (const s of list) {
  must(s.old.length === s.neu.length, `${k} số cột`);
  must(s.old.reduce((a, b) => a + b, 0) === s.neu.reduce((a, b) => a + b, 0), `${k} tổng bề ngang`);
}

/** Bảng cấp cao nhất kèm vị trí (bảng lồng nằm trong khoảng của bảng cha). */
function topTables(xml) {
  const out = []; let depth = 0; let start = -1; const re = /<w:tbl>|<\/w:tbl>/g; let m;
  while ((m = re.exec(xml))) {
    if (m[0] === '<w:tbl>') { if (depth++ === 0) start = m.index; continue; }
    if (--depth === 0) out.push([start, m.index + m[0].length]);
  }
  return out;
}
const gridOf = (t) => [...((t.match(/<w:tblGrid>[\s\S]*?<\/w:tblGrid>/) || [''])[0]).matchAll(/<w:gridCol w:w="(\d+)"\/>/g)].map((x) => +x[1]);

function regrid(t, neu) {
  must(!t.slice(7).includes('<w:tbl>'), 'bảng cần sửa không được có bảng lồng');
  let out = t.replace(/<w:tblGrid>[\s\S]*?<\/w:tblGrid>/, `<w:tblGrid>${neu.map((w) => `<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>`);
  out = out.split(/(?=<w:tr[ >])/).map((row, i) => {
    if (i === 0) return row; // phần đầu bảng
    let col = +((row.match(/<w:gridBefore w:val="(\d+)"/) || [])[1] || 0);
    const parts = row.split(/(?=<w:tc>)/);
    return parts.map((c, ci) => {
      if (ci === 0) return c;
      const span = +((c.match(/<w:gridSpan w:val="(\d+)"/) || [])[1] || 1);
      const w = neu.slice(col, col + span).reduce((a, b) => a + b, 0);
      must(col + span <= neu.length, 'ô vượt lưới');
      col += span;
      return c.replace(/<w:tcW w:w="\d+" w:type="dxa"\/>/, `<w:tcW w:w="${w}" w:type="dxa"/>`)
              .replace(/<w:tcW w:type="dxa" w:w="\d+"\/>/, `<w:tcW w:type="dxa" w:w="${w}"/>`);
    }).join('');
  }).join('');
  return out;
}

function transform(kind, xml) {
  const spec = SPEC[kind];
  must(spec, 'loại mẫu ' + kind);
  const tables = topTables(xml);
  const edits = spec.map((s) => {
    const hit = tables.filter(([a, b]) => gridOf(xml.slice(a, b)).join(',') === s.old.join(','));
    must(hit.length === 1, `${kind}: phải đúng 1 bảng có lưới ${s.old.join(',')} (thấy ${hit.length})`);
    const [a, b] = hit[0];
    return { a, b, text: regrid(xml.slice(a, b), s.neu) };
  }).sort((x, y) => y.a - x.a); // sửa từ cuối lên để vị trí không lệch
  let out = xml;
  for (const e of edits) out = out.slice(0, e.a) + e.text + out.slice(e.b);
  return out;
}

if (require.main === module) {
  const [kind, src, dst] = process.argv.slice(2);
  const entries = readZip(fs.readFileSync(src));
  const doc = entries.find((e) => e.name === 'word/document.xml');
  doc.data = Buffer.from(transform(kind, doc.data.toString('utf8')), 'utf8');
  fs.writeFileSync(dst, writeZip(entries));
  console.log('OK', kind, dst, fs.statSync(dst).size, 'byte');
}
module.exports = { readZip, writeZip, transform, SPEC };
