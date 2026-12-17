-- T-427 / D28 (= V84-Q24, BA-84:49, 102; QA Q24.1): Thẻ kiểm kê sinh số theo Nguyên tắc sinh số, cùng mẫu Thẻ kho.
-- Đặt DOC_TYPE(CT-THE-KK).NUMBERING_RULE = '{MaChungTu}/{So}/{ChiCuc}' (đang NULL; CT-THE-NK đã có đúng mẫu này).
-- KHÔNG seed DOC_NO_COUNTER: bộ cấp số dùng chung tự tạo dòng đếm (MERGE) ở lần cấp đầu; số mới khác dạng số cũ
-- (TKK-<năm>/<số>) nên không trùng CARD_NO của thẻ cũ. Thẻ cũ GIỮ số (script không đụng STOCK_CARD).
-- Chạy lại được. MẶC ĐỊNH DRY-RUN (c_dry = 1): chỉ in việc sẽ làm, KHÔNG ghi.
-- Muốn chạy thật: đổi c_dry thành 0 — CHỈ sau khi có OK của anh.
-- ROLLBACK: update-261217-the-kk-numbering-rule-ROLLBACK.sql

SET SERVEROUTPUT ON
DECLARE
  c_dry  CONSTANT PLS_INTEGER := 0;   -- 1 = dry-run, 0 = chạy thật
  c_rule CONSTANT VARCHAR2(100) := '{MaChungTu}/{So}/{ChiCuc}';
  v_cnt  PLS_INTEGER;
  v_old  DOC_TYPE.NUMBERING_RULE%TYPE;
BEGIN
  SELECT COUNT(*) INTO v_cnt FROM DOC_TYPE WHERE DOC_TYPE_CODE = 'CT-THE-KK';
  IF v_cnt = 0 THEN
    DBMS_OUTPUT.PUT_LINE('Không có DOC_TYPE CT-THE-KK — dừng, không ghi');
    RETURN;
  END IF;
  SELECT NUMBERING_RULE INTO v_old FROM DOC_TYPE WHERE DOC_TYPE_CODE = 'CT-THE-KK';
  DBMS_OUTPUT.PUT_LINE('CT-THE-KK NUMBERING_RULE hiện tại: ' || NVL(v_old, '<NULL>'));
  IF v_old = c_rule THEN
    DBMS_OUTPUT.PUT_LINE('Đã đúng nguyên tắc — bỏ qua');
  ELSIF v_old IS NOT NULL THEN
    DBMS_OUTPUT.PUT_LINE('Đang có nguyên tắc KHÁC (do người cấu hình) — KHÔNG ghi đè, kiểm tay');
  ELSIF c_dry = 1 THEN
    DBMS_OUTPUT.PUT_LINE('[DRY-RUN] sẽ chạy: UPDATE DOC_TYPE SET NUMBERING_RULE = ''' || c_rule || ''' WHERE DOC_TYPE_CODE = ''CT-THE-KK''');
  ELSE
    UPDATE DOC_TYPE SET NUMBERING_RULE = c_rule, UPDATED_BY = 'T-427-D28', UPDATED_AT = SYSDATE
     WHERE DOC_TYPE_CODE = 'CT-THE-KK' AND NUMBERING_RULE IS NULL;
    DBMS_OUTPUT.PUT_LINE('Đã đặt nguyên tắc cho CT-THE-KK: ' || SQL%ROWCOUNT || ' dòng');
    COMMIT;
  END IF;
END;
/

-- Kiểm (mong đợi 2 dòng cùng '{MaChungTu}/{So}/{ChiCuc}' sau khi chạy thật)
SELECT DOC_TYPE_CODE, SYMBOL, NUMBERING_RULE FROM DOC_TYPE WHERE DOC_TYPE_CODE IN ('CT-THE-NK', 'CT-THE-KK');