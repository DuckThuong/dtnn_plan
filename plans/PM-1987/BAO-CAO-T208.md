# PM-1987 (T-208) — rà lại popup "Kết thúc nhập hàng" thiếu BKPN / BBĐC / BBGN

Ngày 11/12/2026 · Không ghi DEV, không commit · Báo cáo mới thay `BAO-CAO.md` (T-203).
**Trạng thái: đối chiếu + test tự động + E2E thật (nhánh thiếu Bảng kê) XONG, KHÔNG phải sửa mã sản phẩm.** E2E thật cho BKPN chạy được ở lần thử thứ hai, sau khi mạng DEV có lại (xem mục 3).

## 1. Yêu cầu Jira (đọc lại qua API lúc 11:2x; Jira đang để Resolved, cập nhật 11:09)
- Mô tả: "check ảnh đính kèm. Mong muốn: sửa đồng nhất với pop up cảnh báo khi còn chứng từ chưa duyệt". Ảnh 1223913: popup thiếu Bảng kê PNK đang là một câu chữ + nút Đóng. Bình luận 10/12 (BB ĐỔI CHIẾU, ảnh 1223929): BBĐC cùng lỗi UI.
- Docs chỉ nêu điều kiện chặn, không mô tả giao diện popup: `docs/business/.../quyet-dinh/qd-nhap-hang.md:199` (BKPN), `:205` (còn chứng từ Dự thảo/Chờ duyệt thì không Kết thúc), `:207` (BBGN theo Lô × HĐ, BBĐC theo HĐ × hàng × điểm kho); `.../quan-ly-nhap-kho/bang-ke-phieu-nhap-kho.md:13` ("báo lỗi và không cho bấm Kết thúc"). docs HEAD `cc9594f99` (11/12).

## 2. Bảng đối chiếu
| # | Ý yêu cầu | Docs | BE (tệp:dòng, đã đọc lại) | FE (tệp:dòng, đã đọc lại) | Kết luận |
|---|---|---|---|---|---|
| Y1 | Thiếu BKPN ⇒ popup cùng khung "còn chứng từ chưa duyệt" (tiêu đề ⚠ + ×, bảng, hướng dẫn, chỉ Đóng) | qd-nhap-hang.md:199; bang-ke:13 | `DocVoucherSummaryGuard.java:114-123` ném `DocFinishMissingDocsException(loại, phạm vi)`; `DocExecutionStatusService.java:494,1582` gọi guard ở cả finish toàn QĐ lẫn nhánh; `DocHeaderExecutionFlow.java:97-110` đưa vào `check.missingDocs`; `DocFinishCheckDto.java:44` | `process-tree-end-dialog.component.html:58-105` (nhánh `missingRows()` cùng khung `ktxh-*`, cùng tiêu đề `importPendingTitle` như `:3-57`); `.ts:76-78`; `process-tree.facade.ts:273-283`; `process-tree-panel.component.ts:337-366` + `.html:51-66`; `process-tree.dto.ts:417-425`; i18n `vi.json:6283-6286`, `en.json:6055-6058` | Đạt, không thiếu |
| Y2 | Thiếu BBĐC ⇒ cùng popup (bình luận) | qd-nhap-hang.md:207 | `DocFinishCoverGuard.java:110-118` cùng exception, `typeName` = tên loại BBĐC | như Y1 | Đạt |
| Y3 | Thiếu BBGN ⇒ cùng popup | qd-nhap-hang.md:207 | `DocFinishCoverGuard.java:116` | như Y1 | Đạt |
| Y4 | Điều kiện chặn + câu lỗi 400 giữ nguyên | qd-nhap-hang.md:199 | exception vẫn `extends ValidationException` (`DocFinishMissingDocsException.java:12`), message không đổi; `importQuota.check*` không bao giờ trả null (`DocImportQuotaService.java:87,113`) nên `blockedReason` luôn được gắn | khi không có `missingDocs` vẫn hiện `blockedReason` (html `:106`) | Đạt |
| Y5 | Popup chỉ Đóng, không Xác nhận | Jira ảnh | — | html `:101-105`; `canConfirm` false khi `blockedReason` (`.ts:91-93`) | Đạt |
| Y6 | Còn chứng từ chưa duyệt thì popup "chưa duyệt" ưu tiên, không lẫn | qd-nhap-hang.md:205 | BE báo chưa duyệt trước (`DocExecutionStatusService.java:491-492` trước `:494-495`) ⇒ có `openDocs`, không có `missingDocs` | `if pending` đứng trước `else if missingRows` (html `:3`, `:58`) | Đạt |

Kết luận đối chiếu: **không có ý nào thiếu ⇒ không sửa mã sản phẩm, không thêm test mới.** Quan sát (không thuộc yêu cầu, không tự đổi): popup hiện MỘT loại thiếu mỗi lần (BKPN rồi mới tới BBGN/BBĐC; cover guard ném ở loại thiếu đầu tiên) vì hợp đồng `missingDocs` chỉ có 1 `docTypeCode`; muốn gộp nhiều loại cần SA đổi hợp đồng.

## 3. E2E local (FE :4400 + BE config-engine local :8104 → DB DEV; chỉ mở popup, KHÔNG xác nhận; harness chặn ghi → `WRITE_BLOCKED []`)
- Lần thử đầu mạng tới DEV mất (ORA-12541, 10.15.24.105:1521 / 10.15.24.72 đều không tới được ~15 phút); lần hai mạng có lại, khởi động lại BE + FE.
- Dò `finish-execution/check` trên BE local cho 19 QĐ ứng viên: phần lớn đã Hoàn thành / Chi cục đã có QĐ riêng nên bị chặn bởi lý do khác. **Có đúng 1 ca thật thiếu BKPN**: QĐ Cục `199/QĐ-CUC-TEST` (id 29130) → QĐ Chi cục `1161/QĐ-CC-HN` (id 29135, Nhập khác, Lương thực/Muối). PNK `PNK/2127/2026/CC-HN` Đã duyệt, chưa có Bảng kê Đã duyệt, không còn chứng từ Dự thảo/Chờ duyệt.
- Response BE local thật cho id 29135: `blockedReason` = "Cần lập và ký xác nhận (Đã duyệt) Bảng kê phiếu nhập kho của nhánh … Còn thiếu bảng kê Đã duyệt cho: HĐ TEST_NK2311B/HĐMB – Điểm kho Phúc Lý – Gạo tẻ." và `missingDocs = {BKPN, "Bảng kê phiếu nhập kho", [1 phạm vi]}`, `openDocs = 0`.
- Bấm node **Kết thúc nhập hàng** ⇒ popup: ⚠ "Không thể kết thúc nhập hàng" + × ; "Chi cục DTNN khu vực I còn thiếu Bảng kê phiếu nhập kho Đã duyệt cho các phạm vi sau." ; bảng "Loại chứng từ / Phạm vi còn thiếu | Trạng thái" → "Bảng kê phiếu nhập kho — HĐ TEST_NK2311B/HĐMB – Điểm kho Phúc Lý – Gạo tẻ" + nhãn "Chưa có" ; câu "Vui lòng lập và ký xác nhận (Đã duyệt) các chứng từ trên trước khi thực hiện kết thúc nhập hàng." ; chỉ 1 nút **Đóng** (`CONFIRM_BTN_COUNT=1`). Đúng khung/giao diện của popup "còn chứng từ chưa duyệt" (so ảnh `chua-duyet-doichieu-1-popup.png`, T-203). Ảnh: `t208-bkpn-1-popup.png`, `t208-bkpn-2-full.png`. Dữ liệu là bản test của tester (trích yếu "xoa sau test"), chỉ đọc.
- BBGN: ca thật ở T-203 (QĐ 36111, `bbgn-1-popup.png`). BBĐC: vẫn chưa có nhánh thật chỉ thiếu BBĐC trên DEV (nhánh thiếu BBĐC thường còn thiếu BKPN hoặc chứng từ chưa duyệt, BE báo trước) ⇒ chỉ có mô phỏng `sim-BBDC-popup.png` (T-203) + unit test BE (`DocFinishCoverGuardTest`) + Karma; cùng một nhánh mã FE với BKPN/BBGN.
- Đã dừng BE + FE local sau khi xong. Script: `%LOCALAPPDATA%\Temp\dtnn-jira\t208probe.cjs`, `s1987e2e.cjs` (DOCID=29135 DOCCODE=QDNH METHOD=NHAP_KHAC GOODS=MUOI ROOT=29130).
## 4. Test tự động (chạy lại hôm nay)
- BE `config-engine-service`, đọc XML `build/test-results/test`: `DocVoucherSummaryGuardTest` 6 test, `DocFinishCoverGuardTest` 11, `DocHeaderExecutionFlowImportCheckTest` 4 ⇒ 21 test, 0 fail, 0 error, 0 skip (BUILD SUCCESSFUL). Chưa chạy lại cả module vì không đổi mã BE (T-203 đã chạy cả module: 3188 test, 0 fail).
- FE: `tsc -p projects/dtnn/tsconfig.spec.json --noEmit` exit 0; Karma `components/process-tree/**` 215/215 SUCCESS (gồm `process-tree-end-dialog.component.spec.ts:198`, `process-tree.facade.spec.ts:66`); `biome lint` end-dialog + facade + panel: 0 lỗi, 2 cảnh báo `useSimplifiedLogicExpression` ở panel (có sẵn, tệp không sửa).
- Cây làm việc đang có thay đổi chưa commit của T-203 (`DocFinishCoverGuardTest` +1 test) và của việc khác (PM-1995/PM-2012…); T-208 không thêm gì.

