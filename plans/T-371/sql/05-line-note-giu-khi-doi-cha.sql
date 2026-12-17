-- T-371 / PM-2543 — LNK: "Ghi chú" dòng hàng (GOODS.LINE_NOTE) không bị xoá trắng khi đổi Số HĐ / Kho / QĐ
-- ⚠ GHI CẤU HÌNH. LEAD chạy (DEV trước; SIT khi anh OK). Rollback: 95-rollback-line-note.sql
-- Tra theo DOC_TYPE_CODE = 'LNK' + GRID_KEY = 'GOODS' + FIELD_KEY = 'LINE_NOTE' (không dùng id — DEV là 32262).
--
-- Nguyên nhân: cột LNK GOODS.LINE_NOTE (INPUT, không nguồn) khai DEPENDS_ON = 'CONTRACT_NO,GOODS_ID'
--   + CLEAR_ON_PARENT_CHANGE = 1 ⇒ FE engine xoá ô Ghi chú:
--   - đổi Số HĐ  → onHeaderChangedForGrids → refreshHeaderDependentCol → clearColInAllRows(LINE_NOTE)
--   - GOODS_ID bị xoá/điền lại (đổi HĐ/Kho/QĐ) → cascadeRow → resetRowCol(LINE_NOTE)
--   Mức 2 không đỡ được đường resetRowCol (chỉ chừa 0 và 4) ⇒ dùng 0 = giữ.
-- Sửa: CLEAR_ON_PARENT_CHANGE 1 → 0, GIỮ nguyên DEPENDS_ON.
-- Hệ quả: đổi HĐ mà dòng đổi sang mặt hàng khác thì Ghi chú cũ VẪN GIỮ (người dùng tự sửa nếu cần).
-- Trước sửa (DEV 16/12): CLEAR_ON_PARENT_CHANGE = 1, UPDATED_BY = 'admin_dtnn', UPDATED_AT = 2026-11-15 21:15:31.
--   ⇒ CHỤP kết quả "Kiểm TRƯỚC" để rollback đúng UPDATED_* (nhất là SIT).
-- Tự chặn (không ghi) khi số dòng cập nhật khác 1.
-- Không dùng SET SERVEROUTPUT / biến ${...} (chạy được trong DBeaver).

-- Kiểm TRƯỚC (chỉ đọc) — kỳ vọng ĐÚNG 1 dòng, CLEAR_ON_PARENT_CHANGE = 1
SELECT f.DOC_TYPE_FIELD_ID, d.DOC_TYPE_CODE, f.GRID_KEY, f.FIELD_KEY, f.WIDGET, f.DEPENDS_ON, f.CLEAR_ON_PARENT_CHANGE,
       f.STATUS, f.UPDATED_BY, TO_CHAR(f.UPDATED_AT, 'YYYY-MM-DD HH24:MI:SS') AS UPDATED_AT
  FROM DOC_TYPE_FIELD f JOIN DOC_TYPE d ON d.DOC_TYPE_ID = f.DOC_TYPE_ID
 WHERE d.DOC_TYPE_CODE = 'LNK' AND f.GRID_KEY = 'GOODS' AND f.FIELD_KEY = 'LINE_NOTE';

DECLARE
  v_n NUMBER;
BEGIN
  UPDATE DOC_TYPE_FIELD f
     SET f.CLEAR_ON_PARENT_CHANGE = 0,
         f.UPDATED_BY = 'thuongtd6-t371-pm2543-261216',
         f.UPDATED_AT = SYSDATE
   WHERE f.GRID_KEY = 'GOODS'
     AND f.FIELD_KEY = 'LINE_NOTE'
     AND f.CLEAR_ON_PARENT_CHANGE = 1
     AND f.DOC_TYPE_ID IN (SELECT d.DOC_TYPE_ID FROM DOC_TYPE d WHERE d.DOC_TYPE_CODE = 'LNK');
  v_n := SQL%ROWCOUNT;
  IF v_n <> 1 THEN
    ROLLBACK;
    RAISE_APPLICATION_ERROR(-20051, 'PM-2543: cập nhật ' || v_n || ' dòng (kỳ vọng 1) — đã ROLLBACK, kiểm lại LNK GOODS.LINE_NOTE');
  END IF;
  COMMIT;
END;
/

-- Kiểm SAU (chỉ đọc) — kỳ vọng CLEAR_ON_PARENT_CHANGE = 0, DEPENDS_ON giữ 'CONTRACT_NO,GOODS_ID', UPDATED_BY = nhãn
SELECT f.DOC_TYPE_FIELD_ID, d.DOC_TYPE_CODE, f.GRID_KEY, f.FIELD_KEY, f.DEPENDS_ON, f.CLEAR_ON_PARENT_CHANGE,
       f.UPDATED_BY, TO_CHAR(f.UPDATED_AT, 'YYYY-MM-DD HH24:MI:SS') AS UPDATED_AT
  FROM DOC_TYPE_FIELD f JOIN DOC_TYPE d ON d.DOC_TYPE_ID = f.DOC_TYPE_ID
 WHERE d.DOC_TYPE_CODE = 'LNK' AND f.GRID_KEY = 'GOODS' AND f.FIELD_KEY = 'LINE_NOTE';
