-- =====================================================================================================================
-- Dọn dữ liệu E2E "popup Kết thúc nhập hàng — thiếu Báo cáo kiểm kê" (14/12/2026) — schema DTNN_BUSINESS (DEV).
-- Chạy bằng DBeaver: mở file, Alt+X (chạy cả script). Khối PL/SQL tự kiểm trước khi xoá; lệch ⇒ RAISE, không xoá gì.
--
-- Xoá:
--   * DOC_HEADER 37994 (QĐ 21/QĐ-CC-KV3, căn cứ 297/QĐ-CUC-TEST) + 37995 (BBKK/0615/2026/CC-HN) — cả hai do thuong_test tạo
--     và mọi dòng con: DOC_ATTR (28), DOC_GRID_ATTR (17), DOC_HEADER_WAREHOUSE (4), DOC_CROSS_REF (2: 43811, 43812),
--     DOCUMENT_LINK (2: 32384, 32385)
--   * DOCUMENT tên E2E-BCKK-* (16 id liệt kê dưới) + DOCUMENT_FILE (16) — file upload của các lượt thử
-- KHÔNG đụng: QĐ Cục 297/QĐ-CUC-TEST (31969) và mọi chứng từ khác; DOC_NO_COUNTER (số đã cấp không lùi lại).
-- Ngoài SQL (không xoá được ở đây):
--   * 16 tệp trên MinIO: import/documents/2026/12/14/e2e-bckk_*.pdf
--   * Lịch sử tiến trình Flowable (schema DTNN_BPM) của 2 chứng từ — chỉ còn bản ghi lịch sử, không có task treo.
-- Đã kiểm 14/12: DOC_SIGNATURE, DOC_CONTENT, DOC_REGISTER, STOCK_LEDGER, DOC_NO_COUNTER không có dòng nào của 2 chứng từ.
-- =====================================================================================================================

-- 0) Xem trước (tuỳ chọn) — phải ra đúng 2 chứng từ của thuong_test
SELECT DOC_HEADER_ID, DOC_TYPE_CODE, DOC_NO, APPROVAL_STATUS, CREATED_BY, CREATED_AT
FROM DOC_HEADER WHERE DOC_HEADER_ID IN (37994, 37995) ORDER BY DOC_HEADER_ID;

-- 1) Xoá có kiểm
DECLARE
  v_hdr   NUMBER;
  v_doc   NUMBER;
  v_child NUMBER;
  v_refs  NUMBER;
BEGIN
  -- Đúng 2 chứng từ E2E: id + số + loại + người tạo
  SELECT COUNT(*) INTO v_hdr FROM DOC_HEADER
   WHERE (DOC_HEADER_ID = 37994 AND DOC_NO = '21/QĐ-CC-KV3' AND DOC_TYPE_CODE = 'QDNH' AND CREATED_BY = 'thuong_test')
      OR (DOC_HEADER_ID = 37995 AND DOC_NO = 'BBKK/0615/2026/CC-HN' AND DOC_TYPE_CODE = 'BBKK' AND CREATED_BY = 'thuong_test');
  IF v_hdr <> 2 THEN
    RAISE_APPLICATION_ERROR(-20001, 'Dừng: DOC_HEADER 37994/37995 không còn đúng dữ liệu E2E (đếm được ' || v_hdr || ')');
  END IF;

  -- Không có chứng từ nào khác (ngoài 2 bản này) căn cứ vào chúng
  SELECT COUNT(*) INTO v_child FROM DOC_CROSS_REF
   WHERE LINK_DOC_HEADER_ID IN (37994, 37995) AND DOC_HEADER_ID NOT IN (37994, 37995);
  IF v_child > 0 THEN
    RAISE_APPLICATION_ERROR(-20002, 'Dừng: đã có ' || v_child || ' chứng từ khác căn cứ vào 37994/37995 — kiểm tay trước khi xoá');
  END IF;

  -- Đúng 16 tệp E2E, không tệp nào gắn vào chứng từ khác
  SELECT COUNT(*) INTO v_doc FROM DOCUMENT
   WHERE DOCUMENT_ID IN (33252,33254,33255,33256,33257,33258,33259,33260,33261,33262,33263,33264,33265,33266,33267,33269)
     AND DOCUMENT_NAME LIKE 'E2E-BCKK%';
  IF v_doc <> 16 THEN
    RAISE_APPLICATION_ERROR(-20003, 'Dừng: DOCUMENT E2E không còn đủ 16 dòng (đếm được ' || v_doc || ')');
  END IF;
  SELECT COUNT(*) INTO v_refs FROM DOCUMENT_LINK
   WHERE DOCUMENT_ID IN (33252,33254,33255,33256,33257,33258,33259,33260,33261,33262,33263,33264,33265,33266,33267,33269)
     AND NOT (OBJECT_TYPE = 'DOC_HEADER' AND OBJECT_ID IN (37994, 37995));
  IF v_refs > 0 THEN
    RAISE_APPLICATION_ERROR(-20004, 'Dừng: ' || v_refs || ' liên kết tệp E2E trỏ tới đối tượng khác');
  END IF;

  -- Dòng con của chứng từ
  DELETE FROM DOCUMENT_LINK        WHERE OBJECT_TYPE = 'DOC_HEADER' AND OBJECT_ID IN (37994, 37995);
  DELETE FROM DOC_CROSS_REF        WHERE DOC_HEADER_ID IN (37994, 37995);
  DELETE FROM DOC_HEADER_WAREHOUSE WHERE DOC_HEADER_ID IN (37994, 37995);
  DELETE FROM DOC_GRID_ATTR        WHERE DOC_HEADER_ID IN (37994, 37995);
  DELETE FROM DOC_ATTR             WHERE DOC_HEADER_ID IN (37994, 37995);
  DELETE FROM DOC_HEADER           WHERE DOC_HEADER_ID IN (37994, 37995);
  IF SQL%ROWCOUNT <> 2 THEN
    RAISE_APPLICATION_ERROR(-20005, 'Dừng: xoá DOC_HEADER được ' || SQL%ROWCOUNT || ' dòng, khác 2');
  END IF;

  -- Tệp upload E2E
  DELETE FROM DOCUMENT_FILE WHERE DOCUMENT_ID IN (33252,33254,33255,33256,33257,33258,33259,33260,33261,33262,33263,33264,33265,33266,33267,33269);
  DELETE FROM DOCUMENT      WHERE DOCUMENT_ID IN (33252,33254,33255,33256,33257,33258,33259,33260,33261,33262,33263,33264,33265,33266,33267,33269);
  IF SQL%ROWCOUNT <> 16 THEN
    RAISE_APPLICATION_ERROR(-20006, 'Dừng: xoá DOCUMENT được ' || SQL%ROWCOUNT || ' dòng, khác 16');
  END IF;

  COMMIT;
EXCEPTION
  WHEN OTHERS THEN
    ROLLBACK;
    RAISE;
END;
/

-- 2) Kiểm sau khi chạy — tất cả phải ra 0
SELECT 'DOC_HEADER' T, COUNT(*) N FROM DOC_HEADER WHERE DOC_HEADER_ID IN (37994, 37995)
UNION ALL SELECT 'DOC_ATTR', COUNT(*) FROM DOC_ATTR WHERE DOC_HEADER_ID IN (37994, 37995)
UNION ALL SELECT 'DOC_GRID_ATTR', COUNT(*) FROM DOC_GRID_ATTR WHERE DOC_HEADER_ID IN (37994, 37995)
UNION ALL SELECT 'DOC_HEADER_WAREHOUSE', COUNT(*) FROM DOC_HEADER_WAREHOUSE WHERE DOC_HEADER_ID IN (37994, 37995)
UNION ALL SELECT 'DOC_CROSS_REF', COUNT(*) FROM DOC_CROSS_REF WHERE DOC_HEADER_ID IN (37994, 37995) OR LINK_DOC_HEADER_ID IN (37994, 37995)
UNION ALL SELECT 'DOCUMENT_LINK', COUNT(*) FROM DOCUMENT_LINK WHERE OBJECT_TYPE = 'DOC_HEADER' AND OBJECT_ID IN (37994, 37995)
UNION ALL SELECT 'DOCUMENT', COUNT(*) FROM DOCUMENT WHERE DOCUMENT_NAME LIKE 'E2E-BCKK%'
UNION ALL SELECT 'DOCUMENT_FILE', COUNT(*) FROM DOCUMENT_FILE WHERE FILE_PATH LIKE 'import/documents/2026/12/14/e2e-bckk_%';
