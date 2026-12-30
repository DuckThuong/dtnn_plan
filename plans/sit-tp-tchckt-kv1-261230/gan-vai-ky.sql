-- SIT: gán vai ký "Trưởng phòng TC, HC & KT" (ADMIN_FIN_HEAD) cho tài khoản có sẵn c1_tchc_tp, Chi cục KV I.
-- Lý do: ô người ký số 3 của Biên bản kiểm kê ở Chi cục KV I trống ("Không có dữ liệu") vì chưa ai ở đây mang vai này.
-- Tài khoản đã có quyền Xem Chi cục KV I nên chỉ đổi chức vụ. Chức vụ cũ ghi vào UPDATED_BY '<nhãn>#pos=<id cũ>' để hoàn tác.
-- Lưu ý: IAM đồng bộ lại tài khoản này thì chức vụ bị ghi đè, khi đó chạy lại file này.
-- CÁCH CHẠY (DBeaver, kết nối SIT): Ctrl+A rồi Ctrl+Enter. KHÔNG dùng Alt+X. Chạy lại vô hại. Lỗi thì ROLLBACK hết. Hoàn tác: 99-rollback.sql.
DECLARE
  c_user CONSTANT VARCHAR2(50) := 'c1_tchc_tp';
  c_tag  CONSTANT VARCHAR2(60) := 'thuongtd6-sit-tchckt-kv1-261230';
  v_pos  NUMBER;
  v_old  NUMBER;
  v_wh   NUMBER;
  v_n    NUMBER;
BEGIN
  SELECT MAX(POSITION_ID), COUNT(*) INTO v_pos, v_n FROM SYNC_POSITION
   WHERE CODE = 'SIT10_ADMIN_FIN_HEAD' AND SIGN_ROLE = 'ADMIN_FIN_HEAD' AND STATUS = 1;
  IF v_n <> 1 THEN RAISE_APPLICATION_ERROR(-20001, 'Chức vụ SIT10_ADMIN_FIN_HEAD: thấy ' || v_n || ' bản, cần 1'); END IF;
  SELECT MAX(POSITION_ID), COUNT(*) INTO v_old, v_n FROM SYNC_USER WHERE USERNAME = c_user AND STATUS = 1;
  IF v_n <> 1 THEN RAISE_APPLICATION_ERROR(-20002, 'Tài khoản ' || c_user || ': thấy ' || v_n || ' bản, cần 1'); END IF;
  UPDATE SYNC_USER SET POSITION_ID = v_pos, UPDATED_BY = c_tag || '#pos=' || v_old, UPDATED_AT = SYSDATE
   WHERE USERNAME = c_user AND STATUS = 1 AND NVL(POSITION_ID, -1) <> v_pos;
  SELECT MAX(WAREHOUSE_ID) INTO v_wh FROM WAREHOUSE WHERE CODE = 'DK-HN-01' AND STATUS = 1;
  SELECT COUNT(*) INTO v_n FROM V_WH_SIGNER WHERE LEAF_ID = v_wh AND SIGN_ROLE = 'ADMIN_FIN_HEAD' AND USERNAME = c_user;
  IF v_n = 0 THEN RAISE_APPLICATION_ERROR(-20003, c_user || ' chưa hiện trong danh sách người ký ở Điểm kho Phúc Lý'); END IF;
  COMMIT;
EXCEPTION
  WHEN OTHERS THEN
    ROLLBACK;
    RAISE;
END;
