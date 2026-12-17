-- SIT — QĐ Cục mới giống 264/QĐ-CDTNN + HĐ mua bán cho Chi cục KV I — CHẠY 1 LẦN
-- CÁCH CHẠY (DBeaver): Ctrl+A bôi đen hết → Ctrl+Enter. KHÔNG dùng Alt+X: kết nối chưa nạp xong là DBeaver cắt khối ở END IF (ORA-06550).
-- Chạy lại vô hại: đã có QĐ mang nhãn dưới đây thì thoát êm, không tạo thêm. Xem kết quả: xem-ket-qua.sql.
--
-- Tự làm hết trong 1 giao dịch, lỗi ở đâu ROLLBACK hết (không để dữ liệu dở):
--   · Chọn số còn trống từ 265: <n>/QĐ-CDTNN và <n>/2026/HĐMB-CDTNN.
--   · Chép 264 (header, attr, liên kết QĐ cấp trên, kho) → QĐ mới Đã duyệt, ngày hôm nay.
--     Lưới ALLOCATION chỉ giữ dòng Chi cục KV I (CC-KV1), DOC_QTY = 1.000.000.
--   · Hàng: giữ hàng của 264 nếu tên có "trắng trong"; không thì lấy GOODS "Gạo trắng trong" cùng loại hàng.
--   · HĐ mua bán gắn số QĐ mới, điểm kho DK-HN-01 (không có thì điểm kho DK-HN* đầu tiên còn hoạt động của CC-KV1),
--     1.000.000 kg × 11.312 đ.
--   · Kiểm sau ngay trong khối (lưới đủ ô, HĐ thấy được qua đúng câu DocBranchContracts) — sai thì ROLLBACK.
-- Không chép DOC_CONTENT (nội dung soạn thảo mang số 264), chữ ký, đính kèm.
-- Nhãn mọi dòng: CREATED_BY = 'thuongtd6-sit-qd265-261216' — dọn bằng 99-rollback.sql.
-- KHÔNG thêm SET SERVEROUTPUT / WHENEVER (DBeaver lỗi ORA-00922).

DECLARE
  c_src_no      CONSTANT VARCHAR2(50)  := '264/QĐ-CDTNN';
  c_branch_code CONSTANT VARCHAR2(50)  := 'CC-KV1';
  c_site_code   CONSTANT VARCHAR2(50)  := 'DK-HN-01';
  c_qty         CONSTANT NUMBER        := 1000000;
  c_price       CONSTANT NUMBER        := 11312;
  c_by          CONSTANT VARCHAR2(100) := 'thuongtd6-sit-qd265-261216';
  v_now     DATE := SYSDATE;
  v_k       NUMBER := 265;
  v_doc_no  VARCHAR2(50);
  v_ct_no   VARCHAR2(50);
  v_src     NUMBER;
  v_id      NUMBER;
  v_branch  NUMBER;
  v_site    NUMBER;
  v_site_cd WAREHOUSE.CODE%TYPE;
  v_site_nm WAREHOUSE.NAME%TYPE;
  v_row     NUMBER;
  v_src_g   NUMBER;
  v_goods   NUMBER;
  v_g_name  GOODS.GOODS_NAME%TYPE;
  v_g_cat   NUMBER;
  v_g_uom   GOODS.UOM%TYPE;
  v_ct_id   NUMBER;
  v_cg_id   NUMBER;
  v_cs_id   NUMBER;
  v_n       NUMBER;
  v_m       NUMBER;
BEGIN
  ---------------------------------------------------------------- 0. Kiểm trước
  -- Đã có QĐ mang nhãn này thì thoát êm, không tạo trùng
  SELECT COUNT(*) INTO v_n FROM DOC_HEADER WHERE CREATED_BY = c_by;
  IF v_n > 0 THEN RETURN; END IF;

  SELECT MAX(DOC_HEADER_ID), COUNT(*) INTO v_src, v_n FROM DOC_HEADER
   WHERE DIRECTION = 'IMPORT' AND DOC_NO = c_src_no AND STATUS = 1 AND APPROVAL_STATUS = 'DaDuyet';
  IF v_n <> 1 THEN RAISE_APPLICATION_ERROR(-20001, 'Khuôn ' || c_src_no || ' Đã duyệt: thấy ' || v_n || ' bản, cần 1'); END IF;

  SELECT MAX(WAREHOUSE_ID), COUNT(*) INTO v_branch, v_n FROM WAREHOUSE WHERE CODE = c_branch_code AND STATUS = 1;
  IF v_n <> 1 THEN RAISE_APPLICATION_ERROR(-20002, 'Không thấy Chi cục ' || c_branch_code); END IF;

  -- Điểm kho của HĐ: ưu tiên DK-HN-01, không có thì DK-HN* đầu tiên còn hoạt động của CC-KV1
  SELECT MAX(WAREHOUSE_ID) KEEP (DENSE_RANK FIRST ORDER BY CASE WHEN CODE = c_site_code THEN 0 ELSE 1 END, CODE),
         MAX(CODE)         KEEP (DENSE_RANK FIRST ORDER BY CASE WHEN CODE = c_site_code THEN 0 ELSE 1 END, CODE),
         MAX(NAME)         KEEP (DENSE_RANK FIRST ORDER BY CASE WHEN CODE = c_site_code THEN 0 ELSE 1 END, CODE)
    INTO v_site, v_site_cd, v_site_nm
    FROM WAREHOUSE WHERE PARENT_ID = v_branch AND STATUS = 1 AND WH_LEVEL = 'SITE' AND CODE LIKE 'DK-HN%';
  IF v_site IS NULL THEN RAISE_APPLICATION_ERROR(-20003, 'Không thấy điểm kho DK-HN* hoạt động thuộc ' || c_branch_code); END IF;

  -- Dòng ALLOCATION của Chi cục KV I trên 264
  SELECT MAX(ROW_NO), COUNT(*) INTO v_row, v_n FROM DOC_GRID_ATTR
   WHERE DOC_HEADER_ID = v_src AND GRID_KEY = 'ALLOCATION' AND FIELD_KEY = 'BRANCH_UNIT_ID' AND TRIM(VALUE) = TO_CHAR(v_branch);
  IF v_n <> 1 THEN RAISE_APPLICATION_ERROR(-20004, c_src_no || ' có ' || v_n || ' dòng ALLOCATION của ' || c_branch_code || ', cần 1'); END IF;

  -- Hàng: giữ của 264 nếu là "trắng trong", không thì GOODS "Gạo trắng trong" cùng loại hàng
  SELECT MAX(TO_NUMBER(TRIM(VALUE))) INTO v_src_g FROM DOC_GRID_ATTR
   WHERE DOC_HEADER_ID = v_src AND GRID_KEY = 'ALLOCATION' AND ROW_NO = v_row AND FIELD_KEY = 'GOODS_ID';
  SELECT MAX(GOODS_NAME), MAX(GOODS_CATEGORY_ID) INTO v_g_name, v_g_cat FROM GOODS WHERE GOODS_ID = v_src_g;
  IF v_g_name IS NOT NULL AND LOWER(v_g_name) LIKE '%trắng trong%' THEN
    v_goods := v_src_g;
  ELSE
    SELECT MAX(GOODS_ID) KEEP (DENSE_RANK FIRST ORDER BY GOODS_CODE) INTO v_goods FROM GOODS
     WHERE STATUS = 1 AND LOWER(TRIM(GOODS_NAME)) = 'gạo trắng trong' AND (v_g_cat IS NULL OR GOODS_CATEGORY_ID = v_g_cat);
    IF v_goods IS NULL THEN
      RAISE_APPLICATION_ERROR(-20005, 'Hàng của 264 là "' || NVL(v_g_name, TO_CHAR(v_src_g)) || '", không tìm thấy GOODS "Gạo trắng trong"');
    END IF;
  END IF;
  SELECT GOODS_NAME, GOODS_CATEGORY_ID, UOM INTO v_g_name, v_g_cat, v_g_uom FROM GOODS WHERE GOODS_ID = v_goods;

  -- Số còn trống (QĐ + HĐ cùng số thứ tự)
  LOOP
    v_doc_no := v_k || '/QĐ-CDTNN';
    v_ct_no  := v_k || '/2026/HĐMB-CDTNN';
    SELECT COUNT(*) INTO v_n FROM DOC_HEADER WHERE DIRECTION = 'IMPORT' AND DOC_NO = v_doc_no;
    SELECT COUNT(*) INTO v_m FROM SYNC_CONTRACT WHERE CONTRACT_NO = v_ct_no;
    EXIT WHEN v_n = 0 AND v_m = 0;
    v_k := v_k + 1;
    IF v_k > 400 THEN RAISE_APPLICATION_ERROR(-20006, 'Không tìm được số trống 265..400'); END IF;
  END LOOP;

  ---------------------------------------------------------------- 1. DOC_HEADER
  v_id := SEQ_DOC_HEADER.NEXTVAL;
  INSERT INTO DOC_HEADER (DOC_HEADER_ID, DIRECTION, DOC_NO, DOC_DATE, APPROVED_DATE, PLAN_YEAR, METHOD, DISPATCH_NO,
         CONTRACT_NO, CONTRACT_SIGN_DATE, START_DATE, END_DATE, DEADLINE_DATE, STORAGE_DURATION, ABSTRACT, NOTE,
         CONCLUSION, APPROVAL_STATUS, SIGN_SUBMIT_MODE, EXT_APPROVAL_NO, EXT_APPROVAL_DATE, PROCESS_KEY,
         PROCESS_INSTANCE_ID, DOC_TYPE_CODE, DECISION_NO, ORDER_NO, VOUCHER_NO, CREATED_BY, CREATED_AT, UPDATED_BY,
         UPDATED_AT, PLAN_NO, INSPECTION_KIND, STATUS, ORG_UNIT_ID, EXT_SOURCE_REF, EXT_FETCHED_AT, EXECUTION_STATUS,
         CANCEL_REASON, CANCELLED_BY, CANCELLED_AT, EXT_SEND_REF, EXT_SENT_AT, COMPLETED_AT, REJECTED_AT, REJECTED_BY,
         BRANCH_KEY, DATA_SOURCE, DECISION_TYPE)
  SELECT v_id, DIRECTION, v_doc_no, TRUNC(v_now), TRUNC(v_now), PLAN_YEAR, METHOD, DISPATCH_NO,
         CONTRACT_NO, CONTRACT_SIGN_DATE, START_DATE, END_DATE, DEADLINE_DATE, STORAGE_DURATION,
         REPLACE(ABSTRACT, c_src_no, v_doc_no), NOTE,
         CONCLUSION, 'DaDuyet', SIGN_SUBMIT_MODE, CASE WHEN EXT_APPROVAL_NO IS NULL THEN NULL ELSE v_doc_no END,
         CASE WHEN EXT_APPROVAL_DATE IS NULL THEN NULL ELSE TRUNC(v_now) END, PROCESS_KEY,
         NULL, DOC_TYPE_CODE, DECISION_NO, ORDER_NO, VOUCHER_NO, c_by, v_now, NULL,
         NULL, PLAN_NO, INSPECTION_KIND, 1, ORG_UNIT_ID,
         CASE WHEN EXT_SOURCE_REF IS NULL THEN NULL ELSE SUBSTR(EXT_SOURCE_REF || ':' || v_id, 1, 200) END, NULL, NULL,
         NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL,
         NULL, DATA_SOURCE, DECISION_TYPE
    FROM DOC_HEADER WHERE DOC_HEADER_ID = v_src;

  ---------------------------------------------------------------- 2. DOC_ATTR (đổi số 264 → số mới)
  INSERT INTO DOC_ATTR (DOC_ATTR_ID, DOC_HEADER_ID, FIELD_KEY, VALUE, CREATED_BY, CREATED_AT)
  SELECT SEQ_DOC_ATTR.NEXTVAL, v_id, FIELD_KEY,
         CASE WHEN FIELD_KEY = 'DOC_NO' THEN TO_NCHAR(v_doc_no)
              ELSE REPLACE(VALUE, TO_NCHAR(c_src_no), TO_NCHAR(v_doc_no)) END,
         c_by, v_now
    FROM DOC_ATTR WHERE DOC_HEADER_ID = v_src;
  SELECT COUNT(*) INTO v_n FROM DOC_ATTR WHERE DOC_HEADER_ID = v_id AND FIELD_KEY = 'DOC_NO';
  IF v_n = 0 THEN
    INSERT INTO DOC_ATTR (DOC_ATTR_ID, DOC_HEADER_ID, FIELD_KEY, VALUE, CREATED_BY, CREATED_AT)
    VALUES (SEQ_DOC_ATTR.NEXTVAL, v_id, 'DOC_NO', v_doc_no, c_by, v_now);
  END IF;

  ---------------------------------------------------------------- 3. DOC_GRID_ATTR
  -- ALLOCATION: chỉ dòng Chi cục KV I → ROW_NO 1, DOC_QTY = c_qty, GOODS_ID/UOM theo hàng đã chọn
  INSERT INTO DOC_GRID_ATTR (DOC_GRID_ATTR_ID, DOC_HEADER_ID, GRID_KEY, ROW_NO, FIELD_KEY, VALUE, CREATED_BY, CREATED_AT)
  SELECT SEQ_DOC_GRID_ATTR.NEXTVAL, v_id, GRID_KEY, 1, FIELD_KEY,
         CASE FIELD_KEY WHEN 'DOC_QTY'  THEN TO_NCHAR(TO_CHAR(c_qty))
                        WHEN 'GOODS_ID' THEN TO_NCHAR(TO_CHAR(v_goods))
                        WHEN 'UOM'      THEN CASE WHEN v_goods = v_src_g THEN VALUE ELSE TO_NCHAR(v_g_uom) END
                        ELSE VALUE END,
         c_by, v_now
    FROM DOC_GRID_ATTR WHERE DOC_HEADER_ID = v_src AND GRID_KEY = 'ALLOCATION' AND ROW_NO = v_row;
  SELECT COUNT(*) INTO v_n FROM DOC_GRID_ATTR
   WHERE DOC_HEADER_ID = v_id AND GRID_KEY = 'ALLOCATION' AND FIELD_KEY IN ('DOC_QTY', 'GOODS_ID', 'BRANCH_UNIT_ID');
  IF v_n <> 3 THEN RAISE_APPLICATION_ERROR(-20007, 'Dòng ALLOCATION của 264 thiếu DOC_QTY/GOODS_ID/BRANCH_UNIT_ID'); END IF;
  -- Lưới khác chép nguyên
  INSERT INTO DOC_GRID_ATTR (DOC_GRID_ATTR_ID, DOC_HEADER_ID, GRID_KEY, ROW_NO, FIELD_KEY, VALUE, CREATED_BY, CREATED_AT)
  SELECT SEQ_DOC_GRID_ATTR.NEXTVAL, v_id, GRID_KEY, ROW_NO, FIELD_KEY, VALUE, c_by, v_now
    FROM DOC_GRID_ATTR WHERE DOC_HEADER_ID = v_src AND GRID_KEY <> 'ALLOCATION';

  ---------------------------------------------------------------- 4. DOC_CROSS_REF + DOC_HEADER_WAREHOUSE
  INSERT INTO DOC_CROSS_REF (CROSS_REF_ID, DOC_HEADER_ID, LINK_DOC_HEADER_ID, LINK_DOC_NO, LINK_DOC_DATE, LINK_TYPE,
                             SEQ_NO, NOTE, CREATED_BY, CREATED_AT)
  SELECT SEQ_DOC_CROSS_REF.NEXTVAL, v_id, LINK_DOC_HEADER_ID, LINK_DOC_NO, LINK_DOC_DATE, LINK_TYPE,
         SEQ_NO, NOTE, c_by, v_now
    FROM DOC_CROSS_REF WHERE DOC_HEADER_ID = v_src;

  INSERT INTO DOC_HEADER_WAREHOUSE (DOC_HEADER_WAREHOUSE_ID, DOC_HEADER_ID, WAREHOUSE_ID, SOURCE, CREATED_BY, CREATED_AT)
  SELECT SEQ_DOC_HEADER_WAREHOUSE.NEXTVAL, v_id, WAREHOUSE_ID, SOURCE, c_by, v_now
    FROM DOC_HEADER_WAREHOUSE
   WHERE DOC_HEADER_ID = v_src AND (SOURCE <> 'ALLOCATION.BRANCH_UNIT_ID' OR WAREHOUSE_ID = v_branch);
  SELECT COUNT(*) INTO v_n FROM DOC_HEADER_WAREHOUSE
   WHERE DOC_HEADER_ID = v_id AND WAREHOUSE_ID = v_branch AND SOURCE = 'ALLOCATION.BRANCH_UNIT_ID';
  IF v_n = 0 THEN
    INSERT INTO DOC_HEADER_WAREHOUSE (DOC_HEADER_WAREHOUSE_ID, DOC_HEADER_ID, WAREHOUSE_ID, SOURCE, CREATED_BY, CREATED_AT)
    VALUES (SEQ_DOC_HEADER_WAREHOUSE.NEXTVAL, v_id, v_branch, 'ALLOCATION.BRANCH_UNIT_ID', c_by, v_now);
  END IF;

  ---------------------------------------------------------------- 5. HĐ mua bán (id dải 95xxxxxxxxxxxxxx như seed cũ)
  SELECT GREATEST(NVL(MAX(CONTRACT_ID), 0), 9500000000000000) + 1 INTO v_ct_id FROM SYNC_CONTRACT
   WHERE CONTRACT_ID BETWEEN 9500000000000000 AND 9599999999999999;
  SELECT GREATEST(NVL(MAX(CONTRACT_GOODS_ID), 0), 9500000000000000) + 1 INTO v_cg_id FROM SYNC_CONTRACT_GOODS
   WHERE CONTRACT_GOODS_ID BETWEEN 9500000000000000 AND 9599999999999999;
  SELECT GREATEST(NVL(MAX(CONTRACT_SITE_ID), 0), 9500000000000000) + 1 INTO v_cs_id FROM SYNC_CONTRACT_SITE
   WHERE CONTRACT_SITE_ID BETWEEN 9500000000000000 AND 9599999999999999;

  INSERT INTO SYNC_CONTRACT (CONTRACT_ID, CONTRACT_NO, CONTRACT_SIGN_DATE, CONTRACT_NAME, SUPPLIER_ID, SUPPLIER_NAME,
                             REP_NAME, SYNCED_AT, STATUS, CREATED_BY, CREATED_AT, BID_PACKAGE_NO, CONTRACT_TYPE,
                             BID_PACKAGE_NAME, PAYMENT_METHOD, AUTH_LETTER_NO, DECISION_NO)
  VALUES (v_ct_id, v_ct_no, TRUNC(v_now), 'Hợp đồng mua ' || v_g_name || ' năm 2026 theo QĐ ' || v_doc_no, NULL,
          'CÔNG TY TNHH SẢN XUẤT VÀ THƯƠNG MẠI MINH THẢO', 'Giám đốc', v_now, 1, c_by, v_now,
          'GT-' || v_k || '-LT-2026', 'MUA_BAN', 'Gói thầu mua ' || v_g_name || ' nhập kho dự trữ năm 2026',
          'CHUYEN_KHOAN', NULL, v_doc_no);

  INSERT INTO SYNC_CONTRACT_GOODS (CONTRACT_GOODS_ID, CONTRACT_ID, SEQ_NO, GOODS_CATEGORY_ID, GOODS_ID, GOODS_NAME,
                                   MANUFACTURE_YEAR, ORIGIN, CROP_SEASON, UNIT_PRICE, QUANTITY, AMOUNT,
                                   CREATED_BY, CREATED_AT, UOM)
  VALUES (v_cg_id, v_ct_id, 1, v_g_cat, v_goods, v_g_name, 2026, 'Trong nước', 'Đông Xuân',
          c_price, c_qty, c_price * c_qty, c_by, v_now, v_g_uom);

  INSERT INTO SYNC_CONTRACT_SITE (CONTRACT_SITE_ID, CONTRACT_ID, SEQ_NO, WAREHOUSE_ID, SITE_CODE, SITE_NAME,
                                  CREATED_BY, CREATED_AT, CONTRACT_GOODS_ID, QUANTITY)
  VALUES (v_cs_id, v_ct_id, 1, v_site, v_site_cd, v_site_nm, c_by, v_now, v_cg_id, c_qty);

  ---------------------------------------------------------------- 6. Kiểm sau (sai ⇒ ROLLBACK)
  -- HĐ thấy được qua đúng câu DocBranchContracts
  SELECT COUNT(*) INTO v_n FROM (
    SELECT DISTINCT c.DECISION_NO, c.CONTRACT_NO, w.PARENT_ID FROM SYNC_CONTRACT c
      JOIN SYNC_CONTRACT_SITE s ON s.CONTRACT_ID = c.CONTRACT_ID JOIN WAREHOUSE w ON w.WAREHOUSE_ID = s.WAREHOUSE_ID
     WHERE c.STATUS = 1 AND c.CONTRACT_TYPE = 'MUA_BAN' AND c.DECISION_NO = v_doc_no AND w.PARENT_ID = v_branch
       AND EXISTS (SELECT 1 FROM SYNC_CONTRACT_GOODS g WHERE g.CONTRACT_ID = c.CONTRACT_ID));
  IF v_n <> 1 THEN RAISE_APPLICATION_ERROR(-20008, 'Kiểm sau: HĐ không khớp câu DocBranchContracts (' || v_n || ')'); END IF;
  -- Attr chép đủ
  SELECT COUNT(*) INTO v_n FROM DOC_ATTR WHERE DOC_HEADER_ID = v_src;
  SELECT COUNT(*) INTO v_m FROM DOC_ATTR WHERE DOC_HEADER_ID = v_id;
  IF v_m < v_n THEN RAISE_APPLICATION_ERROR(-20009, 'Kiểm sau: DOC_ATTR chép ' || v_m || '/' || v_n); END IF;

  COMMIT;
EXCEPTION
  WHEN OTHERS THEN
    ROLLBACK;
    RAISE;
END;
