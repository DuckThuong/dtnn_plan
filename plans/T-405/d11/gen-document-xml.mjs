// T-407 / D11: sinh word/document.xml của PNK-261216.docx (bố cục C20a-HD, phieu-nhap-kho.md:210-214).
// Chạy: node gen-document-xml.mjs <đầu ra document.xml>   (rồi build-docx.ps1 ghép vào gói .docx)
import fs from 'node:fs';

const FONT = '<w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman" w:eastAsia="Times New Roman"/>';
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// run: o = {b, i, sz}
const r = (text, o = {}) => {
  const sz = o.sz ?? 26;
  return `<w:r><w:rPr>${FONT}${o.b ? '<w:b/><w:bCs/>' : ''}${o.i ? '<w:i/><w:iCs/>' : ''}<w:sz w:val="${sz}"/><w:szCs w:val="${sz}"/></w:rPr><w:t xml:space="preserve">${esc(text)}</w:t></w:r>`;
};
// paragraph: o = {jc, before, after, line, keepNext, ind}
const p = (runs, o = {}) =>
  `<w:p><w:pPr>${o.keepNext ? '<w:keepNext/>' : ''}<w:spacing w:before="${o.before ?? 0}" w:after="${o.after ?? 40}" w:line="${o.line ?? 264}" w:lineRule="auto"/>${o.ind != null ? `<w:ind w:left="${o.ind}"/>` : ''}<w:jc w:val="${o.jc ?? 'left'}"/></w:pPr>${Array.isArray(runs) ? runs.join('') : runs}</w:p>`;
const sdt = (cond, inner) =>
  `<w:sdt><w:sdtPr><w:alias w:val="if:${cond}"/><w:tag w:val="if:${cond}"/></w:sdtPr><w:sdtContent>${inner}</w:sdtContent></w:sdt>`;

const NOBORDER = '<w:tblBorders><w:top w:val="nil"/><w:left w:val="nil"/><w:bottom w:val="nil"/><w:right w:val="nil"/><w:insideH w:val="nil"/><w:insideV w:val="nil"/></w:tblBorders>';
const BORDER = '<w:tblBorders>' + ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map((k) => `<w:${k} w:val="single" w:sz="4" w:space="0" w:color="000000"/>`).join('') + '</w:tblBorders>';
const tblPr = (borders, mar) =>
  `<w:tblPr><w:tblW w:w="9921" w:type="dxa"/><w:jc w:val="center"/>${borders}<w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="${mar.t}" w:type="dxa"/><w:left w:w="${mar.l}" w:type="dxa"/><w:bottom w:w="${mar.t}" w:type="dxa"/><w:right w:w="${mar.l}" w:type="dxa"/></w:tblCellMar><w:tblLook w:val="0000"/></w:tblPr>`;
const grid = (cols) => `<w:tblGrid>${cols.map((c) => `<w:gridCol w:w="${c}"/>`).join('')}</w:tblGrid>`;
// ô: o = {w, span, vmerge:'restart'|'cont', valign}
const tc = (content, o) =>
  `<w:tc><w:tcPr><w:tcW w:w="${o.w}" w:type="dxa"/>${o.span ? `<w:gridSpan w:val="${o.span}"/>` : ''}${o.vmerge === 'restart' ? '<w:vMerge w:val="restart"/>' : o.vmerge === 'cont' ? '<w:vMerge/>' : ''}<w:vAlign w:val="${o.valign ?? 'top'}"/></w:tcPr>${content}</w:tc>`;
const tr = (cells, o = {}) =>
  `<w:tr><w:trPr><w:cantSplit/>${o.header ? '<w:tblHeader/>' : ''}</w:trPr>${cells.join('')}</w:tr>`;
const emptyP = '<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="264" w:lineRule="auto"/><w:jc w:val="left"/></w:pPr></w:p>';

const body = [];

// 1. Đầu mẫu: Đơn vị / Mã QHNS / Bộ phận (trái, đậm) + Mẫu số C20a-HD (phải)
{
  const L = 6300, R = 3621;
  const left = [
    p([r('Đơn vị: ', { b: 1, sz: 24 }), r('${BRANCH_NAME}', { b: 1, sz: 24 })], { after: 0 }),
    p([r('Mã QHNS: ', { b: 1, sz: 24 }), r('${BUDGET_REL_CODE}', { b: 1, sz: 24 })], { after: 0 }),
    p([r('Bộ phận: Điểm kho ', { b: 1, sz: 24 }), r('${WAREHOUSE_ID}', { b: 1, sz: 24 })], { after: 0 }),
  ].join('');
  const right = p(r('Mẫu số C20a-HD', { b: 1, sz: 24 }), { after: 0, jc: 'right' });
  body.push(`<w:tbl>${tblPr(NOBORDER, { t: 0, l: 0 })}${grid([L, R])}${tr([tc(left, { w: L }), tc(right, { w: R })])}</w:tbl>`);
}

// 2. Tiêu đề, ngày, số
body.push(p(r('PHIẾU NHẬP KHO', { b: 1, sz: 32 }), { before: 120, after: 0, jc: 'center' }));
body.push(p(r('${DOC_DATE_TITLE}', { i: 1 }), { after: 0, jc: 'center' }));
body.push(p([r('Số: ', { b: 1 }), r('${DOC_NO}', { b: 1 })], { after: 160, jc: 'center' }));

// 3. Họ, tên người giao hàng (đậm) + Địa chỉ cùng dòng bên phải
{
  const L = 6000, R = 3921;
  const left = p([
    r('- Họ, tên người giao hàng: '),
    r('${DELIVERER_NAME}', { b: 1 }),
    sdt("DELIVERER_ORG != ''", r(' - ') + r('${DELIVERER_ORG}')),
  ], { after: 40 });
  const right = p([r('Địa chỉ: '), r('${DELIVERER_ADDRESS}')], { after: 40 });
  body.push(`<w:tbl>${tblPr(NOBORDER, { t: 0, l: 0 })}${grid([L, R])}${tr([tc(left, { w: L }), tc(right, { w: R })])}</w:tbl>`);
}

// 4. Giấy ủy quyền (giữ như 261211), CCCD (chỉ khi có)
body.push(p([r('- Giấy ủy quyền số '), r('${AUTH_LETTER_NO}'), r(' '), r('${AUTH_LETTER_DATE}'), r(' của '), r('${AUTH_LETTER_SIGNER}'), r('.')]));
body.push(sdt("DELIVERER_ID_NO != ''", p([r('- Căn cước công dân số: '), r('${DELIVERER_ID_NO}'), r('.')])));

// 5. Hợp đồng + Lệnh nhập kho (cùng đoạn)
body.push(sdt("CONTRACT_NO != ''", p([
  r('- Theo hợp đồng số: '), r('${CONTRACT_NO}'), r(' ký '), r('${CONTRACT_SIGN_DATE}'),
  sdt("SUPPLIER_NAME != ''", r(' giữa ') + r('${BRANCH_NAME}') + r(' với ') + r('${SUPPLIER_NAME}')),
  r('; Lệnh nhập kho '), r('${LNK_TEXT}'), r(' của '), r('${BRANCH_NAME}'), r('.'),
], { jc: 'both' })));

// 6. Thời gian giao, nhận hàng
body.push(p([r('- Thời gian giao, nhận hàng: '), r('${HANDOVER_TIME}'), r('.')]));

// 7. Nhập tại kho (ngăn kho) + Địa điểm
{
  const L = 4960, R = 4961;
  const left = p([r('- Nhập tại kho (ngăn kho): '), r('${COMPARTMENT_ID}'), r(' - '), r('${LOT_ID}')], { after: 0 });
  const right = p([r('Địa điểm: '), r('${WAREHOUSE_ID}'), r(' ('), r('${STOREHOUSE_ID}'), r(')')], { after: 0 });
  body.push(`<w:tbl>${tblPr(NOBORDER, { t: 0, l: 0 })}${grid([L, R])}${tr([tc(left, { w: L }), tc(right, { w: R })])}</w:tbl>`);
}

// 8. Tích lượng kho sử dụng (vật tư) — GIỮ nguyên như 261211
body.push(p([r('- Tích lượng kho sử dụng: '), r('${WH_USED_AREA}'), r(' kg.')]));
body.push(p('', { after: 60 }));

// 9. Bảng hàng
{
  const W = [550, 3221, 1250, 800, 1050, 1050, 850, 1150]; // = 9921
  const h = (t) => p(r(t, { b: 1, sz: 22 }), { after: 0, line: 240, jc: 'center' });
  const cell = (t, o) => p(r(t, { sz: 22, b: o?.b }), { after: 0, line: 240, jc: o?.jc ?? 'left' });
  const mergedBlank = p('', { after: 0 });
  const head1 = tr([
    tc(h('STT'), { w: W[0], vmerge: 'restart', valign: 'center' }),
    tc(h('Tên, nhãn hiệu, quy cách, phẩm chất vật tư, dụng cụ, sản phẩm, hàng hoá'), { w: W[1], vmerge: 'restart', valign: 'center' }),
    tc(h('Mã số'), { w: W[2], vmerge: 'restart', valign: 'center' }),
    tc(h('Đơn vị tính'), { w: W[3], vmerge: 'restart', valign: 'center' }),
    tc(h('Số lượng'), { w: W[4] + W[5], span: 2, valign: 'center' }),
    tc(h('Đơn giá'), { w: W[6], vmerge: 'restart', valign: 'center' }),
    tc(h('Thành tiền'), { w: W[7], vmerge: 'restart', valign: 'center' }),
  ], { header: true });
  const cont = (i) => tc(mergedBlank, { w: W[i], vmerge: 'cont' });
  const head2 = tr([
    cont(0), cont(1), cont(2), cont(3),
    tc(h('Theo chứng từ'), { w: W[4], valign: 'center' }),
    tc(h('Thực nhập'), { w: W[5], valign: 'center' }),
    cont(6), cont(7),
  ], { header: true });
  const sym = tr(['A', 'B', 'C', 'D', '1', '2', '3', '4'].map((t, i) => tc(cell(t, { b: 1, jc: 'center' }), { w: W[i] })), { header: true });
  const row = tr([
    tc(cell('${GOODS.ROW_NO}', { jc: 'center' }), { w: W[0] }),
    tc(cell('${GOODS.GOODS_NAME}'), { w: W[1] }),
    tc(cell('${GOODS.GOODS_CODE}', { jc: 'center' }), { w: W[2] }),
    tc(cell('${GOODS.UOM}', { jc: 'center' }), { w: W[3] }),
    tc(cell('${GOODS.DOC_QTY}', { jc: 'right' }), { w: W[4] }),
    tc(cell('${GOODS.ACTUAL_QTY}', { jc: 'right' }), { w: W[5] }),
    tc(cell('${GOODS.UNIT_PRICE}', { jc: 'right' }), { w: W[6] }),
    tc(cell('${GOODS.AMOUNT}', { jc: 'right' }), { w: W[7] }),
  ]);
  const total = tr([
    tc(cell('Cộng', { b: 1, jc: 'center' }), { w: W[0] + W[1] + W[2], span: 3 }),
    tc(cell('x', { jc: 'center' }), { w: W[3] }),
    tc(cell('${TOTAL_DOC_QTY}', { b: 1, jc: 'right' }), { w: W[4] }),
    tc(cell('${TOTAL_ACTUAL_QTY}', { b: 1, jc: 'right' }), { w: W[5] }),
    tc(cell('x', { jc: 'center' }), { w: W[6] }),
    tc(cell('${TOTAL_AMOUNT}', { b: 1, jc: 'right' }), { w: W[7] }),
  ]);
  body.push(`<w:tbl>${tblPr(BORDER, { t: 40, l: 60 })}${grid(W)}${head1}${head2}${sym}${row}${total}</w:tbl>`);
}
body.push(p('', { after: 60 }));

// 10. Ghi chú, bằng chữ, chứng từ kèm theo, câu 04 bản
body.push(sdt("NOTE != ''", p([r('Ghi chú: '), r('${NOTE}')], { jc: 'both' })));
body.push(p([r('- Tổng số lượng (bằng chữ): '), r('${TOTAL_QTY_TEXT}'), r(' '), r('${GOODS_UOM_TEXT}')], { jc: 'both' }));
body.push(p([r('- Tổng số tiền (viết bằng chữ): '), r('${TOTAL_AMOUNT_TEXT}')], { jc: 'both' }));
body.push(p([r('- Chứng từ kèm theo: '), r('${ATTACH_DOC_TEXT}'), r('.')], { jc: 'both' }));
body.push(p(r('- Phiếu nhập kho được lập thành 04 bản: 01 bản lưu; 01 bản lưu hồ sơ kho; 01 bản kế toán; 01 bản gửi người giao hàng để thanh toán.'), { jc: 'both', after: 200, keepNext: true }));

// 11. Khối ký: 5 ô, 1 hàng ngang, không có chú thích ký. Hàng 1 = chức danh, hàng 2 = họ tên (để tên thẳng hàng dù chức danh xuống dòng)
{
  const W = [1984, 1984, 1984, 1984, 1985];
  const titles = ['NGƯỜI LẬP', 'NGƯỜI GIAO HÀNG', 'THỦ KHO', 'KẾ TOÁN TRƯỞNG', 'KT.CHI CỤC TRƯỞNG / PHÓ CHI CỤC TRƯỞNG'];
  const names = ['${SIGN_CREATOR}', '${DELIVERER_NAME}', '${KEEPER_NAME}', '${CHIEF_ACCOUNTANT_NAME}', '${BRANCH_LEADER_NAME}'];
  const rowT = tr(titles.map((t, i) => tc(p(r(t, { b: 1, sz: 22 }), { after: 0, line: 240, jc: 'center', keepNext: true }), { w: W[i] })));
  const rowN = tr(names.map((n, i) => tc(p(r(n, { b: 1, sz: 22 }), { before: 1200, after: 0, line: 240, jc: 'center' }), { w: W[i] })));
  body.push(`<w:tbl>${tblPr(NOBORDER, { t: 0, l: 40 })}${grid(W)}${rowT}${rowN}</w:tbl>`);
}

const xml =
  '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
  '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><w:body>' +
  body.join('') +
  '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="851" w:right="851" w:bottom="1134" w:left="1134" w:header="567" w:footer="567" w:gutter="0"/><w:cols w:space="720"/><w:docGrid w:linePitch="360"/></w:sectPr></w:body></w:document>';
fs.writeFileSync(process.argv[2], xml, 'utf8');
console.log('document.xml', Buffer.byteLength(xml), 'byte');
