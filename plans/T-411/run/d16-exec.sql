-- T-411 / D16 (= V84-Q12) AC-2: đổi mẫu in BBGN sang bbgn-261216 — dòng Cộng của cả 3 bảng hàng in N dòng tổng theo ĐVT
--   (${UOM} cột ĐVT + ${TOTAL_QTY} cột Số lượng; BE putUnitTotals commit 678e60461 điền "Kg\nBộ" / "1.300,5\n20").
-- Docs: bien-ban-giao-nhan.md:97. Bản 261216 = 261210b + placeholder dòng Cộng; ngoài dòng Cộng không đổi.
-- Nguồn: code/backend/category-service/src/main/resources/doc-templates/BBGN-261216.docx (commit a249d91cb)
-- ĐIỀU KIỆN TRƯỚC KHI CHẠY THẬT: đã upload tệp trên thành ims:category/doc-templates/mauin-bbgn-261216/bbgn-261216.docx
--   (tools/dev-sql-runner/dev-upload.js). Chưa upload mà chạy thì "Xem văn bản" BBGN lỗi không thấy tệp.
-- Kiểm thêm: DOC_TEMPLATE_FIELD ${TOTAL_QTY} (ATTR TOTAL_QTY) và ${UOM} (ATTR UOM, OPTION_LABEL(UOM)) của BBGN phải có STATUS = 1
--   (DEV 16/12: 9314 / 9315 đã có). Thiếu thì dừng, KHÔNG đổi mẫu (bản in sẽ hiện nguyên ${...}).
-- MÃ DRY-RUN: c_dry := 1 (MẶC ĐỊNH) = chỉ in kết quả + ROLLBACK, không ghi gì; c_dry := 0 = ghi thật + COMMIT.
-- Chạy lại an toàn (chỉ áp lên giá trị 261210b). Sau khi chạy thật: PUT /category/api/doc-type/refresh-cache.
-- Biên bản đã ký giữ tệp đã chốt lúc ký. ROLLBACK: update-nhap-hang-261216-d16-bbgn-mau-in-tong-dvt-ROLLBACK.sql

DECLARE
  c_dry CONSTANT NUMBER := 0;
  c_by  CONSTANT VARCHAR2(60) := 'nhap-hang-261216-d16-bbgn-tong-dvt';
  c_old CONSTANT VARCHAR2(200) := 'category/doc-templates/mauin-bbgn-261210b/bbgn-261210b.docx';
  c_new CONSTANT VARCHAR2(200) := 'category/doc-templates/mauin-bbgn-261216/bbgn-261216.docx';
  v_tid NUMBER;
  v_n   NUMBER;
  v_u   NUMBER;
BEGIN
  SELECT DOC_TYPE_ID INTO v_tid FROM DOC_TYPE WHERE DOC_TYPE_CODE = 'BBGN';

  -- (1) Placeholder dòng Cộng phải sẵn sàng
  SELECT COUNT(*) INTO v_n FROM DOC_TEMPLATE_FIELD
   WHERE DOC_TYPE_ID = v_tid AND STATUS = 1 AND GRID_KEY IS NULL
     AND ((PLACEHOLDER = '${TOTAL_QTY}' AND FIELD_KEY = 'TOTAL_QTY')
       OR (PLACEHOLDER = '${UOM}' AND FIELD_KEY = 'UOM'));
  IF v_n <> 2 THEN
    RAISE_APPLICATION_ERROR(-20161, 'BBGN: mong đợi 2 placeholder ${TOTAL_QTY}/${UOM} STATUS=1 ở DOC_TEMPLATE_FIELD, thấy ' || v_n || ' — dừng');
  END IF;

  -- (2) Đổi mẫu
  UPDATE DOC_TYPE
     SET TEMPLATE_PATH = c_new, UPDATED_BY = c_by, UPDATED_AT = SYSDATE
   WHERE DOC_TYPE_ID = v_tid AND TEMPLATE_PATH = c_old;
  v_u := SQL%ROWCOUNT;

  DBMS_OUTPUT.PUT_LINE('BBGN: placeholder OK (' || v_n || '); DOC_TYPE đổi TEMPLATE_PATH ' || v_u || ' dòng (kỳ vọng 1 lần đầu, 0 khi chạy lại)');

  IF c_dry = 1 THEN
    ROLLBACK;
    DBMS_OUTPUT.PUT_LINE('*** DRY-RUN: đã ROLLBACK, chưa ghi gì. Đặt c_dry := 0 để ghi thật ***');
  ELSE
    COMMIT;
    DBMS_OUTPUT.PUT_LINE('Đã COMMIT. Nhớ PUT /category/api/doc-type/refresh-cache.');
  END IF;
END;
/

-- Kiểm SAU (chạy thật): 1 dòng, TEMPLATE_PATH = category/doc-templates/mauin-bbgn-261216/bbgn-261216.docx (dry-run: vẫn 261210b)
SELECT t.DOC_TYPE_CODE, t.TEMPLATE_PATH, t.UPDATED_BY FROM DOC_TYPE t WHERE t.DOC_TYPE_CODE = 'BBGN';
SELECT f.PLACEHOLDER, f.FIELD_KEY, f.TRANSFORM, f.FORMAT_PATTERN, f.STATUS
  FROM DOC_TEMPLATE_FIELD f JOIN DOC_TYPE t ON t.DOC_TYPE_ID = f.DOC_TYPE_ID
 WHERE t.DOC_TYPE_CODE = 'BBGN' AND f.PLACEHOLDER IN ('${TOTAL_QTY}', '${UOM}')
 ORDER BY f.PLACEHOLDER;
