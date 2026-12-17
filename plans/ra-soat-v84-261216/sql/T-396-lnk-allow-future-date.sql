-- T-396 (V84-Q02): LNK ký ngoài cho nhập Ngày phê duyệt sau hôm nay (cận trên = Có giá trị đến hết ngày, luật 10817 đã có).
-- Thêm 1 luật ACTION_POLICY {"externalApprovalOptions":{"allowFutureDate":true}} lên ô DOC_NO của LNK (cùng ô với luật 10820).
-- BKCH / PNK KHÔNG đụng. Sau khi chạy: gọi refresh-cache cấu hình loại chứng từ (hoặc chờ TTL).
-- DRY-RUN: đổi v_dry := 1 (mặc định) => chỉ đếm, không ghi; đặt v_dry := 0 để ghi thật. Kỳ vọng thêm đúng 1 dòng.
DECLARE
  v_dry   NUMBER := 1;
  v_field NUMBER;
  v_exist NUMBER;
BEGIN
  SELECT f.DOC_TYPE_FIELD_ID INTO v_field
    FROM DOC_TYPE_FIELD f JOIN DOC_TYPE t ON t.DOC_TYPE_ID = f.DOC_TYPE_ID
   WHERE t.DOC_TYPE_CODE = 'LNK' AND f.FIELD_KEY = 'DOC_NO';

  SELECT COUNT(*) INTO v_exist FROM DOC_FIELD_RULE
   WHERE DOC_TYPE_FIELD_ID = v_field AND RULE_KIND = 'ACTION_POLICY'
     AND RULE_PARAM LIKE '%externalApprovalOptions%allowFutureDate%';

  IF v_exist > 0 THEN
    RAISE_APPLICATION_ERROR(-20001, 'LNK đã có luật allowFutureDate - không thêm lần 2');
  END IF;

  IF v_dry = 1 THEN
    RAISE_APPLICATION_ERROR(-20000, 'DRY-RUN OK: sẽ thêm 1 luật ACTION_POLICY cho DOC_TYPE_FIELD_ID=' || v_field || ' (chưa ghi)');
  END IF;

  INSERT INTO DOC_FIELD_RULE (DOC_FIELD_RULE_ID, DOC_TYPE_FIELD_ID, RULE_KIND, RULE_PARAM, APPLY_WHEN, MSG_KEY,
                              SEVERITY, SORT_ORDER, STATUS, CREATED_BY, CREATED_AT)
  VALUES (SEQ_DOC_FIELD_RULE.NEXTVAL, v_field, 'ACTION_POLICY',
          '{"externalApprovalOptions":{"allowFutureDate":true}}', 'DIRECTION = ''IMPORT''', ' ',
          'ERROR', 20, 1, 'T-396', SYSDATE);
  COMMIT;
END;
/
