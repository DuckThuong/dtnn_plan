-- UAT — gán vai ký (SIGN_ROLE) cho tài khoản test theo ảnh chị Lương gửi 22/12/2026
-- BƯỚC 2: ghi. Cách chạy trong DBeaver: Ctrl+A rồi Ctrl+Enter (KHÔNG dùng Alt+X: DBeaver có thể cắt khối ở END IF).
--
-- Cách làm: đổi SYNC_USER.POSITION_ID của từng tài khoản sang chức vụ STATUS=1 đang mang đúng SIGN_ROLE.
-- Chức vụ đích được tìm theo SIGN_ROLE, ưu tiên mã chức vụ QLCB (CT/PCT/CCTKV/PCCTKV), không dùng ID cứng,
-- nên chạy được trên UAT dù ID khác SIT.
--
-- An toàn:
--   * Kiểm tra hết trước khi ghi. Thiếu tài khoản, trùng tên hoặc thiếu chức vụ đích thì báo ORA-20001,
--     liệt kê đủ lỗi và KHÔNG ghi dòng nào.
--   * Chạy lại không sao: tài khoản đã có chức vụ mang đúng vai thì bỏ qua.
--   * Hoàn tác: UPDATED_BY = 'sign-role-uat-261222|old=<POSITION_ID cũ>', chạy 03-hoan-tac.sql.
--   * DB chưa có chức vụ mang KEEPER / PRESERV_TECH thì thêm 2 chức vụ 910101 SEED_TK, 910102 SEED_KTV
--     (CREATED_BY = tag, 03 xoá lại). Lỗi ở bước kiểm tra thì phần thêm này cũng bị huỷ theo cả khối.
--
-- Lưu ý: nếu IAM gửi lại bản tin của tài khoản (có mã chức vụ), IamUserSyncWriter sẽ ghi đè POSITION_ID.
-- Gặp trường hợp đó thì chạy lại script này.
DECLARE
    c_tag          CONSTANT VARCHAR2(40) := 'sign-role-uat-261222';
    -- Phó Chi cục trưởng: ảnh 2 khoanh Phó CCT 1, 2 chung với BRANCH_LEADER nên để mặc định BRANCH_LEADER.
    -- Hệ thống đang map Phó CCT -> DEPUTY_BRANCH_LEADER (AP_DOMAIN QLCB_POSITION_SIGN_ROLE). Bước chỉ nhận
    -- DEPUTY_BRANCH_LEADER (Thẻ kho, CLKK) sẽ không thấy tài khoản mang BRANCH_LEADER. Nếu cần các bước đó,
    -- đổi dòng dưới thành 'DEPUTY_BRANCH_LEADER'.
    c_pho_cct_role CONSTANT VARCHAR2(30) := 'BRANCH_LEADER';

    TYPE t_map IS RECORD (uname VARCHAR2(100), role VARCHAR2(30), pref VARCHAR2(30));
    TYPE t_maps IS TABLE OF t_map INDEX BY PLS_INTEGER;
    TYPE t_nums IS TABLE OF NUMBER INDEX BY PLS_INTEGER;
    v_map   t_maps;
    v_uid   t_nums;
    v_cur   t_nums;
    v_tgt   t_nums;
    v_skip  t_nums;
    v_n     PLS_INTEGER := 0;
    v_err   VARCHAR2(4000);
    v_cnt   NUMBER;
    v_role  VARCHAR2(30);
    v_pref  VARCHAR2(30);
    v_uname VARCHAR2(100);
    v_crole VARCHAR2(30);

    PROCEDURE add_map(p_uname VARCHAR2, p_role VARCHAR2, p_pref VARCHAR2) IS
    BEGIN
        v_n := v_n + 1;
        v_map(v_n).uname := UPPER(p_uname);
        v_map(v_n).role  := p_role;
        v_map(v_n).pref  := p_pref;
    END;

    -- Thêm chức vụ mang vai p_role nếu DB chưa có chức vụ STATUS=1 nào mang vai đó (UAT 22/12 thiếu KEEPER, PRESERV_TECH).
    -- ID 9101xx nằm ngoài dải ID QLCB (UAT max 1365) nên QLCB sync không đụng tới (dòng không do QLCB_SYNC tạo thì
    -- không bị khoá khi vắng, không bị ghi đè — QlcbDirectorySyncWriter).
    PROCEDURE ensure_position(p_id NUMBER, p_code VARCHAR2, p_name VARCHAR2, p_role VARCHAR2, p_group VARCHAR2) IS
        v_has NUMBER;
    BEGIN
        SELECT COUNT(*) INTO v_has FROM sync_position WHERE status = 1 AND sign_role = p_role;
        IF v_has = 0 THEN
            SELECT COUNT(*) INTO v_has FROM sync_position WHERE position_id = p_id OR code = p_code;
            IF v_has = 0 THEN
                INSERT INTO sync_position (position_id, code, name, sign_role, position_group, status, created_by, created_at)
                VALUES (p_id, p_code, p_name, p_role, p_group, 1, c_tag, SYSDATE);
            END IF;
        END IF;
    END;
BEGIN
    -- 0) Chức vụ cho vai chưa có trên DB (có rồi thì bỏ qua)
    ensure_position(910101, 'SEED_TK',  'Thủ kho',                'KEEPER',       'KHO');
    ensure_position(910102, 'SEED_KTV', 'Kỹ thuật viên bảo quản', 'PRESERV_TECH', 'KY_THUAT');

    -- Ảnh 1 (14:55) Ban QLHDT
    add_map('CNBQ_LANHDAO1', 'DEPT_LEADER', 'CT');   -- Trưởng ban
    add_map('CNBQ_LANHDAO2', 'DEPT_LEADER', 'PCT');  -- Phó trưởng ban 1
    -- Ảnh 2 (14:58) Chi cục 1
    add_map('C1_LANHDAO1', 'BRANCH_LEADER', 'CCTKV'); -- Chi cục trưởng
    add_map('C1_LANHDAO2', c_pho_cct_role, CASE c_pho_cct_role WHEN 'DEPUTY_BRANCH_LEADER' THEN 'PCCTKV' ELSE 'CCTKV' END); -- Phó CCT 1
    add_map('C1_LANHDAO3', c_pho_cct_role, CASE c_pho_cct_role WHEN 'DEPUTY_BRANCH_LEADER' THEN 'PCCTKV' ELSE 'CCTKV' END); -- Phó CCT 2
    -- Tin nhắn 15:37 Điểm kho 1: Trưởng điểm kho, Thủ kho, Kỹ thuật viên / kỹ thuật bảo quản
    add_map('C1_TDK1',     'SITE_HEAD',     'TDK');     -- Trưởng điểm kho
    add_map('C1_TDK1_TK1', 'KEEPER',        'SEED_TK'); -- Thủ kho 1
    add_map('C1_TDK1_TK2', 'KEEPER',        'SEED_TK'); -- Thủ kho 2
    add_map('C1_TDK1_KTV', 'PRESERV_TECH',  'SEED_KTV'); -- Kỹ thuật viên (KTV bảo quản)

    -- 1) Kiểm tra toàn bộ, chưa ghi gì
    FOR i IN 1 .. v_n LOOP
        v_uname := v_map(i).uname;
        v_role  := v_map(i).role;
        v_pref  := v_map(i).pref;

        SELECT COUNT(*), MAX(u.user_id), MAX(u.position_id), MAX(CASE WHEN p.status = 1 THEN p.sign_role END)
          INTO v_cnt, v_uid(i), v_cur(i), v_crole
          FROM sync_user u
          LEFT JOIN sync_position p ON p.position_id = u.position_id
         WHERE UPPER(u.username) = v_uname;
        IF v_cnt = 0 THEN
            v_err := v_err || v_uname || ': khong co trong SYNC_USER; ';
        ELSIF v_cnt > 1 THEN
            v_err := v_err || v_uname || ': trung ' || v_cnt || ' dong SYNC_USER; ';
        END IF;

        SELECT MAX(p.position_id) KEEP (DENSE_RANK FIRST ORDER BY
                   CASE WHEN p.code = v_pref THEN 0 ELSE 1 END,
                   CASE WHEN p.created_by = 'QLCB_SYNC' THEN 0 ELSE 1 END,
                   p.position_id)
          INTO v_tgt(i)
          FROM sync_position p
         WHERE p.status = 1 AND p.sign_role = v_role;
        IF v_tgt(i) IS NULL THEN
            v_err := v_err || v_uname || ': khong co chuc vu STATUS=1 mang SIGN_ROLE ' || v_role || '; ';
        END IF;

        v_skip(i) := CASE WHEN v_crole = v_role THEN 1 ELSE 0 END;
    END LOOP;

    IF v_err IS NOT NULL THEN
        RAISE_APPLICATION_ERROR(-20001, 'Chua cap nhat dong nao. ' || SUBSTR(v_err, 1, 1900));
    END IF;

    -- 2) Ghi
    FOR i IN 1 .. v_n LOOP
        IF v_skip(i) = 0 THEN
            UPDATE sync_user
               SET position_id = v_tgt(i),
                   updated_by  = c_tag || '|old=' || NVL(TO_CHAR(v_cur(i)), 'null'),
                   updated_at  = SYSDATE
             WHERE user_id = v_uid(i);
        END IF;
    END LOOP;
    COMMIT;
END;
