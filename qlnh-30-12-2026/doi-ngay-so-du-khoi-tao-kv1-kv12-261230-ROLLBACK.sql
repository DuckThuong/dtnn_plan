/* ============================================================================
   HOAN TAC: TRA NGAY SO DU KHOI TAO TEST VE NGAY CU - 30/12/2026
   Nguoi lap : thuongtd6
   Di kem    : doi-ngay-so-du-khoi-tao-kv1-kv12-261230.sql
   Chay      : SIT. DBeaver: Ctrl+A roi Ctrl+Enter (KHONG dung Alt+X).

   Chi tra lai dong do script di kem da doi (UPDATED_BY = dau cua script) va dang o 01/01/2026.
   Tra ca OPENING_DATE va UPDATED_BY nhu truoc. KHONG doi so luong, don gia, ton hien tai.
   So dong khac du kien thi bao loi va khong doi gi ca. Chay lai: da hoan tac roi thi bo qua.
   Luu y: bao cao BM 07 da lap sau khi doi ngay giu so luc lap, khong tu doi theo.
   ============================================================================ */
DECLARE
  c_tag   CONSTANT VARCHAR2(100) := 'thuongtd6-ngay-so-du-kv1-kv12-261230';
  c_moc   CONSTANT DATE := DATE '2026-01-01';
  v_dem   NUMBER;
BEGIN
  FOR r IN (
    /* DOT 1: khu vuc XII - da doi tren SIT 30/12/2026 */
    SELECT 'G12.32.11' CC, 'truongvt3-seed-allcc-261203' NGUOI_NAP, DATE '2026-12-03' NGAY_CU, 101 SO_DONG FROM DUAL
    /* DOT 2: khu vuc I - chi mo khi DOT 2 cua script di kem da chay
    UNION ALL
    SELECT 'G12.32.01', 'truongvt3-seed-xhopt-261203', DATE '2026-12-03', 101 FROM DUAL
    */
  ) LOOP
    UPDATE STOCK_INVENTORY_DETAIL d
       SET d.OPENING_DATE = r.NGAY_CU,
           d.UPDATED_BY   = d.CREATED_BY,
           d.UPDATED_AT   = SYSDATE
     WHERE d.CREATED_BY = r.NGUOI_NAP
       AND d.UPDATED_BY = c_tag
       AND d.OPENING_QTY IS NOT NULL
       AND d.OPENING_DATE = c_moc
       AND d.STOCK_INVENTORY_ID IN (
             SELECT i.STOCK_INVENTORY_ID FROM STOCK_INVENTORY i
              WHERE i.WAREHOUSE_ID IN (SELECT w.WAREHOUSE_ID FROM WAREHOUSE w
                                        START WITH w.CODE = r.CC AND w.WH_LEVEL = 'BRANCH'
                                        CONNECT BY PRIOR w.WAREHOUSE_ID = w.PARENT_ID));
    v_dem := SQL%ROWCOUNT;
    IF v_dem <> 0 AND v_dem <> r.SO_DONG THEN
      RAISE_APPLICATION_ERROR(-20002, r.NGUOI_NAP || ': khop ' || v_dem || ' dong, can ' || r.SO_DONG);
    END IF;
  END LOOP;
  COMMIT;
EXCEPTION
  WHEN OTHERS THEN
    ROLLBACK;
    RAISE;
END;

/* ============================================================================
   DOT 2, 8 dong cua gbq va giangtvn: dang mang dau nap-bm07-kv1-261230 nen khong phan biet duoc bang dau.
   Neu DOT 2 da chay thi boi den cau duoi, phai dung 8 dong moi bam Commit.

   UPDATE STOCK_INVENTORY_DETAIL d
      SET d.OPENING_DATE = CASE WHEN d.CREATED_BY = 'gbq-2312k' THEN DATE '2026-11-03' ELSE DATE '2026-12-23' END,
          d.UPDATED_AT = SYSDATE
    WHERE d.CREATED_BY IN ('gbq-2312k', 'giangtvn-nap-ton-sit-2312', 'giangtvn-nap-ton-sit-2312b')
      AND d.UPDATED_BY = 'nap-bm07-kv1-261230'
      AND d.OPENING_QTY IS NOT NULL AND d.OPENING_DATE = DATE '2026-01-01'
   ============================================================================ */
