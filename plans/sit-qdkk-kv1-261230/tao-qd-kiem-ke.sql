-- SIT: 1 Quyết định kiểm kê định kỳ cấp Chi cục (Chi cục KV I, Muối ăn, Điểm kho Phúc Lý), Đã duyệt, để test luồng Nhập chênh lệch kiểm kê.
-- Chép khuôn 39/QĐ-CC-KV1 (cùng loại, cùng cấp), đổi số / hàng / điểm kho / trích yếu. Số: số trống đầu tiên từ 80/QĐ-CC-KV1.
-- CÁCH CHẠY (DBeaver, kết nối SIT): Ctrl+A rồi Ctrl+Enter. KHÔNG dùng Alt+X, KHÔNG thêm SET SERVEROUTPUT.
-- Chạy lại: còn quyết định của script này chưa ai lập chứng từ thì KHÔNG tạo thêm; đã bị lập hết thì tạo 1 số kế tiếp.
-- Lỗi ở đâu ROLLBACK hết. Dọn các số chưa dùng: 99-rollback.sql.
DECLARE
  c_by     CONSTANT VARCHAR2(100) := 'thuongtd6-sit-qdkk-kv1-261230';
  c_tpl_no CONSTANT VARCHAR2(50)  := '39/QĐ-CC-KV1';
  c_abs    CONSTANT VARCHAR2(500) := 'Quyết định kiểm kê định kỳ muối ăn dự trữ quốc gia năm 2026 tại Điểm kho Phúc Lý, Chi cục DTNN khu vực I';
  v_now    DATE := SYSDATE;
  v_have   NUMBER;
  v_tpl    NUMBER;
  v_n      NUMBER;
  v_site   NUMBER;
  v_branch NUMBER;
  v_goods  NUMBER;
  v_k      NUMBER := 80;
  v_id     NUMBER;
  v_doc_no VARCHAR2(50);
BEGIN
  SELECT COUNT(*) INTO v_have FROM DOC_HEADER q WHERE q.CREATED_BY = c_by AND q.STATUS = 1
     AND NOT EXISTS (SELECT 1 FROM DOC_HEADER h WHERE h.STATUS = 1 AND h.DOC_HEADER_ID <> q.DOC_HEADER_ID
                        AND h.BRANCH_KEY LIKE q.DOC_HEADER_ID || ':%');
  IF v_have = 0 THEN
    SELECT MAX(DOC_HEADER_ID), COUNT(*) INTO v_tpl, v_n FROM DOC_HEADER
     WHERE DOC_NO = c_tpl_no AND DOC_TYPE_CODE = 'QDNH' AND DIRECTION = 'IMPORT' AND STATUS = 1 AND METHOD = 'NHAP_CLKK_DK';
    IF v_n <> 1 THEN RAISE_APPLICATION_ERROR(-20001, 'Khuôn ' || c_tpl_no || ': thấy ' || v_n || ' bản, cần 1'); END IF;
    SELECT MAX(WAREHOUSE_ID), MAX(PARENT_ID), COUNT(*) INTO v_site, v_branch, v_n FROM WAREHOUSE WHERE CODE = 'DK-HN-01' AND STATUS = 1;
    IF v_n <> 1 THEN RAISE_APPLICATION_ERROR(-20002, 'Điểm kho DK-HN-01: thấy ' || v_n || ' bản, cần 1'); END IF;
    SELECT MAX(GOODS_ID), COUNT(*) INTO v_goods, v_n FROM GOODS WHERE GOODS_CODE = '04.01' AND STATUS = 1;
    IF v_n <> 1 THEN RAISE_APPLICATION_ERROR(-20003, 'Hàng 04.01 Muối ăn: thấy ' || v_n || ' bản, cần 1'); END IF;
    LOOP
      v_doc_no := v_k || '/QĐ-CC-KV1';
      SELECT COUNT(*) INTO v_n FROM DOC_HEADER WHERE DOC_NO = v_doc_no;
      EXIT WHEN v_n = 0;
      v_k := v_k + 1;
    END LOOP;
    SELECT SEQ_DOC_HEADER.NEXTVAL INTO v_id FROM DUAL;
    INSERT INTO DOC_HEADER (DOC_HEADER_ID, DIRECTION, DOC_NO, DOC_DATE, APPROVED_DATE, PLAN_YEAR, METHOD, ABSTRACT,
           APPROVAL_STATUS, PROCESS_KEY, DOC_TYPE_CODE, CREATED_BY, CREATED_AT, STATUS, ORG_UNIT_ID, BRANCH_KEY, DATA_SOURCE)
    SELECT v_id, DIRECTION, v_doc_no, TRUNC(v_now), TRUNC(v_now), PLAN_YEAR, METHOD, c_abs,
           'DaDuyet', PROCESS_KEY, DOC_TYPE_CODE, c_by, v_now, 1, ORG_UNIT_ID, v_id || ':' || v_branch, DATA_SOURCE
      FROM DOC_HEADER WHERE DOC_HEADER_ID = v_tpl;
    INSERT INTO DOC_ATTR (DOC_ATTR_ID, DOC_HEADER_ID, FIELD_KEY, VALUE, CREATED_BY, CREATED_AT)
    SELECT SEQ_DOC_ATTR.NEXTVAL, v_id, FIELD_KEY,
           CASE FIELD_KEY WHEN 'DOC_NO' THEN TO_NCHAR(v_doc_no)
                          WHEN 'ABSTRACT' THEN TO_NCHAR(c_abs)
                          WHEN 'GOODS_CATEGORY_CODE' THEN TO_NCHAR('MUOI')
                          WHEN 'IMPORT_REASON' THEN TO_NCHAR('Kiểm kê định kỳ')
                          ELSE VALUE END,
           c_by, v_now
      FROM DOC_ATTR WHERE DOC_HEADER_ID = v_tpl;
    INSERT INTO DOC_GRID_ATTR (DOC_GRID_ATTR_ID, DOC_HEADER_ID, GRID_KEY, ROW_NO, FIELD_KEY, VALUE, CREATED_BY, CREATED_AT)
    VALUES (SEQ_DOC_GRID_ATTR.NEXTVAL, v_id, 'PERIODIC_STOCKTAKE', 1, 'WAREHOUSE_ID', TO_NCHAR(v_site), c_by, v_now);
    INSERT INTO DOC_GRID_ATTR (DOC_GRID_ATTR_ID, DOC_HEADER_ID, GRID_KEY, ROW_NO, FIELD_KEY, VALUE, CREATED_BY, CREATED_AT)
    VALUES (SEQ_DOC_GRID_ATTR.NEXTVAL, v_id, 'PERIODIC_STOCKTAKE', 1, 'GOODS_ID', TO_NCHAR(v_goods), c_by, v_now);
    INSERT INTO DOC_HEADER_WAREHOUSE (DOC_HEADER_WAREHOUSE_ID, DOC_HEADER_ID, WAREHOUSE_ID, SOURCE, CREATED_BY, CREATED_AT)
    VALUES (SEQ_DOC_HEADER_WAREHOUSE.NEXTVAL, v_id, v_site, 'PERIODIC_STOCKTAKE.WAREHOUSE_ID', c_by, v_now);
    SELECT COUNT(*) INTO v_n FROM V_NH_LOCATION_SOURCE WHERE DOC_NO = v_doc_no AND WAREHOUSE_ID = v_site AND LOC_ROLE = 'KK';
    IF v_n = 0 THEN RAISE_APPLICATION_ERROR(-20004, v_doc_no || ' không hiện trong nguồn Số QĐ của Biên bản kiểm kê'); END IF;
    COMMIT;
  END IF;
EXCEPTION
  WHEN OTHERS THEN
    ROLLBACK;
    RAISE;
END;
