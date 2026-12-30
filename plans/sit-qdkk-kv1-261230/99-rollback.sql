-- SIT: dọn các quyết định do tao-qd-kiem-ke.sql tạo mà CHƯA có chứng từ nào lập theo. Số đã có chứng từ thì giữ nguyên.
-- CÁCH CHẠY (DBeaver, kết nối SIT): Ctrl+A rồi Ctrl+Enter.
DECLARE
  c_by CONSTANT VARCHAR2(100) := 'thuongtd6-sit-qdkk-kv1-261230';
BEGIN
  FOR q IN (SELECT d.DOC_HEADER_ID FROM DOC_HEADER d WHERE d.CREATED_BY = c_by
               AND NOT EXISTS (SELECT 1 FROM DOC_HEADER h WHERE h.DOC_HEADER_ID <> d.DOC_HEADER_ID
                                  AND h.BRANCH_KEY LIKE d.DOC_HEADER_ID || ':%')
               AND NOT EXISTS (SELECT 1 FROM DOC_ATTR a WHERE a.FIELD_KEY = 'DECISION_NO'
                                  AND TO_CHAR(a.VALUE) = d.DOC_NO)) LOOP
    DELETE FROM DOC_GRID_ATTR        WHERE DOC_HEADER_ID = q.DOC_HEADER_ID;
    DELETE FROM DOC_ATTR             WHERE DOC_HEADER_ID = q.DOC_HEADER_ID;
    DELETE FROM DOC_HEADER_WAREHOUSE WHERE DOC_HEADER_ID = q.DOC_HEADER_ID;
    DELETE FROM DOC_HEADER           WHERE DOC_HEADER_ID = q.DOC_HEADER_ID;
  END LOOP;
  COMMIT;
EXCEPTION
  WHEN OTHERS THEN
    ROLLBACK;
    RAISE;
END;
