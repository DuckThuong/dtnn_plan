-- ROLLBACK T-396: gỡ luật allowFutureDate của LNK (chỉ dòng do T-396 tạo). Kỳ vọng xoá đúng 1 dòng; sau đó refresh-cache.
-- DRY-RUN: v_dry := 1 (mặc định) chỉ đếm; đặt 0 để xoá thật.
DECLARE
  v_dry NUMBER := 1;
  v_cnt NUMBER;
BEGIN
  SELECT COUNT(*) INTO v_cnt FROM DOC_FIELD_RULE r
    JOIN DOC_TYPE_FIELD f ON f.DOC_TYPE_FIELD_ID = r.DOC_TYPE_FIELD_ID
    JOIN DOC_TYPE t ON t.DOC_TYPE_ID = f.DOC_TYPE_ID
   WHERE t.DOC_TYPE_CODE = 'LNK' AND r.RULE_KIND = 'ACTION_POLICY' AND r.CREATED_BY = 'T-396'
     AND r.RULE_PARAM = '{"externalApprovalOptions":{"allowFutureDate":true}}';
  IF v_cnt <> 1 THEN
    RAISE_APPLICATION_ERROR(-20002, 'Kỳ vọng 1 dòng, thấy ' || v_cnt);
  END IF;
  IF v_dry = 1 THEN
    RAISE_APPLICATION_ERROR(-20000, 'DRY-RUN OK: sẽ xoá 1 dòng (chưa ghi)');
  END IF;
  DELETE FROM DOC_FIELD_RULE WHERE DOC_FIELD_RULE_ID IN (
    SELECT r.DOC_FIELD_RULE_ID FROM DOC_FIELD_RULE r
      JOIN DOC_TYPE_FIELD f ON f.DOC_TYPE_FIELD_ID = r.DOC_TYPE_FIELD_ID
      JOIN DOC_TYPE t ON t.DOC_TYPE_ID = f.DOC_TYPE_ID
     WHERE t.DOC_TYPE_CODE = 'LNK' AND r.RULE_KIND = 'ACTION_POLICY' AND r.CREATED_BY = 'T-396'
       AND r.RULE_PARAM = '{"externalApprovalOptions":{"allowFutureDate":true}}');
  COMMIT;
END;
/
