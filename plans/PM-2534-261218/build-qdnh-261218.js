'use strict';
/*
 * PM-2534 (18/12/2026): dựng mẫu QDNH-261218.docx từ QDNH-261216.docx — chỉ sửa word/document.xml.
 *   node build-qdnh-261218.js <QDNH-261216.docx> <QDNH-261218.docx>
 * Hai biến thể mới (theo Jira PM-2534 comment 18/12 10:17 + ảnh mẫu + QĐ 59/QĐ-DTNN):
 *   CC  = QĐ giao nhiệm vụ nhập hàng cho các điểm kho, hình thức NHAP_DTHAU / NHAP_TTIEP (cấp Chi cục)
 *   CUC = QĐ giao chỉ tiêu kế hoạch nhập hàng cấp Cục
 * Mọi loại văn bản khác giữ thân văn bản như 261216 (điều kiện OLD). Đầu trang Chi cục (tên đầy đủ, 3 dòng) + chức danh
 * Chi cục trưởng tên đầy đủ áp cho MỌI văn bản cấp Chi cục; gạch dưới trích yếu bỏ chiều cao dòng cố định (PM-2570).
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

// ---------- dựng XML ----------
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const unesc = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const RPR = ({ b = false, i = false, sz = null } = {}) =>
  `<w:rPr>${b ? '<w:b/>' : '<w:b w:val="0"/>'}${i ? '<w:i/>' : '<w:i w:val="0"/>'}${sz ? `<w:sz w:val="${sz}"/><w:szCs w:val="${sz}"/>` : ''}<w:u w:val="none"/></w:rPr>`;
const R = (text, o) => `<w:r>${RPR(o)}<w:t xml:space="preserve">${esc(text)}</w:t></w:r>`;
const BODY = '<w:pPr><w:spacing w:after="40" w:before="0"/><w:ind w:firstLine="720"/><w:jc w:val="both"/></w:pPr>';
const PL = (after = 0) => `<w:pPr><w:spacing w:after="${after}" w:before="0" w:line="240" w:lineRule="auto"/><w:ind w:left="-340" w:right="-340"/><w:jc w:val="center"/></w:pPr>`;
const CENTER = (after = 0, before = 0) => `<w:pPr><w:spacing w:after="${after}" w:before="${before}" w:line="240" w:lineRule="auto"/><w:jc w:val="center"/></w:pPr>`;
const P = (ppr, ...runs) => `<w:p>${ppr}${runs.join('')}</w:p>`;
const canCu = (text) => P(BODY, R(text, { i: true }));
const dieu = (n, text) => P(BODY, R(`Điều ${n}.`, { b: true }), R(` ${text}`, {}));
const dong = (text) => P(BODY, R(text, {}));
const sdt = (expr, inner) => `<w:sdt><w:sdtPr><w:tag w:val="if:${esc(expr)}"/></w:sdtPr><w:sdtContent>${inner}</w:sdtContent></w:sdt>`;
const PAGE_BREAK = '<w:p><w:pPr><w:spacing w:after="0" w:before="0"/></w:pPr><w:r><w:br w:type="page"/></w:r></w:p>';

const KIND_NV = "Quyết định giao nhiệm vụ nhập hàng cho các điểm kho";
const KIND_CT = "Quyết định giao chỉ tiêu kế hoạch nhập hàng";
const CC = `DECISION_KIND = '${KIND_NV}' AND METHOD IN ('NHAP_DTHAU','NHAP_TTIEP')`;
const CUC = `DECISION_KIND = '${KIND_CT}' AND ISSUER_LEVEL IN ('3','Cấp Cục')`;
const OLD = `NOT ((${CC}) OR (${CUC}))`;
const LEVEL_1_2 = "ISSUER_LEVEL IN ('1','2','Cấp Nhà Nước','Cấp Bộ')";

// ô bảng có viền
const BORDERS = '<w:tblBorders><w:top w:val="single" w:sz="4" w:space="0" w:color="000000"/><w:left w:val="single" w:sz="4" w:space="0" w:color="000000"/><w:bottom w:val="single" w:sz="4" w:space="0" w:color="000000"/><w:right w:val="single" w:sz="4" w:space="0" w:color="000000"/><w:insideH w:val="single" w:sz="4" w:space="0" w:color="000000"/><w:insideV w:val="single" w:sz="4" w:space="0" w:color="000000"/></w:tblBorders>';
function cell(width, text, { b = false, jc = 'center', span = 1 } = {}) {
  return `<w:tc><w:tcPr><w:tcW w:w="${width}" w:type="dxa"/>${span > 1 ? `<w:gridSpan w:val="${span}"/>` : ''}<w:vAlign w:val="center"/></w:tcPr>`
    + `<w:p><w:pPr><w:spacing w:after="0" w:before="0" w:line="240" w:lineRule="auto"/><w:jc w:val="${jc}"/></w:pPr>${text ? R(text, { b, sz: 22 }) : ''}</w:p></w:tc>`;
}
const row = (cells, header = false) => `<w:tr>${header ? '<w:trPr><w:tblHeader/><w:cantSplit/></w:trPr>' : '<w:trPr><w:cantSplit/></w:trPr>'}${cells.join('')}</w:tr>`;
function table(widths, rows) {
  const total = widths.reduce((a, b) => a + b, 0);
  return `<w:tbl><w:tblPr><w:tblW w:w="${total}" w:type="dxa"/><w:jc w:val="center"/>${BORDERS}<w:tblLayout w:type="fixed"/>`
    + '<w:tblCellMar><w:left w:w="57" w:type="dxa"/><w:right w:w="57" w:type="dxa"/></w:tblCellMar>'
    + '<w:tblLook w:val="04A0" w:firstRow="1" w:lastRow="0" w:firstColumn="1" w:lastColumn="0" w:noHBand="0" w:noVBand="1"/></w:tblPr>'
    + `<w:tblGrid>${widths.map((w) => `<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>${rows.join('')}</w:tbl>`;
}

// ---------- duyệt khối cấp cao của w:body ----------
function blocks(x) {
  const body0 = x.indexOf('<w:body>') + '<w:body>'.length;
  const body1 = x.lastIndexOf('</w:body>');
  const endOf = (tag, from) => {
    const open = new RegExp(`<w:${tag}(?=[\\s>])`, 'g'); const close = `</w:${tag}>`;
    let depth = 0; let i = from;
    for (;;) {
      open.lastIndex = i; const o = open.exec(x); const c = x.indexOf(close, i);
      if (o && o.index < c) { depth += 1; i = o.index + 3; continue; }
      depth -= 1; i = c + close.length; if (depth === 0) return i;
    }
  };
  const out = []; let i = body0;
  while (i < body1) {
    const m = /<w:(p|tbl|sdt|sectPr)(?=[\s>])/g; m.lastIndex = i; const r = m.exec(x);
    if (!r || r.index >= body1) break;
    const end = r[1] === 'sectPr' ? x.indexOf('</w:sectPr>', r.index) + 11 : endOf(r[1], r.index);
    out.push(x.slice(r.index, end)); i = end;
  }
  return { head: x.slice(0, body0), list: out, tail: x.slice(x.lastIndexOf('<w:sectPr') >= 0 ? body1 : body1) };
}
const tagOf = (b) => { const m = /<w:tag w:val="if:([^"]*)"\/>/.exec(b); return m ? unesc(m[1]) : null; };
const retag = (b, expr) => b.replace(/<w:tag w:val="if:[^"]*"\/>/, `<w:tag w:val="if:${esc(expr)}"/>`);
const textOf = (b) => [...b.matchAll(/<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>/g)].map((m) => m[1]).join('');
function must(cond, msg) { if (!cond) throw new Error('Mẫu nguồn không như dự kiến: ' + msg); }

function transform(xml) {
  const { head, list } = blocks(xml);
  const sect = list.pop(); must(sect.startsWith('<w:sectPr'), 'khối cuối không phải sectPr');
  must(list.length === 51, 'số khối thân văn bản ' + list.length + ' ≠ 51 (mẫu 261216)');
  const out = [];
  const put = (...b) => out.push(...b);

  list.forEach((b, idx) => {
    const t = tagOf(b); const txt = textOf(b);
    switch (idx) {
      case 2: { // đầu trang Cấp Cục: QĐ giao chỉ tiêu thêm "BỘ TÀI CHÍNH" trên tên đơn vị (QĐ 59/QĐ-DTNN)
        must(t === "ISSUER_LEVEL IN ('3','Cấp Cục')", '[2]');
        const anchor = '<w:tc><w:tcPr><w:tcW w:w="4160" w:type="dxa"/></w:tcPr>';
        must(b.includes(anchor), '[2] ô trái');
        put(b.replace(anchor, anchor + sdt(`DECISION_KIND = '${KIND_CT}'`, P(CENTER(), R('BỘ TÀI CHÍNH', {}))))); return;
      }
      case 3: { // đầu trang Chi cục: bảng 2 ô như Cấp Cục, tên đơn vị viết đầy đủ 2 dòng (Jira: "viết hẳn DỰ TRỮ NHÀ NƯỚC KHU VỰC III")
        must(txt === 'CỤC DỰ TRỮ NHÀ NƯỚCCỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM', '[3]');
        const cuc = list[2];
        const left = '<w:tc><w:tcPr><w:tcW w:w="4160" w:type="dxa"/></w:tcPr>'
          + P(CENTER(), R('CỤC DỰ TRỮ NHÀ NƯỚC', { sz: 24 }))
          + P(CENTER(), R('${QDNH_ORG_L1}', { b: true, sz: 24 }))
          + P(CENTER(), R('${QDNH_ORG_L2}', { b: true, sz: 24 }))
          + '<w:p><w:pPr><w:spacing w:after="0" w:before="0" w:line="140" w:lineRule="exact"/><w:jc w:val="center"/></w:pPr>' + R('―――――――', { sz: 18 }) + '</w:p>'
          + P(CENTER(), R('Số: ', {}), R('${DOC_NO}', {}))
          + '</w:tc>';
        const tbl = cuc.slice(cuc.indexOf('<w:tbl>'), cuc.indexOf('</w:tbl>') + 8);
        const right = tbl.slice(tbl.indexOf('<w:tc><w:tcPr><w:tcW w:w="5400"'), tbl.lastIndexOf('</w:tr>'));
        const pre = tbl.slice(0, tbl.indexOf('<w:tr>') + 6);
        must(right.startsWith('<w:tc>') && pre.endsWith('<w:tr>'), '[3] tách bảng Cục');
        put(sdt("ISSUER_LEVEL NOT IN ('1','2','3','Cấp Nhà Nước','Cấp Bộ','Cấp Cục')", pre + left + right + '</w:tr></w:tbl>')); return;
      }
      case 4: case 5: case 6: // dòng 2–4 đầu trang dạng tab: nay chỉ còn cho cấp Nhà nước / Bộ (Chi cục đã sang bảng)
        must(t === "ISSUER_LEVEL NOT IN ('3','Cấp Cục')", `[${idx}]`); put(retag(b, LEVEL_1_2)); return;
      case 10: // gạch dưới trích yếu: dòng cao cố định 7pt làm gạch đè chân chữ dòng trích yếu cuối (PM-2570)
        must(txt.startsWith('――') && b.includes('w:line="140" w:lineRule="exact"'), '[10]');
        put(b.replace('w:line="140" w:lineRule="exact"', 'w:line="240" w:lineRule="auto"').replace('w:after="120" w:before="0"', 'w:after="120" w:before="20"')); return;
      case 14: // chức danh Chi cục trưởng tên đầy đủ (PM-2570: "CHI CỤC TRƯỞNG CHI CỤC DỰ TRỮ NHÀ NƯỚC KHU VỰC I")
        must(txt === 'CHI CỤC TRƯỞNG ${ISSUING_ORG_UPPER}', '[14]'); put(b.replace('${ISSUING_ORG_UPPER}', '${QDNH_ORG_FULL_UPPER}')); return;
      case 15: case 19: // căn cứ chung của mẫu cũ
        put(sdt(OLD, b)); return;
      case 16:
        must(t === "DECISION_NO <> ''", '[16]'); put(retag(b, `DECISION_NO <> '' AND ${OLD}`)); return;
      case 20:
        must(txt.startsWith('Xét nhu cầu thực tế'), '[20]');
        put(sdt(OLD, b));
        put(sdt(CC, [
          canCu('Căn cứ Quyết định số 979/QĐ-BTC ngày 07/3/2025 của Bộ trưởng Bộ Tài chính về quy định chức năng, nhiệm vụ, quyền hạn và cơ cấu tổ chức của Chi cục Dự trữ Nhà nước khu vực thuộc Cục Dự trữ Nhà nước;'),
          canCu('Căn cứ ${QDNH_CC_VB_TREN}${QDNH_CC_VB};'),
          canCu('Căn cứ ${QDNH_CC_HD};'),
          canCu('Theo đề nghị của Phòng Quản lý hàng dự trữ.'),
        ].join('')));
        put(sdt(CUC, [
          canCu('Căn cứ ${QDNH_CC_VB_TREN}${QDNH_CC_VB};'),
          canCu('Căn cứ các Thông tư của Bộ trưởng Bộ Tài chính số 89/2015/TT-BTC ngày 11/6/2015 hướng dẫn nhập, xuất, mua, bán hàng dự trữ quốc gia và số 92/2018/TT-BTC ngày 02/10/2018 về việc sửa đổi, bổ sung một số điều của Thông tư số 89/2015/TT-BTC ngày 11/6/2015;'),
          canCu('Căn cứ Quyết định số 383/QĐ-BTC ngày 26/02/2025 của Bộ trưởng Bộ Tài chính quy định chức năng, nhiệm vụ, quyền hạn và cơ cấu tổ chức của Cục Dự trữ Nhà nước;'),
          canCu('Theo đề nghị của Trưởng Ban Tài chính và Quản lý hàng dự trữ.'),
        ].join('')));
        return;
      case 22: case 46: case 48: // Điều 1 / 2 / 3 của "loại khác giao NV": bỏ cho QĐ giao chỉ tiêu cấp Cục
        must(t === `DECISION_KIND <> '${KIND_NV}'`, `[${idx}]`); put(retag(b, `${t} AND NOT (${CUC})`)); return;
      case 23: case 47: case 49: case 42: // Điều 1 / 2 / 3 + bảng giao NV mẫu cũ: bỏ cho hình thức đấu thầu / mua trực tiếp
        must(t === `DECISION_KIND = '${KIND_NV}'`, `[${idx}]`); put(retag(b, `${t} AND NOT (${CC})`));
        if (idx === 23) {
          put(sdt(CC, [
            dieu(1, 'Giao nhiệm vụ cho các Điểm kho dự trữ thuộc Chi cục thực hiện nhập kho ${QDNH_HANG} theo hợp đồng đã ký giữa ${QDNH_ORG_FULL} với nhà thầu trúng thầu cung cấp ${QDNH_HANG} nhập kho dự trữ quốc gia năm ${QDNH_YEAR}.'),
            dong('- Chi tiết các Điểm kho dự trữ nhập hàng như phụ lục kèm theo.'),
            dong('- Thời hạn giao nhận ${QDNH_HANG}: Theo hợp đồng đã ký.'),
          ].join('')));
          put(sdt(CUC, dieu(1, 'Giao chỉ tiêu kế hoạch dự trữ quốc gia về ${QDNH_LOAI_HANG} năm ${QDNH_YEAR} cho các Chi cục Dự trữ Nhà nước khu vực thuộc Cục Dự trữ Nhà nước theo phụ lục đính kèm.')));
        }
        if (idx === 47) {
          put(sdt(CC, dieu(2, 'Trưởng điểm kho các Điểm kho dự trữ nhập hàng có trách nhiệm thực hiện các nhiệm vụ theo hợp đồng và chỉ đạo các bộ phận có liên quan kiểm tra chất lượng ${QDNH_HANG} nhập kho theo quy định ${QDNH_QCVN} đồng thời tổ chức nhập ${QDNH_HANG} theo các nội dung của hợp đồng đã ký;')));
          put(sdt(CUC, dieu(2, 'Căn cứ quy định của Luật Dự trữ quốc gia, Luật Ngân sách nhà nước, Luật Đấu thầu, Luật Giá và các quy định của pháp luật có liên quan; các quy định của Bộ Tài chính, Cục Dự trữ Nhà nước và nhiệm vụ được giao tại Điều 1, các đơn vị tổ chức thực hiện nhiệm vụ theo đúng quy định hiện hành.')));
        }
        if (idx === 49) {
          put(sdt(CC, dieu(3, 'Quyết định này có hiệu lực từ ngày ký. Trưởng các phòng: Quản lý hàng dự trữ, Tài chính kế toán, Kỹ thuật bảo quản và Trưởng điểm kho các Điểm kho dự trữ có tên tại Điều 1 chịu trách nhiệm thi hành quyết định này./.')));
          put(sdt(CUC, dieu(3, 'Quyết định này có hiệu lực thi hành kể từ ngày ký. Thủ trưởng các Ban: Kế hoạch, Tài chính và Quản lý hàng dự trữ, Khoa học và Công nghệ bảo quản, Tổ chức cán bộ, Công nghệ thông tin, Thanh tra; Chánh Văn phòng và các Chi cục trưởng Chi cục Dự trữ Nhà nước khu vực quy định tại Điều 1 chịu trách nhiệm thi hành Quyết định này./.')));
        }
        return;
      case 37: // bảng giao chỉ tiêu trong thân: cấp Cục chuyển sang phụ lục
        must(t === `DECISION_KIND = '${KIND_CT}'`, '[37]'); put(retag(b, `${t} AND NOT (${CUC})`)); return;
      case 50: { // Nơi nhận theo mẫu
        const luu = '<w:p><w:pPr><w:spacing w:after="0"/><w:jc w:val="left"/></w:pPr><w:r><w:rPr><w:b w:val="0"/><w:i w:val="0"/><w:sz w:val="22"/><w:u w:val="none"/></w:rPr><w:t>- Lưu: VT.</w:t></w:r></w:p>';
        must(b.includes(luu), '[50] dòng Lưu');
        const nn = (s) => luu.replace('- Lưu: VT.', esc(s));
        put(b.replace(luu, sdt(OLD, luu) + sdt(CC, nn('- Lưu: VT, HST (07 bản).')) + sdt(CUC, nn('- Lãnh đạo Cục;') + nn('- Lưu: VT, TCQLH.'))));
        // Phụ lục — trang riêng
        const w7 = [850, 1500, 1450, 1861, 1100, 1250, 1400];
        put(sdt(CC, PAGE_BREAK
          + P(CENTER(), R('Phụ lục', { b: true }))
          + P(PL(), R('DANH SÁCH CÁC ĐIỂM KHO DỰ TRỮ NHẬP ${QDNH_HANG_UPPER} DỰ TRỮ QUỐC GIA NĂM ${QDNH_YEAR}', { b: true, sz: 24 }))
          + P(PL(120), R('(Kèm theo Quyết định số ${DOC_NO} ngày ${QDNH_DOC_DATE_SHORT} của Chi cục trưởng ${QDNH_ORG_NAME})', { i: true, sz: 24 }))
          + table(w7, [
            row([cell(w7[0], 'Tên gói thầu', { b: true }), cell(w7[1], 'Số hợp đồng', { b: true }), cell(w7[2], 'Tên nhà thầu nhập hàng', { b: true }),
              cell(w7[3], 'Địa điểm nhập hàng', { b: true }), cell(w7[4], 'Số lượng (${WH_UOM_TEXT})', { b: true }),
              cell(w7[5], 'Đơn giá (đồng/${WH_UOM_TEXT})', { b: true }), cell(w7[6], 'Thành tiền (đồng) (đã có VAT)', { b: true })], true),
            row([cell(w7[0], '${WH_ASSIGN_BID_PKG}'), cell(w7[1], '${WH_ASSIGN_CONTRACT}'), cell(w7[2], '${WH_ASSIGN_SUPPLIER}'),
              cell(w7[3], '${WH_ASSIGN_PLACE}'), cell(w7[4], '${WH_ASSIGN_DOC_QTY}', { jc: 'right' }),
              cell(w7[5], '${WH_ASSIGN_PRICE}', { jc: 'right' }), cell(w7[6], '${WH_ASSIGN_AMOUNT}', { jc: 'right' })]),
            row([cell(w7[0] + w7[1] + w7[2] + w7[3], 'Tổng cộng', { b: true, span: 4 }), cell(w7[4], '${WH_SUM_QTY}', { b: true, jc: 'right' }),
              cell(w7[5], ''), cell(w7[6], '${WH_SUM_AMOUNT}', { b: true, jc: 'right' })]),
          ])
          + '<w:p><w:pPr><w:spacing w:after="0"/></w:pPr></w:p>'));
        const w5 = [700, 3200, 2700, 1111, 1700];
        put(sdt(CUC, PAGE_BREAK
          + P(CENTER(), R('Phụ lục', { b: true }))
          + P(PL(), R('KẾ HOẠCH DỰ TRỮ QUỐC GIA VỀ ${QDNH_LOAI_HANG_UPPER} NĂM ${QDNH_YEAR}', { b: true, sz: 24 }))
          + P(PL(120), R('(Kèm theo Quyết định số ${DOC_NO} ngày ${QDNH_DOC_DATE_SHORT} của Cục Dự trữ Nhà nước)', { i: true, sz: 24 }))
          + table(w5, [
            row([cell(w5[0], 'STT', { b: true }), cell(w5[1], 'Chi cục DTNN khu vực', { b: true }), cell(w5[2], 'Tên hàng', { b: true }),
              cell(w5[3], 'ĐVT', { b: true }), cell(w5[4], 'Số lượng', { b: true })], true),
            row([cell(w5[0], '${ALLOCATION_ROW_NO}'), cell(w5[1], '${ALLOCATION_BRANCH_UNIT_ID}', { jc: 'left' }), cell(w5[2], '${ALLOCATION_GOODS_ID}', { jc: 'left' }),
              cell(w5[3], '${ALLOCATION_UOM}'), cell(w5[4], '${ALLOCATION_DOC_QTY}', { jc: 'right' })]),
            row([cell(w5[0] + w5[1] + w5[2] + w5[3], 'Cộng', { b: true, span: 4 }), cell(w5[4], '${ALLOC_SUM_QTY}', { b: true, jc: 'right' })]),
          ])
          + '<w:p><w:pPr><w:spacing w:after="0"/></w:pPr></w:p>'));
        return;
      }
      default:
        if (idx >= 24 && idx <= 36) { // các dòng "- Loại văn bản / Nguồn vốn / …": mẫu giấy không có
          must(t && t.endsWith("<> ''"), `[${idx}]`); put(retag(b, `${t} AND ${OLD}`)); return;
        }
        put(b);
    }
  });
  return head + out.join('') + sect + '</w:body></w:document>';
}

const [src, dst] = process.argv.slice(2);
const entries = readZip(fs.readFileSync(src));
const doc = entries.find((e) => e.name === 'word/document.xml');
const xml = doc.data.toString('utf8');
must(xml.endsWith('</w:body></w:document>'), 'đuôi document.xml');
doc.data = Buffer.from(transform(xml), 'utf8');
fs.writeFileSync(dst, writeZip(entries));
console.log('OK', dst, fs.statSync(dst).size, 'byte');
