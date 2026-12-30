/* ============================================================================
   NAP DU LIEU BM 07 CHO DIEM KHO DK4.KV12 (MA KHO G12.32.11.002) - 30/12/2026
   Nguoi lap : thuongtd6
   Nguon so  : BM07-SIT-khu-vuc-XII-du-lieu-can-nap.xlsx
               Dot 2 (30/12, bo sung): muoi an 2 lo, xuong DT4 1 lo - theo yeu cau Tester 30/12
   Chay      : SIT. DBeaver: Ctrl+A roi Ctrl+Enter (KHONG dung Alt+X).

   Ghi gi:
     - 6 ngan, 11 lo moi trong Kho K1, K2, K3
     - 11 dong ton kho, 11 chi tiet ton
     - 17 bien dong Da duyet (11 nhap, 6 xuat)
     - 17 the kho Da duyet, moi the 1 dong so
   Moi dong co CREATED_BY = 'nap-bm07-kv12-261230'.

   An toan:
     - Thieu kho / thieu hang / trung ma lo / so BM 07 lech => hoan tac tat ca.
     - Chay lai ca tep: lo nao da nap thi bo qua, chi ghi lo con thieu.
     - OPENING_QTY de trong, vi BM 07 cong ca OPENING_QTY lan bien dong nhap.
     - Khong dong vao muoi, xuong DT4 san co o Diem kho khu vuc XII; khong dong vao ky chot thang.
   Cau kiem va khoi xoa lai: o cuoi tep.
   ============================================================================ */
DECLARE
  c_user  CONSTANT VARCHAR2(100) := 'nap-bm07-kv12-261230';
  c_site  CONSTANT VARCHAR2(30)  := 'G12.32.11.002';
  c_gao   CONSTANT VARCHAR2(50)  := '01.02.01.02.02.03';
  c_thom  CONSTANT VARCHAR2(50)  := '01.02.01.01.01.03';
  c_bat   CONSTANT VARCHAR2(50)  := '02.01.02';
  c_phao  CONSTANT VARCHAR2(50)  := '02.02';
  c_mpd   CONSTANT VARCHAR2(50)  := '02.13.02';
  c_muoi  CONSTANT VARCHAR2(50)  := '04.01';
  c_xuong CONSTANT VARCHAR2(50)  := '02.05.04';
  c_nam   CONSTANT DATE          := DATE '2026-01-01';

  v_site_id NUMBER;
  v_dem     NUMBER;

  TYPE t_hang IS TABLE OF BOOLEAN INDEX BY VARCHAR2(50);
  g_moi t_hang; -- mat hang vua nap trong lan chay nay

  FUNCTION tao_kho(p_cha VARCHAR2, p_ma VARCHAR2, p_ten VARCHAR2, p_cap VARCHAR2) RETURN NUMBER IS
    v_cha NUMBER;
    v_id  NUMBER;
    v_n   NUMBER;
  BEGIN
    SELECT COUNT(*), MAX(w.WAREHOUSE_ID) INTO v_n, v_cha
      FROM (SELECT WAREHOUSE_ID, CODE, STATUS FROM WAREHOUSE
             START WITH WAREHOUSE_ID = v_site_id
             CONNECT BY PRIOR WAREHOUSE_ID = PARENT_ID) w
     WHERE w.CODE = p_cha AND w.STATUS = 1;
    IF v_n <> 1 THEN
      RAISE_APPLICATION_ERROR(-20001, 'Khong thay kho ' || p_cha || ' trong ' || c_site);
    END IF;
    SELECT COUNT(*), MAX(CASE WHEN CREATED_BY = c_user AND PARENT_ID = v_cha THEN WAREHOUSE_ID END) INTO v_n, v_id
      FROM WAREHOUSE WHERE CODE = p_ma;
    IF v_id IS NOT NULL THEN
      RETURN v_id; -- da tao o lan chay truoc
    ELSIF v_n > 0 THEN
      RAISE_APPLICATION_ERROR(-20002, 'Ma kho ' || p_ma || ' da co san, khong phai do script nay tao');
    END IF;
    v_id := SEQ_WAREHOUSE.NEXTVAL;
    INSERT INTO WAREHOUSE (WAREHOUSE_ID, CODE, PARENT_ID, NAME, WH_LEVEL, STATUS, CREATED_BY, CREATED_AT)
    VALUES (v_id, p_ma, v_cha, p_ten, p_cap, 1, c_user, SYSDATE);
    RETURN v_id;
  END tao_kho;

  PROCEDURE tao_the(p_lo NUMBER, p_g GOODS%ROWTYPE, p_chieu VARCHAR2, p_ngay DATE, p_so_phieu VARCHAR2,
                    p_so_the VARCHAR2, p_sl NUMBER, p_ton NUMBER, p_gia NUMBER) IS
    v_the NUMBER := SEQ_STOCK_CARD.NEXTVAL;
  BEGIN
    INSERT INTO STOCK_CARD (STOCK_CARD_ID, CARD_TYPE, CARD_NO, WAREHOUSE_ID, GOODS_ID, CARD_DATE, STATUS, UNIT_PRICE,
                            APPROVAL_STATUS, VOUCHER_NO, VOUCHER_DIRECTION, CREATED_BY, CREATED_AT)
    VALUES (v_the, 'STOCK_CARD', p_so_the, p_lo, p_g.GOODS_ID, p_ngay, 1, p_gia,
            'DaDuyet', p_so_phieu, p_chieu, c_user, SYSDATE);
    INSERT INTO STOCK_LEDGER (LEDGER_ID, STOCK_CARD_ID, TXN_DATE, TXN_DOC_NO, DESCRIPTION, GOODS_ID, GOODS_NAME,
                              GOODS_CODE, UOM, IN_QTY, OUT_QTY, BOOK_QTY, UNIT_PRICE, CREATED_BY, CREATED_AT)
    VALUES (SEQ_STOCK_LEDGER.NEXTVAL, v_the, p_ngay, p_so_phieu,
            CASE p_chieu WHEN 'IMPORT' THEN 'Nhập kho theo phiếu ' ELSE 'Xuất kho theo phiếu ' END || p_so_phieu,
            p_g.GOODS_ID, p_g.GOODS_NAME, p_g.GOODS_CODE, p_g.UOM,
            CASE p_chieu WHEN 'IMPORT' THEN p_sl END,
            CASE p_chieu WHEN 'EXPORT' THEN p_sl END,
            p_ton, p_gia, c_user, SYSDATE);
  END tao_the;

  PROCEDURE ghi_bien_dong(p_ton_id NUMBER, p_ct_id NUMBER, p_lo NUMBER, p_goods NUMBER, p_loai VARCHAR2,
                          p_hinh_thuc VARCHAR2, p_ngay DATE, p_so_phieu VARCHAR2, p_sl NUMBER, p_ton NUMBER,
                          p_gia NUMBER) IS
    v_bd NUMBER := SEQ_STOCK_MOVEMENT.NEXTVAL;
  BEGIN
    INSERT INTO STOCK_MOVEMENT (MOVEMENT_ID, STOCK_INVENTORY_ID, MOVEMENT_TYPE, TOTAL_QTY, DESCRIPTION, BALANCE_AFTER,
                                WAREHOUSE_ID, GOODS_ID, METHOD, APPROVED_AT, MOVEMENT_DATE, MOVEMENT_STATUS,
                                CREATED_BY, CREATED_AT)
    VALUES (v_bd, p_ton_id, p_loai, p_sl,
            CASE p_loai WHEN 'IMPORT' THEN 'Nhập kho theo phiếu ' ELSE 'Xuất kho theo phiếu ' END || p_so_phieu,
            p_ton, p_lo, p_goods, p_hinh_thuc, CAST(p_ngay + 10/24 AS TIMESTAMP), p_ngay, 'APPROVED',
            c_user, SYSDATE);
    INSERT INTO STOCK_MOVEMENT_DETAIL (MOVEMENT_DETAIL_ID, MOVEMENT_ID, STOCK_INVENTORY_DETAIL_ID, QTY, UNIT_PRICE,
                                       CREATED_BY, CREATED_AT)
    VALUES (SEQ_STOCK_MOVEMENT_DETAIL.NEXTVAL, v_bd, p_ct_id, p_sl, p_gia, c_user, SYSDATE);
  END ghi_bien_dong;

  /* Mot lo = 1 mat hang, 1 don gia. p_stt_xuat trong = lo khong co xuat. */
  PROCEDURE nap_lo(p_ngan VARCHAR2, p_so_lo NUMBER, p_hang VARCHAR2, p_gia NUMBER,
                   p_ngay_nhap DATE, p_sl_nhap NUMBER, p_stt_nhap VARCHAR2,
                   p_ngay_xuat DATE DEFAULT NULL, p_sl_xuat NUMBER DEFAULT 0, p_stt_xuat VARCHAR2 DEFAULT NULL,
                   p_ht_xuat VARCHAR2 DEFAULT 'XUAT_CTRO') IS
    v_g    GOODS%ROWTYPE;
    v_lo   NUMBER;
    v_ton  NUMBER;
    v_ct   NUMBER;
    v_con  NUMBER := p_sl_nhap - NVL(p_sl_xuat, 0);
    v_pn   VARCHAR2(30) := 'PNK/DK4.KV12/' || TO_CHAR(p_ngay_nhap, 'YYYY') || '/' || p_stt_nhap;
    v_px   VARCHAR2(30);
    v_co   NUMBER;
  BEGIN
    SELECT COUNT(*) INTO v_co
      FROM STOCK_MOVEMENT m JOIN WAREHOUSE w ON w.WAREHOUSE_ID = m.WAREHOUSE_ID
     WHERE w.CODE = p_ngan || '-L' || p_so_lo AND m.CREATED_BY = c_user;
    IF v_co > 0 THEN
      RETURN; -- lo da nap o lan chay truoc
    END IF;
    g_moi(p_hang) := TRUE;

    BEGIN
      SELECT g.* INTO v_g FROM GOODS g WHERE g.GOODS_CODE = p_hang AND g.STATUS = 1;
    EXCEPTION
      WHEN NO_DATA_FOUND THEN RAISE_APPLICATION_ERROR(-20003, 'Khong thay hang ' || p_hang);
      WHEN TOO_MANY_ROWS THEN RAISE_APPLICATION_ERROR(-20004, 'Trung ma hang ' || p_hang);
    END;

    v_lo  := tao_kho(p_ngan, p_ngan || '-L' || p_so_lo, 'Lô ' || p_so_lo, 'LOT');
    v_ton := SEQ_STOCK_INVENTORY.NEXTVAL;
    v_ct  := SEQ_STOCK_INVENTORY_DETAIL.NEXTVAL;

    INSERT INTO STOCK_INVENTORY (STOCK_INVENTORY_ID, GOODS_ID, WAREHOUSE_ID, TOTAL_QTY, HOLD_QTY, CREATED_BY, CREATED_AT)
    VALUES (v_ton, v_g.GOODS_ID, v_lo, v_con, 0, c_user, SYSDATE);
    INSERT INTO STOCK_INVENTORY_DETAIL (STOCK_INVENTORY_DETAIL_ID, STOCK_INVENTORY_ID, QTY, UNIT_PRICE,
                                        IMPORT_VOUCHER_NO, GOODS_CONDITION, IMPORT_YEAR, CREATED_BY, CREATED_AT)
    VALUES (v_ct, v_ton, v_con, p_gia, v_pn, 'NORMAL', EXTRACT(YEAR FROM p_ngay_nhap), c_user, SYSDATE);

    ghi_bien_dong(v_ton, v_ct, v_lo, v_g.GOODS_ID, 'IMPORT', 'NHAP_DTHAU', p_ngay_nhap, v_pn, p_sl_nhap, p_sl_nhap, p_gia);
    tao_the(v_lo, v_g, 'IMPORT', p_ngay_nhap, v_pn,
            'TK-DK4.KV12/' || TO_CHAR(p_ngay_nhap, 'YYYY') || '/N' || p_stt_nhap, p_sl_nhap, p_sl_nhap, p_gia);

    IF p_stt_xuat IS NOT NULL THEN
      v_px := 'PXK/DK4.KV12/' || TO_CHAR(p_ngay_xuat, 'YYYY') || '/' || p_stt_xuat;
      ghi_bien_dong(v_ton, v_ct, v_lo, v_g.GOODS_ID, 'EXPORT', p_ht_xuat, p_ngay_xuat, v_px, -p_sl_xuat, v_con, p_gia);
      tao_the(v_lo, v_g, 'EXPORT', p_ngay_xuat, v_px,
              'TK-DK4.KV12/' || TO_CHAR(p_ngay_xuat, 'YYYY') || '/X' || p_stt_xuat, p_sl_xuat, v_con, p_gia);
    END IF;
  END nap_lo;

  /* Tinh lai theo cach BM 07 tren CA diem kho, so voi bang ket qua mong doi. Gia tri tinh bang trieu dong. */
  PROCEDURE doi_chieu(p_hang VARCHAR2, p_dau NUMBER, p_dau_gt NUMBER, p_nhap NUMBER, p_nhap_gt NUMBER,
                      p_xuat NUMBER, p_xuat_gt NUMBER, p_cuoi NUMBER, p_cuoi_gt NUMBER) IS
    v_dau NUMBER; v_dau_gt NUMBER; v_nhap NUMBER; v_nhap_gt NUMBER; v_xuat NUMBER; v_xuat_gt NUMBER;
    v_ton NUMBER; v_the NUMBER;
  BEGIN
    IF NOT g_moi.EXISTS(p_hang) THEN
      RETURN; -- mat hang nap tu truoc, so co the da thay doi do phat sinh that
    END IF;
    WITH kho AS (
      SELECT WAREHOUSE_ID FROM WAREHOUSE START WITH WAREHOUSE_ID = v_site_id CONNECT BY PRIOR WAREHOUSE_ID = PARENT_ID
    ), dong AS (
      SELECT d.QTY, d.UNIT_PRICE GIA,
             CASE WHEN COALESCE(CAST(m.MOVEMENT_DATE AS TIMESTAMP), m.APPROVED_AT) < c_nam THEN 1 ELSE 0 END TRUOC
        FROM STOCK_MOVEMENT m
        JOIN STOCK_MOVEMENT_DETAIL d ON d.MOVEMENT_ID = m.MOVEMENT_ID
        JOIN GOODS g ON g.GOODS_ID = m.GOODS_ID
       WHERE m.MOVEMENT_STATUS = 'APPROVED' AND g.GOODS_CODE = p_hang
         AND m.WAREHOUSE_ID IN (SELECT WAREHOUSE_ID FROM kho)
      UNION ALL
      SELECT d.OPENING_QTY, d.UNIT_PRICE, CASE WHEN d.OPENING_DATE IS NULL OR d.OPENING_DATE < c_nam + 1 THEN 1 ELSE 0 END
        FROM STOCK_INVENTORY_DETAIL d
        JOIN STOCK_INVENTORY i ON i.STOCK_INVENTORY_ID = d.STOCK_INVENTORY_ID
        JOIN GOODS g ON g.GOODS_ID = i.GOODS_ID
       WHERE d.OPENING_QTY IS NOT NULL AND g.GOODS_CODE = p_hang
         AND i.WAREHOUSE_ID IN (SELECT WAREHOUSE_ID FROM kho)
    )
    SELECT NVL(SUM(CASE WHEN TRUOC = 1 THEN QTY END), 0),
           NVL(SUM(CASE WHEN TRUOC = 1 THEN QTY * GIA END), 0) / 1000000,
           NVL(SUM(CASE WHEN TRUOC = 0 AND QTY > 0 THEN QTY END), 0),
           NVL(SUM(CASE WHEN TRUOC = 0 AND QTY > 0 THEN QTY * GIA END), 0) / 1000000,
           NVL(SUM(CASE WHEN TRUOC = 0 AND QTY < 0 THEN -QTY END), 0),
           NVL(SUM(CASE WHEN TRUOC = 0 AND QTY < 0 THEN -QTY * GIA END), 0) / 1000000
      INTO v_dau, v_dau_gt, v_nhap, v_nhap_gt, v_xuat, v_xuat_gt
      FROM dong;

    SELECT NVL(SUM(i.TOTAL_QTY), 0) INTO v_ton
      FROM STOCK_INVENTORY i JOIN GOODS g ON g.GOODS_ID = i.GOODS_ID
     WHERE g.GOODS_CODE = p_hang
       AND i.WAREHOUSE_ID IN (SELECT WAREHOUSE_ID FROM WAREHOUSE START WITH WAREHOUSE_ID = v_site_id
                              CONNECT BY PRIOR WAREHOUSE_ID = PARENT_ID);
    SELECT NVL(SUM(NVL(l.IN_QTY, 0) - NVL(l.OUT_QTY, 0)), 0) INTO v_the
      FROM STOCK_LEDGER l WHERE l.CREATED_BY = c_user AND l.GOODS_CODE = p_hang;

    IF v_dau <> p_dau OR v_dau_gt <> p_dau_gt OR v_nhap <> p_nhap OR v_nhap_gt <> p_nhap_gt
       OR v_xuat <> p_xuat OR v_xuat_gt <> p_xuat_gt
       OR v_dau + v_nhap - v_xuat <> p_cuoi OR v_dau_gt + v_nhap_gt - v_xuat_gt <> p_cuoi_gt
       OR v_ton <> p_cuoi OR v_the <> p_cuoi THEN
      RAISE_APPLICATION_ERROR(-20005, 'Lech so BM 07, hang ' || p_hang || ': dau ' || v_dau || '/' || v_dau_gt
        || ', nhap ' || v_nhap || '/' || v_nhap_gt || ', xuat ' || v_xuat || '/' || v_xuat_gt
        || ', ton kho ' || v_ton || ', the kho ' || v_the);
    END IF;
  END doi_chieu;

BEGIN
  SELECT COUNT(*), MAX(WAREHOUSE_ID) INTO v_dem, v_site_id
    FROM WAREHOUSE WHERE CODE = c_site AND WH_LEVEL = 'SITE' AND STATUS = 1;
  IF v_dem <> 1 THEN
    RAISE_APPLICATION_ERROR(-20000, 'Khong thay Diem kho ' || c_site || '. Kiem tra dang noi dung DB SIT');
  END IF;

  SAVEPOINT truoc_nap;
  BEGIN
    /* Ngan */
    v_dem := tao_kho('DK4.KV12-HOABINH-K1', 'DK4.KV12-HOABINH-K1-N2', 'Ngăn 2', 'COMPARTMENT');
    v_dem := tao_kho('DK4.KV12-HOABINH-K1', 'DK4.KV12-HOABINH-K1-N3', 'Ngăn 3', 'COMPARTMENT');
    v_dem := tao_kho('DK4.KV12-HOABINH-K2', 'DK4.KV12-HOABINH-K2-N1', 'Ngăn 1', 'COMPARTMENT');
    v_dem := tao_kho('DK4.KV12-HOABINH-K2', 'DK4.KV12-HOABINH-K2-N2', 'Ngăn 2', 'COMPARTMENT');
    v_dem := tao_kho('DK4.KV12-DONGTAC-K3', 'DK4.KV12-DONGTAC-K3-N1', 'Ngăn 1', 'COMPARTMENT');
    v_dem := tao_kho('DK4.KV12-DONGTAC-K3', 'DK4.KV12-DONGTAC-K3-N2', 'Ngăn 2', 'COMPARTMENT');

    /* A1, A2: gao trang trong; A3: gao trang thom */
    nap_lo('DK4.KV12-HOABINH-K1-N2', 1, c_gao,  11000,     DATE '2025-04-15', 300000, '001', DATE '2026-09-10', 200000, '001');
    nap_lo('DK4.KV12-HOABINH-K1-N2', 2, c_gao,  11300,     DATE '2026-05-20', 400000, '001');
    nap_lo('DK4.KV12-HOABINH-K1-N3', 1, c_thom, 11500,     DATE '2026-06-18', 200000, '002');
    /* B1, B2: nha bat 24,5 m2 */
    nap_lo('DK4.KV12-HOABINH-K2-N1', 1, c_bat,  20000000,  DATE '2025-06-10', 100,    '002', DATE '2026-10-12', 40,     '002');
    nap_lo('DK4.KV12-HOABINH-K2-N1', 2, c_bat,  21000000,  DATE '2026-08-05', 50,     '003');
    /* C1, C2: phao ao cuu sinh */
    nap_lo('DK4.KV12-HOABINH-K2-N2', 1, c_phao, 250000,    DATE '2025-06-17', 2000,   '003', DATE '2026-10-14', 600,    '003');
    nap_lo('DK4.KV12-HOABINH-K2-N2', 2, c_phao, 260000,    DATE '2026-08-12', 1000,   '004');
    /* D1: may phat dien 50 KVA */
    nap_lo('DK4.KV12-DONGTAC-K3-N1', 1, c_mpd,  400000000, DATE '2025-09-16', 10,     '004', DATE '2026-11-10', 2,      '004');
    /* Dot 2 - muoi an (muoi khong co hinh thuc xuat cap nen dung Xuat ban, luan phien doi hang) */
    nap_lo('DK4.KV12-DONGTAC-K3-N2', 1, c_muoi, 12000,     DATE '2025-04-22', 100000, '005', DATE '2026-10-21', 50000,  '005', 'XUAT_XBAN');
    nap_lo('DK4.KV12-DONGTAC-K3-N2', 2, c_muoi, 12200,     DATE '2026-04-16', 150000, '005');
    /* Dot 2 - xuong cao toc loai DT4 */
    nap_lo('DK4.KV12-DONGTAC-K3-N1', 2, c_xuong, 150000000, DATE '2025-08-19', 5,     '006', DATE '2026-10-14', 1,      '006');

    /*          hang    ton dau        nhap           xuat           ton cuoi   (so luong, trieu dong) */
    doi_chieu(c_gao,  300000, 3300,  400000, 4520,  200000, 2200,  500000, 5620);
    doi_chieu(c_thom, 0,      0,     200000, 2300,  0,      0,     200000, 2300);
    doi_chieu(c_bat,  100,    2000,  50,     1050,  40,     800,   110,    2250);
    doi_chieu(c_phao, 2000,   500,   1000,   260,   600,    150,   2400,   610);
    doi_chieu(c_mpd,  10,     4000,  0,      0,     2,      800,   8,      3200);
    doi_chieu(c_muoi, 100000, 1200,  150000, 1830,  50000,  600,   200000, 2430);
    doi_chieu(c_xuong, 5,     750,   0,      0,     1,      150,   4,      600);
  EXCEPTION
    WHEN OTHERS THEN
      ROLLBACK TO truoc_nap;
      RAISE;
  END;
  COMMIT;
END;

/* ============================================================================
   KIEM SAU KHI CHAY (chi doc) - boi den tung cau roi Ctrl+Enter. Dung: 17 dong.

   SELECT w.CODE, g.GOODS_NAME, m.MOVEMENT_TYPE, m.MOVEMENT_DATE, d.QTY, d.UNIT_PRICE, m.BALANCE_AFTER, i.TOTAL_QTY,
          c.CARD_NO, l.BOOK_QTY
     FROM STOCK_MOVEMENT m
     JOIN STOCK_MOVEMENT_DETAIL d ON d.MOVEMENT_ID = m.MOVEMENT_ID
     JOIN STOCK_INVENTORY i ON i.STOCK_INVENTORY_ID = m.STOCK_INVENTORY_ID
     JOIN WAREHOUSE w ON w.WAREHOUSE_ID = m.WAREHOUSE_ID
     JOIN GOODS g ON g.GOODS_ID = m.GOODS_ID
     LEFT JOIN STOCK_CARD c ON c.WAREHOUSE_ID = m.WAREHOUSE_ID AND c.VOUCHER_DIRECTION = m.MOVEMENT_TYPE
                           AND c.CREATED_BY = m.CREATED_BY
     LEFT JOIN STOCK_LEDGER l ON l.STOCK_CARD_ID = c.STOCK_CARD_ID
    WHERE m.CREATED_BY = 'nap-bm07-kv12-261230'
    ORDER BY w.CODE, m.MOVEMENT_DATE

   ============================================================================
   XOA LAI (chi chay khi can go bo) - boi den tu DECLARE toi END; roi Ctrl+Enter.
   Dung lai neu da co phieu / the / ton khac phat sinh tren cac lo nay.
   Luu y: xoa WAREHOUSE lam trigger dung lai toan bo WAREHOUSE_REL.

   DECLARE
     c_user CONSTANT VARCHAR2(100) := 'nap-bm07-kv12-261230';
     v_n NUMBER;
   BEGIN
     SELECT (SELECT COUNT(*) FROM STOCK_MOVEMENT m JOIN WAREHOUSE w ON w.WAREHOUSE_ID = m.WAREHOUSE_ID
              WHERE w.CREATED_BY = c_user AND NVL(m.CREATED_BY, '-') <> c_user)
          + (SELECT COUNT(*) FROM STOCK_CARD c JOIN WAREHOUSE w ON w.WAREHOUSE_ID = c.WAREHOUSE_ID
              WHERE w.CREATED_BY = c_user AND NVL(c.CREATED_BY, '-') <> c_user)
          + (SELECT COUNT(*) FROM STOCK_INVENTORY i JOIN WAREHOUSE w ON w.WAREHOUSE_ID = i.WAREHOUSE_ID
              WHERE w.CREATED_BY = c_user AND NVL(i.CREATED_BY, '-') <> c_user)
          + (SELECT COUNT(*) FROM WAREHOUSE x JOIN WAREHOUSE w ON w.WAREHOUSE_ID = x.PARENT_ID
              WHERE w.CREATED_BY = c_user AND NVL(x.CREATED_BY, '-') <> c_user)
       INTO v_n FROM DUAL;
     IF v_n > 0 THEN
       RAISE_APPLICATION_ERROR(-20010, 'Da co ' || v_n || ' dong phat sinh khac tren cac lo nay, khong xoa');
     END IF;
     DELETE FROM STOCK_LEDGER WHERE CREATED_BY = c_user;
     DELETE FROM STOCK_CARD WHERE CREATED_BY = c_user;
     DELETE FROM STOCK_MOVEMENT_DETAIL WHERE CREATED_BY = c_user;
     DELETE FROM STOCK_MOVEMENT WHERE CREATED_BY = c_user;
     DELETE FROM STOCK_INVENTORY_DETAIL WHERE CREATED_BY = c_user;
     DELETE FROM STOCK_INVENTORY WHERE CREATED_BY = c_user;
     DELETE FROM WAREHOUSE WHERE CREATED_BY = c_user;
     COMMIT;
   EXCEPTION
     WHEN OTHERS THEN ROLLBACK; RAISE;
   END;
   ============================================================================ */
