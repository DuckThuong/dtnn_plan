-- T-427 / D27: đổi mẫu in Thẻ kiểm kê (CT-THE-KK) sang bản nhãn cột ký 3 "TỔ TRƯỞNG" (trước: "TRƯỞNG BAN KIỂM KÊ").
-- Nguồn: tools/the-kiem-ke-template/the-kiem-ke-261217-to-truong.docx (commit 46d6cb08c); ngoài nhãn này không đổi gì.
-- VÌ SAO PHẢI ĐI CÙNG BPMN: tên userTask của stock-card-approval-v1 là CHỮ NEO đặt khung ký trên PDF. BPMN mới (bước "Tổ trưởng")
--   mà mẫu còn "TRƯỞNG BAN KIỂM KÊ" thì khung ký cấp 3 không tìm thấy neo. DEV đã có BPMN mới từ 17/12 11:05 (version 230).
-- ĐIỀU KIỆN TRƯỚC KHI CHẠY THẬT: đã upload tệp trên thành
--   category/doc-templates/mauin-the-kiem-ke-261217/the-kiem-ke-261217-to-truong.docx (tools/dev-sql-runner/dev-upload.js).
--   Chưa upload mà chạy thì "Xem văn bản" Thẻ kiểm kê lỗi không thấy tệp.
-- MẶC ĐỊNH DRY-RUN (c_dry = 1): ROLLBACK, không ghi. Chạy thật: c_dry = 0 — CHỈ sau khi có OK của anh. Chạy lại an toàn.
-- Thẻ đã trình ký giữ tệp đã chốt. ROLLBACK: update-261217-the-kk-mau-in-to-truong-ROLLBACK.sql
DECLARE
  c_dry CONSTANT PLS_INTEGER := 0;
  c_old CONSTANT VARCHAR2(200) := 'category/doc-templates/mauin-the-kiem-ke-261119/2026/11/19/the-kiem-ke-261119_20261119140715000.docx';
  c_new CONSTANT VARCHAR2(200) := 'category/doc-templates/mauin-the-kiem-ke-261217/the-kiem-ke-261217-to-truong.docx';
  v_u   PLS_INTEGER;
BEGIN
  UPDATE DOC_TYPE
     SET TEMPLATE_PATH = c_new, UPDATED_BY = 'T-427-D27', UPDATED_AT = SYSDATE
   WHERE DOC_TYPE_CODE = 'CT-THE-KK' AND TEMPLATE_PATH = c_old;
  v_u := SQL%ROWCOUNT;
  DBMS_OUTPUT.PUT_LINE('CT-THE-KK: đổi TEMPLATE_PATH ' || v_u || ' dòng (kỳ vọng 1 lần đầu, 0 khi chạy lại)');
  IF v_u > 1 THEN
    RAISE_APPLICATION_ERROR(-20271, 'CT-THE-KK: đổi ' || v_u || ' dòng, kỳ vọng tối đa 1 — dừng');
  END IF;
  IF c_dry = 1 THEN
    ROLLBACK;
    DBMS_OUTPUT.PUT_LINE('*** DRY-RUN: đã ROLLBACK, chưa ghi gì ***');
  ELSE
    COMMIT;
    DBMS_OUTPUT.PUT_LINE('Đã COMMIT');
  END IF;
END;
/

SELECT DOC_TYPE_CODE, TEMPLATE_PATH, UPDATED_BY FROM DOC_TYPE WHERE DOC_TYPE_CODE = 'CT-THE-KK';