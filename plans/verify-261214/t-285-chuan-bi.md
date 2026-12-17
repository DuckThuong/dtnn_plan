# T-285 (V83-R03 FE + bản in) — ghi chú chuẩn bị (15/12, chưa nhận việc, không cần DB)

## FE lưới BBKK — không có mã riêng màn kiểm kê, toàn bộ là lưới động
Thư mục: `fe-angular/projects/dtnn/src/app/features/document-dynamic/pages/dynamic-document-workspace/`
- Cột SELECT phụ thuộc cùng dòng: `rowParentKeys()` ~:8609, `colParams()` ~:8618 (header + row), cache theo `gridKey::fieldKey::params` ~:8634, `loadRemoteOptionsOfGrid()` ~:8649, `ensureColOptions()` ~:8700.
- Đổi ô anh em → nạp lại: `onCellChange` ~:11755 → `cascadeRow` ~:9273 → `resetRowCol` ~:9290 (xoá ô con nếu CLEAR_ON_PARENT_CHANGE≠0).
- Cha tùy chọn `ROW_LOT_ID?`: `utils/document-field-values.util.ts:37`.
- Dòng nạp chỉ đọc: `isGridCellReadonly` ~:12882 → `utils/document-field-dependency.util.ts:267` (READONLY_WHEN `NH_SOURCE_ROW='1'`).
⇒ [Inference] Cột Ngăn/Lô + lọc Tên hàng theo ngăn/lô có thể chạy chỉ bằng cấu hình của T-284; T-285 FE chủ yếu là kiểm E2E + spec Karma, sửa mã chỉ khi E2E lộ lỗi. Cần xác minh khi script đã chạy.

Spec Karma để mở rộng: `dynamic-document-workspace-pxk-receiving-area.spec.ts:27` (SELECT phụ thuộc cùng dòng), `...-header-keep-valid-col.spec.ts:72` (cha tùy chọn / bắt buộc), `...-pktcl-form-261101.spec.ts:673,690`, `utils/grid-row-delete.util.spec.ts` (NH_SOURCE_ROW).

## Bản in BBKK — cần đổi CẤU HÌNH, không cần sửa docx (đã SELECT xác nhận trên DEV)
- Mẫu: `DOC_TYPE.TEMPLATE_PATH` = `category/doc-templates/mauin-v55-so-261203/v55so-BBKK-261203.docx` (DOC_TYPE_ID 406). Bảng: `TT | Ngăn/Lô | Tên hàng | …`, dòng lặp `${STOCKTAKE_RESULT.STT} | ${NGAN_LO} | …` — cột Ngăn/Lô đã nằm sau TT.
- Lỗi: `DOC_TEMPLATE_FIELD` 12496 `${NGAN_LO}` = ATTR `WAREHOUSE_ID`, GRID_KEY NULL, TRANSFORM `OPTION_LABEL(NH_WH_NAME_TEXT)` ⇒ mọi dòng in cùng vị trí đầu form.
- Hướng: script (kèm ROLLBACK, gửi LEAD) đổi 12496 → GRID_KEY='STOCKTAKE_RESULT', FIELD_KEY='ROW_LOT_NAME', TRANSFORM NULL (cần kiểm renderer `DocTemplateRenderService` cho placeholder không tiền tố grid trong dòng lặp; nếu không hỗ trợ thì đổi placeholder docx thành `${STOCKTAKE_RESULT.ROW_LOT_NAME}`). Fallback BB cũ không có ROW_LOT_NAME: cân nhắc NVL về vị trí đầu form.
- Script T-284 hiện KHÔNG đụng DOC_TEMPLATE_FIELD.
