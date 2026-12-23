-- UAT — gán vai ký (SIGN_ROLE) + chức vụ (POSITION_ID) cho TOÀN BỘ tài khoản test chị Lương yêu cầu 22/12/2026
-- File DUY NHẤT để ghi (đã gộp 04, 05, 06). Thêm tài khoản thì thêm add_map vào đây, chạy lại cả file.
-- Cách chạy trong DBeaver: Ctrl+A rồi Ctrl+Enter (KHÔNG dùng Alt+X).
--
-- Cách làm: đổi SYNC_USER.POSITION_ID của từng tài khoản sang chức vụ STATUS=1 mang đúng SIGN_ROLE
-- (SIGN_ROLE lấy theo chức vụ: SYNC_USER.POSITION_ID -> SYNC_POSITION.SIGN_ROLE).
-- Vai nào UAT chưa có chức vụ thì tự thêm chức vụ 9101xx (CREATED_BY = tag; ID, mã đã kiểm chưa ai dùng 22/12).
-- An toàn:
--   * Kiểm tra hết trước khi ghi; lỗi thì ORA-20001 liệt kê đủ và KHÔNG ghi gì (kể cả phần thêm chức vụ).
--   * Chạy lại không sao: tài khoản đã mang đúng vai thì bỏ qua; KH_LANHDAO1/2 đã trả về thì bỏ qua.
--   * Không đổi ORG_UNIT_ID / KEYCLOAK_ID nên trigger TRG_SYNC_USER_WH_PERM không động tới quyền kho.
--   * Hoàn tác: 03-hoan-tac.sql (tài khoản mang tag + chức vụ do tag tạo mà không còn ai dùng).
--   * IAM gửi lại bản tin của tài khoản (có mã chức vụ) thì POSITION_ID bị ghi đè -> chạy lại file này.
DECLARE
    c_tag          CONSTANT VARCHAR2(40) := 'sign-role-uat-261222';
    -- Phó Chi cục trưởng: ảnh 14:58 ghi BRANCH_LEADER. Muốn dùng vai Phó CCT (chức vụ PCCT 1361) thì đổi
    -- thành 'DEPUTY_BRANCH_LEADER' (bước chỉ nhận DEPUTY_BRANCH_LEADER như Thẻ kho, CLKK mới thấy tài khoản).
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

    -- Thêm chức vụ mang vai p_role nếu DB chưa có chức vụ STATUS=1 nào mang vai đó. Dòng không do QLCB_SYNC tạo
    -- thì QLCB sync không khoá, không ghi đè (QlcbDirectorySyncWriter).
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
    ensure_position(910101, 'SEED_TK',      'Thủ kho',                           'KEEPER',           'KHO');
    ensure_position(910102, 'SEED_KTV',     'Kỹ thuật viên bảo quản',            'PRESERV_TECH',     'KY_THUAT');
    ensure_position(910103, 'SEED_TP_KTBQ', 'Trưởng phòng Kỹ thuật bảo quản',    'QUALITY_HEAD',     'KY_THUAT');
    ensure_position(910104, 'SEED_KTT',     'Kế toán trưởng',                    'CHIEF_ACCOUNTANT', 'KE_TOAN');
    ensure_position(910105, 'SEED_TP_TCKT', 'Trưởng phòng TC, HC & KT',          'ADMIN_FIN_HEAD',   'KE_TOAN');
    ensure_position(910106, 'SEED_TP_KHQL', 'Trưởng phòng KH & Quản lý hàng DT', 'GOODS_MGMT_HEAD',  'LANH_DAO');

    -- Ảnh 14:55 Ban QLHDT: ban đầu DEPT_LEADER; chị Lương báo gửi nhầm (16:13–16:14, anh chốt hướng A) ⇒ CNBQ_LANHDAO1/2
    -- mang GOODS_MGMT_HEAD, KH_LANHDAO1/2 không gán (bước 3 trả KH về chức vụ cũ)
    add_map('CNBQ_LANHDAO1', 'GOODS_MGMT_HEAD', 'SEED_TP_KHQL');
    add_map('CNBQ_LANHDAO2', 'GOODS_MGMT_HEAD', 'SEED_TP_KHQL');
    -- 23/12: C1_QLH_TP, C1_QLH_PP cùng vai với CNBQ_LANHDAO1/2
    add_map('C1_QLH_TP',     'GOODS_MGMT_HEAD', 'SEED_TP_KHQL');
    add_map('C1_QLH_PP',     'GOODS_MGMT_HEAD', 'SEED_TP_KHQL');
    -- Ảnh 14:58 Chi cục 1
    add_map('C1_LANHDAO1',   'BRANCH_LEADER', 'CCT');   -- Chi cục trưởng
    add_map('C1_LANHDAO2',   c_pho_cct_role,  CASE c_pho_cct_role WHEN 'DEPUTY_BRANCH_LEADER' THEN 'PCCT' ELSE 'CCT' END); -- Phó CCT 1
    add_map('C1_LANHDAO3',   c_pho_cct_role,  CASE c_pho_cct_role WHEN 'DEPUTY_BRANCH_LEADER' THEN 'PCCT' ELSE 'CCT' END); -- Phó CCT 2
    -- Tin nhắn 15:37 Điểm kho 1
    add_map('C1_TDK1',       'SITE_HEAD',     'TDK');      -- Trưởng điểm kho
    add_map('C1_TDK1_TK1',   'KEEPER',        'SEED_TK');  -- Thủ kho 1
    add_map('C1_TDK1_TK2',   'KEEPER',        'SEED_TK');  -- Thủ kho 2
    add_map('C1_TDK1_KTV',   'PRESERV_TECH',  'SEED_KTV'); -- Kỹ thuật viên bảo quản
    -- Tin nhắn 16:02-16:05
    add_map('C1_KTBQ_TP',    'QUALITY_HEAD',     'SEED_TP_KTBQ');
    add_map('C1_KTBQ_PP',    'QUALITY_HEAD',     'SEED_TP_KTBQ');
    add_map('C1_TCKT_TP',    'CHIEF_ACCOUNTANT', 'SEED_KTT');
    add_map('C1_TCKT_PP',    'ADMIN_FIN_HEAD',   'SEED_TP_TCKT');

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

    -- 2) Ghi. Dòng đã mang tag (chạy lần trước) thì giữ tag cũ để 03 vẫn trả về chức vụ ban đầu.
    FOR i IN 1 .. v_n LOOP
        IF v_skip(i) = 0 THEN
            UPDATE sync_user
               SET position_id = v_tgt(i),
                   updated_by  = CASE WHEN updated_by LIKE c_tag || '|old=%' THEN updated_by
                                      ELSE c_tag || '|old=' || NVL(TO_CHAR(v_cur(i)), 'null') END,
                   updated_at  = SYSDATE
             WHERE user_id = v_uid(i);
        END IF;
    END LOOP;

    -- 3) KH_LANHDAO1/2 (gán nhầm ở lần chạy trước) -> chức vụ cũ trong tag. Chỉ đụng dòng còn tag; IAM đã ghi đè thì bỏ qua.
    UPDATE sync_user u
       SET u.position_id = CASE WHEN SUBSTR(u.updated_by, LENGTH(c_tag) + 6) = 'null' THEN NULL
                                ELSE TO_NUMBER(SUBSTR(u.updated_by, LENGTH(c_tag) + 6)) END,
           u.updated_by  = c_tag || '-rollback',
           u.updated_at  = SYSDATE
     WHERE UPPER(u.username) IN ('KH_LANHDAO1', 'KH_LANHDAO2')
       AND u.updated_by LIKE c_tag || '|old=%';
    COMMIT;
END;
