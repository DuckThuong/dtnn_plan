// T-336: gop script don E2E lo 1 (T-338: lo1-don.sql / lo1-ROLLBACK.sql) + lo 2 rut gon (T-339, _parts/*.part)
// thanh data-261215-don-e2e-lo1-lo2.sql + -ROLLBACK.sql. Chi doc/ghi tep, KHONG ket noi DB.
// Chay: node plans/verify-261214/_scripts/gop-don-e2e-lo1-lo2.js
// Noi dung khong co moc gio rieng -> ma tep chi doi khi tep nguon doi. Neu sinh lai lo1 (gen-don-e2e-lo1.js) thi PHAI chay lai tep nay + dry-run lay ma moi.
const fs = require('fs');
const path = require('path');
const sqlDir = path.join(__dirname, '..', 'sql');
const rd = (f) => fs.readFileSync(path.join(sqlDir, f), 'utf8').replace(/^﻿/, '').replace(/\r\n/g, '\n');

const lo1Del = rd('lo1-don.sql').split('\n');
const lo1Rb = rd('lo1-ROLLBACK.sql').split('\n');
const lo2Del = rd('_parts/lo2-rut-gon-DEL.sql.part');
const lo2Rb = rd('_parts/lo2-rut-gon-ROLLBACK.sql.part');

// lo 1 DEL: tu "-- 0. Guard" den truoc "-- N. Kiem sau" (kiem sau chung dat cuoi phan lo 2)
const iGuard = lo1Del.findIndex((l) => l.startsWith('-- 0. Guard'));
const iKiem = lo1Del.findIndex((l) => /^-- \d+\. Kiem sau/.test(l));
if (iGuard < 0 || iKiem < iGuard) throw new Error('Cau truc lo1-don.sql doi - kiem lai');
const lo1DelBody = lo1Del.slice(iGuard, iKiem).join('\n').trimEnd();

// lo 1 RB: bo khoi chu thich dau tep (den dong trong dau tien)
if (!lo1Rb[0].startsWith('-- ROLLBACK cua lo1-don.sql')) throw new Error('Cau truc lo1-ROLLBACK.sql doi - kiem lai');
const iBlank = lo1Rb.findIndex((l) => l.trim() === '');
const lo1RbBody = lo1Rb.slice(iBlank + 1).join('\n').trim();

const soDongLo1 = lo1Del.slice(5, iGuard).filter((l) => /^--\s{3}\w/.test(l)).join('\n');

const hdrDel = [
  '-- T-336 DON DU LIEU E2E LO 1 + LO 2 tren DEV (schema DTNN_BUSINESS). Gop tu T-338 (lo1-don.sql) + T-339 (lo 2, bo phan trung lo 1).',
  '-- CHI SOAN + CHAY THU. LEAD chay --execute chi sau khi @thuongtd6 dong y dung ma tep. Ca tep 1 giao dich (runner bo qua COMMIT trong tep; loi -> ROLLBACK toan bo).',
  '-- ROLLBACK: data-261215-don-e2e-lo1-lo2-ROLLBACK.sql. SELECT ton: lo1-select-ton.sql + plans/E2E-261215/don-lo2/don-E2E-lo2-261215-SELECT.sql.',
  '-- PHAN LO 1 (T-338) - so dong xoa/sua <-> khoi phuc (tong xoa 857):',
  soDongLo1,
  '-- PHAN LO 2 (T-339 rut gon, 12 dong): DOC_HEADER 38131/38133 xoa mem 2 (UPDATE) | STOCK_CARD 2921 ve DuThao 1 (UPDATE) | DOC_SIGNATURE 26533 xoa 1',
  '--   | DOCUMENT_LINK 32680/32681 xoa 2 | DOCUMENT_FILE 33591/33592 xoa 2 | DOCUMENT 33570/33571/33574/33575 xoa 4.',
  '--   Bo khoi lo 2: 38134/38145/38146 va DOC_SIGNATURE 26519/26520 (da xoa cung o phan lo 1).',
  '-- KHONG dong: DOC_NO_COUNTER, cau hinh GIU, WAREHOUSE_PERMISSION, ACT_* cua 38131/38133 (task BPM con mo), tep MinIO, log Mongo.',
  '-- Ma loi: lo 1 -20001..-20022, -20100..-20119, -20200..-20201 | lo 2 -20601..-20609 (guard), -20701..-20713 (khoi).',
  '',
  '-- ===================== PHAN LO 1 (T-338) =====================',
  '',
].join('\n');

const hdrRb = [
  '-- ROLLBACK cua data-261215-don-e2e-lo1-lo2.sql (T-336). Gia tri = du lieu that tren DEV 15/12/2026 truoc khi xoa (lo 1 sinh boi gen-don-e2e-lo1.js; lo 2 tu T-339).',
  '-- CHI SOAN + CHAY THU. Chay SAU khi script don da COMMIT. Ca tep 1 giao dich; guard dau moi phan chong chay 2 lan; moi khoi kiem so dong, lech -> RAISE -> ROLLBACK toan bo.',
  '-- So dong khoi phuc: phan lo 2 = 12 (DOCUMENT 4, DOCUMENT_FILE 2, DOCUMENT_LINK 2, DOC_SIGNATURE 1 INSERT; STOCK_CARD 1, DOC_HEADER 2 UPDATE); phan lo 1 = 857 INSERT + 4 UPDATE:',
  soDongLo1,
  '-- Ma loi: lo 2 -20401..-20406 (guard), -20501..-20513 (khoi) | lo 1 -20001..-20003, -20100..-20119, -20200..-20201.',
].join('\n');

fs.writeFileSync(path.join(sqlDir, 'data-261215-don-e2e-lo1-lo2.sql'), hdrDel + lo1DelBody + '\n' + lo2Del, 'utf8');
fs.writeFileSync(path.join(sqlDir, 'data-261215-don-e2e-lo1-lo2-ROLLBACK.sql'), hdrRb + '\n' + lo2Rb + '\n' + lo1RbBody + '\n', 'utf8');
console.log('Da ghi data-261215-don-e2e-lo1-lo2.sql + -ROLLBACK.sql');
