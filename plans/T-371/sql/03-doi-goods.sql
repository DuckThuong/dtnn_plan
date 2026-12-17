-- T-371 / T-372 / PM-2543 — ĐỔI HÀNG của nền seed: GOODS_ID 16 (không có trong bảng GOODS DEV) → hàng có thật
-- ⚠ GHI DỮ LIỆU DEV. CHỈ CHẠY KHI ANH ĐÃ OK (LEAD trình). Không chạy trên SIT.
-- DEV: dtnn_business @ 10.15.24.105:1521/orcl
--
-- >>> ĐỔI HÀNG Ở ĐÂY (1 chỗ duy nhất): c_goods_new := 1537 hoặc 1519 <<<
--   1537 = 01.02.01.02.01 "Gạo trắng trong - Hạt ngắn" (lá, cha 1534, UOM 5, CAT 77, RICE_TYPE 0)  ← LEAD nghiêng
--   1519 = 01.02.01       "Gạo tẻ trắng"               (nút cha của nhánh, cha 1503, UOM 5, CAT 77)
--
-- Phạm vi sửa (đúng 2 dòng, đều mang nhãn CREATED_BY = 'thuongtd6-t371-pm2543-261216'):
--   (a) DOC_GRID_ATTR 2655347 — QĐ gốc 38204, ALLOCATION dòng 1, FIELD_KEY GOODS_ID: VALUE '16' → c_goods_new
--   (b) SYNC_CONTRACT_GOODS 9500000000003712 — HĐ 9500000000003711: GOODS_ID 16 → c_goods_new,
--       GOODS_NAME 'Gạo Tẻ - Hạt ngắn' → GOODS.GOODS_NAME của hàng mới
--   UPDATED_BY = nhãn, UPDATED_AT = SYSDATE (trước sửa đều NULL — 98-rollback trả về NULL).
-- Tự chặn (không ghi gì) khi: hàng mới không có / không hoạt động / khác CAT 77 hoặc UOM 5;
--   giá trị hiện tại không còn là 16 (đã chạy rồi hoặc bị sửa tay); đã có chứng từ trỏ tới QĐ 38204 / HĐ T371
--   (đổi hàng khi đã có QĐ giao NV / LNK sẽ lệch dòng hàng chứng từ con — phải dọn chứng từ con trước);
--   số dòng cập nhật khác 1.

WHENEVER SQLERROR EXIT FAILURE ROLLBACK
SET SERVEROUTPUT ON

DECLARE
  c_goods_new CONSTANT NUMBER        := 1537;                          -- <<< 1537 | 1519
  c_goods_old CONSTANT NUMBER        := 16;
  c_by        CONSTANT VARCHAR2(100) := 'thuongtd6-t371-pm2543-261216';
  c_doc_id    CONSTANT NUMBER        := 38204;
  c_doc_no    CONSTANT VARCHAR2(50)  := 'T371-PM2543-NH-LT-01/QĐ-CDTNN';
  c_grid_id   CONSTANT NUMBER        := 2655347;
  c_ct_id     CONSTANT NUMBER        := 9500000000003711;
  c_cg_id     CONSTANT NUMBER        := 9500000000003712;
  c_ct_no     CONSTANT VARCHAR2(50)  := 'T371-PM2543-LT-01/HĐMB';
  v_name      GOODS.GOODS_NAME%TYPE;
  v_n         NUMBER;
BEGIN
  -- Hàng mới phải có thật, hoạt động, cùng loại Lương thực (77) và ĐVT 5 như SIT 31273
  SELECT COUNT(*) INTO v_n FROM GOODS
   WHERE GOODS_ID = c_goods_new AND STATUS = 1 AND GOODS_CATEGORY_ID = 77 AND UOM = '5';
  IF v_n <> 1 THEN RAISE_APPLICATION_ERROR(-20011, 'GOODS ' || c_goods_new || ' không có / không hoạt động / khác CAT 77, UOM 5 — dừng'); END IF;
  SELECT GOODS_NAME INTO v_name FROM GOODS WHERE GOODS_ID = c_goods_new;

  -- Dòng (a) còn đúng trạng thái seed
  SELECT COUNT(*) INTO v_n FROM DOC_GRID_ATTR
   WHERE DOC_GRID_ATTR_ID = c_grid_id AND DOC_HEADER_ID = c_doc_id AND GRID_KEY = 'ALLOCATION' AND ROW_NO = 1
     AND FIELD_KEY = 'GOODS_ID' AND VALUE = TO_CHAR(c_goods_old) AND CREATED_BY = c_by;
  IF v_n <> 1 THEN RAISE_APPLICATION_ERROR(-20012, 'DOC_GRID_ATTR ' || c_grid_id || ' không còn GOODS_ID 16 + nhãn — dừng'); END IF;

  -- Dòng (b) còn đúng trạng thái seed
  SELECT COUNT(*) INTO v_n FROM SYNC_CONTRACT_GOODS
   WHERE CONTRACT_GOODS_ID = c_cg_id AND CONTRACT_ID = c_ct_id AND GOODS_ID = c_goods_old AND CREATED_BY = c_by;
  IF v_n <> 1 THEN RAISE_APPLICATION_ERROR(-20013, 'SYNC_CONTRACT_GOODS ' || c_cg_id || ' không còn GOODS_ID 16 + nhãn — dừng'); END IF;

  -- Chưa có chứng từ con trỏ tới QĐ gốc / HĐ
  SELECT COUNT(*) INTO v_n FROM DOC_CROSS_REF WHERE LINK_DOC_HEADER_ID = c_doc_id;
  IF v_n > 0 THEN RAISE_APPLICATION_ERROR(-20014, 'Đã có ' || v_n || ' DOC_CROSS_REF trỏ tới QĐ 38204 — dọn chứng từ con trước'); END IF;
  SELECT COUNT(*) INTO v_n FROM DOC_HEADER WHERE DOC_HEADER_ID <> c_doc_id AND DECISION_NO = c_doc_no;
  IF v_n > 0 THEN RAISE_APPLICATION_ERROR(-20015, 'Đã có ' || v_n || ' DOC_HEADER mang DECISION_NO ' || c_doc_no || ' — dừng'); END IF;
  SELECT COUNT(*) INTO v_n FROM DOC_ATTR WHERE DOC_HEADER_ID <> c_doc_id AND VALUE IN (c_doc_no, c_ct_no, TO_CHAR(c_ct_id));
  IF v_n > 0 THEN RAISE_APPLICATION_ERROR(-20016, 'Đã có ' || v_n || ' DOC_ATTR chứng từ khác trỏ tới QĐ/HĐ T371 — dừng'); END IF;

  ---------------------------------------------------------------- (a) QĐ gốc 38204, ALLOCATION.GOODS_ID
  UPDATE DOC_GRID_ATTR
     SET VALUE = TO_CHAR(c_goods_new), UPDATED_BY = c_by, UPDATED_AT = SYSDATE
   WHERE DOC_GRID_ATTR_ID = c_grid_id AND VALUE = TO_CHAR(c_goods_old) AND CREATED_BY = c_by;
  IF SQL%ROWCOUNT <> 1 THEN RAISE_APPLICATION_ERROR(-20017, '(a) cập nhật ' || SQL%ROWCOUNT || ' dòng, kỳ vọng 1 — dừng'); END IF;

  ---------------------------------------------------------------- (b) HĐ 3712, GOODS_ID + GOODS_NAME
  UPDATE SYNC_CONTRACT_GOODS
     SET GOODS_ID = c_goods_new, GOODS_NAME = v_name, UPDATED_BY = c_by, UPDATED_AT = SYSDATE
   WHERE CONTRACT_GOODS_ID = c_cg_id AND GOODS_ID = c_goods_old AND CREATED_BY = c_by;
  IF SQL%ROWCOUNT <> 1 THEN RAISE_APPLICATION_ERROR(-20018, '(b) cập nhật ' || SQL%ROWCOUNT || ' dòng, kỳ vọng 1 — dừng'); END IF;

  DBMS_OUTPUT.PUT_LINE('DOC_GRID_ATTR' || CHR(9) || c_grid_id || CHR(9) || 'GOODS_ID 16 -> ' || c_goods_new);
  DBMS_OUTPUT.PUT_LINE('SYNC_CONTRACT_GOODS' || CHR(9) || c_cg_id || CHR(9) || 'GOODS_ID 16 -> ' || c_goods_new || ' / ' || v_name);
END;
/

COMMIT;
