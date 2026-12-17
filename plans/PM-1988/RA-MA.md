# PM-1988 — Rà mã isExpandedGridText (T-190)

- Mã: `dynamic-document-workspace.component.ts` ~12945 `isExpandedGridText`: RECONCILE_LINES → `widget==='LABEL' && fieldKey==='IMPORT_VOUCHER_NO'`; IMPORT_PACKAGE (BID_PACKAGE_NO, SUPPLIER_NAME, LABEL) giữ nguyên.
- Áp dụng: `gridColumns()` (~12984) gắn `noEllipsis`, `minWidth 240px`, `tdClassName += doc-grid-expanded-text` (không phụ thuộc mode, dùng cả Xem/Sửa).
- CSS: `dynamic-document-workspace-part2.styles.ts:91` `td.doc-grid-expanded-text .cdtnn-cell { width:100%; white-space:normal }` → xuống dòng áp vào ô này.
- DEV (SELECT): DOC_TYPE_FIELD có GRID_KEY=RECONCILE_LINES, FIELD_KEY=IMPORT_VOUCHER_NO, WIDGET=LABEL → khớp. (Chưa lọc theo từng DOC_TYPE; truy vấn không giới hạn loại chứng từ, trả 1 dòng.)
- Spec: `dynamic-document-workspace-import-package.spec.ts` test "AC-1 PM-1988 … AC-2 cột/lưới khác không đổi" (GOODS_NAME, INPUT, OTHER → false).
- Kết quả: tsc --noEmit (tsconfig.spec) 0 lỗi; Karma spec import-package 7/7 xanh; biome lint 2 tệp 0 error (71 warning sẵn có).
- Không sửa mã, không commit, không ghi DEV. Chưa có ảnh UI.
