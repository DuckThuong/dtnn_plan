/* ============================================================================
   CHUYEN BAO CAO BM 07 KHU VUC XII SANG DA DUYET (DU LIEU TEST) - 31/12/2026
   Nguoi lap : thuongtd6
   Chay      : SIT. DBeaver: Ctrl+A roi Ctrl+Enter (KHONG dung Alt+X). CHAY 2 LAN.

   Lan 1: 2 bao cao Thang 12/2026 da lap tren man hinh
            07ND345/001/2026/G12.32.11-ĐK4.KV12             (dang Cho duyet, da gui duyet)
            07ND345/001/2026/G12.32.11-Điểm kho khu vực XII (dang Du thao)
   Giua 2 lan: C12_QLH_CV1 lap bao cao Nam 2026 cua Chi cuc khu vuc XII tren man hinh.
            Phai lap SAU lan 1, vi bao cao Nam lay so tu 2 ban Thang 12 da duyet.
   Lan 2: chay lai ca tep nay, bao cao Nam 2026 cua Chi cuc sang Da duyet.

   Khong co chu ky that. Chi la du lieu test, khong dung de nghiem thu luong ky.
   Nhan biet: APPROVED_USER_NAME = 'Dữ liệu test BM 07', UPDATED_BY = dau cua script.
   So Muoi an tren bao cao khac so du kien thi bao loi, khong doi gi ca.
   Bao cao Nam lap truoc lan 1, hoac chua lap: bo qua (xem cau KIEM). Ban da duyet: bo qua.
   Luong ky dang mo cua ban ĐK4.KV12 giu nguyen (de hoan tac duoc), nen viec cho ky co the
   van hien o nguoi kiem tra bieu; bam duyet se bao trang thai khong hop le.
   Hoan tac: tep cung ten duoi -ROLLBACK.sql.
   ============================================================================ */
DECLARE
  c_tag     CONSTANT VARCHAR2(100) := 'thuongtd6-bm07-duyet-kv12-261231';
  c_nguoi   CONSTANT VARCHAR2(150) := 'Dữ liệu test BM 07';
  v_gio     DATE := CAST(SYSTIMESTAMP AT TIME ZONE 'Asia/Ho_Chi_Minh' AS DATE);
  v_dem     NUMBER;
  v_id      NUMBER;
  v_ma      VARCHAR2(255);
  v_tep     VARCHAR2(500);
  v_tao     DATE;
  v_duyet   DATE;
  v_doc     NUMBER;
  v_lam     NUMBER;
BEGIN
  FOR k IN (
    SELECT 1 TT, 'G12.32.11.002' MA_KHO, 'SITE' CAP, 'T' KY, DATE '2026-12-01' NGAY, 100000 DAU, 200000 CUOI FROM DUAL
    UNION ALL
    SELECT 2, 'DK-KV12', 'SITE', 'T', DATE '2026-12-01', 100000, 196000 FROM DUAL
    UNION ALL
    SELECT 3, 'G12.32.11', 'BRANCH', 'N', DATE '2026-01-01', 200000, 396000 FROM DUAL
    ORDER BY 1
  ) LOOP
    SELECT COUNT(*), MAX(r.REPORT_INSTANCE_ID), MAX(r.REPORT_CODE), MAX(r.UNSIGNED_FILE_KEY), MAX(r.CREATED_AT)
      INTO v_dem, v_id, v_ma, v_tep, v_tao
      FROM REPORT_INSTANCE r
      JOIN REPORT_CONFIG c ON c.REPORT_CONFIG_ID = r.REPORT_CONFIG_ID AND c.CODE = 'XNTTT'
      JOIN WAREHOUSE w ON w.WAREHOUSE_ID = r.ORG_ID AND w.CODE = k.MA_KHO AND w.WH_LEVEL = k.CAP
     WHERE r.PERIOD_TYPE = k.KY AND r.TIME = k.NGAY
       AND r.APPROVAL_STATUS IN ('DRAFT', 'PENDING') AND r.SIGN_SUBMIT_MODE IS NULL;
    IF v_dem > 1 THEN
      RAISE_APPLICATION_ERROR(-20001, k.MA_KHO || ': co ' || v_dem || ' ban chua duyet cung ky, can dung 1');
    END IF;
    v_lam := v_dem;

    IF v_lam = 1 AND k.TT = 3 THEN
      SELECT COUNT(*), MAX(r.APPROVED_AT) INTO v_dem, v_duyet
        FROM REPORT_INSTANCE r
        JOIN REPORT_CONFIG c ON c.REPORT_CONFIG_ID = r.REPORT_CONFIG_ID AND c.CODE = 'XNTTT'
        JOIN WAREHOUSE w ON w.WAREHOUSE_ID = r.ORG_ID AND w.CODE IN ('G12.32.11.002', 'DK-KV12') AND w.WH_LEVEL = 'SITE'
       WHERE r.PERIOD_TYPE = 'T' AND r.TIME = DATE '2026-12-01' AND r.APPROVAL_STATUS = 'APPROVED';
      IF v_dem < 2 OR v_tao < v_duyet THEN
        v_lam := 0;
      END IF;
    END IF;

    IF v_lam = 1 THEN
      IF v_tep IS NULL THEN
        RAISE_APPLICATION_ERROR(-20002, v_ma || ': chua co tep PDF');
      END IF;
      SELECT COUNT(*) INTO v_dem
        FROM (SELECT a.ROW_NO,
                     MAX(CASE WHEN LOWER(a.FIELD_KEY) = 'stt' THEN TO_CHAR(a.VALUE) END) STT,
                     MAX(CASE WHEN LOWER(a.FIELD_KEY) = 'goods_name' THEN TO_CHAR(a.VALUE) END) HANG,
                     MAX(CASE WHEN LOWER(a.FIELD_KEY) = 'ton_dau_sl' THEN TO_CHAR(a.VALUE) END) DAU,
                     MAX(CASE WHEN LOWER(a.FIELD_KEY) = 'ton_cuoi_sl' THEN TO_CHAR(a.VALUE) END) CUOI
                FROM REPORT_INSTANCE_ATTR a WHERE a.REPORT_INSTANCE_ID = v_id GROUP BY a.ROW_NO) x
       WHERE x.HANG = 'Muối ăn' AND REGEXP_COUNT(x.STT, '[.]') = 2
         AND x.DAU = TO_CHAR(k.DAU) AND x.CUOI = TO_CHAR(k.CUOI);
      IF v_dem <> 1 THEN
        RAISE_APPLICATION_ERROR(-20003, v_ma || ': so Muoi an khac du kien, khong duyet');
      END IF;

      UPDATE REPORT_INSTANCE
         SET APPROVAL_STATUS = 'APPROVED', APPROVED_USER_NAME = c_nguoi, APPROVED_AT = v_gio,
             SIGN_MODE = NVL(SIGN_MODE, 'PDF'), UPDATED_BY = c_tag, UPDATED_AT = v_gio
       WHERE REPORT_INSTANCE_ID = v_id;

      SELECT COUNT(*) INTO v_dem
        FROM DOCUMENT_LINK l
        JOIN DOCUMENT d ON d.DOCUMENT_ID = l.DOCUMENT_ID AND d.STATUS = 1
        JOIN DOCUMENT_FILE f ON f.DOCUMENT_ID = d.DOCUMENT_ID AND f.FILE_PATH IS NOT NULL
       WHERE l.OBJECT_TYPE = 'REPORT_INSTANCE' AND l.OBJECT_ID = v_id AND l.LINK_ROLE = 'CURRENT_VERSION';
      IF v_dem = 0 THEN
        SELECT SEQ_DOCUMENT.NEXTVAL INTO v_doc FROM DUAL;
        INSERT INTO DOCUMENT (DOCUMENT_ID, DOCUMENT_NO, DOCUMENT_NAME, DOCUMENT_TYPE, STATUS, CREATED_BY, CREATED_AT)
        VALUES (v_doc, v_ma, SUBSTR(v_tep, INSTR(v_tep, '/', -1) + 1), 'FILE_VERSION', 1, c_tag, v_gio);
        INSERT INTO DOCUMENT_FILE (FILE_ID, DOCUMENT_ID, FILE_NAME, FILE_PATH, UPLOADED_BY, UPLOADED_AT)
        VALUES (SEQ_DOCUMENT_FILE.NEXTVAL, v_doc, SUBSTR(v_tep, INSTR(v_tep, '/', -1) + 1), v_tep, c_tag, v_gio);
        INSERT INTO DOCUMENT_LINK (LINK_ID, OBJECT_TYPE, OBJECT_ID, DOCUMENT_ID, LINK_ROLE, CREATED_BY, CREATED_AT)
        VALUES (SEQ_DOCUMENT_LINK.NEXTVAL, 'REPORT_INSTANCE', v_id, v_doc, 'CURRENT_VERSION', c_tag, v_gio);
      END IF;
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
   Sau lan 1: 2 dong Thang 12 APPROVED. Sau lan 2: them dong Nam APPROVED. TEP phai khac rong.

   SELECT r.REPORT_INSTANCE_ID, r.REPORT_CODE, r.PERIOD_TYPE, r.APPROVAL_STATUS, r.APPROVED_USER_NAME, r.CREATED_BY,
          r.CREATED_AT, r.APPROVED_AT, r.UPDATED_BY,
          (SELECT MAX(f.FILE_PATH) FROM DOCUMENT_LINK l JOIN DOCUMENT_FILE f ON f.DOCUMENT_ID = l.DOCUMENT_ID
            WHERE l.OBJECT_TYPE = 'REPORT_INSTANCE' AND l.OBJECT_ID = r.REPORT_INSTANCE_ID) TEP
     FROM REPORT_INSTANCE r
     JOIN REPORT_CONFIG c ON c.REPORT_CONFIG_ID = r.REPORT_CONFIG_ID AND c.CODE = 'XNTTT'
    WHERE r.REPORT_CODE LIKE '07ND345/%/2026/G12.32.11-%'
    ORDER BY 1

   KIEM 2 (tren man): C12_QLH_CV1, BM 07, bo tich Xuat du lieu bao cao, ky Nam, 2026, Tim kiem;
     bam Ma bao cao xem duoc, Xuat Excel va Xuat PDF duoc.
   ============================================================================ */
