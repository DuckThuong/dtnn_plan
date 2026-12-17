-- T-408 / D12 (= V84-Q08, BA-84 Q8): PNK bỏ ô Nợ (DEBIT_ACCOUNT) / Có (CREDIT_ACCOUNT) KỂ CẢ PHIẾU CŨ.
-- Docs: phieu-nhap-kho.md (mẫu in C20a-HD không có Nợ/Có). Dữ liệu cũ GIỮ NGUYÊN trong DOC_ATTR (không xoá).
-- Làm gì: đặt STATUS = 0 cho 2 ô đầu phiếu của PNK ở DOC_TYPE_FIELD (form không còn hiện, kể cả mở phiếu cũ)
--         và 2 dòng placeholder ${DEBIT_ACCOUNT} / ${CREDIT_ACCOUNT} ở DOC_TEMPLATE_FIELD (mẫu in không còn lấp).
-- KHÔNG đụng: DOC_FIELD_RULE (luật REGEX chỉ-số của 261122 giữ nguyên — ô ẩn thì không có giá trị mới để kiểm),
--             DOC_ATTR (dữ liệu phiếu cũ), PXK / PHH (vẫn có Nợ/Có).
-- Tra theo DOC_TYPE_CODE + FIELD_KEY / PLACEHOLDER (không dùng ID — SIT có thể khác). DEV: DOC_TYPE_FIELD 34100/34101, DOC_TEMPLATE_FIELD 14233/14234.
-- MÃ DRY-RUN: c_dry := 1 (MẶC ĐỊNH) = chỉ in số dòng + ROLLBACK, không ghi gì; c_dry := 0 = ghi thật + COMMIT.
-- Chạy lại được: dòng đã STATUS = 0 thì bỏ qua. Sau khi chạy thật: PUT /category/api/doc-type/refresh-cache.
-- ROLLBACK: update-nhap-hang-261216-d12-pnk-bo-no-co-ROLLBACK.sql

DECLARE
  c_dry CONSTANT NUMBER := 0;
  c_by  CONSTANT VARCHAR2(60) := 'nhap-hang-261216-d12-pnk-bo-no-co';
  v_tid NUMBER;
  v_n   NUMBER;
  v_f   NUMBER := 0;
  v_t   NUMBER := 0;
BEGIN
  SELECT DOC_TYPE_ID INTO v_tid FROM DOC_TYPE WHERE DOC_TYPE_CODE = 'PNK';

  -- (1) Ô đầu phiếu Nợ / Có (không phải cột lưới)
  SELECT COUNT(*) INTO v_n FROM DOC_TYPE_FIELD
   WHERE DOC_TYPE_ID = v_tid AND GRID_KEY IS NULL AND FIELD_KEY IN ('DEBIT_ACCOUNT', 'CREDIT_ACCOUNT');
  IF v_n <> 2 THEN
    RAISE_APPLICATION_ERROR(-20121, 'PNK: mong đợi 2 ô Nợ/Có ở DOC_TYPE_FIELD, thấy ' || v_n || ' — dừng');
  END IF;
  UPDATE DOC_TYPE_FIELD
     SET STATUS = 0, UPDATED_BY = c_by, UPDATED_AT = SYSDATE
   WHERE DOC_TYPE_ID = v_tid AND GRID_KEY IS NULL AND FIELD_KEY IN ('DEBIT_ACCOUNT', 'CREDIT_ACCOUNT')
     AND STATUS = 1;
  v_f := SQL%ROWCOUNT;

  -- (2) Placeholder mẫu in
  UPDATE DOC_TEMPLATE_FIELD
     SET STATUS = 0, UPDATED_BY = c_by, UPDATED_AT = SYSDATE
   WHERE DOC_TYPE_ID = v_tid AND PLACEHOLDER IN ('${DEBIT_ACCOUNT}', '${CREDIT_ACCOUNT}')
     AND STATUS = 1;
  v_t := SQL%ROWCOUNT;

  DBMS_OUTPUT.PUT_LINE('PNK: DOC_TYPE_FIELD tắt ' || v_f || ' dòng (kỳ vọng 2 lần đầu, 0 khi chạy lại); DOC_TEMPLATE_FIELD tắt ' || v_t || ' dòng (kỳ vọng 2 / 0)');

  IF c_dry = 1 THEN
    ROLLBACK;
    DBMS_OUTPUT.PUT_LINE('*** DRY-RUN: đã ROLLBACK, chưa ghi gì. Đặt c_dry := 0 để ghi thật ***');
  ELSE
    COMMIT;
    DBMS_OUTPUT.PUT_LINE('Đã COMMIT. Nhớ PUT /category/api/doc-type/refresh-cache.');
  END IF;
END;
/

-- Kiểm SAU (chạy thật): PNK 2 ô STATUS 0 + 2 placeholder STATUS 0; PXK / PHH vẫn STATUS 1 (4 dòng) (dry-run: PNK còn STATUS 1)
SELECT t.DOC_TYPE_CODE, f.FIELD_KEY, f.STATUS, f.UPDATED_BY
  FROM DOC_TYPE_FIELD f JOIN DOC_TYPE t ON t.DOC_TYPE_ID = f.DOC_TYPE_ID
 WHERE t.DOC_TYPE_CODE IN ('PNK', 'PXK', 'PHH') AND f.GRID_KEY IS NULL AND f.FIELD_KEY IN ('DEBIT_ACCOUNT', 'CREDIT_ACCOUNT')
 ORDER BY t.DOC_TYPE_CODE, f.FIELD_KEY;
SELECT t.DOC_TYPE_CODE, f.PLACEHOLDER, f.STATUS, f.UPDATED_BY
  FROM DOC_TEMPLATE_FIELD f JOIN DOC_TYPE t ON t.DOC_TYPE_ID = f.DOC_TYPE_ID
 WHERE t.DOC_TYPE_CODE IN ('PNK', 'PXK', 'PHH') AND f.PLACEHOLDER IN ('${DEBIT_ACCOUNT}', '${CREDIT_ACCOUNT}')
 ORDER BY t.DOC_TYPE_CODE, f.PLACEHOLDER;
