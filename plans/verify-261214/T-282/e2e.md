# T-282 (V83-R02) — E2E local, 14/12/2026 ~17:52–17:55

## Môi trường
- BE local `config-engine-service` tự bật ở cổng **8114** (`bootRun --args=--server.port=8114`, 17:50, cây code có f15c91008 +
  bản sửa Sonar sau này là 2668a75d0) — cổng 8104 do ghế khác bật/tắt liên tục nên không dùng chung. DB DEV.
- Gọi API như FE màn Quản lý văn bản: `POST /api/business-minutes/create`, header `X-Doc-Screen: DOCUMENT_MANAGEMENT`.
  Script: `scripts/local-api.js` (đăng nhập web DEV bằng Chrome headless lấy token; không ghi token/mật khẩu).
- Tài khoản `DEV_ACC_LUONG_CHICUC2` (Chi cục KV2). Lần đầu bằng tài khoản quản trị bị chặn
  "Chỉ được thao tác văn bản do cấp đơn vị của mình ban hành." (đúng luật, không liên quan T-282).

## Căn cứ
04/QĐ-CC-KV2 (DOC_HEADER 37181) — QĐ điều chuyển nội bộ Chi cục, DaDuyet, NHAP_LTM_DCNB, hàng 52 (UOM 5), dòng **Đến**:
ĐK3.KV2 100016 = 300 · ĐK4.KV2 100030 = 300 · ĐK6.KV2 100001 = 400 → tổng **1.000**. Chưa có QĐ giao NV nào căn cứ QĐ này.

## Ca chạy (payload `body-*.json`, phản hồi `e2e-*.json`)
| Ca | Phân bổ WH_ASSIGN | Mong đợi | Thực tế |
|---|---|---|---|
| e2e-1-vuot | 100016 = 600, 100030 = 401 (tổng 1.001) | Chặn, câu báo vượt tổng | **400** "Số lượng nhập (bảng Thông tin chi tiết, dòng 1) tổng Số lượng nhập của chứng từ là 1.001, vượt SL theo quyết định 300 (còn lại tối đa 300)" |
| e2e-2-dat | 100016 = 500, 100030 = 500 (tổng 1.000 = tổng Đến) | Lưu được | **400** "… tổng Số lượng nhập của chứng từ là 1.000, vượt SL theo quyết định 300 (còn lại tối đa 300)" |

Không ca nào ghi DB (cả hai 400) → không có dữ liệu cần dọn.

## Kết luận: AC-1 E2E CHƯA ĐẠT — bị chặn TRƯỚC `DocBasisQuantityValidator`
Câu báo đến từ `DocFieldValidationService.checkRowSums` (luật cấu hình), không phải từ validator của T-282:
- `DOC_FIELD_RULE` **10304**: `WH_ASSIGN.DOC_QTY` `SUM_SCOPED` `;GOODS_ID` so với `DECISION_QTY`.
- `DECISION_QTY` là cột máy chủ tự tính (`DOC_TYPE_FIELD` **31711**, READONLY_WHEN=ALWAYS, nguồn SQL,
  UPDATED_BY song-xuan-sync-decision-261129): cộng `DOC_QTY` các dòng không phải Đi của QĐ căn cứ có kho **nằm trên nhánh tổ
  tiên của WAREHOUSE_ID dòng** (`START WITH :WAREHOUSE_ID CONNECT BY PRIOR PARENT_ID`). QĐ ĐCNB Chi cục ghi dòng Đến ở cấp
  điểm kho ⇒ dòng 100016 chỉ thấy 300 ⇒ luật tổng theo Tên hàng lấy hạn mức 300 của dòng đầu.
- Ca căn cứ QĐ giữa các Chi cục vẫn đúng vì dòng Đến ghi ở cấp Chi cục (tổ tiên của mọi điểm kho).

Muốn ca 500 + 500 lưu được phải sửa nguồn SQL của `DOC_TYPE_FIELD` 31711 (dữ liệu cấu hình, cần script + LEAD chạy) — ngoài
phạm vi sửa mã ban đầu của brief (chỉ `DocBasisQuantityValidator.checkGroup`). Đã hỏi LEAD hướng xử lý.
Unit test của validator (ca phân bổ khác điểm kho tổng ≤ cho lưu / vượt chặn) vẫn xanh: 29/0.

## Hướng xử lý (LEAD chốt (1): sửa gốc ở 31711)
Script commit 77dedb325 (CHƯA CHẠY, chờ LEAD/anh chạy trên DEV):
`config-engine-service/src/main/resources/db/update-qdnh-261214-v83-r02-decision-qty-dcnb-chi-cuc.sql` + `-ROLLBACK.sql`.
Thêm nhánh OR: căn cứ `METHOD='NHAP_DCNB'` ⇒ cộng mọi dòng Đến cùng Tên hàng có kho thuộc CÙNG Chi cục (WH_LEVEL=BRANCH)
với WAREHOUSE_ID dòng. NHAP_DCGCC và nhánh V_SYNC_DECISION không đổi. Luật 10304 không đổi.
Chạy thử câu mới (chỉ đọc) trên DEV: 04/QĐ-CC-KV2 · hàng 52 · kho 100016 → **1000** (bản hiện hành 300).
Kiểm 14/12 sau khi soạn: 31711 vẫn LEN 1594, chưa có nhánh mới ⇒ E2E chạy lại khi LEAD báo đã áp.

## Lần 2 — 15/12/2026 ~08:35–08:40, sau khi LEAD áp script 31711 (08:33, LEN 2040, có nhánh NHAP_DCNB)
BE local 8114 bật lại từ HEAD 77dedb325 (`bootrun-8114-r2.log`), cùng tài khoản/payload như lần 1.

| Ca | Phân bổ | Mong đợi | Thực tế |
|---|---|---|---|
| e2e-r2-1-vuot | 600 + 401 = 1.001 | Chặn | **400** "… tổng Số lượng nhập của chứng từ là 1.001, vượt SL theo quyết định **1.000** (còn lại tối đa 1.000)" → hạn mức đã là tổng dòng Đến cùng Chi cục (lần 1 là 300) — ĐẠT |
| e2e-r2-2-dat | 500 + 500 = 1.000 | Lưu được | **400** "Số văn bản căn cứ "04/QĐ-CC-KV2" is not in the list of valid options." — qua được luật số lượng, bị chặn ở danh sách hợp lệ ô DECISION_NO |

Nguyên nhân ca 2: nguồn SQL ô `DECISION_NO` của QĐ giao NV (`DOC_TYPE_FIELD` 21121, tuyenhd-decision-no-sql-261211) chỉ nhận
QĐ ĐCNB Chi cục có `V_QDNH_INFO.BASIS_NO IS NULL`; 04/QĐ-CC-KV2 có căn cứ 315/QĐ-DTNN ⇒ bị loại. Không liên quan T-282
(lần 1 không thấy vì luật tổng chặn trước). Rà DEV: không có QĐ ĐCNB Chi cục nào (BASIS_NO null, DaDuyet) có ≥2 dòng Đến
cùng hàng khác điểm kho ⇒ cần tạo dữ liệu E2E-261214 để chạy ca lưu được. Không ca nào ghi DB.

## Lần 3 — 15/12/2026 ~08:39–09:01, dữ liệu E2E-261214 tự tạo
Tạo căn cứ qua API (BE local 8114, luong_chicuc2): **38105 14/QĐ-CC-KV2** QĐ ĐCNB Chi cục, không căn cứ, hàng 52 UOM 5,
dòng Đến 100016 = 300 · 100030 = 300 (tổng **600**) → Gửi duyệt EXTERNAL (tệp PDF test) → **DaDuyet** 08:47
(`e2e-r2-0-create-dcnb.json`, `e2e-r2-0d-*.json`). Ca vượt lần đầu 08:48 trả 500 `NoClassDefFoundError AppConstants$Direction`
do cây `code/backend` dùng chung bị ghế khác build lại khi BE đang chạy (`bootrun-8114-r4.log`) — không liên quan T-282.
BE bật lại 08:57 từ bản xuất riêng `%TEMP%\t282-src` (DocBasisQuantityValidator.java trùng HEAD 77dedb325; không có thay đổi
`src/main/java` nào sau 2668a75d0), `bootrun-8114-r6.log`. 31711 lúc chạy: UPDATED_BY qdnh-261214-v83-r02, LEN 2040.

| Ca | Phân bổ WH_ASSIGN (căn cứ 14/QĐ-CC-KV2) | Mong đợi | Thực tế |
|---|---|---|---|
| e2e-r4-1-vuot (`body-r4-vuot.json`) | 100016 = 450, 100030 = 151 (tổng 601) | Chặn | **400** "Số lượng nhập (bảng Thông tin chi tiết, dòng 1) tổng Số lượng nhập của chứng từ là 601, vượt SL theo quyết định 600 (còn lại tối đa 600)" — ĐẠT |
| e2e-r4-2-dat (`body-r4-dat.json`) | 100016 = **450** (> 300 của dòng Đến cùng điểm kho), 100030 = 150 (tổng 600) | Lưu được | **200** — lưu **38110 15/QĐ-CC-KV2** DuThao, CROSS_REF 43948 → 38105 — ĐẠT |

Ghi chú: lần chạy đầu ca đạt gửi `DECISION_QTY` 450/150 (tự điền tay) bị chặn "SL theo quyết định … does not match the source
data" vì ô này máy chủ tự tính = 600 (tổng Đến cùng Chi cục); `body-r4-*` gửi 600 như FE tự nạp. Ca 450 ở 100016 lưu được
chứng tỏ đã bỏ so từng điểm kho, chỉ so tổng theo Tên hàng.

**Kết luận AC-1 E2E: ĐẠT.** Ca giữa các Chi cục (AC-2) dựa vào unit test (29/0) — không chạy E2E lại.

Dữ liệu cần dọn (ghi `../tao-moi.tsv`): 38105, 38110 — script `../sql/don-t282-e2e-261214.sql` (mã 1e487c836fcb),
ROLLBACK `-ROLLBACK.sql` (mã 024d55fd2d36), chưa chạy, chờ LEAD. Cấu hình 31711 vẫn theo kế hoạch ROLLBACK b3116a2064d3 sau E2E
(do LEAD quyết, mục E).
