-- ROLLBACK của d7-bat-internal.sql (T-426 / T-422-B / D7): đưa BBXNKL về ký NGOÀI hệ thống (EXTERNAL) như trước khi kiểm.
-- Làm gì:
--   (1) DOC_TYPE 'BBXNKL': SIGN_SUBMIT_MODES 'INTERNAL,EXTERNAL' -> 'EXTERNAL'; trả UPDATED_BY/AT về giá trị trước
--       ('tuyenhd-signer-keep-own-261204', 2026-12-04 09:13:00).
--   (2) DOC_FIELD_RULE 10448: RULE_PARAM {"approvalMethods":["REMOTE","EXTERNAL"]} -> {"approvalMethods":["EXTERNAL"]};
--       trả UPDATED_BY/AT về NULL (trước đó chưa từng sửa).
-- Guard: chỉ UPDATE dòng đang ở giá trị đã bật VÀ còn UPDATED_BY của script bật; mỗi UPDATE phải đúng 1 dòng, khác 1 thì RAISE.
-- MÃ DRY-RUN: c_dry := 1 (MẶC ĐỊNH) = chỉ báo số dòng + ROLLBACK; c_dry := 0 = ghi thật + COMMIT.
-- Sau khi chạy thật: PUT /category/api/doc-type/refresh-cache, rồi SELECT xác nhận SIGN_SUBMIT_MODES = 'EXTERNAL'.

DECLARE
  c_dry         CONSTANT NUMBER := 1;
  c_by          CONSTANT VARCHAR2(100) := 'd7-bbxnkl-bat-internal-261217';
  c_by_old      CONSTANT VARCHAR2(100) := 'tuyenhd-signer-keep-own-261204';
  c_at_old      CONSTANT DATE := TO_DATE('2026-12-04 09:13:00', 'YYYY-MM-DD HH24:MI:SS');
  c_code        CONSTANT VARCHAR2(50)  := 'BBXNKL';
  c_rule_id     CONSTANT NUMBER := 10448;
  c_modes_old   CONSTANT VARCHAR2(30) := 'EXTERNAL';
  c_modes_new   CONSTANT VARCHAR2(30) := 'INTERNAL,EXTERNAL';
  c_param_old   CONSTANT VARCHAR2(2000) := '{"approvalMethods":["EXTERNAL"]}';
  c_param_new   CONSTANT VARCHAR2(2000) := '{"approvalMethods":["REMOTE","EXTERNAL"]}';
  v_n NUMBER;
BEGIN
  -- (1) DOC_TYPE.SIGN_SUBMIT_MODES về EXTERNAL
  UPDATE DOC_TYPE
     SET SIGN_SUBMIT_MODES = c_modes_old, UPDATED_BY = c_by_old, UPDATED_AT = c_at_old
   WHERE DOC_TYPE_CODE = c_code AND SIGN_SUBMIT_MODES = c_modes_new AND UPDATED_BY = c_by;
  v_n := SQL%ROWCOUNT;
  DBMS_OUTPUT.PUT_LINE('DOC_TYPE ' || c_code || ': hoàn nguyên ' || v_n || ' dòng (kỳ vọng 1)');
  IF v_n <> 1 THEN
    RAISE_APPLICATION_ERROR(-20711, 'DOC_TYPE ' || c_code || ': mong đợi SIGN_SUBMIT_MODES = ''' || c_modes_new
      || ''' do ' || c_by || ' đúng 1 dòng, cập nhật ' || v_n || ' — dừng');
  END IF;

  -- (2) ACTION_POLICY 10448 về {"approvalMethods":["EXTERNAL"]}
  UPDATE DOC_FIELD_RULE
     SET RULE_PARAM = c_param_old, UPDATED_BY = NULL, UPDATED_AT = NULL
   WHERE DOC_FIELD_RULE_ID = c_rule_id AND RULE_KIND = 'ACTION_POLICY' AND STATUS = 1
     AND RULE_PARAM = c_param_new AND UPDATED_BY = c_by;
  v_n := SQL%ROWCOUNT;
  DBMS_OUTPUT.PUT_LINE('DOC_FIELD_RULE ' || c_rule_id || ': hoàn nguyên ' || v_n || ' dòng (kỳ vọng 1)');
  IF v_n <> 1 THEN
    RAISE_APPLICATION_ERROR(-20712, 'DOC_FIELD_RULE ' || c_rule_id || ': mong đợi RULE_PARAM = ' || c_param_new
      || ' do ' || c_by || ' đúng 1 dòng, cập nhật ' || v_n || ' — dừng');
  END IF;

  IF c_dry = 1 THEN
    ROLLBACK;
    DBMS_OUTPUT.PUT_LINE('*** DRY-RUN: đã ROLLBACK. Đặt c_dry := 0 để ghi thật ***');
  ELSE
    COMMIT;
    DBMS_OUTPUT.PUT_LINE('Đã COMMIT. Nhớ PUT /category/api/doc-type/refresh-cache.');
  END IF;
END;
/

-- Kiểm (chạy thật): SIGN_SUBMIT_MODES = 'EXTERNAL', UPDATED_BY = tuyenhd-signer-keep-own-261204, 2026-12-04 09:13:00;
-- RULE_PARAM = {"approvalMethods":["EXTERNAL"]}, UPDATED_BY/AT = NULL
SELECT DOC_TYPE_CODE, SIGN_SUBMIT_MODES, UPDATED_BY, TO_CHAR(UPDATED_AT, 'YYYY-MM-DD HH24:MI:SS') AS UPDATED_AT
  FROM DOC_TYPE WHERE DOC_TYPE_CODE = 'BBXNKL';
SELECT DOC_FIELD_RULE_ID, RULE_PARAM, STATUS, UPDATED_BY, TO_CHAR(UPDATED_AT, 'YYYY-MM-DD HH24:MI:SS') AS UPDATED_AT
  FROM DOC_FIELD_RULE WHERE DOC_FIELD_RULE_ID = 10448;
