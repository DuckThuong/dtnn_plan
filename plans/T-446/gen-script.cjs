// T-446: sinh script cấu hình 19 ô ĐCNB (đổi cả nguồn) + ROLLBACK từ goc/<id>.sql và cau-moi.cjs.
const fs = require('fs');
const path = require('path');
const { old, NEW } = require('./cau-moi.cjs');

const NAME = 'update-nhap-hang-261218-d56-15-o-dcnb';
const OUT = path.resolve(__dirname, '../../../code/backend/config-engine-service/src/main/resources/db');
// id, mã chứng từ, FIELD_KEY, UPDATED_BY hiện tại (DEV 18/12)
const CELLS = [
  [34136, 'PNK', 'DOC_QTY', 'nhap-hang-261214-clkk-so-luong-qd-xu-ly'],
  [32242, 'LNK', 'WAREHOUSE_ID', 'song-xuan-bo-tac-dong-kho-261211'],
  [32688, 'BKCH', 'WAREHOUSE_ID', 'song-xuan-bo-tac-dong-kho-261211'],
  [27675, 'BBGN', 'WAREHOUSE_ID', 'song-xuan-bo-tac-dong-kho-261211'],
  [34469, 'BBDC', 'WAREHOUSE_ID', 'song-xuan-bo-tac-dong-kho-261211'],
  [34103, 'PNK', 'WAREHOUSE_ID', 'song-xuan-bo-tac-dong-kho-261211'],
  [24067, 'BCKQ', 'WAREHOUSE_ID', 'song-xuan-bo-tac-dong-kho-261211'],
  [5484, 'BBXNKL', 'WAREHOUSE_ID', 'song-xuan-bo-tac-dong-kho-261211'],
  [31596, 'TBNH', 'WAREHOUSE_ID', 'truongvt3'],
  [32254, 'LNK', 'GOODS_ID', 'nhaphang-b19-261123'],
  [34454, 'BBDC', 'CONTRACT_GOODS_ID', 'admin_dtnn'],
  [32260, 'LNK', 'UNIT_PRICE', 'nhap-hang-261211-don-gia-dau-cham'],
  [32330, 'LNK', 'TRANSFER_PRICE', 'nhap-hang-261211-don-gia-dau-cham'],
  [34132, 'PNK', 'GOODS_ID', 'admin_dtnn'],
  [34133, 'PNK', 'TRANSFER_PRICE', 'nhap-hang-261211-don-gia-dau-cham'],
  [34139, 'PNK', 'UNIT_PRICE', 'nhap-hang-261211-don-gia-dau-cham'],
  [27656, 'BBGN', 'DELIVERER_WAREHOUSE_ID', 'bbgn-dk-di-lien-cc-261208-rb'],
  [34477, 'BBDC', 'DELIVERER_WAREHOUSE_ID', 'bbgn-dk-di-lien-cc-261208-rb'],
  [32693, 'BKCH', 'DELIVERER_USER', 'song-xuan-bo-tac-dong-kho-261211'],
];

const lit = (s) => {
  if (s.includes('~\'') || /[\r\n]/.test(s) || Buffer.byteLength(s) > 32767) throw new Error('nguồn không đặt được vào q-literal');
  return `q'~${s}~'`;
};

function build(rollback) {
  const by = `${NAME}${rollback ? '-rb' : ''}`;
  const L = [];
  L.push(rollback
    ? `-- T-446 / D56 ROLLBACK: trả ${CELLS.length} ô ĐCNB về nguồn trước ${NAME}.sql, trả lại UPDATED_BY cũ từng ô.`
    : `-- T-446 / D56 phần 2: ${CELLS.length} ô nhánh nhập ĐCNB lấy lượng / kho / hàng / giá / bên giao theo nhánh khi Số QĐ là số gốc cây (T-442).`);
  L.push('-- Chỉ áp NHAP_DCNB / NHAP_DCGCC (R7 lọc METHOD); Số QĐ không phải QĐ điều chuyển đã duyệt, hoặc nhánh không ra điểm kho (QĐ ≤ 1 Chi cục Đến) => giữ cách lấy cũ.');
  L.push('-- Nguồn sinh bằng plan and other/plans/T-446/gen-script.cjs (cau-moi.cjs); so cũ/mới DEV: plans/T-446/ket-qua.md.');
  L.push(`-- ${rollback ? 'Script thuận' : 'ROLLBACK'}: ${NAME}${rollback ? '' : '-ROLLBACK'}.sql`);
  L.push('-- MÃ DRY-RUN: c_dry := 1 (MẶC ĐỊNH) = chỉ in kết quả + ROLLBACK; c_dry := 0 = ghi thật + COMMIT. Chạy lại an toàn.');
  L.push('-- Nguồn hiện tại khác cả nguồn cũ lẫn nguồn mới => ORA-20001, ROLLBACK, không đổi gì. Chạy thật xong: PUT /category/api/doc-type/refresh-cache rồi F5.');
  L.push('-- Khối PL/SQL chạy Ctrl+A → Ctrl+Enter (DBeaver), không Alt+X.');
  L.push('');
  L.push('DECLARE');
  L.push('    c_dry CONSTANT NUMBER := 1;');
  L.push(`    c_by  CONSTANT VARCHAR2(100) := '${by}';`);
  for (const [id] of CELLS) {
    L.push(`    c_old_${id} CONSTANT VARCHAR2(32767) := ${lit(old(id))};`);
    L.push(`    c_new_${id} CONSTANT VARCHAR2(32767) := ${lit(NEW[id]())};`);
  }
  L.push('    TYPE t_rec IS RECORD (id NUMBER, code VARCHAR2(20), fkey VARCHAR2(100), f_from VARCHAR2(32767), f_to VARCHAR2(32767), by_to VARCHAR2(100));');
  L.push('    TYPE t_tab IS TABLE OF t_rec INDEX BY PLS_INTEGER;');
  L.push('    v_t   t_tab;');
  L.push('    v_src CLOB;');
  L.push('    v_u   NUMBER := 0;');
  L.push('BEGIN');
  CELLS.forEach(([id, code, fkey, byOld], i) => {
    const n = i + 1;
    const [from, to] = rollback ? [`c_new_${id}`, `c_old_${id}`] : [`c_old_${id}`, `c_new_${id}`];
    L.push(`    v_t(${n}).id := ${id}; v_t(${n}).code := '${code}'; v_t(${n}).fkey := '${fkey}'; v_t(${n}).f_from := ${from}; v_t(${n}).f_to := ${to}; v_t(${n}).by_to := ${rollback ? `'${byOld}'` : 'c_by'};`);
  });
  L.push('    FOR i IN 1 .. v_t.COUNT LOOP');
  L.push('        SELECT f.SOURCE_REF INTO v_src');
  L.push('          FROM DOC_TYPE_FIELD f JOIN DOC_TYPE d ON d.DOC_TYPE_ID = f.DOC_TYPE_ID');
  L.push('         WHERE f.DOC_TYPE_FIELD_ID = v_t(i).id AND d.DOC_TYPE_CODE = v_t(i).code');
  L.push('           AND f.FIELD_KEY = v_t(i).fkey AND f.STATUS = 1;');
  L.push('        IF DBMS_LOB.COMPARE(TRIM(v_src), TO_CLOB(v_t(i).f_to)) = 0 THEN');
  L.push(`            DBMS_OUTPUT.PUT_LINE(v_t(i).code || ' (' || v_t(i).id || '): ${rollback ? 'đã là nguồn cũ' : 'đã áp'} — bỏ qua');`);
  L.push('        ELSIF DBMS_LOB.COMPARE(TRIM(v_src), TO_CLOB(v_t(i).f_from)) = 0 THEN');
  L.push('            UPDATE DOC_TYPE_FIELD SET SOURCE_REF = TO_CLOB(v_t(i).f_to), UPDATED_BY = v_t(i).by_to, UPDATED_AT = SYSDATE');
  L.push('             WHERE DOC_TYPE_FIELD_ID = v_t(i).id;');
  L.push('            v_u := v_u + SQL%ROWCOUNT;');
  L.push(`            DBMS_OUTPUT.PUT_LINE(v_t(i).code || ' (' || v_t(i).id || '): đổi nguồn');`);
  L.push('        ELSE');
  L.push(`            RAISE_APPLICATION_ERROR(-20001, v_t(i).code || ' (' || v_t(i).id || '): nguồn khác cả mẫu cũ lẫn mẫu mới — dừng, chưa đổi gì');`);
  L.push('        END IF;');
  L.push('    END LOOP;');
  L.push(`    DBMS_OUTPUT.PUT_LINE('Đổi ' || v_u || ' dòng (kỳ vọng ${CELLS.length} lần đầu, 0 khi chạy lại)');`);
  L.push('');
  L.push('    IF c_dry = 1 THEN');
  L.push('        ROLLBACK;');
  L.push(`        DBMS_OUTPUT.PUT_LINE('*** DRY-RUN: đã ROLLBACK, chưa ghi gì. Đặt c_dry := 0 để ghi thật ***');`);
  L.push('    ELSE');
  L.push('        COMMIT;');
  L.push(`        DBMS_OUTPUT.PUT_LINE('Đã COMMIT. Nhớ PUT /category/api/doc-type/refresh-cache rồi F5.');`);
  L.push('    END IF;');
  L.push('EXCEPTION');
  L.push('    WHEN OTHERS THEN');
  L.push('        ROLLBACK;');
  L.push('        RAISE;');
  L.push('END;');
  L.push('/');
  L.push('');
  L.push(`-- Kiểm SAU: ${CELLS.length} dòng, UPDATED_BY = ${rollback ? 'giá trị cũ từng ô' : `'${by}'`}, CO_R7 = ${rollback ? 0 : 1} (dry-run: giữ như trước)`);
  L.push("SELECT d.DOC_TYPE_CODE, f.DOC_TYPE_FIELD_ID, f.FIELD_KEY, f.UPDATED_BY, CASE WHEN INSTR(f.SOURCE_REF, 'R7 AS (') > 0 THEN 1 ELSE 0 END CO_R7");
  L.push('  FROM DOC_TYPE_FIELD f JOIN DOC_TYPE d ON d.DOC_TYPE_ID = f.DOC_TYPE_ID');
  L.push(` WHERE f.DOC_TYPE_FIELD_ID IN (${CELLS.map((c) => c[0]).join(', ')})`);
  L.push(' ORDER BY f.DOC_TYPE_FIELD_ID;');
  return L.join('\n') + '\n';
}

fs.writeFileSync(path.join(OUT, NAME + '.sql'), build(false));
fs.writeFileSync(path.join(OUT, NAME + '-ROLLBACK.sql'), build(true));
console.log('ok', NAME, CELLS.length);
