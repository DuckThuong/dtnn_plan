-- SIT — 5 bộ Vật tư + 5 bộ Lương thực (QĐ giao chỉ tiêu nhập hàng Cục + HĐ mua bán) cho chị LuongHT3 test — 23/12/2026
-- Theo format của Tuyên (QĐ 267/QĐ-CDTNN + HĐ 45/2026/HĐMB-DTKV.I, tạo 23/12):
--   · QĐ <n>/QĐ-CDTNN, Đồng bộ (SYNC), Đã duyệt, NHAP_DTHAU / NHAP_DAU_THAU, năm 2026, 1 dòng chỉ tiêu cho Chi cục KV I (G12.32.01).
--   · HĐ <m>/2026/HĐMB-DTKV.I, MUA_BAN, nhà cung cấp Minh Thảo, điểm kho DK-HN-01 Phúc Lý, id lấy từ SEQ_SYNC_CONTRACT*.
--   · VT: chép nguyên 267 (Xuồng cao tốc loại DT4, 100, 5.000.000 đ, quy trình NHAP_VT_DTHAU).
--   · LT: cùng khuôn, đổi hàng Gạo trắng trong - Hạt dài - Tỷ lệ tấm 15% (GOODS 1561, như nhánh QĐ 266 chị Lương đang test),
--         1.000.000 kg × 11.312 đ, quy trình NHAP_LTM_DTHAU, Mã loại hàng LT.
--   · Trích yếu viết như văn bản thật, đuôi "(đợt n)". KHÔNG ghi chú kiểu "của ai / cấm dùng" (khách vào SIT xem được).
--   · Bước 3 làm sạch trích yếu đã lỡ ghi ở 12 QĐ: 268–277 (nhãn dưới) + 265/266 (nhãn thuongtd6-sit-qd265-261216).
--
-- CÁCH CHẠY (DBeaver, kết nối SIT): Ctrl+A bôi đen hết → Ctrl+Enter. KHÔNG dùng Alt+X.
-- Chạy lại vô hại: đếm bộ đã có theo nhãn, chỉ tạo phần còn thiếu cho đủ 5 + 5. Lỗi ở đâu ROLLBACK hết.
-- Nhãn mọi dòng: CREATED_BY = 'thuongtd6-sit-chitieu-luonght3-261223' — xem: xem-ket-qua.sql, dọn: 99-rollback.sql.
-- KHÔNG thêm SET SERVEROUTPUT / WHENEVER (DBeaver lỗi ORA-00922).

DECLARE
  c_tpl_no   CONSTANT VARCHAR2(50)  := '267/QĐ-CDTNN';
  c_by       CONSTANT VARCHAR2(100) := 'thuongtd6-sit-chitieu-luonght3-261223';
  c_n        CONSTANT NUMBER        := 5;
  c_lt_goods CONSTANT NUMBER        := 1561;
  c_lt_qty   CONSTANT NUMBER        := 1000000;
  c_lt_price CONSTANT NUMBER        := 11312;
  c_by_265   CONSTANT VARCHAR2(100) := 'thuongtd6-sit-qd265-261216';
  c_bad      CONSTANT VARCHAR2(200) := 'Của LuongHT3, cấm sử dụng dưới mọi hình thức. ';
  v_now      DATE := SYSDATE;
  v_today    VARCHAR2(10) := TO_CHAR(SYSDATE, 'YYYY-MM-DD');
  v_tpl      NUMBER;
  v_tpl_ct   NUMBER;
  v_tpl_cg   NUMBER;
  v_branch   NUMBER;
  v_lt_name  GOODS.GOODS_NAME%TYPE;
  v_lt_cat   NUMBER;
  v_lt_uom   GOODS.UOM%TYPE;
  v_qd_k     NUMBER := 268;
  v_hd_k     NUMBER := 46;
  v_n        NUMBER;
  v_have     NUMBER;

  PROCEDURE make_one(p_kind VARCHAR2, p_seq NUMBER) IS
    v_id     NUMBER;
    v_ct     NUMBER;
    v_cg     NUMBER;
    v_doc_no VARCHAR2(50);
    v_ct_no  VARCHAR2(50);
    v_abs    VARCHAR2(2000);
    v_cnt    NUMBER;
  BEGIN
    -- Số QĐ / số HĐ còn trống
    LOOP
      v_doc_no := v_qd_k || '/QĐ-CDTNN';
      SELECT COUNT(*) INTO v_cnt FROM DOC_HEADER WHERE DOC_NO = v_doc_no;
      EXIT WHEN v_cnt = 0;
      v_qd_k := v_qd_k + 1;
      IF v_qd_k > 999 THEN RAISE_APPLICATION_ERROR(-20010, 'Không tìm được số QĐ trống 268..999'); END IF;
    END LOOP;
    v_qd_k := v_qd_k + 1;
    LOOP
      v_ct_no := v_hd_k || '/2026/HĐMB-DTKV.I';
      SELECT COUNT(*) INTO v_cnt FROM SYNC_CONTRACT WHERE CONTRACT_NO = v_ct_no;
      EXIT WHEN v_cnt = 0;
      v_hd_k := v_hd_k + 1;
      IF v_hd_k > 999 THEN RAISE_APPLICATION_ERROR(-20011, 'Không tìm được số HĐ trống 46..999'); END IF;
    END LOOP;
    v_hd_k := v_hd_k + 1;

    v_abs := CASE p_kind
      WHEN 'VT' THEN 'Quyết định giao chỉ tiêu kế hoạch nhập vật tư, trang thiết bị cứu hộ, cứu nạn (xuồng cao tốc) năm 2026 cho Chi cục DTNN khu vực I (đợt ' || p_seq || ')'
      ELSE 'Quyết định giao chỉ tiêu kế hoạch nhập lương thực (' || LOWER(v_lt_name) || ') năm 2026 cho Chi cục DTNN khu vực I (đợt ' || p_seq || ')'
    END;

    ---------------------------------------------------------------- QĐ: DOC_HEADER
    v_id := SEQ_DOC_HEADER.NEXTVAL;
    INSERT INTO DOC_HEADER (DOC_HEADER_ID, DIRECTION, DOC_NO, DOC_DATE, APPROVED_DATE, PLAN_YEAR, METHOD, DISPATCH_NO,
           CONTRACT_NO, CONTRACT_SIGN_DATE, START_DATE, END_DATE, DEADLINE_DATE, STORAGE_DURATION, ABSTRACT, NOTE,
           CONCLUSION, APPROVAL_STATUS, SIGN_SUBMIT_MODE, EXT_APPROVAL_NO, EXT_APPROVAL_DATE, PROCESS_KEY,
           PROCESS_INSTANCE_ID, DOC_TYPE_CODE, DECISION_NO, ORDER_NO, VOUCHER_NO, CREATED_BY, CREATED_AT, UPDATED_BY,
           UPDATED_AT, PLAN_NO, INSPECTION_KIND, STATUS, ORG_UNIT_ID, EXT_SOURCE_REF, EXT_FETCHED_AT, EXECUTION_STATUS,
           CANCEL_REASON, CANCELLED_BY, CANCELLED_AT, EXT_SEND_REF, EXT_SENT_AT, COMPLETED_AT, REJECTED_AT, REJECTED_BY,
           BRANCH_KEY, DATA_SOURCE, DECISION_TYPE)
    SELECT v_id, DIRECTION, v_doc_no, TRUNC(v_now), TRUNC(v_now), PLAN_YEAR, METHOD, DISPATCH_NO,
           CONTRACT_NO, CONTRACT_SIGN_DATE, START_DATE, END_DATE, DEADLINE_DATE, STORAGE_DURATION, v_abs, NOTE,
           CONCLUSION, 'DaDuyet', SIGN_SUBMIT_MODE, EXT_APPROVAL_NO, EXT_APPROVAL_DATE,
           CASE p_kind WHEN 'VT' THEN 'NHAP_VT_DTHAU' ELSE 'NHAP_LTM_DTHAU' END,
           NULL, DOC_TYPE_CODE, DECISION_NO, ORDER_NO, VOUCHER_NO, c_by, v_now, NULL,
           NULL, PLAN_NO, INSPECTION_KIND, 1, ORG_UNIT_ID, EXT_SOURCE_REF, NULL, NULL,
           NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL,
           NULL, DATA_SOURCE, DECISION_TYPE
      FROM DOC_HEADER WHERE DOC_HEADER_ID = v_tpl;

    ---------------------------------------------------------------- QĐ: DOC_ATTR (bỏ cờ hệ thống tự ghi lúc chạy nhánh)
    INSERT INTO DOC_ATTR (DOC_ATTR_ID, DOC_HEADER_ID, FIELD_KEY, VALUE, CREATED_BY, CREATED_AT)
    SELECT SEQ_DOC_ATTR.NEXTVAL, v_id, FIELD_KEY,
           CASE FIELD_KEY WHEN 'DOC_NO'              THEN TO_NCHAR(v_doc_no)
                          WHEN 'ABSTRACT'            THEN TO_NCHAR(v_abs)
                          WHEN 'DOC_DATE'            THEN TO_NCHAR(v_today)
                          WHEN 'DECISION_SIGN_DATE'  THEN TO_NCHAR(v_today)
                          WHEN 'GOODS_CATEGORY_CODE' THEN TO_NCHAR(p_kind)
                          ELSE VALUE END,
           c_by, v_now
      FROM DOC_ATTR WHERE DOC_HEADER_ID = v_tpl AND FIELD_KEY NOT IN ('EXEC_STARTED_BRANCHES', 'EXEC_FINISHED_AT');

    ---------------------------------------------------------------- QĐ: lưới chỉ tiêu ALLOCATION
    INSERT INTO DOC_GRID_ATTR (DOC_GRID_ATTR_ID, DOC_HEADER_ID, GRID_KEY, ROW_NO, FIELD_KEY, VALUE, CREATED_BY, CREATED_AT)
    SELECT SEQ_DOC_GRID_ATTR.NEXTVAL, v_id, GRID_KEY, ROW_NO, FIELD_KEY,
           CASE WHEN p_kind = 'LT' AND FIELD_KEY = 'GOODS_ID' THEN TO_NCHAR(TO_CHAR(c_lt_goods))
                WHEN p_kind = 'LT' AND FIELD_KEY = 'UOM'      THEN TO_NCHAR(v_lt_uom)
                WHEN p_kind = 'LT' AND FIELD_KEY = 'DOC_QTY'  THEN TO_NCHAR(TO_CHAR(c_lt_qty))
                ELSE VALUE END,
           c_by, v_now
      FROM DOC_GRID_ATTR WHERE DOC_HEADER_ID = v_tpl;

    INSERT INTO DOC_HEADER_WAREHOUSE (DOC_HEADER_WAREHOUSE_ID, DOC_HEADER_ID, WAREHOUSE_ID, SOURCE, CREATED_BY, CREATED_AT)
    SELECT SEQ_DOC_HEADER_WAREHOUSE.NEXTVAL, v_id, WAREHOUSE_ID, SOURCE, c_by, v_now
      FROM DOC_HEADER_WAREHOUSE WHERE DOC_HEADER_ID = v_tpl;

    ---------------------------------------------------------------- HĐ mua bán gắn số QĐ mới
    v_ct := SEQ_SYNC_CONTRACT.NEXTVAL;
    INSERT INTO SYNC_CONTRACT (CONTRACT_ID, CONTRACT_NO, CONTRACT_SIGN_DATE, CONTRACT_NAME, SUPPLIER_ID, SUPPLIER_NAME,
                               REP_NAME, SYNCED_AT, STATUS, CREATED_BY, CREATED_AT, BID_PACKAGE_NO, CONTRACT_TYPE,
                               BID_PACKAGE_NAME, PAYMENT_METHOD, AUTH_LETTER_NO, DECISION_NO)
    SELECT v_ct, v_ct_no, TRUNC(v_now),
           CASE p_kind WHEN 'VT' THEN CONTRACT_NAME
                ELSE 'Hợp đồng mua ' || LOWER(v_lt_name) || ' nhập kho dự trữ quốc gia năm 2026 — Chi cục DTNN khu vực I' END
             || ' (QĐ ' || v_doc_no || ')',
           SUPPLIER_ID, SUPPLIER_NAME, REP_NAME, v_now, 1, c_by, v_now, BID_PACKAGE_NO, CONTRACT_TYPE,
           BID_PACKAGE_NAME, PAYMENT_METHOD, AUTH_LETTER_NO, v_doc_no
      FROM SYNC_CONTRACT WHERE CONTRACT_ID = v_tpl_ct;

    v_cg := SEQ_SYNC_CONTRACT_GOODS.NEXTVAL;
    INSERT INTO SYNC_CONTRACT_GOODS (CONTRACT_GOODS_ID, CONTRACT_ID, SEQ_NO, GOODS_CATEGORY_ID, GOODS_ID, GOODS_NAME,
                                     MANUFACTURE_YEAR, ORIGIN, CROP_SEASON, UNIT_PRICE, QUANTITY, AMOUNT,
                                     CREATED_BY, CREATED_AT, UOM)
    SELECT v_cg, v_ct, SEQ_NO,
           CASE p_kind WHEN 'VT' THEN GOODS_CATEGORY_ID ELSE v_lt_cat END,
           CASE p_kind WHEN 'VT' THEN GOODS_ID ELSE c_lt_goods END,
           CASE p_kind WHEN 'VT' THEN GOODS_NAME ELSE v_lt_name END,
           CASE p_kind WHEN 'VT' THEN MANUFACTURE_YEAR ELSE 2026 END,
           CASE p_kind WHEN 'VT' THEN ORIGIN ELSE 'Trong nước' END,
           CASE p_kind WHEN 'VT' THEN CROP_SEASON ELSE 'Đông Xuân' END,
           CASE p_kind WHEN 'VT' THEN UNIT_PRICE ELSE c_lt_price END,
           CASE p_kind WHEN 'VT' THEN QUANTITY ELSE c_lt_qty END,
           CASE p_kind WHEN 'VT' THEN AMOUNT ELSE c_lt_price * c_lt_qty END,
           c_by, v_now,
           CASE p_kind WHEN 'VT' THEN UOM ELSE v_lt_uom END
      FROM SYNC_CONTRACT_GOODS WHERE CONTRACT_GOODS_ID = v_tpl_cg;

    INSERT INTO SYNC_CONTRACT_SITE (CONTRACT_SITE_ID, CONTRACT_ID, SEQ_NO, WAREHOUSE_ID, SITE_CODE, SITE_NAME,
                                    CREATED_BY, CREATED_AT, CONTRACT_GOODS_ID, QUANTITY)
    SELECT SEQ_SYNC_CONTRACT_SITE.NEXTVAL, v_ct, SEQ_NO, WAREHOUSE_ID, SITE_CODE, SITE_NAME, c_by, v_now, v_cg,
           CASE p_kind WHEN 'VT' THEN QUANTITY ELSE c_lt_qty END
      FROM SYNC_CONTRACT_SITE WHERE CONTRACT_ID = v_tpl_ct AND CONTRACT_GOODS_ID = v_tpl_cg;

    ---------------------------------------------------------------- Kiểm sau từng bộ (sai ⇒ ROLLBACK hết)
    SELECT COUNT(*) INTO v_cnt FROM DOC_GRID_ATTR
     WHERE DOC_HEADER_ID = v_id AND GRID_KEY = 'ALLOCATION' AND FIELD_KEY IN ('BRANCH_UNIT_ID', 'GOODS_ID', 'DOC_QTY', 'UOM');
    IF v_cnt <> 4 THEN RAISE_APPLICATION_ERROR(-20012, v_doc_no || ': lưới ALLOCATION thiếu ô (' || v_cnt || '/4)'); END IF;
    -- HĐ thấy được qua đúng câu DocBranchContracts (QĐ ↔ Chi cục của điểm kho trong HĐ)
    SELECT COUNT(*) INTO v_cnt FROM (
      SELECT DISTINCT c.DECISION_NO, c.CONTRACT_NO, w.PARENT_ID FROM SYNC_CONTRACT c
        JOIN SYNC_CONTRACT_SITE s ON s.CONTRACT_ID = c.CONTRACT_ID JOIN WAREHOUSE w ON w.WAREHOUSE_ID = s.WAREHOUSE_ID
       WHERE c.STATUS = 1 AND c.CONTRACT_TYPE = 'MUA_BAN' AND c.DECISION_NO = v_doc_no AND w.PARENT_ID = v_branch
         AND EXISTS (SELECT 1 FROM SYNC_CONTRACT_GOODS g WHERE g.CONTRACT_ID = c.CONTRACT_ID));
    IF v_cnt <> 1 THEN RAISE_APPLICATION_ERROR(-20013, v_doc_no || ': HĐ không khớp câu DocBranchContracts (' || v_cnt || ')'); END IF;
  END make_one;

BEGIN
  ---------------------------------------------------------------- 0. Khuôn 267 của Tuyên
  SELECT MAX(DOC_HEADER_ID), COUNT(*) INTO v_tpl, v_n FROM DOC_HEADER
   WHERE DIRECTION = 'IMPORT' AND DOC_NO = c_tpl_no AND STATUS = 1 AND APPROVAL_STATUS = 'DaDuyet' AND DATA_SOURCE = 'SYNC';
  IF v_n <> 1 THEN RAISE_APPLICATION_ERROR(-20001, 'Khuôn ' || c_tpl_no || ' Đã duyệt: thấy ' || v_n || ' bản, cần 1'); END IF;

  SELECT COUNT(DISTINCT ROW_NO), MAX(TO_NUMBER(TRIM(CASE WHEN FIELD_KEY = 'BRANCH_UNIT_ID' THEN VALUE END)))
    INTO v_n, v_branch FROM DOC_GRID_ATTR WHERE DOC_HEADER_ID = v_tpl AND GRID_KEY = 'ALLOCATION';
  IF v_n <> 1 OR v_branch IS NULL THEN RAISE_APPLICATION_ERROR(-20002, c_tpl_no || ': cần đúng 1 dòng ALLOCATION có Chi cục'); END IF;
  SELECT COUNT(*) INTO v_n FROM DOC_GRID_ATTR WHERE DOC_HEADER_ID = v_tpl AND GRID_KEY <> 'ALLOCATION';
  IF v_n <> 0 THEN RAISE_APPLICATION_ERROR(-20003, c_tpl_no || ': có lưới khác ALLOCATION, khuôn đã đổi — xem lại script'); END IF;

  SELECT MAX(CONTRACT_ID), COUNT(*) INTO v_tpl_ct, v_n FROM SYNC_CONTRACT
   WHERE DECISION_NO = c_tpl_no AND STATUS = 1 AND CONTRACT_TYPE = 'MUA_BAN';
  IF v_n <> 1 THEN RAISE_APPLICATION_ERROR(-20004, 'HĐ của ' || c_tpl_no || ': thấy ' || v_n || ', cần 1'); END IF;
  SELECT MAX(CONTRACT_GOODS_ID), COUNT(*) INTO v_tpl_cg, v_n FROM SYNC_CONTRACT_GOODS WHERE CONTRACT_ID = v_tpl_ct;
  IF v_n <> 1 THEN RAISE_APPLICATION_ERROR(-20005, 'HĐ khuôn có ' || v_n || ' dòng hàng, cần 1'); END IF;
  SELECT COUNT(*) INTO v_n FROM SYNC_CONTRACT_SITE WHERE CONTRACT_ID = v_tpl_ct AND CONTRACT_GOODS_ID = v_tpl_cg;
  IF v_n <> 1 THEN RAISE_APPLICATION_ERROR(-20006, 'HĐ khuôn có ' || v_n || ' dòng điểm kho, cần 1'); END IF;

  SELECT MAX(GOODS_NAME), MAX(GOODS_CATEGORY_ID), MAX(UOM), COUNT(*) INTO v_lt_name, v_lt_cat, v_lt_uom, v_n
    FROM GOODS WHERE GOODS_ID = c_lt_goods AND STATUS = 1;
  IF v_n <> 1 THEN RAISE_APPLICATION_ERROR(-20007, 'Không thấy GOODS ' || c_lt_goods || ' còn hiệu lực'); END IF;

  ---------------------------------------------------------------- 1. Tạo phần còn thiếu cho đủ 5 VT + 5 LT
  SELECT COUNT(*) INTO v_have FROM DOC_HEADER WHERE CREATED_BY = c_by AND PROCESS_KEY = 'NHAP_VT_DTHAU';
  FOR i IN v_have + 1 .. c_n LOOP make_one('VT', i); END LOOP;
  SELECT COUNT(*) INTO v_have FROM DOC_HEADER WHERE CREATED_BY = c_by AND PROCESS_KEY = 'NHAP_LTM_DTHAU';
  FOR i IN v_have + 1 .. c_n LOOP make_one('LT', i); END LOOP;

  ---------------------------------------------------------------- 3. Làm sạch trích yếu: bỏ ghi chú nội bộ, "(bộ VT n)" → "(đợt n)"
  UPDATE DOC_HEADER
     SET ABSTRACT = REGEXP_REPLACE(REPLACE(ABSTRACT, c_bad), '\(bộ (VT|LT) ([0-9]+)\)$', '(đợt \2)')
   WHERE CREATED_BY IN (c_by, c_by_265)
     AND (INSTR(ABSTRACT, c_bad) > 0 OR REGEXP_LIKE(ABSTRACT, '\(bộ (VT|LT) [0-9]+\)$'));
  UPDATE DOC_ATTR a
     SET a.VALUE = REGEXP_REPLACE(REPLACE(a.VALUE, c_bad), '\(bộ (VT|LT) ([0-9]+)\)$', '(đợt \2)')
   WHERE DBMS_LOB.INSTR(a.VALUE, c_bad) > 0   -- kể cả văn bản con chép trích yếu QĐ (vd BBBGK 31447/31496 ô DECISION_ABSTRACT)
      OR (a.FIELD_KEY = 'ABSTRACT'
          AND a.DOC_HEADER_ID IN (SELECT DOC_HEADER_ID FROM DOC_HEADER WHERE CREATED_BY IN (c_by, c_by_265))
          AND REGEXP_LIKE(a.VALUE, '\(bộ (VT|LT) [0-9]+\)$'));
  SELECT COUNT(*) INTO v_n FROM DOC_HEADER
   WHERE INSTR(ABSTRACT, c_bad) > 0 OR (CREATED_BY IN (c_by, c_by_265) AND INSTR(ABSTRACT, '(bộ ') > 0);
  SELECT COUNT(*) + v_n INTO v_n FROM DOC_ATTR a
   WHERE DBMS_LOB.INSTR(a.VALUE, c_bad) > 0
      OR (a.FIELD_KEY = 'ABSTRACT'
          AND a.DOC_HEADER_ID IN (SELECT DOC_HEADER_ID FROM DOC_HEADER WHERE CREATED_BY IN (c_by, c_by_265))
          AND DBMS_LOB.INSTR(a.VALUE, '(bộ ') > 0);
  IF v_n <> 0 THEN RAISE_APPLICATION_ERROR(-20014, 'Còn ' || v_n || ' trích yếu chưa sạch'); END IF;

  ---------------------------------------------------------------- 2. Kiểm cuối
  SELECT COUNT(*) INTO v_n FROM DOC_HEADER WHERE CREATED_BY = c_by AND STATUS = 1;
  SELECT COUNT(*) INTO v_have FROM SYNC_CONTRACT WHERE CREATED_BY = c_by AND STATUS = 1;
  IF v_n <> 2 * c_n OR v_have <> 2 * c_n THEN
    RAISE_APPLICATION_ERROR(-20009, 'Kiểm cuối: ' || v_n || ' QĐ, ' || v_have || ' HĐ — cần ' || 2 * c_n || ' mỗi loại');
  END IF;

  COMMIT;
EXCEPTION
  WHEN OTHERS THEN
    ROLLBACK;
    RAISE;
END;
