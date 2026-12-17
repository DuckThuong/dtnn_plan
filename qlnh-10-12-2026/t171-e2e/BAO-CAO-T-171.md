# T-171 — E2E local nhánh Nhập chênh lệch kiểm kê (T-151/T-152/T-153) — 10/12/2026

Môi trường: FE `http://localhost:4400` (đang chạy sẵn, nhánh `thuongtd6/feat/update-qlnh`, gồm commit `aced35e2` T-152) + BE config-engine LOCAL `:8104` (bootRun working tree, gồm code T-151 chưa commit) trỏ DB DEV. Playwright (harness `dtnn-jira/dev.cjs`), tài khoản admin (mật khẩu không ghi). Mọi POST/PUT/DELETE bị chặn ở tầng route; không bấm Xác nhận thật.
Kịch bản: `%TEMP%\dtnn-jira\t171tree.cjs`, `t171ac2.cjs`, `t171ac4.cjs`, `t171ac4b.cjs`.

## AC-1 — ⊕ ở QĐ xử lý, không ở Chi cục
- Nhánh thật 18/QĐ-CC-HN (DOC 36754, QĐ xử lý 314/QĐ-DTNN = 36770): node Chi cục KHÔNG có ⊕; Biên bản kiểm kê (BBKK/0612/2026/CC-HN, Đã duyệt) và BC KK đề xuất xử lý CL (BCDX/0069/2026/CC-HN) hiện. Ảnh `AC1-18QD-CCHN.png`, `AC1-18QD-CCHN-cay.png`.
  API local: `startDocHeaderId=36770`, `started=true`, `importStarted=true`.
- **Giới hạn dữ liệu DEV**: nhánh 18 (và mọi nhánh CLKK có QĐ xử lý trên DEV — 36176, 36602, 36689, 35625, 35653) đều đã có khoá `EXEC_STARTED_BRANCHES` kiểu cũ trên QĐ kiểm kê ⇒ BE trả `importStarted=true` ⇒ không còn ⊕ ở QĐ xử lý (đã bắt đầu). Không có nhánh "chờ ⊕" thật nào và không được ghi DB (AC-5).
- Để thấy ⊕: route `decision-tree` lấy JSON THẬT từ BE local rồi **chỉ đổi `importStarted=false` (MÔ PHỎNG)**. Kết quả nhánh 18: node Chi cục [Đang thực hiện] không ⊕; ⊕ nằm ở node "QĐ xử lý chênh lệch kiểm kê (314/QĐ-DTNN)"; BBKK/BCKK hiện. Ảnh `36754-AC1-nhanh-QDxuly-cho-bat-dau.png`. Lặp với 36176 (1539/QĐ-CC-HN + 308/QĐ-DTNN): `AC1-nhanh-QDxuly-cho-bat-dau.png`.
- Quan sát (chưa kết luận lỗi): ở trạng thái chờ ⊕, cây vẫn hiện thêm "BB giao nhận ⊕" (và "Biên bản kiểm tra độ kín ⊕" ở 36176) trên cây trước khi bắt đầu — các bước này có thể chưa gắn `treeWhen=STOCKTAKE_RESOLUTION_APPROVED` trong BPMN `NHAP_LTM_CLKK_DK` trên DEV (ghi chú trạng thái: BPMN CLKK_CUC bản gộp T-151 chưa deploy). Cần SA/LEAD xác nhận.
- Phần BE chưa thấy được trên dữ liệu DEV: BE tự tính `importStarted=false` khi QĐ xử lý chưa có dấu ⊕ (`DocDecisionTreeService.applyStocktakeStart`) — chỉ có unit test, chưa E2E thật.

## AC-2 — Bấm ⊕ ở QĐ xử lý → payload
- Bấm ⊕ node QĐ xử lý → popup "Bắt đầu thực hiện nhập hàng cho Chi cục DTNN khu vực I?" → Xác nhận. Request bị chặn ở route (không tới BE):
  - nhánh 18: `POST /config-engine/api/business-minutes/36770/start-execution`, body `{"branchUnitId":6}` → **36770 = QĐ xử lý 314/QĐ-DTNN**.
  - nhánh 36176: `POST .../business-minutes/36621/start-execution`, body `{"branchUnitId":6}` → 36621 = QĐ xử lý 308/QĐ-DTNN.
- Ảnh `36754-AC2-popup-bat-dau.png`, `36754-AC2-sau-bam-bat-dau-bi-chan.png`. (Dữ liệu `importStarted=false` vẫn là mô phỏng như AC-1.)

## AC-3 — Badge Đang thực hiện / Chưa thực hiện
| Nhánh (DOC) | BBKK (SELECT, STATUS=1, cùng BRANCH_KEY) | Khoá EXEC_STARTED_BRANCHES | Badge QĐ KK trên cây |
|---|---|---|---|
| 18/QĐ-CC-HN (36754) | 1 | có (legacy) | Đang thực hiện |
| 1539/QĐ-CC-HN (36176) | 2 | có | Đang thực hiện |
| 127/QĐ-CDTNNKV-I (12598) | 0 | không | **Chưa thực hiện** (probe/p-12598.png) |
| 536/QĐ-CC-HN (16484) | 0 | không | **Chưa thực hiện** (probe/p-16484.png) |
| 615/QĐ-CC-HN (17253) | 0 | có (legacy) | Đang thực hiện ← BBKK=0 nhưng vẫn Đang thực hiện (probe/p-17253.png) |
- Có BBKK ⇒ Đang thực hiện; không BBKK và không có khoá ⇒ Chưa thực hiện: đúng.
- Ca 17253 (BBKK=0, có khoá ⊕ cũ) vẫn Đang thực hiện: có thể do dữ liệu cũ đã ⊕ ở Chi cục (không phải quy tắc "theo BBKK"). Cần BA/SA xác nhận có chấp nhận cho dữ liệu cũ không.
- Chưa kiểm: BBKK Dự thảo/Chờ duyệt riêng, vì không có sẵn nhánh phù hợp mà không đụng DB.

## AC-4 — Ô Số QĐ của chứng từ nhập hàng
- Nhánh CLKK, form Lệnh nhập kho (mở từ ⊕, không lưu; `create?docCode=LNK&...&method=NHAP_CLKK_DK&treeRoot=36754`): nhãn **"Số QĐ xử lý chênh lệch"**, giá trị tự điền `314/QĐ-DTNN`. Ảnh `AC4-CLKK-LNK-form.png`. FE gửi `METHOD=NHAP_CLKK_DK` trong `field-options/batch` (DECISION_NO).
- Danh sách (API local, đọc): `METHOD=NHAP_CLKK_DK` → 43 mục (chỉ QĐ xử lý: 314, 21, 308, 309, 312, 33/QĐ-DTNN, T104-VB-4034…). SELECT đối chiếu: DOC_HEADER QDNH Đã duyệt IMPORT có DOC_ATTR `DECISION_KIND='QĐ xử lý chênh lệch kiểm kê'` = 43 số QĐ khác nhau (khớp). Không gửi METHOD → 664 mục (danh sách cũ, gồm 18/QĐ-CC-HN).
- DTHAU không đổi: nhãn "Số QĐ giao NV nhập hàng"; danh sách METHOD=NHAP_DTHAU = danh sách không METHOD = 664 mục, giống nhau.
- Lưu ý: ô Số hợp đồng trống ở form LNK nhánh 314 (chưa đánh giá; không thuộc AC).

## AC-5 — Không ghi DB trên DEV
SELECT trước (16:42:08) / sau (16:48:33): `COUNT(DOC_HEADER)=30827`, `MAX(DOC_HEADER_ID)=37571`, `COUNT(DOC_ATTR)=724728`, `EXECUTION_STATUS NOT NULL=6`, chứng từ thuộc BRANCH_KEY 36754:6+21968:6 = 63 — không đổi; `EXEC_STARTED_BRANCHES`=636 (đo sau); 7 DOC dùng trong E2E (36176, 36621, 36754, 36770, 12598, 16484, 17253) không có UPDATED_AT ≥ 16:40. `MAX(UPDATED_AT)` đổi 16:41:20 → 16:42:26 do tài khoản khác sửa LNK 37571 (`ab27v1t2_test8_ketoantruong`), không phải E2E này. Mọi POST ghi bị chặn (`BLOCKED []` ở harness; `start-execution` bị abort).

## Việc dọn dẹp
BE local `:8104` đã dừng. Khi dừng đã kill 4 tiến trình java khớp "config-engine|gradle" (có thể gồm cả Gradle daemon của ghế khác — nếu ghế khác báo build lỗi thì chạy lại).
