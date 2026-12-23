-- DEV — TẠM đổi luong_ktbq_kv2 (Trưởng phòng KTBQ, Chi cục KV2) thành CHUYÊN VIÊN Phòng KTBQ Chi cục KV I để E2E 23/12/2026:
--   BBBGHSO / PKNCL do chuyên viên KTBQ lập (initiatorStepByPosition "*" + đơn vị). DEV không có tài khoản chuyên viên KTBQ có mật khẩu.
--   1. SYNC_USER: POSITION_ID → CHUYEN_VIEN, ORG_UNIT_ID → CCKVI-KTBQ (đơn vị của minhtq.ktv). Giá trị cũ ghi vào UPDATED_BY để hoàn tác.
--   2. WAREHOUSE_PERMISSION: thêm quyền Xem Chi cục CC-HN (nhánh của đơn vị CCKVI-KTBQ). Giữ nguyên quyền CC-KV2.
-- Hoàn tác: 99-dev-hoan-tac-luong-ktbq-kv2.sql. Lần đồng bộ IAM sau có thể tự ghi đè POSITION_ID / ORG_UNIT_ID.
-- CÁCH CHẠY (DBeaver): Ctrl+A → Ctrl+Enter. Chạy lại vô hại.
DECLARE
  c_tag CONSTANT VARCHAR2(60) := 'e2e-ktbq-nguoi-lap-261223';
  v_uid SYNC_USER.USER_ID%TYPE; v_kid SYNC_USER.KEYCLOAK_ID%TYPE; v_pos NUMBER; v_org NUMBER; v_upd VARCHAR2(200);
  v_newpos NUMBER; v_neworg NUMBER; v_wh NUMBER; v_n NUMBER;
BEGIN
  SELECT USER_ID, KEYCLOAK_ID, POSITION_ID, ORG_UNIT_ID, UPDATED_BY INTO v_uid, v_kid, v_pos, v_org, v_upd
    FROM SYNC_USER WHERE LOWER(USERNAME) = 'luong_ktbq_kv2' AND STATUS = 1;
  SELECT POSITION_ID INTO v_newpos FROM SYNC_POSITION WHERE CODE = 'CHUYEN_VIEN' AND STATUS = 1;
  SELECT ORG_UNIT_ID INTO v_neworg FROM SYNC_ORG_UNIT WHERE CODE = 'CCKVI-KTBQ' AND STATUS = 1;
  SELECT WAREHOUSE_ID INTO v_wh FROM WAREHOUSE WHERE CODE = 'CC-HN' AND WH_LEVEL = 'BRANCH' AND STATUS = 1;
  IF NVL(v_upd, '-') NOT LIKE c_tag || '#%' THEN
    UPDATE SYNC_USER SET POSITION_ID = v_newpos, ORG_UNIT_ID = v_neworg,
           UPDATED_BY = c_tag || '#pos=' || v_pos || ';org=' || v_org, UPDATED_AT = SYSDATE
     WHERE USER_ID = v_uid;
  END IF;
  SELECT COUNT(*) INTO v_n FROM WAREHOUSE_PERMISSION WHERE USER_ID = v_kid AND WAREHOUSE_ID = v_wh;
  IF v_n = 0 THEN
    INSERT INTO WAREHOUSE_PERMISSION (WH_PERMISSION_ID, USER_ID, WAREHOUSE_ID, CAN_VIEW, STATUS, CREATED_BY, CREATED_AT)
    VALUES (SEQ_WAREHOUSE_PERMISSION.NEXTVAL, v_kid, v_wh, 1, 1, c_tag, SYSDATE);
  END IF;
  COMMIT;
EXCEPTION WHEN OTHERS THEN ROLLBACK; RAISE;
END;
