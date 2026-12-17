-- T-371 / PM-2543 — ROLLBACK của 05-line-note-giu-khi-doi-cha.sql
-- Tra theo DOC_TYPE_CODE = 'LNK' + GRID_KEY = 'GOODS' + FIELD_KEY = 'LINE_NOTE', chỉ dòng mang nhãn của 05.
-- Trả về: CLEAR_ON_PARENT_CHANGE = 1, UPDATED_BY = 'admin_dtnn', UPDATED_AT = 2026-11-15 21:15:31 (giá trị DEV 16/12).
-- ⚠ SIT: nếu "Kiểm TRƯỚC" của 05 cho UPDATED_BY/UPDATED_AT khác thì sửa 2 giá trị dưới theo kết quả đã chụp.
-- Không dùng SET SERVEROUTPUT / biến ${...}.

DECLARE
  v_n NUMBER;
BEGIN
  UPDATE DOC_TYPE_FIELD f
     SET f.CLEAR_ON_PARENT_CHANGE = 1,
         f.UPDATED_BY = 'admin_dtnn',
         f.UPDATED_AT = TO_DATE('2026-11-15 21:15:31', 'YYYY-MM-DD HH24:MI:SS')
   WHERE f.GRID_KEY = 'GOODS'
     AND f.FIELD_KEY = 'LINE_NOTE'
     AND f.CLEAR_ON_PARENT_CHANGE = 0
     AND f.UPDATED_BY = 'thuongtd6-t371-pm2543-261216'
     AND f.DOC_TYPE_ID IN (SELECT d.DOC_TYPE_ID FROM DOC_TYPE d WHERE d.DOC_TYPE_CODE = 'LNK');
  v_n := SQL%ROWCOUNT;
  IF v_n <> 1 THEN
    ROLLBACK;
    RAISE_APPLICATION_ERROR(-20052, 'PM-2543 rollback: cập nhật ' || v_n || ' dòng (kỳ vọng 1) — đã ROLLBACK');
  END IF;
  COMMIT;
END;
/

SELECT f.DOC_TYPE_FIELD_ID, d.DOC_TYPE_CODE, f.GRID_KEY, f.FIELD_KEY, f.DEPENDS_ON, f.CLEAR_ON_PARENT_CHANGE,
       f.UPDATED_BY, TO_CHAR(f.UPDATED_AT, 'YYYY-MM-DD HH24:MI:SS') AS UPDATED_AT
  FROM DOC_TYPE_FIELD f JOIN DOC_TYPE d ON d.DOC_TYPE_ID = f.DOC_TYPE_ID
 WHERE d.DOC_TYPE_CODE = 'LNK' AND f.GRID_KEY = 'GOODS' AND f.FIELD_KEY = 'LINE_NOTE';
