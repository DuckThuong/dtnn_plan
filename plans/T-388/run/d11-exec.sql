-- Oracle DTNN_BUSINESS. 16/12/2026 (T-407 / D11 = V84-Q06, BA-84 Q6): mẫu in Phiếu nhập kho (DOC_TYPE PNK) đổi sang pnk-261216 = bố cục C20a-HD.
-- Docs: phieu-nhap-kho.md:206-214 (đầu mẫu Đơn vị / Mã QHNS / Bộ phận: Điểm kho + "Mẫu số C20a-HD"; người giao + Địa chỉ cùng dòng;
--   hợp đồng + Lệnh nhập kho; Nhập tại kho + Địa điểm; hàng ký hiệu A·B·C·D·1·2·3·4; dòng Cộng có "x" ở ĐVT và Đơn giá;
--   câu "04 bản…"; 5 ô ký 1 hàng NGƯỜI LẬP · NGƯỜI GIAO HÀNG · THỦ KHO · KẾ TOÁN TRƯỞNG · KT.CHI CỤC TRƯỞNG/PHÓ CHI CỤC TRƯỞNG).
--   KHÔNG có Nợ/Có, không "Số hiệu tài khoản"; dòng "Tích lượng kho sử dụng … kg" (vật tư) GIỮ.
-- Bản 261216 = bố cục mới dựng trên gói 261211 (chỉ word/document.xml khác; các mục khác trong gói .docx giống nhau byte-by-byte).
--   Giữ mọi placeholder / khối if: đang chạy; bỏ ${BRANCH_NAME_UP}, ${LOCATION_TRAIL_UP}, ${LOCATION_TRAIL} (khối đầu/chân cũ).
-- Nguồn: code/backend/category-service/src/main/resources/doc-templates/PNK-261216.docx
--   SHA-256 56FA03AD31390AF32546AF5D6332A6FD06E603DBE6E368901561B78AF095E27C (SHA12 56FA03AD3139)
-- ĐIỀU KIỆN TRƯỚC KHI CHẠY: đã upload tệp trên (đổi tên thành pnk-261216.docx) thành
--   ims:category/doc-templates/mauin-pnk-261216/pnk-261216.docx
--   (POST /category/api/storage-folders/folders/upload?bucket=ims&folderPath=category/doc-templates/mauin-pnk-261216).
--   Chưa upload mà chạy thì "Xem văn bản" PNK lỗi không thấy tệp.
-- Làm 3 việc, tra theo DOC_TYPE_CODE + khoá (KHÔNG dùng ID cứng — SIT có thể khác):
--   (1) DOC_FIELD_KEY NH_PNK_LNK_TEXT: nguồn SQL cho OPTION_LABEL — nhãn "số <số LNK> ngày d tháng M năm yyyy" của Lệnh nhập kho
--       cùng hợp đồng × điểm kho (LNK IMPORT, chưa Từ chối / Đã hủy, mới nhất theo ngày lập); không có thì "số … ngày … tháng … năm …".
--   (2) DOC_TEMPLATE_FIELD PNK: thêm placeholder ${LNK_TEXT} (ATTR CONTRACT_NO, OPTION_LABEL(NH_PNK_LNK_TEXT)).
--   (3) DOC_TYPE.TEMPLATE_PATH PNK → mauin-pnk-261216/pnk-261216.docx.
-- KHÔNG đụng STATUS của ${DEBIT_ACCOUNT} / ${CREDIT_ACCOUNT} và DOC_TYPE_FIELD Nợ/Có (T-408: update-nhap-hang-261216-d12-pnk-bo-no-co.sql).
-- MÃ DRY-RUN: c_dry := 1 (MẶC ĐỊNH) = chỉ in số dòng + ROLLBACK, không ghi gì; c_dry := 0 = ghi thật + COMMIT.
-- Chạy lại an toàn: khoá / placeholder đã có thì chỉ làm mới, TEMPLATE_PATH đã mới thì 0 dòng.
-- Giá trị cũ TEMPLATE_PATH (đọc 16/12/2026): DEV = category/doc-templates/mauin-pnk-261211/pnk-261211.docx (UPDATED_BY pnk-mau-in-261211).
--   SIT chưa SELECT được (timeout 10.0.1.111) — chạy SELECT đầu tệp và GHI LẠI giá trị cũ trước khi UPDATE; ROLLBACK cần giá trị đó.
-- Chạy xong: PUT /category/api/doc-type/refresh-cache rồi F5. PNK đã trình / ký ngoài / đã duyệt giữ tệp đã chốt;
--   chỉ bản nháp / xem trước nhận mẫu mới.
-- Khôi phục: update-nhap-hang-261216-d11-pnk-mau-in-c20a-ROLLBACK.sql
-- Mong đợi (chạy thật): PNK TEMPLATE_PATH = category/doc-templates/mauin-pnk-261216/pnk-261216.docx; ${LNK_TEXT} STATUS 1; khoá NH_PNK_LNK_TEXT 1 dòng. Dry-run: 3 SELECT cuối vẫn là giá trị cũ.

SELECT t.DOC_TYPE_CODE, t.TEMPLATE_PATH, t.UPDATED_BY, t.UPDATED_AT FROM DOC_TYPE t WHERE t.DOC_TYPE_CODE = 'PNK';

DECLARE
  c_dry CONSTANT NUMBER := 0;
  c_by  CONSTANT VARCHAR2(60) := 'nhap-hang-261216-d11-pnk-c20a';
  c_new CONSTANT VARCHAR2(200) := 'category/doc-templates/mauin-pnk-261216/pnk-261216.docx';
  c_ph  CONSTANT VARCHAR2(40) := '${LNK_TEXT}';
  c_src CONSTANT VARCHAR2(4000) := q'[SELECT :OPTION_VALUE VALUE, NVL((SELECT 'số ' || x.DOC_NO || ' ngày ' || TO_CHAR(x.DOC_DATE, 'FMDD') || ' tháng ' || TO_CHAR(x.DOC_DATE, 'FMMM') || ' năm ' || TO_CHAR(x.DOC_DATE, 'YYYY') FROM (SELECT l.DOC_NO, l.DOC_DATE FROM DOC_HEADER l JOIN DOC_HEADER_WAREHOUSE d ON d.DOC_HEADER_ID = l.DOC_HEADER_ID AND d.SOURCE = 'WAREHOUSE_ID' WHERE l.DOC_TYPE_CODE = 'LNK' AND l.DIRECTION = 'IMPORT' AND l.STATUS = 1 AND l.APPROVAL_STATUS NOT IN ('TuChoi', 'DaHuy') AND EXISTS (SELECT 1 FROM DOC_ATTR c WHERE c.DOC_HEADER_ID = l.DOC_HEADER_ID AND c.FIELD_KEY = 'CONTRACT_NO' AND TO_CHAR(c.VALUE) = :OPTION_VALUE) AND (SELECT MAX(s.WAREHOUSE_ID) FROM WAREHOUSE s WHERE s.WH_LEVEL = 'SITE' START WITH s.WAREHOUSE_ID = d.WAREHOUSE_ID CONNECT BY NOCYCLE PRIOR s.PARENT_ID = s.WAREHOUSE_ID) = (SELECT MAX(s.WAREHOUSE_ID) FROM WAREHOUSE s WHERE s.WH_LEVEL = 'SITE' START WITH s.WAREHOUSE_ID = TO_NUMBER(:WAREHOUSE_ID DEFAULT NULL ON CONVERSION ERROR) CONNECT BY NOCYCLE PRIOR s.PARENT_ID = s.WAREHOUSE_ID) ORDER BY l.DOC_DATE DESC NULLS LAST, l.DOC_HEADER_ID DESC) x WHERE ROWNUM = 1), 'số … ngày … tháng … năm …') LABEL FROM DUAL]';
  v_tid NUMBER;
  v_k   NUMBER := 0;
  v_p   NUMBER := 0;
  v_t   NUMBER := 0;
BEGIN
  SELECT DOC_TYPE_ID INTO v_tid FROM DOC_TYPE WHERE DOC_TYPE_CODE = 'PNK';

  -- (1) Khoá nguồn nhãn Lệnh nhập kho
  UPDATE DOC_FIELD_KEY
     SET SOURCE_KIND = 'SQL', SOURCE_REF = c_src, STATUS = 1, UPDATED_BY = c_by, UPDATED_AT = SYSDATE
   WHERE FIELD_KEY = 'NH_PNK_LNK_TEXT';
  v_k := SQL%ROWCOUNT;
  IF v_k = 0 THEN
    INSERT INTO DOC_FIELD_KEY
           (DOC_FIELD_KEY_ID, FIELD_KEY, LABEL_VI, DATA_TYPE, STORAGE, SOURCE_KIND, SOURCE_REF, SHOW_IN_LIST, DESCRIPTION, STATUS, CREATED_BY, CREATED_AT)
    VALUES (SEQ_DOC_FIELD_KEY.NEXTVAL, 'NH_PNK_LNK_TEXT', 'Nhãn Lệnh nhập kho trên bản in PNK', 'STRING', 'ATTR', 'SQL', c_src,
           0, 'Mẫu in PNK (C20a-HD): dòng "Lệnh nhập kho số … ngày …" theo cùng hợp đồng × điểm kho. OPTION_VALUE = số hợp đồng.', 1,
           c_by, SYSDATE);
    v_k := 1;
  END IF;

  -- (2) Placeholder mới của mẫu in PNK (đã có thì bật lại STATUS = 1)
  UPDATE DOC_TEMPLATE_FIELD
     SET STATUS = 1, UPDATED_BY = c_by, UPDATED_AT = SYSDATE
   WHERE DOC_TYPE_ID = v_tid AND PLACEHOLDER = c_ph AND NVL(STATUS, 0) <> 1;
  v_p := SQL%ROWCOUNT;
  INSERT INTO DOC_TEMPLATE_FIELD
         (DOC_TEMPLATE_FIELD_ID, DOC_TYPE_ID, PLACEHOLDER, SOURCE_KIND, FIELD_KEY, GRID_KEY, FORMAT_PATTERN, TRANSFORM, DEFAULT_TEXT, SORT_ORDER, STATUS, CREATED_BY, CREATED_AT)
  SELECT SEQ_DOC_TEMPLATE_FIELD.NEXTVAL, v_tid, c_ph, 'ATTR', 'CONTRACT_NO', NULL, NULL,
         'OPTION_LABEL(NH_PNK_LNK_TEXT)', 'số … ngày … tháng … năm …',
         (SELECT NVL(MAX(f.SORT_ORDER), 0) + 1 FROM DOC_TEMPLATE_FIELD f WHERE f.DOC_TYPE_ID = v_tid),
         1, c_by, SYSDATE
    FROM DUAL
   WHERE NOT EXISTS (SELECT 1 FROM DOC_TEMPLATE_FIELD f WHERE f.DOC_TYPE_ID = v_tid AND f.PLACEHOLDER = c_ph);
  v_p := v_p + SQL%ROWCOUNT;

  -- (3) Mẫu in mới
  UPDATE DOC_TYPE
     SET TEMPLATE_PATH = c_new, UPDATED_BY = 'pnk-mau-in-261216-c20a', UPDATED_AT = SYSDATE
   WHERE DOC_TYPE_CODE = 'PNK' AND TEMPLATE_PATH <> c_new;
  v_t := SQL%ROWCOUNT;

  DBMS_OUTPUT.PUT_LINE('PNK: NH_PNK_LNK_TEXT ghi ' || v_k || ' dòng (kỳ vọng 1); ${LNK_TEXT} ghi ' || v_p || ' dòng (kỳ vọng 1 lần đầu, 0 khi chạy lại); TEMPLATE_PATH đổi ' || v_t || ' dòng (kỳ vọng 1 / 0)');

  IF c_dry = 1 THEN
    ROLLBACK;
    DBMS_OUTPUT.PUT_LINE('*** DRY-RUN: đã ROLLBACK, chưa ghi gì. Đặt c_dry := 0 để ghi thật ***');
  ELSE
    COMMIT;
    DBMS_OUTPUT.PUT_LINE('Đã COMMIT. Nhớ PUT /category/api/doc-type/refresh-cache rồi F5.');
  END IF;
END;
/

-- Kiểm SAU (chạy thật; dry-run thì vẫn là giá trị cũ)
SELECT t.DOC_TYPE_CODE, t.TEMPLATE_PATH, t.UPDATED_BY FROM DOC_TYPE t WHERE t.DOC_TYPE_CODE = 'PNK';
SELECT t.DOC_TYPE_CODE, f.PLACEHOLDER, f.SOURCE_KIND, f.FIELD_KEY, f.TRANSFORM, f.STATUS
  FROM DOC_TEMPLATE_FIELD f JOIN DOC_TYPE t ON t.DOC_TYPE_ID = f.DOC_TYPE_ID
 WHERE t.DOC_TYPE_CODE = 'PNK' AND f.PLACEHOLDER = '${LNK_TEXT}';
SELECT k.FIELD_KEY, k.SOURCE_KIND, k.STATUS FROM DOC_FIELD_KEY k WHERE k.FIELD_KEY = 'NH_PNK_LNK_TEXT';
