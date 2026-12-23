-- UAT — gán vai ký (SIGN_ROLE) cho tài khoản test theo ảnh chị Lương gửi 22/12/2026
-- BƯỚC 1: chỉ đọc. Chạy trước 02-cap-nhat-sign-role-uat.sql, lưu kết quả lại để đối chiếu.
--
-- SIGN_ROLE KHÔNG nằm trên tài khoản: hệ thống lấy theo SYNC_USER.POSITION_ID -> SYNC_POSITION.SIGN_ROLE
-- (view V_WH_SIGNER, DocFieldOptionServiceHelpers, RoleScopeDao...). Script đổi chức vụ (POSITION_ID) của từng
-- tài khoản sang một chức vụ đã mang đúng vai. KHÔNG sửa SIGN_ROLE của chức vụ, vì trên SIT 15/17 tài khoản c1_*
-- dùng chung chức vụ 1285 "Tổ trưởng chuyên môn": sửa chức vụ thì cả nhóm nhận cùng một vai.
--
-- Cột cần xem:
--   N_USER  = 1 là đúng. 0 = UAT chưa có tài khoản, >1 = trùng tên (khác hoa/thường).
--   TGT_POS = chức vụ đích. NULL = DB chưa có chức vụ STATUS=1 nào mang vai đó. Với KEEPER / PRESERV_TECH thì
--             script 02 tự thêm chức vụ 910101 / 910102. Vai khác mà NULL thì script 02 sẽ dừng.
--   ACTION  = SKIP nếu chức vụ hiện tại đã mang đúng vai.

WITH m AS (
    -- Ảnh 1 (14:55) Ban QLHDT: Trưởng ban, Phó trưởng ban 1 -> DEPT_LEADER
    -- (đã đổi 22/12 16:14: chị Lương gửi nhầm, CNBQ_LANHDAO1/2 mang GOODS_MGMT_HEAD thay KH_LANHDAO1/2)
    SELECT 'CNBQ_LANHDAO1' uname, 'GOODS_MGMT_HEAD' role, 'SEED_TP_KHQL' pref FROM dual UNION ALL
    SELECT 'CNBQ_LANHDAO2', 'GOODS_MGMT_HEAD', 'SEED_TP_KHQL' FROM dual UNION ALL
    -- 23/12: cùng vai với CNBQ_LANHDAO1/2
    SELECT 'C1_QLH_TP', 'GOODS_MGMT_HEAD', 'SEED_TP_KHQL' FROM dual UNION ALL
    SELECT 'C1_QLH_PP', 'GOODS_MGMT_HEAD', 'SEED_TP_KHQL' FROM dual UNION ALL
    -- Ảnh 2 (14:58) Chi cục 1: Chi cục trưởng, Phó CCT 1, Phó CCT 2 -> BRANCH_LEADER
    SELECT 'C1_LANHDAO1', 'BRANCH_LEADER', 'CCT' FROM dual UNION ALL
    SELECT 'C1_LANHDAO2', 'BRANCH_LEADER', 'CCT' FROM dual UNION ALL
    SELECT 'C1_LANHDAO3', 'BRANCH_LEADER', 'CCT' FROM dual UNION ALL
    -- Tin nhắn 15:37 Điểm kho 1: Trưởng điểm kho, Thủ kho, Kỹ thuật viên / kỹ thuật bảo quản
    SELECT 'C1_TDK1', 'SITE_HEAD', 'TDK' FROM dual UNION ALL
    SELECT 'C1_TDK1_TK1', 'KEEPER', 'SEED_TK' FROM dual UNION ALL
    SELECT 'C1_TDK1_TK2', 'KEEPER', 'SEED_TK' FROM dual UNION ALL
    SELECT 'C1_TDK1_KTV', 'PRESERV_TECH', 'SEED_KTV' FROM dual UNION ALL
    -- Tin nhắn 16:02-16:05
    SELECT 'C1_KTBQ_TP', 'QUALITY_HEAD', 'SEED_TP_KTBQ' FROM dual UNION ALL
    SELECT 'C1_KTBQ_PP', 'QUALITY_HEAD', 'SEED_TP_KTBQ' FROM dual UNION ALL
    SELECT 'C1_TCKT_TP', 'CHIEF_ACCOUNTANT', 'SEED_KTT' FROM dual UNION ALL
    SELECT 'C1_TCKT_PP', 'ADMIN_FIN_HEAD', 'SEED_TP_TCKT' FROM dual UNION ALL
    -- KH_LANHDAO1/2: 02 trả về chức vụ cũ (WANT_ROLE để trống, chỉ để xem)
    SELECT 'KH_LANHDAO1', NULL, NULL FROM dual UNION ALL
    SELECT 'KH_LANHDAO2', NULL, NULL FROM dual
), mt AS (
    SELECT m.*,
           (SELECT MAX(p.position_id) KEEP (DENSE_RANK FIRST ORDER BY
                       CASE WHEN p.code = m.pref THEN 0 ELSE 1 END,
                       CASE WHEN p.created_by = 'QLCB_SYNC' THEN 0 ELSE 1 END,
                       p.position_id)
              FROM sync_position p
             WHERE p.status = 1 AND p.sign_role = m.role) AS tgt_pos
      FROM m
)
SELECT m.uname,
       m.role                                                     AS want_role,
       (SELECT COUNT(*) FROM sync_user x WHERE UPPER(x.username) = m.uname) AS n_user,
       u.user_id,
       u.username,
       u.status                                                   AS user_status,
       u.position_id                                              AS cur_pos,
       cp.name                                                    AS cur_pos_name,
       cp.sign_role                                               AS cur_role,
       t.position_id                                              AS tgt_pos,
       t.code                                                     AS tgt_code,
       t.name                                                     AS tgt_name,
       CASE WHEN cp.sign_role = m.role AND cp.status = 1 THEN 'SKIP' ELSE 'UPDATE' END AS action,
       u.updated_by,
       u.updated_at
  FROM mt m
  LEFT JOIN sync_user u      ON UPPER(u.username) = m.uname
  LEFT JOIN sync_position cp ON cp.position_id = u.position_id
  LEFT JOIN sync_position t  ON t.position_id = m.tgt_pos
 ORDER BY m.uname
