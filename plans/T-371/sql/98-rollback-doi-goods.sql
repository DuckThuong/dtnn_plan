-- T-371 / T-372 / PM-2543 — ROLLBACK của 03-doi-goods.sql: trả 2 dòng về GOODS_ID 16 như lúc seed
-- ⚠ GHI DỮ LIỆU DEV. CHỈ CHẠY KHI ANH ĐÃ OK (LEAD trình). Không chạy trên SIT.
-- DEV: dtnn_business @ 10.15.24.105:1521/orcl
--
-- >>> c_goods_new PHẢI TRÙNG giá trị đã dùng khi chạy 03 (1537 hoặc 1519) <<<
-- Trả về: DOC_GRID_ATTR 2655347 VALUE '16'; SYNC_CONTRACT_GOODS 9500000000003712 GOODS_ID 16, GOODS_NAME 'Gạo Tẻ - Hạt ngắn';
--         UPDATED_BY / UPDATED_AT về NULL (giá trị trước 03, tra DEV 16/12).
-- Chỉ đụng dòng còn mang nhãn CREATED_BY + UPDATED_BY = 'thuongtd6-t371-pm2543-261216' và đang là c_goods_new.
-- Không cần chạy file này nếu sẽ chạy 99-rollback.sql (99 xoá hẳn các dòng seed theo nhãn).
-- Tự chặn khi đã có chứng từ con trỏ tới QĐ 38204 / HĐ T371 (dọn chứng từ con trước).

WHENEVER SQLERROR EXIT FAILURE ROLLBACK
SET SERVEROUTPUT ON

DECLARE
  c_goods_new CONSTANT NUMBER        := 1537;                          -- <<< như lúc chạy 03
  c_goods_old CONSTANT NUMBER        := 16;
  c_name_old  CONSTANT VARCHAR2(255) := 'Gạo Tẻ - Hạt ngắn';
  c_by        CONSTANT VARCHAR2(100) := 'thuongtd6-t371-pm2543-261216';
  c_doc_id    CONSTANT NUMBER        := 38204;
  c_doc_no    CONSTANT VARCHAR2(50)  := 'T371-PM2543-NH-LT-01/QĐ-CDTNN';
  c_grid_id   CONSTANT NUMBER        := 2655347;
  c_ct_id     CONSTANT NUMBER        := 9500000000003711;
  c_cg_id     CONSTANT NUMBER        := 9500000000003712;
  c_ct_no     CONSTANT VARCHAR2(50)  := 'T371-PM2543-LT-01/HĐMB';
  v_n         NUMBER;
BEGIN
  SELECT COUNT(*) INTO v_n FROM DOC_CROSS_REF WHERE LINK_DOC_HEADER_ID = c_doc_id;
  IF v_n > 0 THEN RAISE_APPLICATION_ERROR(-20021, 'Đã có ' || v_n || ' DOC_CROSS_REF trỏ tới QĐ 38204 — dọn chứng từ con trước'); END IF;
  SELECT COUNT(*) INTO v_n FROM DOC_HEADER WHERE DOC_HEADER_ID <> c_doc_id AND DECISION_NO = c_doc_no;
  IF v_n > 0 THEN RAISE_APPLICATION_ERROR(-20022, 'Đã có ' || v_n || ' DOC_HEADER mang DECISION_NO ' || c_doc_no || ' — dừng'); END IF;
  SELECT COUNT(*) INTO v_n FROM DOC_ATTR WHERE DOC_HEADER_ID <> c_doc_id AND VALUE IN (c_doc_no, c_ct_no, TO_CHAR(c_ct_id));
  IF v_n > 0 THEN RAISE_APPLICATION_ERROR(-20023, 'Đã có ' || v_n || ' DOC_ATTR chứng từ khác trỏ tới QĐ/HĐ T371 — dừng'); END IF;

  UPDATE DOC_GRID_ATTR
     SET VALUE = TO_CHAR(c_goods_old), UPDATED_BY = NULL, UPDATED_AT = NULL
   WHERE DOC_GRID_ATTR_ID = c_grid_id AND DOC_HEADER_ID = c_doc_id AND FIELD_KEY = 'GOODS_ID'
     AND VALUE = TO_CHAR(c_goods_new) AND CREATED_BY = c_by AND UPDATED_BY = c_by;
  IF SQL%ROWCOUNT <> 1 THEN RAISE_APPLICATION_ERROR(-20024, 'DOC_GRID_ATTR: cập nhật ' || SQL%ROWCOUNT || ' dòng, kỳ vọng 1 (sai c_goods_new?) — dừng'); END IF;

  UPDATE SYNC_CONTRACT_GOODS
     SET GOODS_ID = c_goods_old, GOODS_NAME = c_name_old, UPDATED_BY = NULL, UPDATED_AT = NULL
   WHERE CONTRACT_GOODS_ID = c_cg_id AND CONTRACT_ID = c_ct_id
     AND GOODS_ID = c_goods_new AND CREATED_BY = c_by AND UPDATED_BY = c_by;
  IF SQL%ROWCOUNT <> 1 THEN RAISE_APPLICATION_ERROR(-20025, 'SYNC_CONTRACT_GOODS: cập nhật ' || SQL%ROWCOUNT || ' dòng, kỳ vọng 1 (sai c_goods_new?) — dừng'); END IF;

  DBMS_OUTPUT.PUT_LINE('DOC_GRID_ATTR' || CHR(9) || c_grid_id || CHR(9) || 'GOODS_ID ' || c_goods_new || ' -> 16');
  DBMS_OUTPUT.PUT_LINE('SYNC_CONTRACT_GOODS' || CHR(9) || c_cg_id || CHR(9) || 'GOODS_ID ' || c_goods_new || ' -> 16 / ' || c_name_old);
END;
/

COMMIT;
