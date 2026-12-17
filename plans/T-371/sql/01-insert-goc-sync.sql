-- T-371 / PM-2543 — DỰNG NỀN: 1 QĐ gốc SYNC cấp Cục + 1 HĐ mua bán đồng bộ cho Chi cục KV I (CC-HN)
-- ⚠ GHI DỮ LIỆU DEV. CHỈ CHẠY KHI ANH ĐÃ OK (LEAD trình). Không chạy trên SIT.
-- DEV: dtnn_business @ 10.15.24.105:1521/orcl
--
-- Khuôn chép (đọc DEV 16/12):
--   · QĐ gốc  = DOC_HEADER 38064 "TEST-NHKH-LT-01/QĐ-CDTNN" (seed thuongtd6-seed-sit-can-cu-lt-nhkh-261214)
--               + 12 DOC_ATTR + 4 DOC_GRID_ATTR (lưới ALLOCATION) + 1 DOC_CROSS_REF DECISION → QĐ Bộ 38050
--               + 1 DOC_HEADER_WAREHOUSE (SOURCE = ALLOCATION.BRANCH_UNIT_ID)
--   · HĐ      = SYNC_CONTRACT 9500000000002006 "TEST-NHKH-LT-01/HĐMB" + 1 SYNC_CONTRACT_GOODS + 1 SYNC_CONTRACT_SITE
-- Khác khuôn: Chi cục KV I (WAREHOUSE 6 CC-HN) thay KV III (90055); hàng GOODS_ID 16 "Gạo Tẻ - Hạt ngắn" thay 8;
--             chỉ tiêu 1.000.000 kg; HĐ 500.000 kg × 11.312 đ (khớp SIT 31273: CONTRACT_QTY 500000, UNIT_PRICE 11312).
-- Điều kiện để Lệnh nhập kho thấy HĐ (DocBranchContracts.SQL): CONTRACT_TYPE = 'MUA_BAN', STATUS = 1,
--   DECISION_NO thuộc chuỗi gốc + QĐ nhánh ⇒ đặt = số QĐ gốc; điểm kho của HĐ có PARENT_ID = Chi cục nhánh (6); có dòng hàng.
--
-- Nhãn nhận diện mọi dòng tạo ra: CREATED_BY = 'thuongtd6-t371-pm2543-261216' (99-rollback xoá theo nhãn + số/id).
-- Id: DOC_* lấy từ sequence (in ra DBMS_OUTPUT — chép vào plans/T-371/tao-moi.tsv);
--     SYNC_CONTRACT* gán cứng 9500000000003711/3712/3713 (cùng kiểu seed TEST-NHKH-LT, 00-kiem-truoc (2) đã xác nhận trống).

WHENEVER SQLERROR EXIT FAILURE ROLLBACK
SET SERVEROUTPUT ON

DECLARE
  c_by       CONSTANT VARCHAR2(100) := 'thuongtd6-t371-pm2543-261216';
  c_doc_no   CONSTANT VARCHAR2(50)  := 'T371-PM2543-NH-LT-01/QĐ-CDTNN';
  c_bo_id    CONSTANT NUMBER        := 38050;                       -- QĐ cấp Bộ có sẵn (seed TEST-NHKH-LT)
  c_bo_no    CONSTANT VARCHAR2(50)  := 'TEST-NHKH-LT-01/QĐ-BTC';
  c_branch   CONSTANT NUMBER        := 6;                           -- WAREHOUSE CC-HN "DTNN khu vực I"
  c_site     CONSTANT NUMBER        := 9;                           -- WAREHOUSE DK-HN-01 "Điểm kho Phúc Lý" (cha 6)
  c_goods    CONSTANT NUMBER        := 16;                          -- Gạo Tẻ - Hạt ngắn (GOODS_ID SIT 31273)
  c_ct_id    CONSTANT NUMBER        := 9500000000003711;
  c_cg_id    CONSTANT NUMBER        := 9500000000003712;
  c_cs_id    CONSTANT NUMBER        := 9500000000003713;
  c_ct_no    CONSTANT VARCHAR2(50)  := 'T371-PM2543-LT-01/HĐMB';
  v_now      DATE := SYSDATE;
  v_id       NUMBER;
  v_n        NUMBER;
BEGIN
  -- Chặn chạy lại / đụng dữ liệu có sẵn
  SELECT COUNT(*) INTO v_n FROM DOC_HEADER WHERE DIRECTION = 'IMPORT' AND DOC_NO = c_doc_no;
  IF v_n > 0 THEN RAISE_APPLICATION_ERROR(-20001, 'Đã có DOC_HEADER ' || c_doc_no || ' — dừng, không ghi gì'); END IF;
  SELECT COUNT(*) INTO v_n FROM SYNC_CONTRACT WHERE CONTRACT_ID = c_ct_id OR CONTRACT_NO = c_ct_no;
  IF v_n > 0 THEN RAISE_APPLICATION_ERROR(-20002, 'Đã có SYNC_CONTRACT ' || c_ct_no || ' / ' || c_ct_id || ' — dừng'); END IF;
  SELECT COUNT(*) INTO v_n FROM SYNC_CONTRACT_GOODS WHERE CONTRACT_GOODS_ID = c_cg_id;
  SELECT v_n + COUNT(*) INTO v_n FROM SYNC_CONTRACT_SITE WHERE CONTRACT_SITE_ID = c_cs_id;
  IF v_n > 0 THEN RAISE_APPLICATION_ERROR(-20003, 'Id SYNC_CONTRACT_GOODS/SITE đã bị dùng — dừng'); END IF;
  SELECT COUNT(*) INTO v_n FROM DOC_HEADER WHERE DOC_HEADER_ID = c_bo_id AND DOC_NO = c_bo_no AND STATUS = 1;
  IF v_n = 0 THEN RAISE_APPLICATION_ERROR(-20004, 'Không thấy QĐ Bộ ' || c_bo_no || ' (38050) — dừng'); END IF;
  SELECT COUNT(*) INTO v_n FROM WAREHOUSE WHERE (WAREHOUSE_ID = c_branch AND WH_LEVEL = 'BRANCH')
                                            OR (WAREHOUSE_ID = c_site AND PARENT_ID = c_branch AND WH_LEVEL = 'SITE');
  IF v_n <> 2 THEN RAISE_APPLICATION_ERROR(-20005, 'Cây kho CC-HN (6) / Phúc Lý (9) không như đã tra — dừng'); END IF;

  ---------------------------------------------------------------- 1. QĐ gốc SYNC cấp Cục
  v_id := SEQ_DOC_HEADER.NEXTVAL;
  INSERT INTO DOC_HEADER (DOC_HEADER_ID, DIRECTION, DOC_NO, APPROVED_DATE, PLAN_YEAR, METHOD, ABSTRACT,
                          APPROVAL_STATUS, PROCESS_KEY, DOC_TYPE_CODE, DECISION_NO, CREATED_BY, CREATED_AT,
                          STATUS, EXT_SOURCE_REF, DATA_SOURCE, DECISION_TYPE, DOC_DATE)
  VALUES (v_id, 'IMPORT', c_doc_no, DATE '2026-12-16', 2026, 'NHAP_DTHAU',
          'TEST_ T371 PM-2543 QĐ cấp Cục giao chỉ tiêu kế hoạch nhập lương thực năm 2026 cho Chi cục DTNN khu vực I',
          'DaDuyet', 'NHAP_LTM_DTHAU', 'QDNH', c_bo_no, c_by, v_now,
          1, 'KE_HOACH:T371-PM2543-NH-LT-01-CUC', 'SYNC', 'NHAP_DAU_THAU', DATE '2026-12-16');

  INSERT INTO DOC_ATTR (DOC_ATTR_ID, DOC_HEADER_ID, FIELD_KEY, VALUE, CREATED_BY, CREATED_AT)
  SELECT SEQ_DOC_ATTR.NEXTVAL, v_id, k, v, c_by, v_now FROM (
    SELECT 'PHAN_LOAI' k, 'QD' v FROM DUAL
    UNION ALL SELECT 'DOC_NO', c_doc_no FROM DUAL
    UNION ALL SELECT 'ISSUER_LEVEL', '3' FROM DUAL
    UNION ALL SELECT 'ISSUING_ORG_NAME', 'Cục Dự trữ Nhà nước' FROM DUAL
    UNION ALL SELECT 'DECISION_KIND', 'Quyết định giao chỉ tiêu kế hoạch nhập hàng' FROM DUAL
    UNION ALL SELECT 'GOODS_CATEGORY_CODE', 'LT' FROM DUAL
    UNION ALL SELECT 'ABSTRACT', 'TEST_ T371 PM-2543 QĐ cấp Cục giao chỉ tiêu kế hoạch nhập lương thực năm 2026 cho Chi cục DTNN khu vực I' FROM DUAL
    UNION ALL SELECT 'DECISION_NO', c_bo_no FROM DUAL
    UNION ALL SELECT 'PARENT_DECISION_LEVEL', '2' FROM DUAL
    UNION ALL SELECT 'DECISION_SIGN_DATE', '2026-12-03' FROM DUAL
    UNION ALL SELECT 'FUND_SOURCE', 'Nguồn mua tăng' FROM DUAL
    UNION ALL SELECT 'IMPORT_ROUND', 'Đợt 1' FROM DUAL);

  INSERT INTO DOC_GRID_ATTR (DOC_GRID_ATTR_ID, DOC_HEADER_ID, GRID_KEY, ROW_NO, FIELD_KEY, VALUE, CREATED_BY, CREATED_AT)
  SELECT SEQ_DOC_GRID_ATTR.NEXTVAL, v_id, 'ALLOCATION', 1, k, v, c_by, v_now FROM (
    SELECT 'BRANCH_UNIT_ID' k, TO_CHAR(c_branch) v FROM DUAL
    UNION ALL SELECT 'GOODS_ID', TO_CHAR(c_goods) FROM DUAL
    UNION ALL SELECT 'DOC_QTY', '1000000' FROM DUAL
    UNION ALL SELECT 'UOM', '5' FROM DUAL);

  INSERT INTO DOC_CROSS_REF (CROSS_REF_ID, DOC_HEADER_ID, LINK_DOC_HEADER_ID, LINK_DOC_NO, LINK_DOC_DATE,
                             LINK_TYPE, SEQ_NO, CREATED_BY, CREATED_AT)
  VALUES (SEQ_DOC_CROSS_REF.NEXTVAL, v_id, c_bo_id, c_bo_no, DATE '2026-12-03', 'DECISION', 1, c_by, v_now);

  INSERT INTO DOC_HEADER_WAREHOUSE (DOC_HEADER_WAREHOUSE_ID, DOC_HEADER_ID, WAREHOUSE_ID, SOURCE, CREATED_BY, CREATED_AT)
  VALUES (SEQ_DOC_HEADER_WAREHOUSE.NEXTVAL, v_id, c_branch, 'ALLOCATION.BRANCH_UNIT_ID', c_by, v_now);

  DBMS_OUTPUT.PUT_LINE('DOC_HEADER' || CHR(9) || v_id || CHR(9) || c_doc_no || CHR(9) || 'DaDuyet/SYNC');

  ---------------------------------------------------------------- 2. HĐ mua bán đồng bộ cho CC KV I
  INSERT INTO SYNC_CONTRACT (CONTRACT_ID, CONTRACT_NO, CONTRACT_SIGN_DATE, CONTRACT_NAME, SUPPLIER_ID, SUPPLIER_NAME,
                             REP_NAME, SYNCED_AT, STATUS, CREATED_BY, CREATED_AT, BID_PACKAGE_NO, CONTRACT_TYPE,
                             BID_PACKAGE_NAME, PAYMENT_METHOD, AUTH_LETTER_NO, DECISION_NO)
  VALUES (c_ct_id, c_ct_no, DATE '2026-12-08', 'TEST HĐ mua Gạo Tẻ - Hạt ngắn theo QĐ ' || c_doc_no, NULL,
          'CÔNG TY TNHH SẢN XUẤT VÀ THƯƠNG MẠI MINH THẢO', 'Đại diện TEST T371', v_now, 1, c_by, v_now,
          'GT-T371-PM2543-LT-01', 'MUA_BAN', 'TEST gói thầu mua gạo tẻ năm 2026 (T371)', 'CHUYEN_KHOAN', NULL, c_doc_no);

  INSERT INTO SYNC_CONTRACT_GOODS (CONTRACT_GOODS_ID, CONTRACT_ID, SEQ_NO, GOODS_CATEGORY_ID, GOODS_ID, GOODS_NAME,
                                   MANUFACTURE_YEAR, ORIGIN, CROP_SEASON, UNIT_PRICE, QUANTITY, AMOUNT,
                                   CREATED_BY, CREATED_AT, UOM)
  VALUES (c_cg_id, c_ct_id, 1, 77, c_goods, 'Gạo Tẻ - Hạt ngắn', 2026, 'Trong nước', 'Đông Xuân',
          11312, 500000, 5656000000, c_by, v_now, '5');

  INSERT INTO SYNC_CONTRACT_SITE (CONTRACT_SITE_ID, CONTRACT_ID, SEQ_NO, WAREHOUSE_ID, SITE_CODE, SITE_NAME,
                                  CREATED_BY, CREATED_AT, CONTRACT_GOODS_ID, QUANTITY)
  VALUES (c_cs_id, c_ct_id, 1, c_site, 'DK-HN-01', 'Điểm kho Phúc Lý', c_by, v_now, c_cg_id, 500000);

  DBMS_OUTPUT.PUT_LINE('SYNC_CONTRACT' || CHR(9) || c_ct_id || CHR(9) || c_ct_no || CHR(9) || 'STATUS=1/MUA_BAN');
  DBMS_OUTPUT.PUT_LINE('SYNC_CONTRACT_GOODS' || CHR(9) || c_cg_id || CHR(9) || 'GOODS_ID 16 x 500000 x 11312');
  DBMS_OUTPUT.PUT_LINE('SYNC_CONTRACT_SITE' || CHR(9) || c_cs_id || CHR(9) || 'WAREHOUSE 9 Phúc Lý');
END;
/

COMMIT;
