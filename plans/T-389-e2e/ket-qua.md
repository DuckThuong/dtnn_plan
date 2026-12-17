# T-389 (D16) — E2E local, 16/12/2026

Môi trường: FE :4400 (`npm run start:dtnn`) + config-engine bản của tôi :8124 (`CE_LOCAL`), DB + category = DEV (script d16 đã chạy thật trên DEV: HAS_TOTAL_ROW 0→1, luật 14255). Chỉ đọc, không ghi DB (đổi ĐVT hàng 2 làm ở trình duyệt / body render-preview, không lưu).
Tài khoản thukho_kv3. Chứng từ: BBGN/0001/2026/CC-KV3 (id 37398, 2 hàng, cùng ĐVT = 5). DEV chưa có BBGN nào có 2 ĐVT khác nhau (truy DOC_GRID_ATTR) nên hàng 2 được đổi ĐVT → 6 bằng chặn response.

## Unit test BE (đọc xml, chạy lại 16/12)
`:config-engine-service:test --tests "*DocGridUnitTotalsTest" --tests "*DocTemplateRender*"` → BUILD SUCCESSFUL. DocGridUnitTotalsTest 4 test; 17 lớp DocTemplateRender* 175 test; 0 lỗi / 0 failure / 0 skipped.

## AC-1 — ĐẠT
- Thực trạng DEV (1 ĐVT): dòng Cộng của lưới hiện ra (trước đó BBGN không có dòng tổng): `Cộng … 10.000 5 … 97.500.000`.
- Hàng 2 đổi ĐVT → 6: dòng Cộng = **`5.000 5 · 5.000 6`** (tách theo từng ĐVT, đúng thứ tự xuất hiện). Ảnh `AC1-2dvt-form-0.png`, `AC1-form-0.png`.
- Lưu ý: ô ĐVT của lưới BBGN trên form hiện giá trị thô "5"/"6" (cả ở hàng dữ liệu lẫn dòng tổng) vì cột UOM của BBGN không có nhãn nguồn chọn; không phải do D16 (hàng dữ liệu cũng hiện "5"). Nhãn kg/Bộ chưa hiện — cần SA/BA xem có cấu hình nguồn chọn cho UOM của BBGN.

## AC-2 — KHÔNG ĐẠT
POST `/business-minutes/render-preview` trên body của 37398 (1 ĐVT và 2 ĐVT: `AC2-1dvt-ban-in.pdf`, `AC2-2dvt-ban-in.pdf`, text `.txt`): hai PDF giống hệt nhau, dòng tổng chỉ `Cộng 97.500.000`; cột Số lượng/ĐVT của dòng Cộng trống. Nguyên nhân: code BE ghi đè placeholder `${TOTAL_QTY}`/`${UOM}` (có trong DOC_TEMPLATE_FIELD 9314/9315) nhưng mẫu .docx BBGN đang dùng KHÔNG chứa hai placeholder đó ở đâu (không có dòng "Tổng số lượng" nào trong PDF), nên N dòng không xuất hiện. Logic N dòng chỉ được chứng minh bằng unit test, chưa lên được bản in thật. Muốn đạt cần sửa mẫu .docx (thêm `${TOTAL_QTY}` + `${UOM}` vào ô Số lượng/ĐVT của dòng Cộng), trái ràng buộc "không đụng mẫu .docx" của script ⇒ cần quyết định.

## Soát bản in BBGN cũ — KHÔNG vỡ
BBGN/0011 (37512, Đã duyệt) và 0013 (38033, Đã duyệt): render-preview 200, PDF 2 trang, dòng Cộng `147.500.000` / `50.000.000` như trước; BBGN/0001 cũng 2 trang. HAS_TOTAL_ROW chỉ ảnh hưởng form, bản in không đổi.

## Commit
`678e60461` (backend, nhánh thuongtd6/feat/update-qlnh, chưa push): DocTemplateRenderServiceImpl.putUnitTotals + DocGridUnitTotals + DocGridUnitTotalsTest + script d16 / ROLLBACK (dry-run mặc định). Test chạy lại trước commit: 18 lớp, 179 test, 0 fail.

## AC-2 — CHỜ MẪU .docx (theo chỉ đạo LEAD 16/12)
- Mẫu hiện hành: `DOC_TYPE` BBGN (403) `TEMPLATE_PATH = category/doc-templates/mauin-bbgn-261210b/bbgn-261210b.docx`; bản trong repo `category-service/src/main/resources/doc-templates/BBGN-261210b.docx` (commit f00bbb5a0).
- Dòng Cộng (cả 3 bảng hàng của mẫu: dòng 7, 11, 15): ô 1 "Cộng" gộp 5 cột (bảng có Số bao: 6 cột) STT→Đơn giá, ô 2 `${AMOUNT}`, ô 3 trống. Không có `${TOTAL_QTY}` / `${UOM}` ở đâu.
- 2 placeholder cần thêm: `${UOM}` (cột Đơn vị tính) và `${TOTAL_QTY}` (cột Số lượng) — đã có trong DOC_TEMPLATE_FIELD 9315 / 9314.
- BE sẵn sàng: putUnitTotals ghi đè 2 placeholder bằng N dòng nối "\n"; DocxTemplateFiller (lib-file:555) tách "\n" thành `<w:br/>`. Unit test: DocGridUnitTotalsTest kiểm tính N dòng (2 ĐVT → 2 dòng đúng thứ tự, 1 ĐVT → 1 dòng, không số → null, đọc printSpec). CHƯA có unit test render cả tệp .docx ra N dòng.
- Bản chuẩn bị sẵn (CHỈ trên máy, chưa sửa mẫu trong repo, chưa upload): `plans/T-389/mau/BBGN-261210b-d16-placeholder.docx` (SHA256 A86279AF…F410) — ô "Cộng" tách thành: "Cộng" (STT+Tên, gộp 2) · `${UOM}` · `${TOTAL_QTY}` · ô trống (các cột còn lại tới Đơn giá) · `${AMOUNT}` · trống. XML hợp lệ; chưa render thử (máy không có LibreOffice/Word).
