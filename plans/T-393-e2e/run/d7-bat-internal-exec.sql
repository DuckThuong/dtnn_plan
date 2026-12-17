-- T-426 / T-422-B / D7 (= V84-Q13, luật 77 R07): TẠM BẬT ký TRONG hệ thống (INTERNAL) cho BBXNKL trên DEV để kiểm E2E.
-- Chốt chat 17/12/2026 09:10 ("1 2 3 4 OK", mục 4): kiểm xong TẮT LẠI NGAY bằng d7-bat-internal-ROLLBACK.sql.
-- Làm gì (cả hai chỉ cho BBXNKL, DOC_TYPE_ID 306):
--   (1) DOC_TYPE.SIGN_SUBMIT_MODES: 'EXTERNAL' -> 'INTERNAL,EXTERNAL' (định dạng hợp lệ theo CK_DOC_TYPE_4; cùng định dạng các loại khác).
--   (2) DOC_FIELD_RULE 10448 (ACTION_POLICY, DOC_TYPE_FIELD 5482 = ô DOC_NO của BBXNKL):
--       RULE_PARAM {"approvalMethods":["EXTERNAL"]} -> {"approvalMethods":["REMOTE","EXTERNAL"]}.
--       LÝ DO: BE (DocApprovalMethodService.compute) quyết định hình thức Gửi duyệt theo ACTION_POLICY.approvalMethods,
--       KHÔNG đọc DOC_TYPE.SIGN_SUBMIT_MODES — chỉ đổi cột (1) thì INTERNAL không xuất hiện. REMOTE = ký qua ITG_ENDPOINT SIGN_PDF
--       (DEV: ACTIVE = 1; SIGN_SIM ACTIVE = 0 nên không dùng SIM).
-- KHÔNG đụng: các luật 13801 signerKeepOwnSteps, 10906 signCreatorBlock…, không bật creatorCannotDecide, dữ liệu chứng từ.
-- Guard: chỉ UPDATE khi giá trị hiện tại đúng giá trị cũ; mỗi UPDATE phải đúng 1 dòng, khác 1 thì RAISE (và ROLLBACK cả khối).
-- MÃ DRY-RUN: c_dry := 1 (MẶC ĐỊNH) = chỉ in kết quả + ROLLBACK, không ghi gì; c_dry := 0 = ghi thật + COMMIT.
-- Sau khi chạy thật: PUT /category/api/doc-type/refresh-cache. KHÔNG chạy trên SIT.
-- ROLLBACK: d7-bat-internal-ROLLBACK.sql
-- Giá trị trước khi bật (DEV, SELECT 17/12/2026): DOC_TYPE 306 SIGN_SUBMIT_MODES='EXTERNAL', UPDATED_BY='tuyenhd-signer-keep-own-261204',
--   UPDATED_AT=2026-12-04 09:13:00; DOC_FIELD_RULE 10448 RULE_PARAM={"approvalMethods":["EXTERNAL"]}, UPDATED_BY/AT = NULL.

DECLARE
  c_dry       CONSTANT NUMBER := 0;
  c_by        CONSTANT VARCHAR2(100) := 'd7-bbxnkl-bat-internal-261217';
  c_code      CONSTANT VARCHAR2(50)  := 'BBXNKL';
  c_rule_id   CONSTANT NUMBER := 10448;
  c_modes_old CONSTANT VARCHAR2(30) := 'EXTERNAL';
  c_modes_new CONSTANT VARCHAR2(30) := 'INTERNAL,EXTERNAL';
  c_param_old CONSTANT VARCHAR2(2000) := '{"approvalMethods":["EXTERNAL"]}';
  c_param_new CONSTANT VARCHAR2(2000) := '{"approvalMethods":["REMOTE","EXTERNAL"]}';
  v_n NUMBER;
BEGIN
  -- (1) DOC_TYPE.SIGN_SUBMIT_MODES
  UPDATE DOC_TYPE
     SET SIGN_SUBMIT_MODES = c_modes_new, UPDATED_BY = c_by, UPDATED_AT = SYSDATE
   WHERE DOC_TYPE_CODE = c_code AND SIGN_SUBMIT_MODES = c_modes_old;
  v_n := SQL%ROWCOUNT;
  DBMS_OUTPUT.PUT_LINE('DOC_TYPE ' || c_code || ': bật INTERNAL ' || v_n || ' dòng (kỳ vọng 1)');
  IF v_n <> 1 THEN
    RAISE_APPLICATION_ERROR(-20701, 'DOC_TYPE ' || c_code || ': mong đợi SIGN_SUBMIT_MODES = ''' || c_modes_old
      || ''' đúng 1 dòng, cập nhật ' || v_n || ' — dừng (có thể đã bật rồi hoặc có người đổi)');
  END IF;

  -- (2) ACTION_POLICY 10448 (DOC_FIELD_RULE)
  UPDATE DOC_FIELD_RULE
     SET RULE_PARAM = c_param_new, UPDATED_BY = c_by, UPDATED_AT = SYSDATE
   WHERE DOC_FIELD_RULE_ID = c_rule_id AND RULE_KIND = 'ACTION_POLICY' AND STATUS = 1
     AND RULE_PARAM = c_param_old;
  v_n := SQL%ROWCOUNT;
  DBMS_OUTPUT.PUT_LINE('DOC_FIELD_RULE ' || c_rule_id || ': đổi approvalMethods ' || v_n || ' dòng (kỳ vọng 1)');
  IF v_n <> 1 THEN
    RAISE_APPLICATION_ERROR(-20702, 'DOC_FIELD_RULE ' || c_rule_id || ': mong đợi RULE_PARAM = ' || c_param_old
      || ' đúng 1 dòng, cập nhật ' || v_n || ' — dừng');
  END IF;

  IF c_dry = 1 THEN
    ROLLBACK;
    DBMS_OUTPUT.PUT_LINE('*** DRY-RUN: đã ROLLBACK, chưa ghi gì. Đặt c_dry := 0 để ghi thật ***');
  ELSE
    COMMIT;
    DBMS_OUTPUT.PUT_LINE('Đã COMMIT. Nhớ PUT /category/api/doc-type/refresh-cache. KIỂM XONG PHẢI CHẠY ROLLBACK NGAY.');
  END IF;
END;
/

-- Kiểm SAU (chạy thật): SIGN_SUBMIT_MODES = 'INTERNAL,EXTERNAL', UPDATED_BY = c_by; RULE_PARAM = {"approvalMethods":["REMOTE","EXTERNAL"]}
-- (dry-run: vẫn là 'EXTERNAL' / {"approvalMethods":["EXTERNAL"]})
SELECT DOC_TYPE_CODE, SIGN_SUBMIT_MODES, UPDATED_BY, TO_CHAR(UPDATED_AT, 'YYYY-MM-DD HH24:MI:SS') AS UPDATED_AT
  FROM DOC_TYPE WHERE DOC_TYPE_CODE = 'BBXNKL';
SELECT DOC_FIELD_RULE_ID, RULE_PARAM, STATUS, UPDATED_BY, TO_CHAR(UPDATED_AT, 'YYYY-MM-DD HH24:MI:SS') AS UPDATED_AT
  FROM DOC_FIELD_RULE WHERE DOC_FIELD_RULE_ID = 10448;
