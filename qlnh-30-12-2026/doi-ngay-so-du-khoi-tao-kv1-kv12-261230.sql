/* ============================================================================
   DUA NGAY SO DU KHOI TAO TEST VE 01/01/2026 - KHU VUC I VA XII - 30/12/2026
   Nguoi lap : thuongtd6
   Chay      : SIT. DBeaver: Ctrl+A roi Ctrl+Enter (KHONG dung Alt+X).

   Can cu: so-du-khoi-tao.md - Ngay khoi tao he thong la mot moc chung toan he thong;
           SIT dang dat 2026-01-01 (AP_DOMAIN OPENING_BALANCE_PARAM / OPENING_DATE).
   Pham vi: DOT 1 = khu vuc XII, 101 dong.
            DOT 2 = khu vuc I, 109 dong, dang de trong ghi chu; hoi truongvt3, gbq, giangtvn truoc khi mo.

   Chi doi OPENING_DATE. KHONG doi so luong, don gia, ton hien tai.
   UPDATED_BY: chi ghi dau khi dong chua ai sua; dong dang mang dau nap-bm07-kv1-261230 giu nguyen dau do.
   Dot nao lech so dong so voi luc khao sat thi bao loi va khong doi gi ca.
   Chay lai ca tep: dot da doi thi bo qua. Hoan tac: tep cung ten duoi -ROLLBACK.sql.
   ============================================================================ */
DECLARE
  c_tag   CONSTANT VARCHAR2(100) := 'thuongtd6-ngay-so-du-kv1-kv12-261230';
  c_moc   CONSTANT DATE := DATE '2026-01-01';
  v_dem   NUMBER;
BEGIN
  SELECT COUNT(*) INTO v_dem
    FROM AP_DOMAIN
   WHERE TYPE = 'OPENING_BALANCE_PARAM' AND CODE = 'OPENING_DATE' AND STATUS = 1
     AND TO_CHAR(VALUE) = TO_CHAR(c_moc, 'YYYY-MM-DD');
  IF v_dem <> 1 THEN
    RAISE_APPLICATION_ERROR(-20001, 'Ngay khoi tao he thong khong phai 2026-01-01, dung lai');
  END IF;

  FOR r IN (
    /* DOT 1: khu vuc XII - da chay SIT 30/12/2026 */
    SELECT 'G12.32.11' CC, 'truongvt3-seed-allcc-261203' NGUOI_NAP, DATE '2026-12-03' NGAY_CU, 101 SO_DONG FROM DUAL
    /* DOT 2: khu vuc I - chua chay, bo hai dau ghi chu quanh doan duoi khi nguoi nap da dong y
    UNION ALL
    SELECT 'G12.32.01', 'gbq-2312k', DATE '2026-11-03', 5 FROM DUAL
    UNION ALL
    SELECT 'G12.32.01', 'truongvt3-seed-xhopt-261203', DATE '2026-12-03', 101 FROM DUAL
    UNION ALL
    SELECT 'G12.32.01', 'giangtvn-nap-ton-sit-2312', DATE '2026-12-23', 2 FROM DUAL
    UNION ALL
    SELECT 'G12.32.01', 'giangtvn-nap-ton-sit-2312b', DATE '2026-12-23', 1 FROM DUAL
    */
  ) LOOP
    UPDATE STOCK_INVENTORY_DETAIL d
       SET d.OPENING_DATE = c_moc,
           d.UPDATED_BY   = CASE WHEN d.UPDATED_BY IS NULL OR d.UPDATED_BY = d.CREATED_BY THEN c_tag ELSE d.UPDATED_BY END,
           d.UPDATED_AT   = SYSDATE
     WHERE d.CREATED_BY = r.NGUOI_NAP
       AND d.OPENING_QTY IS NOT NULL
       AND d.OPENING_DATE = r.NGAY_CU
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
   KIEM 1 (chi doc) - boi den roi Ctrl+Enter.
   Truoc khi chay: 5 dong, tong SO_DONG = 210. Sau DOT 1: con 4 dong G12.32.01, tong 109. Sau DOT 2: 0 dong.

   SELECT b.CC, d.CREATED_BY, d.OPENING_DATE, COUNT(*) SO_DONG, SUM(d.OPENING_QTY) SO_LUONG
     FROM STOCK_INVENTORY_DETAIL d
     JOIN STOCK_INVENTORY i ON i.STOCK_INVENTORY_ID = d.STOCK_INVENTORY_ID
     JOIN (SELECT WAREHOUSE_ID, CONNECT_BY_ROOT CODE CC FROM WAREHOUSE
            START WITH CODE IN ('G12.32.01', 'G12.32.11') AND WH_LEVEL = 'BRANCH'
            CONNECT BY PRIOR WAREHOUSE_ID = PARENT_ID) b ON b.WAREHOUSE_ID = i.WAREHOUSE_ID
    WHERE d.OPENING_QTY IS NOT NULL AND (d.OPENING_DATE IS NULL OR d.OPENING_DATE <> DATE '2026-01-01')
    GROUP BY b.CC, d.CREATED_BY, d.OPENING_DATE
    ORDER BY 1, 2

   KIEM 2 (tren man): BM 07, tich Xuat du lieu bao cao, ky Nam 2026, khu vuc XII, Muoi an:
     Ton dau 200.000 - Nhap 250.000 - Xuat 54.000 - Ton cuoi 396.000

   HOAN TAC: chay tep doi-ngay-so-du-khoi-tao-kv1-kv12-261230-ROLLBACK.sql
   ============================================================================ */
