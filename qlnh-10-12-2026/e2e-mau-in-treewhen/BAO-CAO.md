# E2E local — Mẫu in BBGN 261210 + treeWhen BB giao nhận / độ kín (CLKK) — 10/12/2026 17:13–17:20

Môi trường: FE local `http://localhost:4400` (chạy sẵn, không dừng) + BE config-engine LOCAL `:8104` (`gradlew :config-engine-service:bootRun`, profile default → DB DEV; log `%TEMP%\dtnn-jira\ce-mauin.log`). Harness `%TEMP%\dtnn-jira\dev.cjs` qua `run171.ps1` (tài khoản admin, mật khẩu không ghi). Kịch bản mới: `%TEMP%\dtnn-jira\mauin-tree.cjs`, `mauin-bbgn.cjs`, `pdfinfo.cjs` (PDF → PNG + chữ).
Chặn ghi: harness chặn mọi non-GET không khớp danh sách đọc; kịch bản cây chặn thêm `**/start-execution**`. Non-GET đã đi qua trong cả phiên chỉ có `POST business-minutes/field-options/batch` và `POST business-minutes/grid-rows` (đọc). `BLOCKED []` (không có thao tác ghi nào bị kích hoạt). Không bấm Lưu/Gửi/Duyệt/Bắt đầu/Xác nhận.
"Xem văn bản" ở mode=view là **GET** `/config-engine/api/business-minutes/{id}/render?attachment=false&view=true` → không cần ngoại lệ POST.

## AC-1 — Cây CLKK_DK trước khi bắt đầu (MÔ PHỎNG) — ĐẠT
Cách làm giống T-171: route `decision-tree` lấy JSON THẬT của BE local, chỉ đổi `importStarted=false` (BE thật trả `started=true, importStarted=true`). Log `log-AC1-mo-phong.txt`.
- 18/QĐ-CC-HN (36754, QĐ xử lý 314/QĐ-DTNN = 36770): nhánh Chi cục chỉ còn Biên bản kiểm kê · BC KK đề xuất xử lý CL · **QĐ xử lý chênh lệch kiểm kê (314/QĐ-DTNN) ⊕** · Báo cáo kết quả. SỐ ⊕ nhập hàng = 1 (chỉ QĐ xử lý). **Không còn "BB giao nhận ⊕"** (ảnh T-171 cũ có node 3 "BB giao nhận ⊕" giữa BC KK và QĐ xử lý).
  Ảnh: `AC1-36754-mo-phong-cho-bat-dau.png`, `AC1-36754-mo-phong-cho-bat-dau-cay.png`; so với `plan and other/qlnh-kiem-ke-261210/e2e/36754-AC1-nhanh-QDxuly-cho-bat-dau.png`.
- 1539/QĐ-CC-HN (36176, QĐ xử lý 308/QĐ-DTNN = 36621): tương tự — chỉ ⊕ ở QĐ xử lý; **không có "BB giao nhận ⊕" và không có nhóm "KNCL sau khi nhập kho" / "Biên bản kiểm tra độ kín ⊕"**. Ảnh `AC1-36176-mo-phong-cho-bat-dau.png`, `...-cay.png`.
- Định nghĩa bước FE nhận (response `GET /category/api/bpm/read/flow-definition/NHAP_LTM_CLKK_DK`): `sp_BBGN` "Biên bản giao nhận" và `grp_KTCL_SAU2` "KNCL sau khi nhập kho (độ kín)" đều có `treeWhen = STOCKTAKE_HAS_DIFFERENCE='true' AND STOCKTAKE_RESOLUTION_APPROVED='true'` (log dòng `STEPDEF`). FE ẩn bước có `STOCKTAKE_RESOLUTION_APPROVED` khi chưa bắt đầu (`fe-angular/projects/dtnn/src/app/components/process-tree/store/import-tree-branch-extras.ts:85-87`).
- Giới hạn: trạng thái "chờ ⊕" là MÔ PHỎNG (DEV không có nhánh CLKK nào chưa bắt đầu, như T-171). Còn hiện ⊕ xám ở "Biên bản kiểm kê" / "Nhà kho A2" (bước kiểm kê, không phải bước nhập hàng — giống T-171).

## AC-2 — Cây CLKK_DK đã bắt đầu (DỮ LIỆU THẬT) — ĐẠT
Log `log-AC2-that.txt`. BE local: cả 2 nhánh `importStarted=true`.
- 36754 (hàng **Thóc Tẻ** — DOC_GRID_ATTR GOODS_NAME của BBKK 36756/BCDX 36758): … Biên bản kết thúc nhập kho (34) → **KNCL sau khi nhập kho (35)**: Biên bản lấy mẫu (36) · Biên bản bàn giao mẫu (37) · Phiếu kiểm nghiệm chất lượng (38) → **BB giao nhận ⊕ (39)** → **BB đối chiếu ⊕ (40)** → BB xác nhận KL CVHT → Bảng kê PNK → Kết thúc nhập hàng → Báo cáo kết quả. **Không có nhóm độ kín** (đúng: không phải Gạo). Ảnh `AC2-36754-that-da-bat-dau.png`, `...-cay.png`.
- 36176 (hàng **Gạo Tẻ - Hạt ngắn** — BBKK 36604/BCDX 36618): KNCL sau khi nhập kho (20: lấy mẫu · bàn giao mẫu · PKNCL) → **BB giao nhận ⊕ (24)** → **KNCL sau khi nhập kho (25): Biên bản kiểm tra độ kín lô hàng ⊕ (26)** → **BB đối chiếu ⊕ (27)**. Ảnh `AC2-36176-that-da-bat-dau.png`, `...-cay.png` (số thứ tự trên cây: 11 KNCL → 12 BB giao nhận → 13 KNCL độ kín → 14 BB đối chiếu).
- Version BPMN engine (SELECT `ACT_RE_PROCDEF`, max VERSION_): `NHAP_LTM_CLKK_DK` = **49**, `NHAP_LTM_CLKK_CUC` = **29**.
- Giới hạn: chỉ kiểm cây của `NHAP_LTM_CLKK_DK` (method NHAP_CLKK_DK). `NHAP_LTM_CLKK_CUC` v29 chỉ xác nhận có version trên engine, chưa mở cây nhánh CUC trên UI.

## AC-3 — Mẫu in BBGN (bbgn-261210) — ĐẠT phần có dữ liệu; ca (i) không có bản chưa ký
SELECT BBGN chiều IMPORT, STATUS=1, chưa ký (DuThao): DTHAU chỉ có hàng VT; **không có** NHAP_TTIEP / NHAP_DCGCC; DCNB có LT/MUOI/VT. Log `log-AC3-bbgn.txt`; chữ trích từ PDF `*-text.txt`.
BE local nạp đúng khoá: `Template loaded: 40010 bytes from category/doc-templates/mauin-bbgn-261210/bbgn-261210.docx` cho cả 5 lần render (`log-BE-local-mau-in.txt`); 40010 byte = kích thước `code/backend/category-service/src/main/resources/doc-templates/BBGN-261210.docx`. DOC_TYPE BBGN (id 403) TEMPLATE_PATH = khoá trên.

| Ca | DOC (Dự thảo) | Bên bàn giao | Địa chỉ giao hàng | "Phần công việc … trách nhiệm của" | Bảng hàng | Ảnh |
|---|---|---|---|---|---|---|
| (ii) DCNB Muối | 13137 BBGN/0219/2026/CC-HN | **Điểm kho Đông Anh** | Đông Anh, Hà Nội | Điểm kho Đông Anh | Tên hàng · ĐVT · Số lượng · **Số bao** · Đơn giá · Thành tiền · Ghi chú | `AC3-ii-13137-DCNB-MUOI-1-xem-van-ban.png`, `-pdf-p1.png` |
| (ii) DCNB LT | 13123 BBGN/0213/2026/CC-HN | **Điểm kho Đông Anh** | Đông Anh, Hà Nội | Điểm kho Đông Anh | có **Số bao** | `AC3-ii-13123-DCNB-LT-1-xem-van-ban.png`, `-pdf-p1.png` |
| (iii) VT Đấu thầu | 16276 BBGN/0402/2026/CC-HN | **Công ty CP Muối Văn Lý** (NCC) | Phúc Lý, Bắc Từ Liêm, Hà Nội (RECEIVER_ADDRESS) | Công ty CP Muối Văn Lý | **Tên VTHH**, không Số bao | `AC3-iii-16276-DTHAU-VT-1-xem-van-ban.png`, `-pdf-p1.png` |
| (iii) VT DCNB | 13095 BBGN/0208/2026/CC-HN | **Điểm kho Đông Anh** | Đông Anh, Hà Nội | Điểm kho Đông Anh | **Tên VTHH**, không Số bao | `AC3-iii-13095-DCNB-VT-1-xem-van-ban.png`, `-pdf-p1.png` |
| (i) LT Đấu thầu — bổ sung | 21954 BBGN/QA9-KTDC-LT/2026 (**Đã duyệt**, EXTERNAL) | **CÔNG TY TNHH SX VÀ TM MINH THẢO** (NCC) | Phúc Lý, Bắc Từ Liêm, Hà Nội | CÔNG TY … MINH THẢO | có **Số bao** | `AC3-i-21954-mau-hien-tai-pdf-p1.png` |

- (ii) Ở DB, 13137/13123 có `DELIVERER_ORG` = tên công ty nhưng bản in hiện Điểm kho (DELIVERER_SITE từ `DELIVERER_WAREHOUSE_ID=10`) → khối `if:METHOD IN ('NHAP_DCNB','NHAP_DCGCC')` hoạt động.
- Ô Số bao trống ở mọi ca vì chứng từ cũ không có dữ liệu số bao trong DOC_GRID_ATTR (đã SELECT 13137/13123/21954).
- **Lệch so với mô tả việc:** tiêu đề cột bảng LT/Muối in là **"Tên hàng"**, không phải "Tên hàng hóa". Chính tệp nguồn `BBGN-261210.docx` (khối `if:GOODS_CATEGORY_CODE IN ('LT','MUOI')`) ghi "Tên hàng" ⇒ bản in đúng mẫu; cần LEAD/BA xác nhận tên cột mong muốn.
- **Giới hạn ca (i):** DEV không có BBGN Lương thực/Muối Đấu thầu/Mua trực tiếp nào chưa ký (chỉ có 21954 Đã duyệt, EXTERNAL). Không tạo mới. Bổ sung bằng **GET** `/business-minutes/21954/render-current-template` (đọc, bản in theo mẫu hiện tại, có dấu "BẢN IN THEO MẪU HIỆN TẠI - CHƯA KÝ SỐ") — KHÔNG phải luồng "Xem văn bản" (Xem văn bản của bản Đã duyệt trả tệp đã lưu). Ghi chú dữ liệu: 21954 có PROCESS_KEY `NHAP_VT_DTHAU` dù hàng LT.
- NHAP_DCGCC: không có dữ liệu BBGN trên DEV — không kiểm được nhánh này của `METHOD IN (...)`.
- Không kiểm: ca chứng từ "Từ chối" (render có thể lấy tệp đã ký + dấu Từ chối thay vì mẫu).

## AC-4 — Không ghi DB DEV — ĐẠT
| | Trước (17:13:03) | Sau (17:20:31) |
|---|---|---|
| COUNT(DOC_HEADER) | 30827 | 30827 |
| MAX(DOC_HEADER_ID) | 37571 | 37571 |
| COUNT(DOC_ATTR) | 724730 | 724730 |
| MAX(UPDATED_AT) DOC_HEADER | 17:12:47 | 17:15:24 |

- UPDATED_AT các DOC dùng trong E2E không đổi: 36754 = 2026-12-03 09:41:20, 36770 = 2026-12-03 10:00:53, 36176 = 2026-12-02 09:52:43, 36621 = 2026-12-02 16:32:00, 21954 = 2026-11-18 14:19:16; 13137/13123/16276/13095 = null (trước và sau).
- MAX(UPDATED_AT) đổi do DOC 32065 (BCKQ/1148/2026/CC-HN/QLHDT, UPDATED_BY `qa9.hn.phocct`, 17:15:24) — tài khoản khác, không thuộc E2E này (E2E dùng admin, không mở DOC 32065).

## Dọn dẹp
BE local đã dừng: chỉ dừng đúng cây tiến trình do phiên này khởi động (cmd 53152 → wrapper java 31836/47520 → Gradle daemon 17456 tạo 17:12:48 bởi lần chạy này → app java 40712 + conhost). Cổng 8104 không còn lắng nghe; FE :4400 (PID 1996) giữ nguyên.

## Quan sát ngoài phạm vi
- Thanh "Hình thức" ở màn Nhập hàng hôm nay có ít chip hơn ảnh T-171 (không còn "Điều chuyển giữa các Chi cục", "Nhập chênh lệch kiểm kê do Cục ra quyết định"; "Vật tư - Thiết bị" → "Vật tư"). Chưa tìm nguyên nhân (FE đổi hay cấu hình DEV đổi).
- BBGN DCNB in "Phần công việc từ ngày …/…/20… trở về trước" vì chứng từ cũ thiếu START_DATE (dữ liệu, không phải mẫu).
