-- UAT — HOÀN TÁC 02-cap-nhat-sign-role-uat.sql (chỉ chạy khi cần trả lại chức vụ cũ)
-- Cách chạy: Ctrl+A rồi Ctrl+Enter.
-- Chỉ trả lại các dòng còn mang tag của script 02. Dòng đã bị IAM sync ghi lại thì không động tới.
-- Chức vụ do script 02 thêm (CREATED_BY = tag) chỉ bị xoá khi không còn tài khoản nào dùng.
DECLARE
    c_tag CONSTANT VARCHAR2(40) := 'sign-role-uat-261222';
BEGIN
    UPDATE sync_user
       SET position_id = CASE WHEN SUBSTR(updated_by, LENGTH(c_tag) + 6) = 'null' THEN NULL
                              ELSE TO_NUMBER(SUBSTR(updated_by, LENGTH(c_tag) + 6)) END,
           updated_by  = c_tag || '-rollback',
           updated_at  = SYSDATE
     WHERE updated_by LIKE c_tag || '|old=%';

    DELETE FROM sync_position p
     WHERE p.created_by = c_tag
       AND NOT EXISTS (SELECT 1 FROM sync_user u WHERE u.position_id = p.position_id);
    COMMIT;
END;
