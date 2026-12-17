# T-142 (T-130b) — Rà mẫu in BBGN + grep `NHAP_DCNB` toàn BE (không sửa mã, không upload)

Ngày rà: 10/12/2026 (vòng 2). Nhánh BE `thuongtd6/feat/update-qlnh`. Nguồn mẫu: `code/backend/category-service/src/main/resources/doc-templates/`.

## A. Mẫu in BBGN — các khối điều kiện

Tệp đang dùng trên DEV: `DOC_TYPE.TEMPLATE_PATH` của `BBGN` = `category/doc-templates/mauin-bbgn-261209b/bbgn-261209b.docx` (tra Oracle DEV, UPDATED_BY=`bbgn-mau-in-261209b`).
Nguồn trong repo: `BBGN-261209b.docx` (SHA-256 `61B242954E9280E700DA3D5AFEEACA278C3EB2258B2DAD225850FF834105B7D5`). Cả 3 bản `BBGN-261208`, `BBGN-261209`, `BBGN-261209b` có cùng cấu trúc: 3 khối `if:METHOD='NHAP_DCNB'`, 3 khối `if:NOT (METHOD='NHAP_DCNB')`, 1 cặp khối bảng hàng theo `GOODS_CATEGORY_CODE`.

| # | Nội dung khối (document.xml) | Điều kiện hiện tại | Kết luận | Cần đổi thành |
|---|---|---|---|---|
| 1 | "I. Bên bàn giao: ${DELIVERER_SITE}" | `if:METHOD='NHAP_DCNB'` | **THIẾU DCGCC** | `if:METHOD IN ('NHAP_DCNB','NHAP_DCGCC')` |
| 1' | "I. Bên bàn giao: ${DELIVERER_ORG}" | `if:NOT (METHOD='NHAP_DCNB')` | **THIẾU DCGCC** (DCGCC đang rơi vào nhánh này ⇒ in Bên bàn giao là nhà cung cấp, sai tài liệu) | `if:NOT (METHOD IN ('NHAP_DCNB','NHAP_DCGCC'))` |
| 2 | "- Địa chỉ giao hàng: ${DELIVERER_ADDRESS}" | `if:METHOD='NHAP_DCNB'` | **THIẾU DCGCC** | như #1 |
| 2' | "- Địa chỉ giao hàng: ${RECEIVER_ADDRESS}" | `if:NOT (METHOD='NHAP_DCNB')` | **THIẾU DCGCC** | như #1' |
| 3 | "- Phần công việc từ ngày ${START_DATE} trở về trước thuộc trách nhiệm của ${DELIVERER_SITE}" | `if:METHOD='NHAP_DCNB'` | **THIẾU DCGCC** | như #1 |
| 3' | cùng câu nhưng `${DELIVERER_ORG}` | `if:NOT (METHOD='NHAP_DCNB')` | **THIẾU DCGCC** | như #1' |
| 4 | Bảng hàng 8 cột "Tên hàng" + "Số bao" | `if:GOODS_CATEGORY_CODE IN ('LT','MUOI') AND METHOD IN ('NHAP_DCNB','NHAP_DCGCC')` | Đã có DCGCC; **sai theo BA vòng 69 R01** (Số bao mọi luồng Lương thực·Muối) | `if:GOODS_CATEGORY_CODE IN ('LT','MUOI')` (bỏ vế METHOD) |
| 4' | Bảng hàng 7 cột "Tên VTHH" | `if:NOT (GOODS_CATEGORY_CODE IN ('LT','MUOI') AND METHOD IN ('NHAP_DCNB','NHAP_DCGCC'))` | như #4 | `if:NOT (GOODS_CATEGORY_CODE IN ('LT','MUOI'))` |

Căn cứ đổi #1–#3 (sửa kết luận "CHỜ BA" của vòng 1): brief T-130 chốt NHAP_DCGCC xử lý như NHAP_DCNB; `0-thiet-ke-tong-quan.md:256` Nhánh 1 "Điều chuyển nội bộ" gộp cả QĐ giữa các Chi cục; `bien-ban-giao-nhan.md:146` bên giao của Điều chuyển nội bộ chọn trong điểm kho dòng Đi; `:174` chỉ chia Điều chuyển nội bộ với nhóm nhà cung cấp. ⇒ KHÔNG còn chờ BA cho #1–#3.
Căn cứ #4: `bien-ban-giao-nhan.md:3`, `:123`, `:176` (BA chốt vòng 69 R01/R03: Số bao + nhãn "Tên hàng hóa" cho Lương thực·Muối MỌI luồng).

Câu `VISIBLE_WHEN` của `DOC_TYPE_FIELD` BAG_QTY (BBGN, lưới GOODS) trên DEV hiện tại (đọc Oracle DEV 10/12, UPDATED_BY=`bbgn-bang-hang-261208`):
`DIRECTION='IMPORT' AND CATEGORY_CODE IN ('LT','MUOI') AND METHOD IN ('NHAP_DCNB','NHAP_DCGCC')`
⇒ theo BA vòng 69 cần thành `DIRECTION='IMPORT' AND CATEGORY_CODE IN ('LT','MUOI')` — đổi cùng lúc với #4/#4' của mẫu in, nếu không cột Số bao in ra nhưng ô nhập ở form bị ẩn (hoặc ngược lại).
Lưu ý khi đổi #4: placeholder `${GOODS.BAG_QTY}` được thêm bởi data-261208-bbgn-mau-in-xem-van-ban.sql mục C — [Unverified] chưa tra DOC_TEMPLATE_FIELD trên DEV là đã chạy.

## B. Ai upload (AC-3)

- Tệp docx nguồn cần sửa: `code/backend/category-service/src/main/resources/doc-templates/BBGN-261209b.docx` (mẫu đang chạy). Sửa → lưu thành bản mới (đề xuất `BBGN-261210.docx`), KHÔNG ghi đè bản cũ.
- Khoá cần upload (đề xuất, theo quy ước các lần trước): `category/doc-templates/mauin-bbgn-261210/bbgn-261210.docx` (thư mục `category/doc-templates/mauin-bbgn-261210` trong Hệ thống › Quản lý File), cùng kiểu `mauin-bbgn-261209b/bbgn-261209b.docx` hiện dùng.
- Sau khi upload: SQL đổi `DOC_TYPE.TEMPLATE_PATH` (BBGN) từ `.../mauin-bbgn-261209b/bbgn-261209b.docx` sang khoá mới + sửa `DOC_TYPE_FIELD.VISIBLE_WHEN` BAG_QTY, rồi `PUT /category/api/doc-type/refresh-cache` + F5. Biên bản đã ký giữ tệp đã chốt lúc ký.
- Người làm: **@thuongtd6 tự upload** lên kho (dev không tự upload, theo AC-3). Dev chỉ chuẩn bị docx + SQL + ROLLBACK; docx do dev sửa phải kèm SHA-256 để @thuongtd6 so sau khi tải ngược.
- Chưa làm gì ở T-142: không sửa mã, không sửa docx, không upload.

## C. grep `NHAP_DCNB` — BE (`code/backend`, bỏ `build/`, `target/`, `.idea/`)

Lệnh: tìm chuỗi `NHAP_DCNB` trong *.java, *.sql, *.bpmn, *.xml, *.yml, *.json, *.properties, *.md dưới `code/backend`. Kết quả hôm nay: **129 lần / 23 tệp** (số 119/22 ở bản bàn giao vòng 1 là số lúc đó; tôi không còn bản đếm cũ để đối chiếu nguyên nhân chênh — [Inference] do tệp `update-nhap-hang-261210-pnk-dcnb-don-gia*.sql` thêm sau). Gồm 2 bpmn, 3 mã Java, 8 tệp SQL (6 cấu hình config-engine + 2 QLCL của category-service), 10 tệp test.
Điểm cần xử lý liên quan BBGN: chỉ `config-engine-service/src/main/resources/db/update-cau-hinh-qlnh-261207.sql:99` (đánh dấu ⚠ bên dưới). Còn lại hoặc đã có DCGCC, hoặc không liên quan BBGN (PNK/QLCL/test).
## Danh sách theo từng dòng

| Tệp:dòng | Loại | DCGCC | Liên quan BBGN |
|---|---|---|---|
| category-service/src/main/resources/db/nhap-hang-md-20261021/workflows/NHAP_LTM_DCNB.bpmn:7 | BPMN | Có quy trình DCGCC riêng | Không (có bước BBGN trong quy trình, nhưng dòng này chỉ khai method của quy trình) |
| category-service/src/main/resources/db/nhap-hang-md-20261021/workflows/NHAP_VT_DCNB.bpmn:12 | BPMN | Chưa (không có quy trình DCGCC) | Không (như trên) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-02-engine.sql:44 | SQL cấu hình (QLCL) | Chưa | Không (PKNCL/ORDER_NO, miễn Số lệnh xuất) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-02-engine.sql:72 | SQL cấu hình (QLCL) | Chưa | Không (PKNCL/ORDER_NO, miễn Số lệnh xuất) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-02-engine.sql:74 | SQL cấu hình (QLCL) | Chưa | Không (PKNCL/ORDER_NO, miễn Số lệnh xuất) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-02-engine.sql:76 | SQL cấu hình (QLCL) | Chưa | Không (PKNCL/ORDER_NO, miễn Số lệnh xuất) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-02-engine.sql:78 | SQL cấu hình (QLCL) | Chưa | Không (PKNCL/ORDER_NO, miễn Số lệnh xuất) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-02-engine.sql:80 | SQL cấu hình (QLCL) | Chưa | Không (PKNCL/ORDER_NO, miễn Số lệnh xuất) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-02-engine.sql:108 | SQL cấu hình (QLCL) | Chưa | Không (PKNCL/ORDER_NO, miễn Số lệnh xuất) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:50 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:51 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:55 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:58 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:59 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:65 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:82 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:85 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:90 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:92 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:95 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:104 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:113 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:115 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:117 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:119 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:121 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:123 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:125 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:127 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:132 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:133 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:136 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:139 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:140 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:146 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:163 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:166 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:171 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:173 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:176 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:185 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:194 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:196 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:198 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:200 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:202 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:204 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:206 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:208 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:210 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:213 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:214 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:217 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:220 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:221 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:227 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:244 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:247 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:252 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:254 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:257 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:263 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:272 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:274 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:276 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:278 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:280 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:282 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:284 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:286 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:288 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:293 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:307 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:309 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:322 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:324 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:337 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql:339 | SQL cấu hình (QLCL) | Chưa | Không (QLCL Vật tư trước xuất; tệp không có chữ BBGN) |
| config-engine-service/src/main/java/vn/gov/gdsr/speccore/configengine/service/approval/DocApprovalEngineAdapter.java:316 | Mã Java | Đã có | Gián tiếp (skipNoAccountSteps áp cho mọi loại CT nhập, gồm BBGN) |
| config-engine-service/src/main/java/vn/gov/gdsr/speccore/configengine/service/validation/DocConditionalLabels.java:17 | Mã Java (javadoc) | Chưa | Không |
| config-engine-service/src/main/java/vn/gov/gdsr/speccore/configengine/service/validation/DocFieldValidationServiceHelpers.java:98 | Mã Java (javadoc) | Đã có | Không (chú thích TRANSFER_PRICE của Lệnh/Phiếu nhập kho) |
| **⚠ config-engine-service/src/main/resources/db/update-cau-hinh-qlnh-261207.sql:99** | SQL cấu hình | CHƯA ⚠ | CÓ — BBGN.GOODS.BAG_QTY |
| config-engine-service/src/main/resources/db/update-cau-hinh-vong55-261203.sql:80 | SQL cấu hình | Đã có (cùng dòng) | Không (PNK.SAMPLING_MINUTES_NO) |
| config-engine-service/src/main/resources/db/update-nhap-hang-261210-pnk-dcnb-don-gia.sql:1 | SQL cấu hình | Đã có (cùng dòng) | Không (PNK) |
| config-engine-service/src/main/resources/db/update-nhap-hang-261210-pnk-dcnb-don-gia.sql:8 | SQL cấu hình | Đã có (cùng dòng) | Không (PNK) |
| config-engine-service/src/main/resources/db/update-nhap-hang-261210-pnk-dcnb-don-gia.sql:13 | SQL cấu hình | Đã có (cùng dòng) | Không (PNK) |
| config-engine-service/src/main/resources/db/update-nhap-hang-261210-pnk-dcnb-don-gia.sql:31 | SQL cấu hình | Đã có (cùng dòng) | Không (PNK) |
| config-engine-service/src/main/resources/db/update-nhap-hang-261210-pnk-dcnb-don-gia.sql:37 | SQL cấu hình | Đã có (cùng dòng) | Không (PNK) |
| config-engine-service/src/main/resources/db/update-nhap-hang-261210-pnk-dcnb-don-gia.sql:57 | SQL cấu hình | Đã có (cùng dòng) | Không (PNK) |
| config-engine-service/src/main/resources/db/update-nhap-hang-261210-pnk-dcnb-don-gia-ROLLBACK.sql:6 | SQL cấu hình (rollback) | Đã có (cùng dòng) | Không (PNK) |
| config-engine-service/src/main/resources/db/update-nhap-hang-261210-pnk-dcnb-don-gia-ROLLBACK.sql:7 | SQL cấu hình (rollback) | Đã có (cùng dòng) | Không (PNK) |
| config-engine-service/src/main/resources/db/update-nhap-hang-261210-pnk-dcnb-don-gia-ROLLBACK.sql:25 | SQL cấu hình (rollback) | Đã có (cùng dòng) | Không (PNK) |
| config-engine-service/src/main/resources/db/update-nhap-hang-261210-pnk-dcnb-don-gia-ROLLBACK.sql:43 | SQL cấu hình (rollback) | Đã có (cùng dòng) | Không (PNK) |
| config-engine-service/src/main/resources/db/update-nhap-hang-261210-pnk-dcnb-don-gia-ROLLBACK.sql:50 | SQL cấu hình (rollback) | Đã có (cùng dòng) | Không (PNK) |
| config-engine-service/src/main/resources/db/update-pnk-261206-hop-dong-dcnb-theo-kho-qd.sql:2 | SQL cấu hình | Đã có (cùng dòng) | Không (PNK) |
| config-engine-service/src/main/resources/db/update-pnk-261206-hop-dong-dcnb-theo-kho-qd.sql:11 | SQL cấu hình | Đã có (cùng dòng) | Không (PNK) |
| config-engine-service/src/main/resources/db/update-pnk-261206-hop-dong-dcnb-theo-kho-qd.sql:13 | SQL cấu hình | Đã có (cùng dòng) | Không (PNK) |
| config-engine-service/src/main/resources/db/update-pnk-261206-hop-dong-dcnb-theo-kho-qd-ROLLBACK.sql:5 | SQL cấu hình (rollback) | Đã có (cùng dòng) | Không (PNK) |
| config-engine-service/src/main/resources/db/update-pnk-261206-hop-dong-dcnb-theo-kho-qd-ROLLBACK.sql:7 | SQL cấu hình (rollback) | Đã có (cùng dòng) | Không (PNK) |
| config-engine-service/src/test/java/vn/gov/gdsr/speccore/configengine/service/approval/DocApprovalEngineAdapterSkipNoAccountTest.java:41 | Test | Chưa | CÓ — assert BBGN/ĐCNB |
| config-engine-service/src/test/java/vn/gov/gdsr/speccore/configengine/service/approval/DocApprovalEngineAdapterSkipNoAccountTest.java:55 | Test | Chưa | CÓ — assert BBGN/ĐCNB |
| config-engine-service/src/test/java/vn/gov/gdsr/speccore/configengine/service/approval/DocApprovalEngineAdapterSkipNoAccountTest.java:56 | Test | Chưa | Không |
| config-engine-service/src/test/java/vn/gov/gdsr/speccore/configengine/service/approval/DocApprovalEngineAdapterSkipNoAccountTest.java:73 | Test | Chưa | CÓ — assert BBGN/ĐCNB |
| config-engine-service/src/test/java/vn/gov/gdsr/speccore/configengine/service/DocFormRenderServiceConditionalLabelTest.java:65 | Test | Đã có (cùng dòng) | Không |
| config-engine-service/src/test/java/vn/gov/gdsr/speccore/configengine/service/DocFormRenderServiceConditionalLabelTest.java:85 | Test | Chưa | Không |
| config-engine-service/src/test/java/vn/gov/gdsr/speccore/configengine/service/DocFormRenderServiceConditionalLabelTest.java:92 | Test | Chưa | Không |
| config-engine-service/src/test/java/vn/gov/gdsr/speccore/configengine/service/DocFormRenderServiceConditionalLabelTest.java:103 | Test | Chưa | Không |
| config-engine-service/src/test/java/vn/gov/gdsr/speccore/configengine/service/impl/DocContractLabelRefreshTest.java:63 | Test | Chưa | Không |
| config-engine-service/src/test/java/vn/gov/gdsr/speccore/configengine/service/impl/DocTypePolicyServiceImplTest.java:468 | Test | Chưa | Không |
| config-engine-service/src/test/java/vn/gov/gdsr/speccore/configengine/service/impl/DocTypePolicyServiceImplTest.java:487 | Test | Chưa | Không |
| config-engine-service/src/test/java/vn/gov/gdsr/speccore/configengine/service/QualityBa301130OracleIT.java:107 | Test | Chưa | Không |
| config-engine-service/src/test/java/vn/gov/gdsr/speccore/configengine/service/QualityBa301130OracleIT.java:127 | Test | Chưa | Không |
| config-engine-service/src/test/java/vn/gov/gdsr/speccore/configengine/service/validation/DocConditionalLabelsTest.java:42 | Test | Đã có (cùng dòng) | Không |
| config-engine-service/src/test/java/vn/gov/gdsr/speccore/configengine/service/validation/DocConditionalLabelsTest.java:47 | Test | Chưa | Không |
| config-engine-service/src/test/java/vn/gov/gdsr/speccore/configengine/service/validation/DocConditionalLabelsTest.java:58 | Test | Chưa | Không |
| config-engine-service/src/test/java/vn/gov/gdsr/speccore/configengine/service/validation/DocConditionalLabelsTest.java:59 | Test | Chưa | Không |
| config-engine-service/src/test/java/vn/gov/gdsr/speccore/configengine/service/validation/DocConditionalLabelsTest.java:61 | Test | Chưa | Không |
| config-engine-service/src/test/java/vn/gov/gdsr/speccore/configengine/service/validation/DocConditionalLabelsTest.java:68 | Test | Chưa | Không |
| config-engine-service/src/test/java/vn/gov/gdsr/speccore/configengine/service/validation/DocConditionalLabelsTest.java:70 | Test | Chưa | Không |
| config-engine-service/src/test/java/vn/gov/gdsr/speccore/configengine/service/validation/DocFieldValidationServiceSubmitStepTest.java:233 | Test | Đã có (cùng dòng) | Không |
| config-engine-service/src/test/java/vn/gov/gdsr/speccore/configengine/service/validation/DocFieldValidationServiceSubmitStepTest.java:239 | Test | Đã có (cùng dòng) | Không |
| config-engine-service/src/test/java/vn/gov/gdsr/speccore/configengine/service/validation/DocFieldValidationServiceSubmitStepTest.java:244 | Test | Chưa | Không |
| config-engine-service/src/test/java/vn/gov/gdsr/speccore/configengine/service/validation/DocFieldValidationServiceSumScopedServerLimitTest.java:156 | Test | Chưa | Không |
| config-engine-service/src/test/java/vn/gov/gdsr/speccore/configengine/service/validation/DocFieldValidationServiceSumScopedServerLimitTest.java:160 | Test | Chưa | Không |
| config-engine-service/src/test/java/vn/gov/gdsr/speccore/configengine/service/validation/DocFieldValidationServiceSumScopedServerLimitTest.java:167 | Test | Chưa | Không |
| config-engine-service/src/test/java/vn/gov/gdsr/speccore/configengine/service/validation/DocFieldValidationServiceSumScopedServerLimitTest.java:179 | Test | Chưa | Không |
| config-engine-service/src/test/java/vn/gov/gdsr/speccore/configengine/service/validation/DocFieldValidationServiceSumScopedServerLimitTest.java:181 | Test | Chưa | Không |
| config-engine-service/src/test/java/vn/gov/gdsr/speccore/configengine/service/validation/DocFieldValidationServiceTransferQtyMessageTest.java:70 | Test | Chưa | Không |
| inventory-service/src/test/java/vn/gov/gdsr/speccore/inventory/service/impl/TestCatalogs.java:82 | Test | Đã có (cùng dòng) | Không |

## Ghi chú theo tệp

- `category-service/src/main/resources/db/nhap-hang-md-20261021/workflows/NHAP_LTM_DCNB.bpmn` (1 dòng): Có quy trình riêng NHAP_LTM_DCGCC.bpmn:method=NHAP_DCGCC
- `category-service/src/main/resources/db/nhap-hang-md-20261021/workflows/NHAP_VT_DCNB.bpmn` (1 dòng): KHÔNG có NHAP_VT_DCGCC.bpmn — Vật tư chưa có quy trình DCGCC; ngoài phạm vi BBGN
- `category-service/src/main/resources/db/qlcl-ba-alignment-261130-02-engine.sql` (7 dòng): Chưa — luật QLCL chỉ ĐCNB; hỏi BA riêng nếu DCGCC cũng miễn
- `category-service/src/main/resources/db/qlcl-ba-alignment-261130-03-vt-before-export.sql` (69 dòng): Chưa — như trên
- `config-engine-service/src/main/java/vn/gov/gdsr/speccore/configengine/service/approval/DocApprovalEngineAdapter.java` (1 dòng): Đã có — hằng METHOD_IMPORT_DCGCC :322, điều kiện :340-341 xét cả hai
- `config-engine-service/src/main/java/vn/gov/gdsr/speccore/configengine/service/validation/DocConditionalLabels.java` (1 dòng): Chú thích ví dụ — không cần đổi
- `config-engine-service/src/main/java/vn/gov/gdsr/speccore/configengine/service/validation/DocFieldValidationServiceHelpers.java` (1 dòng): Đã có DCGCC ở dòng kế (:99)
- `config-engine-service/src/main/resources/db/update-cau-hinh-qlnh-261207.sql` (1 dòng): ⚠ CHƯA DCGCC. Bản gốc 07/12; trên DEV đã bị data-261208-bbgn-bang-hang-hoa.sql (docs/database) đổi thành METHOD IN (DCNB,DCGCC). Chạy lại tệp này trên môi trường mới sẽ tạo VISIBLE_WHEN cũ.
- `config-engine-service/src/main/resources/db/update-cau-hinh-vong55-261203.sql` (1 dòng): Đã có (cùng dòng)
- `config-engine-service/src/main/resources/db/update-nhap-hang-261210-pnk-dcnb-don-gia.sql` (6 dòng): Đã có (cùng dòng)
- `config-engine-service/src/main/resources/db/update-nhap-hang-261210-pnk-dcnb-don-gia-ROLLBACK.sql` (5 dòng): Đã có (cùng dòng)
- `config-engine-service/src/main/resources/db/update-pnk-261206-hop-dong-dcnb-theo-kho-qd.sql` (3 dòng): Đã có (cùng dòng)
- `config-engine-service/src/main/resources/db/update-pnk-261206-hop-dong-dcnb-theo-kho-qd-ROLLBACK.sql` (2 dòng): Đã có (cùng dòng)

Tổng cộng: 129 lần / 23 tệp (src, bỏ build/.idea).


