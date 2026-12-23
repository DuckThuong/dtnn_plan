-- SIT — Gán tài khoản ký cho 2 Điểm kho anh Tú cần (BBBGK, BBNTBQ, BBLM...) — 23/12/2026
--   ĐK14.KV1 (103251) "Kho Hương Canh" › Kho C5 › Ngăn kho C5/1
--   ĐK15.KV1 (103252) "Kho Hoàng Ngô"  › Nhà kho A10 › Ngăn kho A10/1
--
-- Người ký / người chọn được ở một Điểm kho = người có chức vụ mang vai ký + quyền Xem ở Điểm kho (hoặc kho cấp trên),
-- mỗi vai lấy người ở cấp kho GẦN NHẤT. 4 vai (khớp map trong code: DocTeamSignersTest):
--   TDK  = SITE_HEAD         chức vụ 60     "Trưởng điểm kho"                    — BBBGK bên giao, BBNTBQ k3, BBLM Trưởng/Phó ĐK
--   TK   = KEEPER            chức vụ 61     "Thủ kho"                            — BBBGK bên nhận, BBNTBQ k1, BBLM Thủ kho
--   KTV  = PRESERV_TECH      chức vụ 55     "Chuyên viên" (KTV bảo quản điểm kho) — BBNTBQ k2, BBLM "KTV bảo quản (ĐK)"
--   KTVP = PRESERV_TECH_DEPT chức vụ 910003 "Kỹ thuật viên bảo quản P.KTBQ"     — BBLM "Phòng KTBQ – KTV bảo quản"
-- Script làm 2 việc cho mỗi mục trong c_list:
--   1. SYNC_USER.POSITION_ID → chức vụ của vai. Chức vụ cũ ghi vào UPDATED_BY '<nhãn>#pos=<id cũ>' để hoàn tác.
--   2. WAREHOUSE_PERMISSION CAN_VIEW = 1 tại Điểm kho. Chưa có dòng ⇒ thêm (CREATED_BY = nhãn);
--      có rồi mà chưa bật ⇒ bật, ghi giá trị cũ vào UPDATED_BY '<nhãn>#cv=..;st=..'.
-- ⚠ Gán ở cấp Điểm kho thì ở 2 kho này mỗi vai CHỈ còn người cấp Điểm kho: người đang hiện nhờ quyền cấp Chi cục
--   (SITE_HEAD: tst_sys_admin, cdtnn.pct1 · KEEPER: tst_sys_admin2 · PRESERV_TECH: c1_qlh_cv1) không hiện ở ĐK14/ĐK15 nữa.
-- ⚠ Tài khoản có mã chức vụ trong IAM: lần đồng bộ IAM sau sẽ ghi đè POSITION_ID (đã gặp trên UAT 22/12) ⇒ chạy lại file này.
-- ⚠ Một tài khoản chỉ giữ 1 chức vụ ⇒ 1 vai. Kiểm sau sẽ chặn nếu c_list gán 2 vai cho cùng tài khoản.
--
-- c_list: mỗi mục 'username:VAI:KHO', cách nhau ';'. VAI = TDK | TK | KTV | KTVP; KHO = DK14 | DK15.
--   Tài khoản lấy từ sheet Kế hoạch Pilot (anh Tú gửi 23/12), khối Chi cục 1 — dùng chung cho cả 2 Điểm kho:
--   c1_tdk1 = Trưởng điểm kho · c1_tdk1_tk1 = Thủ kho · c1_tdk1_tk2 = KTV bảo quản ĐK (C1_TDK1_KTV trong sheet "Chưa tạo",
--   không có trên SIT) · c1_ktbq_cv2 = KTV bảo quản Phòng KTBQ (giữ c1_ktbq_cv1 cho Minh test).
-- CÁCH CHẠY (DBeaver, kết nối SIT): Ctrl+A → Ctrl+Enter. KHÔNG dùng Alt+X, KHÔNG thêm SET SERVEROUTPUT.
-- Chạy lại vô hại (dòng đã đúng thì bỏ qua). Lỗi ở đâu ROLLBACK hết. Xem: 02-xem.sql · Hoàn tác: 99-rollback.sql.

DECLARE
  c_list CONSTANT VARCHAR2(4000) := 'c1_tdk1:TDK:DK14;c1_tdk1:TDK:DK15;'
                                 || 'c1_tdk1_tk1:TK:DK14;c1_tdk1_tk1:TK:DK15;'
                                 || 'c1_tdk1_tk2:KTV:DK14;c1_tdk1_tk2:KTV:DK15;'
                                 || 'c1_ktbq_cv2:KTVP:DK14;c1_ktbq_cv2:KTVP:DK15';
  c_tag  CONSTANT VARCHAR2(60)   := 'thuongtd6-sit-bgk-dk1415-261223';
  v_now   DATE := SYSDATE;
  v_item  VARCHAR2(300);
  v_user  VARCHAR2(100);
  v_role  VARCHAR2(10);
  v_sign  VARCHAR2(30);
  v_site  VARCHAR2(10);
  v_wh    NUMBER;
  v_pos   NUMBER;
  v_kid   SYNC_USER.KEYCLOAK_ID%TYPE;
  v_old   NUMBER;
  v_cv    NUMBER;
  v_st    NUMBER;
  v_n     NUMBER;
  i       PLS_INTEGER := 1;

  FUNCTION pos_of(p_role VARCHAR2) RETURN NUMBER IS
  BEGIN
    RETURN CASE p_role WHEN 'TDK' THEN 60 WHEN 'TK' THEN 61 WHEN 'KTV' THEN 55 WHEN 'KTVP' THEN 910003 END;
  END;
  FUNCTION sign_of(p_role VARCHAR2) RETURN VARCHAR2 IS
  BEGIN
    RETURN CASE p_role WHEN 'TDK' THEN 'SITE_HEAD' WHEN 'TK' THEN 'KEEPER'
                       WHEN 'KTV' THEN 'PRESERV_TECH' WHEN 'KTVP' THEN 'PRESERV_TECH_DEPT' END;
  END;
BEGIN
  IF INSTR(c_list, '<') > 0 THEN
    RAISE_APPLICATION_ERROR(-20001, 'Chưa điền c_list (còn mục <...>)');
  END IF;
  -- Chức vụ / kho đích phải đúng như lúc viết script
  SELECT COUNT(*) INTO v_n FROM SYNC_POSITION WHERE STATUS = 1
     AND ((POSITION_ID = 60 AND SIGN_ROLE = 'SITE_HEAD') OR (POSITION_ID = 61 AND SIGN_ROLE = 'KEEPER')
       OR (POSITION_ID = 55 AND SIGN_ROLE = 'PRESERV_TECH') OR (POSITION_ID = 910003 AND SIGN_ROLE = 'PRESERV_TECH_DEPT'));
  IF v_n <> 4 THEN RAISE_APPLICATION_ERROR(-20002, 'Chức vụ 60/61/55/910003 không còn mang đúng vai ký'); END IF;
  SELECT COUNT(*) INTO v_n FROM WAREHOUSE WHERE STATUS = 1 AND WH_LEVEL = 'SITE'
     AND ((WAREHOUSE_ID = 103251 AND NAME = 'ĐK14.KV1') OR (WAREHOUSE_ID = 103252 AND NAME = 'ĐK15.KV1'));
  IF v_n <> 2 THEN RAISE_APPLICATION_ERROR(-20003, 'Điểm kho 103251 ĐK14.KV1 / 103252 ĐK15.KV1 không còn đúng'); END IF;

  LOOP
    v_item := TRIM(REGEXP_SUBSTR(c_list, '[^;]+', 1, i));
    EXIT WHEN v_item IS NULL;
    i := i + 1;
    v_user := LOWER(TRIM(REGEXP_SUBSTR(v_item, '[^:]+', 1, 1)));
    v_role := UPPER(TRIM(REGEXP_SUBSTR(v_item, '[^:]+', 1, 2)));
    v_site := UPPER(TRIM(REGEXP_SUBSTR(v_item, '[^:]+', 1, 3)));
    v_pos := pos_of(v_role);
    v_wh  := CASE v_site WHEN 'DK14' THEN 103251 WHEN 'DK15' THEN 103252 END;
    IF v_user IS NULL OR v_pos IS NULL OR v_wh IS NULL THEN
      RAISE_APPLICATION_ERROR(-20004, 'Mục sai dạng "' || v_item || '" — cần username:TDK|TK|KTV|KTVP:DK14|DK15');
    END IF;

    SELECT MAX(KEYCLOAK_ID), MAX(POSITION_ID), COUNT(*) INTO v_kid, v_old, v_n
      FROM SYNC_USER WHERE LOWER(USERNAME) = v_user AND STATUS = 1;
    IF v_n <> 1 THEN RAISE_APPLICATION_ERROR(-20005, 'Tài khoản ' || v_user || ': thấy ' || v_n || ' dòng SYNC_USER hoạt động, cần 1'); END IF;
    IF v_kid IS NULL THEN RAISE_APPLICATION_ERROR(-20006, 'Tài khoản ' || v_user || ' chưa có KEYCLOAK_ID (chưa đăng nhập lần nào?)'); END IF;

    -- 1. Chức vụ mang vai ký
    IF NVL(v_old, -1) <> v_pos THEN
      SELECT COUNT(*) INTO v_n FROM SYNC_USER
       WHERE LOWER(USERNAME) = v_user AND UPDATED_BY LIKE c_tag || '#pos=%';
      UPDATE SYNC_USER
         SET POSITION_ID = v_pos,
             -- giữ chức vụ GỐC của lần chạy đầu, chạy lại không ghi đè
             UPDATED_BY  = CASE WHEN v_n > 0 THEN UPDATED_BY ELSE c_tag || '#pos=' || NVL(TO_CHAR(v_old), 'null') END,
             UPDATED_AT  = v_now
       WHERE LOWER(USERNAME) = v_user AND STATUS = 1;
    END IF;

    -- 2. Quyền Xem tại Điểm kho
    SELECT MAX(CAN_VIEW), MAX(STATUS), COUNT(*) INTO v_cv, v_st, v_n
      FROM WAREHOUSE_PERMISSION WHERE USER_ID = v_kid AND WAREHOUSE_ID = v_wh;
    IF v_n = 0 THEN
      INSERT INTO WAREHOUSE_PERMISSION (WH_PERMISSION_ID, USER_ID, WAREHOUSE_ID, CAN_VIEW, STATUS, CREATED_BY, CREATED_AT)
      VALUES (SEQ_WAREHOUSE_PERMISSION.NEXTVAL, v_kid, v_wh, 1, 1, c_tag, v_now);
    ELSIF NVL(v_cv, 0) <> 1 OR NVL(v_st, 0) <> 1 THEN
      UPDATE WAREHOUSE_PERMISSION
         SET CAN_VIEW = 1, STATUS = 1,
             UPDATED_BY = CASE WHEN UPDATED_BY LIKE c_tag || '#cv=%' OR CREATED_BY = c_tag THEN UPDATED_BY
                               ELSE c_tag || '#cv=' || NVL(TO_CHAR(v_cv), 'null') || ';st=' || NVL(TO_CHAR(v_st), 'null') END,
             UPDATED_AT = v_now
       WHERE USER_ID = v_kid AND WAREHOUSE_ID = v_wh;
    END IF;
  END LOOP;

  IF i = 1 THEN RAISE_APPLICATION_ERROR(-20007, 'c_list rỗng'); END IF;

  -- Kiểm sau: mỗi mục phải ra đúng vai ở đúng Điểm kho theo câu nguồn SIGNER (cấp gần nhất)
  i := 1;
  LOOP
    v_item := TRIM(REGEXP_SUBSTR(c_list, '[^;]+', 1, i));
    EXIT WHEN v_item IS NULL;
    i := i + 1;
    v_user := LOWER(TRIM(REGEXP_SUBSTR(v_item, '[^:]+', 1, 1)));
    v_sign := sign_of(UPPER(TRIM(REGEXP_SUBSTR(v_item, '[^:]+', 1, 2))));
    v_wh   := CASE UPPER(TRIM(REGEXP_SUBSTR(v_item, '[^:]+', 1, 3))) WHEN 'DK14' THEN 103251 ELSE 103252 END;
    SELECT COUNT(*) INTO v_n FROM (
      SELECT x.USERNAME, DENSE_RANK() OVER (PARTITION BY x.SIGN_ROLE ORDER BY x.DEPTH) RK FROM (
        SELECT u.USERNAME, p.SIGN_ROLE, MIN(a.DEPTH) DEPTH
          FROM (SELECT WAREHOUSE_ID, LEVEL DEPTH FROM WAREHOUSE START WITH WAREHOUSE_ID = v_wh
                CONNECT BY NOCYCLE PRIOR PARENT_ID = WAREHOUSE_ID) a
          JOIN SYNC_USER u ON u.STATUS = 1
          JOIN WAREHOUSE_PERMISSION wp ON wp.USER_ID = u.KEYCLOAK_ID AND wp.WAREHOUSE_ID = a.WAREHOUSE_ID
                                      AND wp.STATUS = 1 AND wp.CAN_VIEW = 1
          JOIN SYNC_POSITION p ON p.POSITION_ID = u.POSITION_ID AND p.STATUS = 1 AND p.SIGN_ROLE = v_sign
         GROUP BY u.USERNAME, p.SIGN_ROLE) x)
     WHERE RK = 1 AND LOWER(USERNAME) = v_user;
    IF v_n <> 1 THEN
      RAISE_APPLICATION_ERROR(-20008, 'Kiểm sau: ' || v_user || ' chưa ra ' || v_sign || ' ở kho ' || v_wh
        || ' (một tài khoản không giữ được 2 vai — kiểm lại c_list)');
    END IF;
  END LOOP;

  COMMIT;
EXCEPTION
  WHEN OTHERS THEN
    ROLLBACK;
    RAISE;
END;
