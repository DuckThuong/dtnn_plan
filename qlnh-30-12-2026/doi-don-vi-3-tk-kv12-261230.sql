/* ============================================================================
   DOI DON VI 3 TAI KHOAN KHU VUC XII DE LAP / KY BM 07 - 30/12/2026
   Nguoi lap : thuongtd6
   Chay      : SIT. DBeaver: Ctrl+A roi Ctrl+Enter (KHONG dung Alt+X).

     c12_tdk1_tk1  -> G12.32.11.002  DK4.KV12
     c12_tdk1      -> G12.32.11.002  DK4.KV12
     c12_qlh_cv1   -> G12.32.11.003  Phong Quan ly hang du tru (khu vuc XII)

   Chi doi SYNC_USER.ORG_UNIT_ID. Giu nguyen chuc vu (vai ky), quyen kho, nhom IAM.
   Man IAM khong cho sua don vi (dong bo tu Quan ly can bo). Neu IAM gui lai ban tin
   cua tai khoan thi don vi (va chuc vu) co the bi ghi de; khi do chay lai tep nay.
   Hoan tac: khoi ghi chu cuoi tep.
   ============================================================================ */
DECLARE
  c_tag CONSTANT VARCHAR2(100) := 'thuongtd6-doi-don-vi-kv12-261230';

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

   HOAN TAC: ca 3 tai khoan truoc do deu o G12.32.11 (Du tru Nha nuoc khu vuc XII).
   Boi den cau duoi, chay xong bam Commit.

   UPDATE SYNC_USER
      SET ORG_UNIT_ID = (SELECT ORG_UNIT_ID FROM SYNC_ORG_UNIT WHERE CODE = 'G12.32.11'), UPDATED_AT = SYSDATE
    WHERE LOWER(USERNAME) IN ('c12_tdk1_tk1', 'c12_tdk1', 'c12_qlh_cv1')
      AND UPDATED_BY = 'thuongtd6-doi-don-vi-kv12-261230'
   ============================================================================ */
