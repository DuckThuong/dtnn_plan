-- T-371 / PM-2543 — DỌN (ROLLBACK) đúng các dòng 01-insert-goc-sync.sql đã tạo
-- ⚠ GHI DỮ LIỆU DEV. CHỈ CHẠY KHI ANH ĐÃ OK DỌN (LEAD trình kèm danh sách dữ liệu DEV của T-371).
-- Phạm vi xoá: CHỈ dòng có CREATED_BY = 'thuongtd6-t371-pm2543-261216' VÀ khớp số/id của 01:
--   DOC_HEADER  DOC_NO 'T371-PM2543-NH-LT-01/QĐ-CDTNN' (id lấy theo số, in ra trước khi xoá)
--   + DOC_ATTR / DOC_GRID_ATTR / DOC_CROSS_REF / DOC_HEADER_WAREHOUSE của id đó
--   SYNC_CONTRACT 9500000000003711 + SYNC_CONTRACT_GOODS 9500000000003712 + SYNC_CONTRACT_SITE 9500000000003713
-- KHÔNG đụng QĐ Bộ 38050, kho 6/9, hay bất kỳ dòng nào khác.
--
-- Chặn: nếu còn chứng từ KHÁC (QĐ giao NV, Lệnh nhập kho… tạo qua UI ở bước 1–2) trỏ tới QĐ gốc / HĐ này thì DỪNG,
-- không xoá gì — phải dọn các chứng từ UI đó trước (danh sách trong plans/T-371/tao-moi.tsv), nếu không sẽ mồ côi liên kết.

WHENEVER SQLERROR EXIT FAILURE ROLLBACK
SET SERVEROUTPUT ON

DECLARE
  c_by     CONSTANT VARCHAR2(100) := 'thuongtd6-t371-pm2543-261216';
  c_doc_no CONSTANT VARCHAR2(50)  := 'T371-PM2543-NH-LT-01/QĐ-CDTNN';
  c_ct_id  CONSTANT NUMBER        := 9500000000003711;
  c_cg_id  CONSTANT NUMBER        := 9500000000003712;
  c_cs_id  CONSTANT NUMBER        := 9500000000003713;
  c_ct_no  CONSTANT VARCHAR2(50)  := 'T371-PM2543-LT-01/HĐMB';
  v_id     NUMBER;
  v_n      NUMBER;
BEGIN
  BEGIN
    SELECT DOC_HEADER_ID INTO v_id FROM DOC_HEADER
     WHERE DIRECTION = 'IMPORT' AND DOC_NO = c_doc_no AND CREATED_BY = c_by;
  EXCEPTION WHEN NO_DATA_FOUND THEN v_id := NULL;
  END;
  DBMS_OUTPUT.PUT_LINE('QĐ gốc cần xoá: ' || NVL(TO_CHAR(v_id), '(không có)'));

  -- Chặn 1: chứng từ khác liên kết tới QĐ gốc (DOC_CROSS_REF) hoặc chép số QĐ gốc / số HĐ
  SELECT COUNT(*) INTO v_n FROM DOC_CROSS_REF
   WHERE (LINK_DOC_HEADER_ID = v_id OR LINK_DOC_NO = c_doc_no) AND DOC_HEADER_ID <> NVL(v_id, -1);
  IF v_n > 0 THEN RAISE_APPLICATION_ERROR(-20011, v_n || ' DOC_CROSS_REF của chứng từ khác trỏ tới ' || c_doc_no || ' — dọn chứng từ UI trước'); END IF;
  SELECT COUNT(*) INTO v_n FROM DOC_HEADER
   WHERE STATUS = 1 AND DOC_HEADER_ID <> NVL(v_id, -1) AND (DECISION_NO = c_doc_no OR CONTRACT_NO = c_ct_no);
  IF v_n > 0 THEN RAISE_APPLICATION_ERROR(-20012, v_n || ' DOC_HEADER còn hiệu lực mang số ' || c_doc_no || ' / ' || c_ct_no || ' — dọn chứng từ UI trước'); END IF;

  -- Chặn 2: HĐ đúng là bản T-371 tạo
  SELECT COUNT(*) INTO v_n FROM SYNC_CONTRACT WHERE CONTRACT_ID = c_ct_id AND (CONTRACT_NO <> c_ct_no OR NVL(CREATED_BY, '#') <> c_by);
  IF v_n > 0 THEN RAISE_APPLICATION_ERROR(-20013, 'SYNC_CONTRACT ' || c_ct_id || ' không phải bản T-371 tạo — dừng'); END IF;

  IF v_id IS NOT NULL THEN
    DELETE FROM DOC_HEADER_WAREHOUSE WHERE DOC_HEADER_ID = v_id AND CREATED_BY = c_by;
    DBMS_OUTPUT.PUT_LINE('DOC_HEADER_WAREHOUSE xoá ' || SQL%ROWCOUNT);
    DELETE FROM DOC_CROSS_REF       WHERE DOC_HEADER_ID = v_id AND CREATED_BY = c_by;
    DBMS_OUTPUT.PUT_LINE('DOC_CROSS_REF xoá ' || SQL%ROWCOUNT);
    DELETE FROM DOC_GRID_ATTR       WHERE DOC_HEADER_ID = v_id AND CREATED_BY = c_by;
    DBMS_OUTPUT.PUT_LINE('DOC_GRID_ATTR xoá ' || SQL%ROWCOUNT);
    DELETE FROM DOC_ATTR            WHERE DOC_HEADER_ID = v_id AND CREATED_BY = c_by;
    DBMS_OUTPUT.PUT_LINE('DOC_ATTR xoá ' || SQL%ROWCOUNT);
    -- còn dòng con không mang nhãn (vd BE ghi thêm khi mở/xem) ⇒ dừng để xem tay, không xoá mù
    SELECT (SELECT COUNT(*) FROM DOC_ATTR WHERE DOC_HEADER_ID = v_id) + (SELECT COUNT(*) FROM DOC_GRID_ATTR WHERE DOC_HEADER_ID = v_id)
         + (SELECT COUNT(*) FROM DOC_CROSS_REF WHERE DOC_HEADER_ID = v_id) + (SELECT COUNT(*) FROM DOC_HEADER_WAREHOUSE WHERE DOC_HEADER_ID = v_id)
         + (SELECT COUNT(*) FROM DOC_CONTENT WHERE DOC_HEADER_ID = v_id)
      INTO v_n FROM DUAL;
    IF v_n > 0 THEN RAISE_APPLICATION_ERROR(-20014, v_n || ' dòng con của ' || v_id || ' không mang nhãn T-371 — dừng, xem tay'); END IF;
    DELETE FROM DOC_HEADER WHERE DOC_HEADER_ID = v_id AND CREATED_BY = c_by;
    DBMS_OUTPUT.PUT_LINE('DOC_HEADER xoá ' || SQL%ROWCOUNT);
  END IF;

  DELETE FROM SYNC_CONTRACT_SITE  WHERE CONTRACT_SITE_ID  = c_cs_id AND CONTRACT_ID = c_ct_id AND CREATED_BY = c_by;
  DBMS_OUTPUT.PUT_LINE('SYNC_CONTRACT_SITE xoá ' || SQL%ROWCOUNT);
  DELETE FROM SYNC_CONTRACT_GOODS WHERE CONTRACT_GOODS_ID = c_cg_id AND CONTRACT_ID = c_ct_id AND CREATED_BY = c_by;
  DBMS_OUTPUT.PUT_LINE('SYNC_CONTRACT_GOODS xoá ' || SQL%ROWCOUNT);
  SELECT (SELECT COUNT(*) FROM SYNC_CONTRACT_SITE WHERE CONTRACT_ID = c_ct_id) + (SELECT COUNT(*) FROM SYNC_CONTRACT_GOODS WHERE CONTRACT_ID = c_ct_id)
       + (SELECT COUNT(*) FROM SYNC_CONTRACT_CRITERIA WHERE CONTRACT_ID = c_ct_id)
    INTO v_n FROM DUAL;
  IF v_n > 0 THEN RAISE_APPLICATION_ERROR(-20015, v_n || ' dòng con của HĐ ' || c_ct_id || ' không phải bản T-371 tạo — dừng'); END IF;
  DELETE FROM SYNC_CONTRACT WHERE CONTRACT_ID = c_ct_id AND CONTRACT_NO = c_ct_no AND CREATED_BY = c_by;
  DBMS_OUTPUT.PUT_LINE('SYNC_CONTRACT xoá ' || SQL%ROWCOUNT);
END;
/

COMMIT;

-- Sau khi chạy: chạy lại 02-kiem-sau.sql — kỳ vọng mọi đếm = 0.
