-- UAT — sửa 2 tài khoản chị Lương gửi nhầm (FPT Chat 22/12/2026 16:13–16:14), anh chốt hướng A:
--   GOODS_MGMT_HEAD là của CNBQ_LANHDAO1/2 (không phải KH_LANHDAO1/2)
--   * CNBQ_LANHDAO1/2 -> chức vụ mang GOODS_MGMT_HEAD (910106 "Trưởng phòng KH & Quản lý hàng DT")
--   * KH_LANHDAO1/2   -> trả về chức vụ trước khi chạy 04 (lưu trong tag UPDATED_BY 'sign-role-uat-261222|old=<id>', = 1285)
-- An toàn ở mọi trường hợp, không báo lỗi:
--   - CNBQ chỉ đổi khi có chức vụ STATUS=1 mang GOODS_MGMT_HEAD và tài khoản chưa mang vai đó; giữ nguyên tag cũ
--     (old=1285) để 03-hoan-tac.sql vẫn trả về đúng chức vụ ban đầu.
--   - KH chỉ trả về khi dòng còn tag của script 04 (IAM đã ghi đè thì không đụng).
--   - Chạy lại: 0 dòng.
-- Cách chạy trong DBeaver: Ctrl+A rồi Ctrl+Enter.
DECLARE
    c_tag CONSTANT VARCHAR2(40) := 'sign-role-uat-261222';
BEGIN
    -- CNBQ_LANHDAO1/2 -> GOODS_MGMT_HEAD
    UPDATE sync_user u
       SET u.position_id = (SELECT MAX(p.position_id) KEEP (DENSE_RANK FIRST ORDER BY
                                       CASE WHEN p.code = 'SEED_TP_KHQL' THEN 0 ELSE 1 END, p.position_id)
                              FROM sync_position p WHERE p.status = 1 AND p.sign_role = 'GOODS_MGMT_HEAD'),
           u.updated_by  = CASE WHEN u.updated_by LIKE c_tag || '|old=%' THEN u.updated_by
                                ELSE c_tag || '|old=' || NVL(TO_CHAR(u.position_id), 'null') END,
           u.updated_at  = SYSDATE
     WHERE UPPER(u.username) IN ('CNBQ_LANHDAO1', 'CNBQ_LANHDAO2')
       AND EXISTS (SELECT 1 FROM sync_position p WHERE p.status = 1 AND p.sign_role = 'GOODS_MGMT_HEAD')
       AND NOT EXISTS (SELECT 1 FROM sync_position p
                        WHERE p.position_id = u.position_id AND p.status = 1 AND p.sign_role = 'GOODS_MGMT_HEAD');

    -- KH_LANHDAO1/2 -> chức vụ cũ trong tag
    UPDATE sync_user u
       SET u.position_id = CASE WHEN SUBSTR(u.updated_by, LENGTH(c_tag) + 6) = 'null' THEN NULL
                                ELSE TO_NUMBER(SUBSTR(u.updated_by, LENGTH(c_tag) + 6)) END,
           u.updated_by  = c_tag || '-rollback',
           u.updated_at  = SYSDATE
     WHERE UPPER(u.username) IN ('KH_LANHDAO1', 'KH_LANHDAO2')
       AND u.updated_by LIKE c_tag || '|old=%';
    COMMIT;
END;
