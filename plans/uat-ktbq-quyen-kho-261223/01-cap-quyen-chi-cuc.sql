-- UAT — Cấp quyền kho Chi cục G12.32.01 (DTNN khu vực I) cho 4 tài khoản Phòng KTBQ — 23/12/2026
--
-- Lý do: luật IMPORT_BRANCH_RULE.BRANCH_ACTION_OWN_UNIT_ONLY (VALUE=IMPORT) đang bật trên UAT ⇒ chỉ người có quyền Xem kho
--   (WAREHOUSE_PERMISSION.CAN_VIEW=1) tại CHÍNH Chi cục của nhánh hoặc kho con mới ⊕ / Sửa / Xóa / Gửi duyệt chứng từ nhánh.
--   Quyền ở Cục G12.32 KHÔNG tính ⇒ c1_ktbq_cv1 / cv2 / pp (chỉ có G12.32) và c1_ktbq_tp (chưa có quyền nào) chỉ xem
--   cả cụm "KTCL trước khi nhập kho" ở nhánh 38505:98164. Các tài khoản c1_qlh_* có G12.32.01 nên thao tác được.
--
-- Script làm: với mỗi tài khoản trong c_users, đặt WAREHOUSE_PERMISSION CAN_VIEW=1, STATUS=1 tại kho mã c_wh_code.
--   Chưa có dòng ⇒ thêm (CREATED_BY = c_tag), giống màn Phân quyền kho (WarehousePermissionService.add).
--   Có dòng mà chưa bật ⇒ bật, ghi giá trị cũ vào UPDATED_BY '<c_tag>#cv=..;st=..' để hoàn tác.
--   KHÔNG đụng quyền Cục G12.32 đang có.
-- Tra theo USERNAME + mã kho (không dùng ID cứng) ⇒ chạy được ở mọi môi trường; thiếu tài khoản / kho thì dừng, ROLLBACK hết.
--
-- CÁCH CHẠY (DBeaver, kết nối UAT): Ctrl+A → Ctrl+Enter. KHÔNG dùng Alt+X, KHÔNG thêm SET SERVEROUTPUT.
-- Chạy lại vô hại (dòng đã đúng thì bỏ qua). Xem: 02-xem.sql · Hoàn tác: 99-rollback.sql.
-- Không cần restart service: luật nhánh đọc WAREHOUSE_PERMISSION trực tiếp mỗi request ⇒ người dùng F5 là có.

DECLARE
  c_users   CONSTANT VARCHAR2(4000) := 'c1_ktbq_cv1;c1_ktbq_cv2;c1_ktbq_pp;c1_ktbq_tp';
  c_wh_code CONSTANT VARCHAR2(50)   := 'G12.32.01';
  c_tag     CONSTANT VARCHAR2(60)   := 'thuongtd6-uat-ktbq-kho-261223';
  v_now  DATE := SYSDATE;
  v_wh   NUMBER;
  v_user VARCHAR2(100);
  v_kid  SYNC_USER.KEYCLOAK_ID%TYPE;
  v_cv   NUMBER;
  v_st   NUMBER;
  v_n    NUMBER;
  i      PLS_INTEGER := 1;
BEGIN
  SELECT COUNT(*) INTO v_n FROM WAREHOUSE WHERE CODE = c_wh_code AND WH_LEVEL = 'BRANCH' AND STATUS = 1;
  IF v_n <> 1 THEN
    RAISE_APPLICATION_ERROR(-20001, 'Không tìm thấy đúng 1 Chi cục hoạt động mã ' || c_wh_code || ' (thấy ' || v_n || ')');
  END IF;
  SELECT WAREHOUSE_ID INTO v_wh FROM WAREHOUSE WHERE CODE = c_wh_code AND WH_LEVEL = 'BRANCH' AND STATUS = 1;

  LOOP
    v_user := TRIM(REGEXP_SUBSTR(c_users, '[^;]+', 1, i));
    EXIT WHEN v_user IS NULL;

    SELECT COUNT(*) INTO v_n FROM SYNC_USER WHERE LOWER(USERNAME) = LOWER(v_user) AND STATUS = 1 AND KEYCLOAK_ID IS NOT NULL;
    IF v_n <> 1 THEN
      RAISE_APPLICATION_ERROR(-20002, 'Tài khoản ' || v_user || ': thấy ' || v_n || ' dòng SYNC_USER hoạt động có KEYCLOAK_ID (cần đúng 1)');
    END IF;
    SELECT KEYCLOAK_ID INTO v_kid FROM SYNC_USER WHERE LOWER(USERNAME) = LOWER(v_user) AND STATUS = 1 AND KEYCLOAK_ID IS NOT NULL;

    SELECT COUNT(*) INTO v_n FROM WAREHOUSE_PERMISSION WHERE USER_ID = v_kid AND WAREHOUSE_ID = v_wh;
    IF v_n = 0 THEN
      INSERT INTO WAREHOUSE_PERMISSION (WH_PERMISSION_ID, USER_ID, WAREHOUSE_ID, CAN_VIEW, STATUS, CREATED_BY, CREATED_AT)
      VALUES (SEQ_WAREHOUSE_PERMISSION.NEXTVAL, v_kid, v_wh, 1, 1, c_tag, v_now);
    ELSE
      SELECT CAN_VIEW, STATUS INTO v_cv, v_st FROM WAREHOUSE_PERMISSION WHERE USER_ID = v_kid AND WAREHOUSE_ID = v_wh;
      IF NVL(v_cv, 0) <> 1 OR NVL(v_st, 0) <> 1 THEN
        UPDATE WAREHOUSE_PERMISSION
           SET CAN_VIEW = 1, STATUS = 1,
               UPDATED_BY = c_tag || '#cv=' || NVL(TO_CHAR(v_cv), 'null') || ';st=' || NVL(TO_CHAR(v_st), 'null'),
               UPDATED_AT = v_now
         WHERE USER_ID = v_kid AND WAREHOUSE_ID = v_wh;
      END IF;
    END IF;

    i := i + 1;
  END LOOP;

  COMMIT;
EXCEPTION
  WHEN OTHERS THEN
    ROLLBACK;
    RAISE;
END;
