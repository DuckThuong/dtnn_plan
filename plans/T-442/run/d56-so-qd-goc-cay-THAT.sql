-- T-450 / D56: Số QĐ của chứng từ nhánh nhập ĐCNB là số QĐ gốc cây.
-- Docs: docs/business 0-thiet-ke-tong-quan.md §4.4.1; bien-ban-doi-chieu.md (Số lượng theo HĐ ký — ngoại lệ Điều chuyển nội bộ).
-- Trước: 5 ô Số QĐ không có kind 'QĐ điều chuyển giữa các Chi cục' (QĐ cấp Cục, gốc cây ĐCNB giữa các Chi cục); BBĐC 34462 chỉ tìm h.DOC_NO=:DECISION_NO nên số QĐ Cục ra rỗng.
-- Sau: (1) BKCH/BBGN/BBXNKL/TBNH/BCKQ nhận thêm kind trên, CHỈ khi :METHOD là NHAP_DCNB / NHAP_DCGCC.
--      (2) 34462 nhánh NHAP_DC% lấy SL theo bậc 1-4 của D48 (QĐ giao NV có số đang chọn -> QĐ giao NV của nhánh -> dòng Đến của QĐ điều chuyển khi chưa có QĐ giao NV), trong Chi cục của kho đang chọn.
--      Nhánh NHAP_CLKK% và nhánh hợp đồng giữ nguyên chữ. Không đụng 31580, 31582 và 15 ô nhóm 4.
-- ROLLBACK: update-nhap-hang-261217-d56-so-qd-goc-cay-ROLLBACK.sql
-- MÃ DRY-RUN: c_dry := 1 (MẶC ĐỊNH) = chỉ in kết quả + ROLLBACK; c_dry := 0 = ghi thật + COMMIT. Chạy lại an toàn.
-- Nguồn hiện tại khác cả mẫu cũ lẫn mẫu mới ⇒ ORA-20001, ROLLBACK, không đổi gì. Chạy thật xong: PUT /category/api/doc-type/refresh-cache rồi F5.
-- Khối PL/SQL chạy Ctrl+A → Ctrl+Enter (DBeaver), không Alt+X.

DECLARE
    c_dry CONSTANT NUMBER := 0;
    c_by  CONSTANT VARCHAR2(100) := 'nhap-hang-261217-d56-so-qd-goc-cay';
    c_old_kind3 CONSTANT VARCHAR2(32767) := q'~IN(SELECT l.DOC_HEADER_ID FROM DOC_ATTR l WHERE l.FIELD_KEY='ISSUER_LEVEL' AND l.VALUE='4'))~';
    c_new_kind3 CONSTANT VARCHAR2(32767) := q'~IN(SELECT l.DOC_HEADER_ID FROM DOC_ATTR l WHERE l.FIELD_KEY='ISSUER_LEVEL' AND l.VALUE='4') OR k.VALUE='QĐ điều chuyển giữa các Chi cục' AND :METHOD IN ('NHAP_DCNB','NHAP_DCGCC'))~';
    c_old_ds CONSTANT VARCHAR2(32767) := q'~(k.VALUE IN ('QĐ kiểm kê định kỳ/đột xuất','QĐ kiểm kê từ Cục','QĐ điều chuyển nội bộ Chi cục') AND~';
    c_new_ds CONSTANT VARCHAR2(32767) := q'~((k.VALUE IN ('QĐ kiểm kê định kỳ/đột xuất','QĐ kiểm kê từ Cục','QĐ điều chuyển nội bộ Chi cục') OR k.VALUE='QĐ điều chuyển giữa các Chi cục' AND :METHOD IN ('NHAP_DCNB','NHAP_DCGCC')) AND~';
    c_old_bbdc CONSTANT VARCHAR2(32767) := q'~SELECT CASE WHEN REGEXP_LIKE(:METHOD,'^NHAP_(DC|CLKK)') THEN (SELECT SUM(~';
    c_new_bbdc CONSTANT VARCHAR2(32767) := q'~SELECT CASE WHEN :METHOD LIKE 'NHAP_DC%' THEN (SELECT MAX(u.V) KEEP (DENSE_RANK FIRST ORDER BY u.P) FROM (SELECT p.P P,CASE WHEN p.P<=2 THEN NVL(SUM(p.N),0) ELSE SUM(p.N) END V FROM (SELECT CASE WHEN g.GRID_KEY='WH_ASSIGN' THEN CASE WHEN h.DOC_NO IN (SELECT c.DOC_NO FROM DOC_HEADER c LEFT JOIN DOC_ATTR d ON d.DOC_HEADER_ID=c.DOC_HEADER_ID AND d.FIELD_KEY='REPLACED_DOC_NO' WHERE c.DOC_TYPE_CODE='QDNH' AND c.STATUS=1 START WITH c.DOC_NO=:DECISION_NO CONNECT BY NOCYCLE TO_CHAR(d.VALUE)=PRIOR c.DOC_NO) THEN 1 ELSE 2 END WHEN h.DOC_NO IN (SELECT c.DOC_NO FROM DOC_HEADER c LEFT JOIN DOC_ATTR d ON d.DOC_HEADER_ID=c.DOC_HEADER_ID AND d.FIELD_KEY='REPLACED_DOC_NO' WHERE c.DOC_TYPE_CODE='QDNH' AND c.STATUS=1 START WITH c.DOC_NO=:DECISION_NO CONNECT BY NOCYCLE TO_CHAR(d.VALUE)=PRIOR c.DOC_NO) THEN 3 ELSE 4 END P,CASE WHEN g.VALUE IN (SELECT TO_CHAR(GOODS_ID) FROM SYNC_CONTRACT_GOODS WHERE CONTRACT_GOODS_ID=:CONTRACT_GOODS_ID) AND TO_CHAR(w.VALUE) IN (SELECT x.WAREHOUSE_ID||'' FROM WAREHOUSE x START WITH x.WAREHOUSE_ID IN (SELECT z.WAREHOUSE_ID FROM WAREHOUSE z WHERE z.WH_LEVEL='SITE' START WITH z.WAREHOUSE_ID=TO_NUMBER(:WAREHOUSE_ID) CONNECT BY NOCYCLE PRIOR z.PARENT_ID=z.WAREHOUSE_ID) CONNECT BY PRIOR x.WAREHOUSE_ID=x.PARENT_ID) THEN TO_NUMBER(REGEXP_SUBSTR(TO_CHAR(n.VALUE),'^-?[0-9]+(\.[0-9]+)?$')) END N FROM DOC_HEADER h LEFT JOIN DOC_ATTR b ON b.DOC_HEADER_ID=h.DOC_HEADER_ID AND b.FIELD_KEY='DECISION_NO' JOIN DOC_GRID_ATTR g ON g.DOC_HEADER_ID=h.DOC_HEADER_ID AND g.GRID_KEY IN ('INTERNAL_TRANSFER','WH_ASSIGN') AND g.FIELD_KEY='GOODS_ID' JOIN GOODS k ON TO_CHAR(k.GOODS_ID)=g.VALUE JOIN DOC_GRID_ATTR w ON w.DOC_HEADER_ID=g.DOC_HEADER_ID AND w.GRID_KEY=g.GRID_KEY AND w.ROW_NO=g.ROW_NO AND w.FIELD_KEY='WAREHOUSE_ID' LEFT JOIN DOC_GRID_ATTR n ON n.DOC_HEADER_ID=g.DOC_HEADER_ID AND n.GRID_KEY=g.GRID_KEY AND n.ROW_NO=g.ROW_NO AND n.FIELD_KEY='DOC_QTY' LEFT JOIN DOC_GRID_ATTR r ON r.DOC_HEADER_ID=g.DOC_HEADER_ID AND r.GRID_KEY=g.GRID_KEY AND r.ROW_NO=g.ROW_NO AND r.FIELD_KEY='TRANSFER_DIRECTION' WHERE h.DOC_TYPE_CODE='QDNH' AND h.STATUS=1 AND h.DIRECTION='IMPORT' AND h.APPROVAL_STATUS='DaDuyet' AND (h.DOC_NO IN (SELECT c.DOC_NO FROM DOC_HEADER c LEFT JOIN DOC_ATTR d ON d.DOC_HEADER_ID=c.DOC_HEADER_ID AND d.FIELD_KEY='REPLACED_DOC_NO' WHERE c.DOC_TYPE_CODE='QDNH' AND c.STATUS=1 START WITH c.DOC_NO=:DECISION_NO CONNECT BY NOCYCLE TO_CHAR(d.VALUE)=PRIOR c.DOC_NO) OR TO_CHAR(b.VALUE) IN (SELECT c.DOC_NO FROM DOC_HEADER c LEFT JOIN DOC_ATTR d ON d.DOC_HEADER_ID=c.DOC_HEADER_ID AND d.FIELD_KEY='REPLACED_DOC_NO' WHERE c.DOC_TYPE_CODE='QDNH' AND c.STATUS=1 START WITH c.DOC_NO=:DECISION_NO CONNECT BY NOCYCLE TO_CHAR(d.VALUE)=PRIOR c.DOC_NO) OR g.GRID_KEY='WH_ASSIGN' AND (TO_CHAR(b.VALUE) IN (SELECT c.DOC_NO FROM DOC_HEADER c LEFT JOIN DOC_ATTR d ON d.DOC_HEADER_ID=c.DOC_HEADER_ID AND d.FIELD_KEY='REPLACED_DOC_NO' WHERE c.DOC_TYPE_CODE='QDNH' AND c.STATUS=1 START WITH c.DOC_NO=:DECISION_NO CONNECT BY NOCYCLE c.DOC_NO=PRIOR TO_CHAR(d.VALUE)) OR h.BRANCH_KEY IN (SELECT k2.BRANCH_KEY FROM DOC_HEADER k2 WHERE k2.DOC_TYPE_CODE='QDNH' AND k2.STATUS=1 AND k2.DOC_NO IN (SELECT c.DOC_NO FROM DOC_HEADER c LEFT JOIN DOC_ATTR d ON d.DOC_HEADER_ID=c.DOC_HEADER_ID AND d.FIELD_KEY='REPLACED_DOC_NO' WHERE c.DOC_TYPE_CODE='QDNH' AND c.STATUS=1 START WITH c.DOC_NO=:DECISION_NO CONNECT BY NOCYCLE TO_CHAR(d.VALUE)=PRIOR c.DOC_NO)))) AND NVL(TO_CHAR(r.VALUE),'DEN')<>'DI' AND TO_CHAR(w.VALUE) IN (SELECT TO_CHAR(s.WAREHOUSE_ID) FROM WAREHOUSE s START WITH s.WAREHOUSE_ID IN (SELECT z.WAREHOUSE_ID FROM WAREHOUSE z WHERE z.WH_LEVEL='BRANCH' START WITH z.WAREHOUSE_ID=TO_NUMBER(:WAREHOUSE_ID) CONNECT BY NOCYCLE PRIOR z.PARENT_ID=z.WAREHOUSE_ID) CONNECT BY NOCYCLE PRIOR s.WAREHOUSE_ID=s.PARENT_ID) AND NOT EXISTS (SELECT 1 FROM DOC_HEADER x JOIN DOC_ATTR y ON y.DOC_HEADER_ID=x.DOC_HEADER_ID AND y.FIELD_KEY='REPLACED_DOC_NO' WHERE TO_CHAR(y.VALUE)=h.DOC_NO AND x.STATUS=1 AND x.APPROVAL_STATUS='DaDuyet')) p GROUP BY p.P) u) WHEN REGEXP_LIKE(:METHOD,'^NHAP_(DC|CLKK)') THEN (SELECT SUM(~';
    TYPE t_rec IS RECORD (id NUMBER, code VARCHAR2(20), fkey VARCHAR2(100), f_old VARCHAR2(32767), f_new VARCHAR2(32767), by_old VARCHAR2(100));
    TYPE t_tab IS TABLE OF t_rec INDEX BY PLS_INTEGER;
    v_t   t_tab;
    v_src CLOB;
    v_out CLOB;
    v_u   NUMBER := 0;
BEGIN
    v_t(1).id := 32677; v_t(1).code := 'BKCH'; v_t(1).fkey := 'DECISION_NO'; v_t(1).f_old := c_old_kind3; v_t(1).f_new := c_new_kind3; v_t(1).by_old := 'nhap-hang-261210-so-qd-clkk-xu-ly';
    v_t(2).id := 27659; v_t(2).code := 'BBGN'; v_t(2).fkey := 'DECISION_NO'; v_t(2).f_old := c_old_kind3; v_t(2).f_new := c_new_kind3; v_t(2).by_old := 'bbgn-moi-luong-261210';
    v_t(3).id := 5477; v_t(3).code := 'BBXNKL'; v_t(3).fkey := 'DECISION_NO'; v_t(3).f_old := c_old_kind3; v_t(3).f_new := c_new_kind3; v_t(3).by_old := 'nhap-hang-261210-so-qd-clkk-xu-ly';
    v_t(4).id := 31594; v_t(4).code := 'TBNH'; v_t(4).fkey := 'DECISION_NO'; v_t(4).f_old := c_old_ds; v_t(4).f_new := c_new_ds; v_t(4).by_old := 'nhap-hang-261210-so-qd-clkk-xu-ly';
    v_t(5).id := 5579; v_t(5).code := 'BCKQ'; v_t(5).fkey := 'DECISION_NO'; v_t(5).f_old := c_old_ds; v_t(5).f_new := c_new_ds; v_t(5).by_old := 'nhap-hang-261210-so-qd-clkk-xu-ly';
    v_t(6).id := 34462; v_t(6).code := 'BBDC'; v_t(6).fkey := 'NH_SUM_RECONCILE_LINES_CONTRACT_QTY'; v_t(6).f_old := c_old_bbdc; v_t(6).f_new := c_new_bbdc; v_t(6).by_old := 'admin_dtnn';
    FOR i IN 1 .. v_t.COUNT LOOP
        SELECT f.SOURCE_REF INTO v_src
          FROM DOC_TYPE_FIELD f JOIN DOC_TYPE d ON d.DOC_TYPE_ID = f.DOC_TYPE_ID
         WHERE f.DOC_TYPE_FIELD_ID = v_t(i).id AND d.DOC_TYPE_CODE = v_t(i).code
           AND f.FIELD_KEY = v_t(i).fkey AND f.STATUS = 1;
        IF DBMS_LOB.INSTR(v_src, v_t(i).f_new, 1, 1) > 0 THEN
            DBMS_OUTPUT.PUT_LINE(v_t(i).code || ' (' || v_t(i).id || '): đã áp D56 — bỏ qua');
        ELSIF DBMS_LOB.INSTR(v_src, v_t(i).f_old, 1, 1) > 0 AND DBMS_LOB.INSTR(v_src, v_t(i).f_old, 1, 2) = 0 THEN
            v_out := REPLACE(v_src, v_t(i).f_old, v_t(i).f_new);
            UPDATE DOC_TYPE_FIELD SET SOURCE_REF = v_out, UPDATED_BY = c_by, UPDATED_AT = SYSDATE
             WHERE DOC_TYPE_FIELD_ID = v_t(i).id;
            v_u := v_u + SQL%ROWCOUNT;
            DBMS_OUTPUT.PUT_LINE(v_t(i).code || ' (' || v_t(i).id || '): đổi nguồn');
        ELSE
            RAISE_APPLICATION_ERROR(-20001, v_t(i).code || ' (' || v_t(i).id || '): nguồn khác mẫu (hoặc đoạn cần sửa không đúng 1 lần) — dừng, chưa đổi gì');
        END IF;
    END LOOP;
    DBMS_OUTPUT.PUT_LINE('Đổi ' || v_u || ' dòng (kỳ vọng 6 lần đầu, 0 khi chạy lại)');

    IF c_dry = 1 THEN
        ROLLBACK;
        DBMS_OUTPUT.PUT_LINE('*** DRY-RUN: đã ROLLBACK, chưa ghi gì. Đặt c_dry := 0 để ghi thật ***');
    ELSE
        COMMIT;
        DBMS_OUTPUT.PUT_LINE('Đã COMMIT. Nhớ PUT /category/api/doc-type/refresh-cache rồi F5.');
    END IF;
EXCEPTION
    WHEN OTHERS THEN
        ROLLBACK;
        RAISE;
END;
/

-- Kiểm SAU (chạy thật): 6 dòng, DA_AP_D56 = 1 (dry-run: 0)
SELECT 'D56' MUC, d.DOC_TYPE_CODE, f.DOC_TYPE_FIELD_ID, f.UPDATED_BY,
       CASE WHEN INSTR(f.SOURCE_REF, 'QĐ điều chuyển giữa các Chi cục') > 0
              OR INSTR(f.SOURCE_REF, 'k2.BRANCH_KEY') > 0 THEN 1 ELSE 0 END DA_AP_D56
  FROM DOC_TYPE_FIELD f JOIN DOC_TYPE d ON d.DOC_TYPE_ID = f.DOC_TYPE_ID
 WHERE f.DOC_TYPE_FIELD_ID IN (32677, 27659, 5477, 31594, 5579, 34462);
