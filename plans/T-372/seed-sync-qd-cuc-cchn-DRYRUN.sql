-- T-372 (PM-2543) — SOẠN SẴN, CHƯA CHẠY. KHÔNG chạy trên DEV khi chưa có quyết định của trưởng nhóm/anh (hướng 1: INSERT gốc SYNC).
-- Mục đích: có QĐ gốc SYNC cấp Cục (ISSUER_LEVEL=3) + HĐ SYNC cho CC-HN (đơn vị 6) để Chi cục chọn được ở "Số văn bản căn cứ",
--           rồi làm QĐ → HĐ → LNK Dự thảo bằng UI Playwright.
-- Làm theo seed TEST-NHKH-LT-01 (DOC_HEADER 38064 / SYNC_CONTRACT 9500000000002006), nhưng sửa 4 chỗ đã rà (xem ly-do-qd-sync-35272-khong-hien.md):
--   (1) ISSUER_LEVEL='3'  (35272 là '1' → bị loại)
--   (2) DECISION_KIND thuộc AP_DOMAIN IMPORT_BRANCH_ROOT_LIMITED_KIND của PROCESS_KEY NHAP_LTM_DTHAU
--       = 'Quyết định giao chỉ tiêu kế hoạch nhập hàng' (35272 để NULL → bị loại)
--   (3) có dòng lưới ALLOCATION.BRANCH_UNIT_ID = 6 (CC-HN) → V_NH_LOCATION_SOURCE khớp WAREHOUSE_REL DOWN của CC-HN
--   (4) GOODS_ID Gạo tẻ lấy từ DEV hiện tại: GOODS 8 và 16 KHÔNG còn (danh mục hàng seed lại 16/12 10:03) → dùng 1519 "Gạo tẻ trắng" (cat 77);
--       seed TEST-NHKH-LT-01 còn trỏ GOODS_ID=8 (mồ côi). Đổi v_goods nếu anh muốn id khác.
-- Mặc định v_apply = FALSE ⇒ kết thúc bằng ROLLBACK (chỉ in số dòng sẽ ghi). Đổi TRUE mới COMMIT.
SET SERVEROUTPUT ON
DECLARE
  v_apply   CONSTANT BOOLEAN       := FALSE;
  v_tag     CONSTANT VARCHAR2(30)  := 'T372-PM2543';
  v_by      CONSTANT VARCHAR2(100) := 'thuongtd6-seed-dev-t372-pm2543-261216';
  v_qd_no   CONSTANT VARCHAR2(100) := 'T372-LT-01/QĐ-CDTNN';
  v_hd_no   CONSTANT VARCHAR2(100) := 'T372-LT-01/HĐMB';
  v_branch  CONSTANT NUMBER        := 6;        -- CC-HN "DTNN khu vực I"
  v_site    CONSTANT NUMBER        := 9;        -- DK-HN-01 Điểm kho Phúc Lý (DOWN của 6)
  v_goods   CONSTANT NUMBER        := 1519;     -- Gạo tẻ trắng (GOODS_CATEGORY_ID 77, UOM 5)
  v_qty     CONSTANT NUMBER        := 1000000;  -- ≥ 1.000.000 (yêu cầu của trưởng nhóm)
  v_price   CONSTANT NUMBER        := 12000;
  v_id      NUMBER;
  v_cid     NUMBER;
  v_cg      NUMBER;
  n         NUMBER;
  PROCEDURE a(p_k VARCHAR2, p_v VARCHAR2) IS
  BEGIN
    INSERT INTO DOC_ATTR(DOC_ATTR_ID, DOC_HEADER_ID, FIELD_KEY, VALUE, CREATED_BY, CREATED_AT)
    VALUES (SEQ_DOC_ATTR.NEXTVAL, v_id, p_k, p_v, v_by, SYSDATE);
  END;
  PROCEDURE g(p_k VARCHAR2, p_v VARCHAR2) IS
  BEGIN
    INSERT INTO DOC_GRID_ATTR(DOC_GRID_ATTR_ID, DOC_HEADER_ID, GRID_KEY, ROW_NO, FIELD_KEY, VALUE, CREATED_BY, CREATED_AT)
    VALUES (SEQ_DOC_GRID_ATTR.NEXTVAL, v_id, 'ALLOCATION', 1, p_k, p_v, v_by, SYSDATE);
  END;
BEGIN
  -- Chặn chạy trùng
  SELECT COUNT(*) INTO n FROM DOC_HEADER WHERE DOC_NO = v_qd_no;
  IF n > 0 THEN RAISE_APPLICATION_ERROR(-20001, v_tag || ': ' || v_qd_no || ' đã có — dừng'); END IF;
  SELECT COUNT(*) INTO n FROM GOODS WHERE GOODS_ID = v_goods AND STATUS = 1;
  IF n = 0 THEN RAISE_APPLICATION_ERROR(-20002, v_tag || ': GOODS ' || v_goods || ' không có/không hiệu lực — dừng'); END IF;
  SELECT COUNT(*) INTO n FROM WAREHOUSE_REL WHERE REL_TYPE='DOWN' AND WAREHOUSE_ID=v_branch AND RELATED_ID=v_site;
  IF n = 0 THEN RAISE_APPLICATION_ERROR(-20003, v_tag || ': điểm kho ' || v_site || ' không thuộc CC ' || v_branch || ' — dừng'); END IF;

  -- QĐ gốc SYNC cấp Cục
  v_id := SEQ_DOC_HEADER.NEXTVAL;
  INSERT INTO DOC_HEADER(DOC_HEADER_ID, DIRECTION, DOC_NO, APPROVED_DATE, PLAN_YEAR, METHOD, ABSTRACT, APPROVAL_STATUS, PROCESS_KEY,
                         DOC_TYPE_CODE, DECISION_NO, CREATED_BY, CREATED_AT, STATUS, EXT_SOURCE_REF, DATA_SOURCE, DECISION_TYPE, DOC_DATE)
  VALUES (v_id, 'IMPORT', v_qd_no, TRUNC(SYSDATE), 2026, 'NHAP_DTHAU',
          'T372 QĐ cấp Cục giao chỉ tiêu kế hoạch nhập lương thực (gạo tẻ) năm 2026 cho CC DTNN khu vực I (CC-HN)',
          'DaDuyet', 'NHAP_LTM_DTHAU', 'QDNH', 'T372-LT-01/QĐ-BTC', v_by, SYSDATE, 1, 'KE_HOACH:T372-LT-01-CUC', 'SYNC', 'NHAP_DAU_THAU', TRUNC(SYSDATE));
  a('ABSTRACT', 'T372 QĐ cấp Cục giao chỉ tiêu kế hoạch nhập lương thực (gạo tẻ) năm 2026 cho CC DTNN khu vực I (CC-HN)');
  a('DECISION_KIND', 'Quyết định giao chỉ tiêu kế hoạch nhập hàng');
  a('DECISION_NO', 'T372-LT-01/QĐ-BTC');
  a('DECISION_SIGN_DATE', TO_CHAR(TRUNC(SYSDATE), 'YYYY-MM-DD'));
  a('DOC_NO', v_qd_no);
  a('FUND_SOURCE', 'Nguồn mua tăng');
  a('GOODS_CATEGORY_CODE', 'LT');
  a('IMPORT_ROUND', 'Đợt 1');
  a('ISSUER_LEVEL', '3');
  a('ISSUING_ORG_NAME', 'Cục Dự trữ Nhà nước');
  a('PARENT_DECISION_LEVEL', '2');
  a('PHAN_LOAI', 'QD');
  g('BRANCH_UNIT_ID', TO_CHAR(v_branch));
  g('DOC_QTY', TO_CHAR(v_qty));
  g('GOODS_ID', TO_CHAR(v_goods));
  g('UOM', '5');

  -- HĐ SYNC của CC-HN (điểm kho thuộc CC-HN)
  v_cid := SEQ_SYNC_CONTRACT.NEXTVAL;
  INSERT INTO SYNC_CONTRACT(CONTRACT_ID, CONTRACT_NO, CONTRACT_SIGN_DATE, CONTRACT_NAME, SUPPLIER_NAME, REP_NAME, SYNCED_AT, STATUS,
                            CREATED_BY, CREATED_AT, BID_PACKAGE_NO, CONTRACT_TYPE, BID_PACKAGE_NAME, PAYMENT_METHOD, DECISION_NO)
  VALUES (v_cid, v_hd_no, TRUNC(SYSDATE), 'T372 HĐ mua gạo tẻ theo QĐ ' || v_qd_no, 'CÔNG TY TNHH SẢN XUẤT VÀ THƯƠNG MẠI MINH THẢO',
          'Đại diện T372', SYSDATE, 1, v_by, SYSDATE, 'GT-T372-LT-01', 'MUA_BAN', 'T372 gói thầu mua gạo tẻ năm 2026', 'CHUYEN_KHOAN', v_qd_no);
  v_cg := SEQ_SYNC_CONTRACT_GOODS.NEXTVAL;
  INSERT INTO SYNC_CONTRACT_GOODS(CONTRACT_GOODS_ID, CONTRACT_ID, SEQ_NO, GOODS_CATEGORY_ID, GOODS_ID, GOODS_NAME, MANUFACTURE_YEAR, ORIGIN, CROP_SEASON,
                                  UNIT_PRICE, QUANTITY, AMOUNT, CREATED_BY, CREATED_AT, UOM)
  VALUES (v_cg, v_cid, 1, 77, v_goods, 'Gạo tẻ trắng', 2026, 'Trong nước', 'Đông Xuân', v_price, v_qty, v_price * v_qty, v_by, SYSDATE, '5');
  INSERT INTO SYNC_CONTRACT_SITE(CONTRACT_SITE_ID, CONTRACT_ID, SEQ_NO, WAREHOUSE_ID, SITE_CODE, SITE_NAME, CREATED_BY, CREATED_AT, CONTRACT_GOODS_ID, QUANTITY)
  SELECT SEQ_SYNC_CONTRACT_SITE.NEXTVAL, v_cid, 1, w.WAREHOUSE_ID, w.CODE, w.NAME, v_by, SYSDATE, v_cg, v_qty
    FROM WAREHOUSE w WHERE w.WAREHOUSE_ID = v_site;

  -- Kiểm tra đúng bộ lọc của ô "Số văn bản căn cứ" (Chi cục, process NHAP_LTM_DTHAU, QĐ giao nhiệm vụ cho điểm kho)
  SELECT COUNT(*) INTO n FROM V_QDNH_INFO v
   WHERE v.DOC_NO = v_qd_no AND v.LVL = '3' AND v.APPROVAL_STATUS = 'DaDuyet' AND v.REPLACED = 0
     AND v.KIND IN ('Công văn nhập hàng', 'Quyết định giao chỉ tiêu kế hoạch nhập hàng')
     AND v.DOC_NO IN (SELECT l.DOC_NO FROM V_NH_LOCATION_SOURCE l WHERE l.WAREHOUSE_ID IN
                      (SELECT r.RELATED_ID FROM WAREHOUSE_REL r WHERE r.REL_TYPE='DOWN' AND r.WAREHOUSE_ID = v_branch));
  DBMS_OUTPUT.PUT_LINE(v_tag || ': QĐ id=' || v_id || ', HĐ id=' || v_cid || ', qua bộ lọc Chi cục = ' || n || ' (kỳ vọng 1)');
  IF v_apply AND n = 1 THEN COMMIT; DBMS_OUTPUT.PUT_LINE('COMMIT');
  ELSE ROLLBACK; DBMS_OUTPUT.PUT_LINE('ROLLBACK (v_apply=FALSE hoặc kiểm tra lọc không đạt)'); END IF;
END;
/
-- ROLLBACK thủ công nếu đã COMMIT:
--   DELETE SYNC_CONTRACT_SITE  WHERE CONTRACT_ID IN (SELECT CONTRACT_ID FROM SYNC_CONTRACT WHERE CREATED_BY='thuongtd6-seed-dev-t372-pm2543-261216');
--   DELETE SYNC_CONTRACT_GOODS WHERE CONTRACT_ID IN (SELECT CONTRACT_ID FROM SYNC_CONTRACT WHERE CREATED_BY='thuongtd6-seed-dev-t372-pm2543-261216');
--   DELETE SYNC_CONTRACT WHERE CREATED_BY='thuongtd6-seed-dev-t372-pm2543-261216';
--   DELETE DOC_GRID_ATTR WHERE DOC_HEADER_ID IN (SELECT DOC_HEADER_ID FROM DOC_HEADER WHERE CREATED_BY='thuongtd6-seed-dev-t372-pm2543-261216');
--   DELETE DOC_ATTR      WHERE DOC_HEADER_ID IN (SELECT DOC_HEADER_ID FROM DOC_HEADER WHERE CREATED_BY='thuongtd6-seed-dev-t372-pm2543-261216');
--   DELETE DOC_HEADER    WHERE CREATED_BY='thuongtd6-seed-dev-t372-pm2543-261216';
