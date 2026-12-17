# PM-1987 — Popup "Kết thúc nhập hàng" cảnh báo thiếu Bảng kê PNK / BBĐC / BBGN

Ngày: 11/12/2026 · Việc: T-203 (con của T-187) · Không ghi DEV, không commit.

## 1. Yêu cầu Jira (đọc trực tiếp qua API Jira, không tin trạng thái cũ)

- Tiêu đề: "[DEV - END QLNH] Sửa lại UI pop up cảnh báo thiếu Bảng kê phiếu nhập kho khi click end tiến trình".
- Mô tả: "check ảnh đính kèm. Mong muốn: sửa đồng nhất với pop up cảnh báo khi còn chứng từ chưa duyệt".
- Ảnh 1223913 (hiện trạng): popup chỉ là một câu chữ thô "Cần lập và ký xác nhận (Đã duyệt) Bảng kê phiếu nhập kho của nhánh … Còn thiếu bảng kê Đã duyệt cho: HĐ … – Điểm kho Vũ Thư – Muoi lot." + nút Đóng.
- Bình luận (Luong Hoang Thi, 10/12 10:25): "BB ĐỔI CHIẾU" + ảnh 1223929: cùng lỗi UI với BBĐC ("Chưa kết thúc được: cần Biên bản đối chiếu Đã duyệt … Còn thiếu cho: HĐ …").
- Ảnh gốc lưu: `jira-1223913-yeu-cau.png`, `jira-1223929-bbdc.png` (cùng thư mục).
- Ý yêu cầu rút ra: (Y1) thiếu Bảng kê PNK ⇒ popup cùng khung với popup "còn chứng từ chưa duyệt"; (Y2) cùng khung cho BBĐC (bình luận); (Y3) BBGN cùng luật (docs nói BBĐC/BBGN áp luật như Bảng kê); (Y4) điều kiện chặn không đổi, chỉ đổi cách hiển thị; (Y5) popup chỉ có Đóng, không cho Xác nhận.

## 2. Bảng đối chiếu (yêu cầu | docs | code | E2E | kết luận)

| # | Yêu cầu | Docs | Code BE | Code FE | E2E local | Kết luận |
|---|---|---|---|---|---|---|
| Y1 | Thiếu Bảng kê PNK ⇒ popup dạng bảng như popup chưa duyệt (tiêu đề + ⚠ + × , bảng Loại chứng từ / Phạm vi còn thiếu + trạng thái, câu hướng dẫn, nút Đóng) | `docs/business/docs/nhap-hang/0-thiet-ke-tong-quan.md:403` (điều kiện bấm Kết thúc: mọi bộ HĐ×điểm kho×tên hàng có PNK Đã duyệt phải có Bảng kê Đã duyệt); `:154` (Bảng kê là node xác nhận trước Kết thúc) | `DocVoucherSummaryGuard.java:121` ném `DocFinishMissingDocsException` mang loại + từng bộ thiếu; `DocHeaderExecutionFlow.java:98-110` đưa vào `check.missingDocs`; `DocFinishCheckDto.java:44` | `process-tree-end-dialog.component.html:58-105` (nhánh `missingRows()`); `process-tree.facade.ts:281`; `process-tree.dto.ts:417`; `process-tree-panel.component.ts:102`; i18n `vi.json:6283-6286` | Mô phỏng (xem 3.2): `sim-BKPN-popup.png` | **Đạt** về mã + giao diện. Chưa có ca thật trên DEV (xem mục 3.2) |
| Y2 | Thiếu BBĐC ⇒ cùng popup | `0-thiet-ke-tong-quan.md:403` ("BB đối chiếu và BB giao nhận áp luật như Bảng kê", BA vòng 18/19) | `DocFinishCoverGuard.java:116` ném `DocFinishMissingDocsException` (loại BBDC + phạm vi) | như Y1 | Mô phỏng: `sim-BBDC-popup.png` | **Đạt** |
| Y3 | Thiếu BBGN ⇒ cùng popup | cùng dòng 403 (BBGN theo lô × hợp đồng) | `DocFinishCoverGuard.java:116` (loại BBGN) | như Y1 | **Thật** (BE local → DB DEV): nhánh QĐ 1528/QĐ-CC-HN (id 36111), `bbgn-1-popup.png` | **Đạt** |
| Y4 | Điều kiện chặn + câu BE (400) không đổi | `:403` | `DocFinishMissingDocsException` vẫn là `ValidationException`, message như cũ (`DocFinishCoverGuard.java:116`, `DocVoucherSummaryGuard.java:121`); `finishBlocked` giữ nguyên thứ tự kiểm (`DocHeaderExecutionFlow.java:128`) | FE giữ `blockedReason` khi không có `missingDocs` (html nhánh `blockedReason()` dòng 106) | Thật: check trả cả `blockedReason` lẫn `missingDocs` | **Đạt** |
| Y5 | Popup chỉ Đóng, không Xác nhận | Jira ảnh 1 (chỉ nút Đóng) | — | html `:101-105` chỉ 1 nút Đóng | Thật: `CONFIRM_BTN_COUNT=1` (chỉ nút Đóng) | **Đạt** |
| Y6 | Đồng nhất với popup "còn chứng từ chưa duyệt" | Jira mô tả | — | cùng khung `ktxh-*`, cùng tiêu đề `processTree.end.importPendingTitle` (html `:5-14` so với `:61-70`) | So sánh thật: `chua-duyet-doichieu-1-popup.png` (QĐ 1525/QĐ-CC-HN, 3 chứng từ chưa duyệt) với `bbgn-1-popup.png` | **Đạt** |

Kết luận đối chiếu: **không thiếu ý nào ⇒ không cần sửa mã sản phẩm.** Hai commit đã có trên nhánh (BE `bba1ba09e`, FE `8501e29c`, 10/12) phủ đủ Y1–Y6. Phần tôi bổ sung chỉ là test (mục 4).

## 3. E2E local (FE :4400 + BE config-engine local :8104 trỏ DB DEV; chỉ mở popup, không xác nhận)

Cách chạy: `gradlew :config-engine-service:bootRun` (CONFIG_ENGINE_WARMUP=false), FE `ng serve` sẵn trên :4400, Playwright qua harness `dev.cjs` với `CE_LOCAL=http://localhost:8104` (mọi `/config-engine/api/**` đi BE local); harness chặn request ghi → `WRITE_BLOCKED []`, không có POST/PUT/DELETE nào ra ngoài. Đã dừng BE local sau khi xong.

### 3.1 Ca thật — thiếu BBGN (nhánh 1528/QĐ-CC-HN, id 36111, Vật tư · ĐCNB)
- Response BE local: `blockedReason` = "Chưa kết thúc được: cần Biên bản giao nhận Đã duyệt … Còn thiếu cho: lô QA1201-NHAP-VT2-R2 Lô 1 – HĐ QA1201-NHAP-VT2-DCNB-R2-01/HĐVC." và `missingDocs = {BBGN, "Biên bản giao nhận", [1 phạm vi]}`, `openDocs=0`.
- Popup hiện: ⚠ "Không thể kết thúc nhập hàng" + × ; "Chi cục DTNN khu vực I còn thiếu Biên bản giao nhận Đã duyệt cho các phạm vi sau." ; bảng "Loại chứng từ / Phạm vi còn thiếu | Trạng thái" → "Biên bản giao nhận — lô … – HĐ …" + nhãn "Chưa có" ; câu "Vui lòng lập và ký xác nhận (Đã duyệt) các chứng từ trên trước khi thực hiện kết thúc nhập hàng." ; nút **Đóng** duy nhất. Ảnh: `bbgn-1-popup.png`, `bbgn-0-tree.png`, `bbgn-2-full.png`.
- Đối chứng popup "chưa duyệt" thật (QĐ 1525/QĐ-CC-HN): `chua-duyet-doichieu-1-popup.png` — cùng khung.

### 3.2 Ca thiếu Bảng kê PNK / BBĐC — MÔ PHỎNG một phần (nói rõ)
Quét 60 QĐ nhập có PNK Đã duyệt trên DEV qua BE local: **chỉ 1 nhánh (36111) rơi vào "thiếu chứng từ tổng hợp"** và là BBGN. Các nhánh thiếu Bảng kê thì hoặc còn chứng từ Dự thảo/Chờ duyệt (BE báo chứng từ chưa duyệt trước), hoặc quyết định chưa "Đang thực hiện". Tạo dữ liệu thiếu Bảng kê cần ghi DEV — bị cấm (AC-4).
Nên với BKPN / BBĐC tôi dùng response check THẬT của BE local (nhánh 36118) rồi **thay** `blockedReason` + `missingDocs` bằng đúng nội dung/format BE sẽ trả (dữ liệu "Vũ Thư – Muoi lot" lấy từ ảnh Jira). Ảnh: `sim-BKPN-popup.png`, `sim-BBDC-popup.png`. Đây là **mô phỏng dữ liệu**, không phải nhánh thật; phần BE tạo ra `missingDocs` của BKPN/BBĐC được chứng minh bằng unit test (mục 4), phần giao diện bằng E2E này + Karma.
Việc còn lại để có E2E thật cho BKPN: cần nhánh (đã "Đang thực hiện", mọi chứng từ đã duyệt) có PNK Đã duyệt nhưng chưa có Bảng kê Đã duyệt — tester/BA dựng dữ liệu trên DEV hoặc DB local riêng.

### 3.3 Kiểm DEV (chỉ đọc)
BE DEV đã có mã mới: `GET …/36111/finish-execution/check` trên DEV trả `missingDocs={BBGN,…}` (khớp local). Giao diện FE DEV tôi **chưa chụp** (chưa kiểm FE DEV đã build chưa) — cần chạy thêm nếu muốn.

## 4. Test tự động

- BE (module `config-engine-service`, đọc XML `build/test-results/test`): **416 file, 3188 test, 0 fail, 0 error, 68 skip** (skip có sẵn từ trước). Test liên quan:
  - `DocVoucherSummaryGuardTest.missingSummaryCarriesTheDocTypeAndEachMissingScope` — BKPN mang loại + phạm vi.
  - `DocHeaderExecutionFlowImportCheckTest.missingSummaryBlockCarriesTheMissingDocsForTheGenericPopup` / `otherBlockReasonHasNoMissingDocs` — check trả/không trả `missingDocs`.
  - **Mới (tôi thêm)** `DocFinishCoverGuardTest.ac3MissingCoverCarriesDocTypeAndScopesForTheGenericPopup` — BBGN/BBĐC ném `DocFinishMissingDocsException` có loại + phạm vi (trước đó chỉ test `ValidationException`, chưa khẳng định `missingDocs` của BBGN/BBĐC). Lần đầu viết giả định BBGN báo trước, test đỏ → sửa thành không phụ thuộc thứ tự loại (thứ tự theo cấu hình); chạy lại xanh toàn module.
- FE: `tsc -p projects/dtnn/tsconfig.spec.json --noEmit` exit 0; Karma (ChromeHeadless, `karma.ci.conf.js`) spec `components/process-tree/**`: **215/215 SUCCESS** (gồm `process-tree-end-dialog.component.spec.ts:198` và `process-tree.facade.spec.ts:66`); `biome lint` thư mục process-tree: 0 lỗi, 4 cảnh báo `useSimplifiedLogicExpression` ở các tệp tôi không sửa. (`biome check` báo 24 lỗi định dạng CRLF có sẵn, ngoài phạm vi.)

## 5. Thay đổi trong lần này
- Sửa duy nhất: `code/backend/config-engine-service/src/test/.../service/impl/DocFinishCoverGuardTest.java` (+1 test). Không sửa mã sản phẩm, không commit, không ghi DEV.
- Tệp ngoài repo: `plans/PM-1987/` (ảnh Jira + ảnh E2E + báo cáo). Kịch bản Playwright ở `%LOCALAPPDATA%\Temp\dtnn-jira\s1987e2e.cjs`, `s1987sim.cjs`, `s1987probe*.cjs`.

## 6. Tồn đọng / lưu ý
- Chưa có E2E "thật" cho BKPN/BBĐC (mục 3.2) và chưa chụp FE trên DEV (3.3).
- Trạng thái Jira vẫn In Progress; chưa chuyển Resolved.
