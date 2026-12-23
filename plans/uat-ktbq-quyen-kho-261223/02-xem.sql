-- UAT — Xem quyền kho + vai ký của 4 tài khoản Phòng KTBQ (chạy trước và sau 01-cap-quyen-chi-cuc.sql). Chỉ đọc.
-- Kỳ vọng sau khi chạy 01: mỗi tài khoản có 1 dòng G12.32.01 · BRANCH · CAN_VIEW=1 · STATUS=1 (dòng G12.32 cũ vẫn giữ).
SELECT u.USERNAME, ps.NAME AS CHUC_VU, ps.SIGN_ROLE,
       w.CODE AS MA_KHO, w.WH_LEVEL, p.CAN_VIEW, p.STATUS, p.CREATED_BY, p.UPDATED_BY
  FROM SYNC_USER u
  LEFT JOIN SYNC_POSITION ps ON ps.POSITION_ID = u.POSITION_ID
  LEFT JOIN WAREHOUSE_PERMISSION p ON p.USER_ID = u.KEYCLOAK_ID
  LEFT JOIN WAREHOUSE w ON w.WAREHOUSE_ID = p.WAREHOUSE_ID
 WHERE LOWER(u.USERNAME) IN ('c1_ktbq_cv1', 'c1_ktbq_cv2', 'c1_ktbq_pp', 'c1_ktbq_tp')
 ORDER BY u.USERNAME, w.CODE;
