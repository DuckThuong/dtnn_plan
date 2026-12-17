# PM-1988 — BBĐC: cột "Số chứng từ nhập" ở Bảng chi tiết đối chiếu hiện đủ, xuống dòng (T-184)

Ngày: 11/12/2026 · fe-angular nhánh `thuongtd6/feat/update-qlnh`, HEAD `c051607f`.

## Mã
- Bản sửa đã nằm trong commit `d22685da` (10/12, do @thuongtd6 commit trước khi giao việc này; việc này không commit thêm):
  - `pages/dynamic-document-workspace/dynamic-document-workspace.component.ts` `isExpandedGridText`: thêm nhánh `gridKey==='RECONCILE_LINES' && fieldKey==='IMPORT_VOUCHER_NO' && widget==='LABEL'` → true. Nhánh IMPORT_PACKAGE (BID_PACKAGE_NO, SUPPLIER_NAME) giữ nguyên.
  - `dynamic-document-workspace-import-package.spec.ts`: +1 test (RECONCILE_LINES/IMPORT_VOUCHER_NO/LABEL → true; GOODS_NAME, INPUT, grid khác → false).
- Áp dụng: `gridColumns()` gắn `noEllipsis`, `minWidth 240px`, class `doc-grid-expanded-text`; CSS `dynamic-document-workspace-part2.styles.ts` `td.doc-grid-expanded-text .cdtnn-cell { white-space: normal }` → xuống dòng. Chi tiết rà: `RA-MA.md`.
- DEV (chỉ SELECT): DOC_TYPE_FIELD có GRID_KEY=RECONCILE_LINES, FIELD_KEY=IMPORT_VOUCHER_NO, WIDGET=LABEL → khớp điều kiện.

## AC-1 — Đủ mọi số PNK, xuống dòng
BBĐC `BBDC/0499/2026/CC-HN` (ID 13106, 13 số PNK, mode=view):
- Trước (DEV, 10/12): `anh/PM1988-truoc-DEV-BBDC-0499-view.png` — ô bị cắt "PNK/0476/2026/CC-HN, F…".
- Sau (local): `anh/PM1988-sau-local-BBDC-0499-view-HEAD-c051607f.png` — đủ 13 số, mỗi số một dòng, không cần hover.
→ **Đạt.**

## AC-2 — Cột khác và lưới IMPORT_PACKAGE không đổi
- RECONCILE_LINES cột khác: `anh/PM1988-sau-local-BBDC-0499-view-cot-Ngan-kho-GOODS.png` — STT, Ngăn kho (vẫn ellipsis), ĐVT, số lượng, chênh lệch giữ một dòng.
- IMPORT_PACKAGE: QDNH 36716 trước (DEV) / sau (local) — nội dung lưới như nhau. Ghi chú: hai ảnh trùng SHA256; tôi đã tự mở lại DEV `http://10.15.24.72:8095/document-dynamic/import/36716?mode=view` ngày 11/12, trang DEV hiện nút "Vật tư" và lưới 1 dòng GT-QA1201-TBNH2 giống ảnh → [Inference] DEV hiện chạy bản tương đương local nên render trùng.
- Spec: test AC-2 trong `dynamic-document-workspace-import-package.spec.ts` (xanh).
→ **Đạt.** Bằng chứng chi tiết: `BANG-CHUNG.md`.

## AC-3 — Kiểm (chạy lại 11/12)
| Lệnh | Kết quả |
|---|---|
| `npx tsc --noEmit -p projects/dtnn/tsconfig.spec.json` | exit 0, 0 lỗi |
| `npx ng test dtnn --watch=false --browsers=ChromeHeadless --include=.../dynamic-document-workspace-import-package.spec.ts` | 7/7 SUCCESS |
| `npx biome lint <component.ts> <spec.ts>` | exit 0, 0 error, 71 warning sẵn có; biome chỉ check 1 tệp (tệp spec bị cấu hình biome bỏ qua) |
→ **Đạt.**

## AC-4
DEV chỉ đọc (Oracle SELECT, web chỉ xem mode=view), không Lưu/Gửi; việc này không tạo commit. Working tree fe-angular còn 2 thay đổi không thuộc PM-1988 (`document-file-name.util.spec.ts`, `document-list-actions.service.download-ext.spec.ts`) — không đụng.
→ **Đạt.**
