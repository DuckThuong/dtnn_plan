/* ============================================================================
   DOI DON VI 3 TAI KHOAN KHU VUC XII DE LAP / KY BM 07 - 30/12/2026
   Nguoi lap : thuongtd6
   Chay      : SIT. DBeaver: Ctrl+A roi Ctrl+Enter (KHONG dung Alt+X).

     c12_tdk1_tk1  -> G12.32.11.002  DK4.KV12
     c12_tdk1      -> G12.32.11.002  DK4.KV12
     c12_qlh_cv1   -> G12.32.11.003  Phong Quan ly hang du tru (khu vuc XII)

   Dot 2 (30/12, bo sung): tat quyen kho cap Chi cuc (G12.32.11) cua c12_tdk1_tk1, c12_tdk1.
     Ly do : man BM 07 lay nut kho cao nhat duoc cap quyen, nen 2 tai khoan bi nhan la Chi cuc,
             khong co ky Thang.
     Giu lai quyen o DK4.KV12. Thieu quyen nay thi bao loi, khong tat gi.
     Sau khi chay: 2 tai khoan khong con thay du lieu cac diem kho khac cua khu vuc XII.

   Chi doi SYNC_USER.ORG_UNIT_ID va WAREHOUSE_PERMISSION.STATUS. Giu nguyen chuc vu (vai ky), nhom IAM.
   Man IAM khong cho sua don vi (dong bo tu Quan ly can bo). Neu IAM gui lai ban tin
   cua tai khoan thi don vi (va chuc vu) co the bi ghi de; khi do chay lai tep nay.
   Chay lai ca tep: phan nao da doi thi bo qua.
   Hoan tac: khoi ghi chu cuoi tep.
   ============================================================================ */
DECLARE
  c_tag CONSTANT VARCHAR2(100) := 'thuongtd6-doi-don-vi-kv12-261230';

  PROCEDURE tat_quyen_chi_cuc(p_user VARCHAR2, p_chi_cuc VARCHAR2, p_diem_kho VARCHAR2) IS
    v_kc  SYNC_USER.KEYCLOAK_ID%TYPE;
    v_con NUMBER;
  BEGIN
    BEGIN
      SELECT KEYCLOAK_ID INTO v_kc FROM SYNC_USER WHERE LOWER(USERNAME) = p_user AND STATUS = 1;
    EXCEPTION
      WHEN NO_DATA_FOUND THEN RAISE_APPLICATION_ERROR(-20004, 'Khong thay tai khoan ' || p_user);
      WHEN TOO_MANY_ROWS THEN RAISE_APPLICATION_ERROR(-20005, 'Trung tai khoan ' || p_user);
    END;
    SELECT COUNT(*) INTO v_con
      FROM WAREHOUSE_PERMISSION wp
      JOIN WAREHOUSE w ON w.WAREHOUSE_ID = wp.WAREHOUSE_ID
     WHERE wp.USER_ID = v_kc AND wp.STATUS = 1 AND wp.CAN_VIEW = 1
       AND w.CODE = p_diem_kho AND w.WH_LEVEL = 'SITE' AND w.STATUS = 1;
    IF v_con = 0 THEN
      RAISE_APPLICATION_ERROR(-20006, 'Tai khoan ' || p_user || ' chua co quyen o ' || p_diem_kho || ', khong tat quyen Chi cuc');
    END IF;
    UPDATE WAREHOUSE_PERMISSION
       SET STATUS = 0, UPDATED_BY = c_tag, UPDATED_AT = SYSDATE
     WHERE USER_ID = v_kc AND STATUS = 1
       AND WAREHOUSE_ID IN (SELECT WAREHOUSE_ID FROM WAREHOUSE WHERE CODE = p_chi_cuc AND WH_LEVEL = 'BRANCH');
  END tat_quyen_chi_cuc;

  PROCEDURE doi(p_user VARCHAR2, p_ma_don_vi VARCHAR2) IS
    v_don_vi NUMBER;
  BEGIN
    BEGIN
      SELECT ORG_UNIT_ID INTO v_don_vi FROM SYNC_ORG_UNIT WHERE CODE = p_ma_don_vi AND STATUS = 1;
    EXCEPTION
      WHEN NO_DATA_FOUND THEN RAISE_APPLICATION_ERROR(-20001, 'Khong thay don vi ' || p_ma_don_vi);
      WHEN TOO_MANY_ROWS THEN RAISE_APPLICATION_ERROR(-20002, 'Trung ma don vi ' || p_ma_don_vi);
    END;
    UPDATE SYNC_USER
       SET ORG_UNIT_ID = v_don_vi,
           UPDATED_BY  = CASE WHEN ORG_UNIT_ID = v_don_vi THEN UPDATED_BY ELSE c_tag END,
           UPDATED_AT  = CASE WHEN ORG_UNIT_ID = v_don_vi THEN UPDATED_AT ELSE SYSDATE END
     WHERE LOWER(USERNAME) = p_user AND STATUS = 1;
    IF SQL%ROWCOUNT <> 1 THEN
      RAISE_APPLICATION_ERROR(-20003, 'Tai khoan ' || p_user || ' khop ' || SQL%ROWCOUNT || ' dong, can dung 1');
    END IF;
  END doi;
BEGIN
  SAVEPOINT truoc_doi;
  BEGIN
    doi('c12_tdk1_tk1', 'G12.32.11.002');
    doi('c12_tdk1',     'G12.32.11.002');
    doi('c12_qlh_cv1',  'G12.32.11.003');
    /* Dot 2 */
    tat_quyen_chi_cuc('c12_tdk1_tk1', 'G12.32.11', 'G12.32.11.002');
    tat_quyen_chi_cuc('c12_tdk1',     'G12.32.11', 'G12.32.11.002');
  EXCEPTION
    WHEN OTHERS THEN
      ROLLBACK TO truoc_doi;
      RAISE;
  END;
  COMMIT;
END;

/* ============================================================================
   KIEM (chi doc) - boi den roi Ctrl+Enter

   SELECT u.USERNAME, o.CODE, o.NAME, o.ORG_LEVEL, p.NAME CHUC_VU, p.SIGN_ROLE, u.UPDATED_BY
     FROM SYNC_USER u
     LEFT JOIN SYNC_ORG_UNIT o ON o.ORG_UNIT_ID = u.ORG_UNIT_ID
     LEFT JOIN SYNC_POSITION p ON p.POSITION_ID = u.POSITION_ID
    WHERE LOWER(u.USERNAME) IN ('c12_tdk1_tk1', 'c12_tdk1', 'c12_qlh_cv1')

   KIEM DOT 2 - dung: 4 dong; 2 dong G12.32.11 co STATUS = 0, 2 dong G12.32.11.002 co STATUS = 1

   SELECT u.USERNAME, w.CODE, w.NAME, w.WH_LEVEL, wp.STATUS, wp.CAN_VIEW, wp.UPDATED_BY
     FROM SYNC_USER u
     JOIN WAREHOUSE_PERMISSION wp ON wp.USER_ID = u.KEYCLOAK_ID
     JOIN WAREHOUSE w ON w.WAREHOUSE_ID = wp.WAREHOUSE_ID
    WHERE LOWER(u.USERNAME) IN ('c12_tdk1_tk1', 'c12_tdk1')
    ORDER BY u.USERNAME, w.CODE

   HOAN TAC DOT 2 (bat lai quyen Chi cuc) - boi den cau duoi, chay xong bam Commit.

   UPDATE WAREHOUSE_PERMISSION
      SET STATUS = 1, UPDATED_AT = SYSDATE
    WHERE UPDATED_BY = 'thuongtd6-doi-don-vi-kv12-261230' AND STATUS = 0

   HOAN TAC DOT 1: ca 3 tai khoan truoc do deu o G12.32.11 (Du tru Nha nuoc khu vuc XII).
   Boi den cau duoi, chay xong bam Commit.

   UPDATE SYNC_USER
      SET ORG_UNIT_ID = (SELECT ORG_UNIT_ID FROM SYNC_ORG_UNIT WHERE CODE = 'G12.32.11'), UPDATED_AT = SYSDATE
    WHERE LOWER(USERNAME) IN ('c12_tdk1_tk1', 'c12_tdk1', 'c12_qlh_cv1')
      AND UPDATED_BY = 'thuongtd6-doi-don-vi-kv12-261230'
   ============================================================================ */
