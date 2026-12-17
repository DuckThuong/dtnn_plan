# T-346 — PM-2543 phần A: LNK "Ghi chú" dòng hàng không có `LINE_NOTE` trong API chi tiết (SIT)

Ngày 15/12/2026. Môi trường: FE local :4400 + config-engine local :8104 (cùng DB DEV). Jira key thật `DTNN_2026_PM-2543`.

## Kết luận ngắn
- **KHÔNG tái hiện được trên code hiện tại** (FE + BE local, DB DEV): lưu Ghi chú rồi mở lại Xem/Sửa thì API trả `LINE_NOTE` đúng và cột Ghi chú hiện đúng (AC-1 đạt trên local).
- **Chưa có nguyên nhân gốc xác nhận cho SIT (AC-2 CHƯA đạt phần "đối chiếu SIT")**: máy dev không tới được DB SIT (10.0.1.111:1521 timeout, `Test-NetConnection` = False), web SIT cần SSO mà phòng chưa có mật khẩu (chỉ có tên `DTNN_SIT_*_USER`). Mọi nhận định về SIT dưới đây là **[Unverified]**.
- Không sửa code nghiệp vụ, không có SQL cần ROLLBACK: chỉ thêm test khoá hợp đồng (AC-3).

## Bằng chứng E2E (AC-1)
| Ca | Tài khoản | Chứng từ | Cách | Kết quả |
|---|---|---|---|---|
| UI :4400 | admin_dtnn | LNK/3143/2026/CC-HN (38148), Dự thảo, NHAP_DCNB | Sửa → nhập Ghi chú `PM2543-UI-0001` → Lưu → mở Xem | PUT `/config-engine/api/business-minutes/update` body `gridAttrs.GOODS[0].LINE_NOTE="PM2543-UI-0001"` → 200; `/render?code=LNK&id=38148` trả `grids[GOODS].rows[0].LINE_NOTE="PM2543-UI-0001"`; ô Xem hàng 1 hiện "PM2543-UI-0001". Log: `log-ui.json`, ảnh `ui-1..4-*.png` |
| API local :8104 | admin_dtnn | 38148 | `e2e-api.cjs put` (PUT update rồi GET render + GET detail) | Trước PUT: `rows[0]` KHÔNG có khoá `LINE_NOTE` (cột chưa có giá trị) — đúng triệu chứng ticket; sau PUT: có `LINE_NOTE` ở cả render lẫn detail |
| API local :8104 | luong_chicuc3 (Chi cục KV3) | LNK/0002/2026/CC-KV3 (36093), Dự thảo, NHAP_DTHAU (theo kế hoạch) | `e2e-api-be.cjs put` | PUT 200; render + detail trả `LINE_NOTE="PM2543-KV3-API-0003"` |

Đã hoàn nguyên: 36093 về `LINE_NOTE="test"` (như trước); 38148 về trống (SELECT lại: VALUE NULL, UPDATED_BY admin_dtnn — trước đó chưa có dòng LINE_NOTE nào).

Cấu hình DEV đối chiếu: `DOC_TYPE_FIELD` 32262 (LNK/GOODS/LINE_NOTE, INPUT, STATUS=1, VISIBLE_WHEN/READONLY_WHEN/DEFAULT_EXPR rỗng, không có `DOC_FIELD_RULE`), `DOC_FIELD_KEY` 1142; `DOC_TYPE_GRID` LNK/GOODS `SOURCE_KIND=MANUAL` (không sinh lại dòng từ nguồn khi lưu).

## Đường đi đã đọc (tệp:dòng) — không thấy chỗ nào lọc/bỏ `LINE_NOTE`
- Lưu: FE `dynamic-document-workspace.component.ts:16707 buildSaveData` (mọi cột trong `gridRows` đi vào `gridAttrs`); BE `DocHeaderServiceImpl` update (`:1026 access.mergeForUpdate`, `:1179 workflow.saveDynamicFields`) → `DocGridAttrServiceImpl.java:79 replaceGridAttrs/:107 saveRows` (ghi theo ô, không lọc khoá).
- Đọc: `DocFormRenderService.java:282` (`visibleGridAttrs` → `withContractLabels`, chỉ làm mới ô LABEL phụ thuộc hợp đồng — `DocAutoFieldVerifier.refreshContractLabels:196`, không đụng LINE_NOTE) → `toGridDto:857` (`rows` = đúng dữ liệu đã lưu); `DocGridAttrServiceImpl.java:40 getGridAttrs`.
- **Điểm duy nhất làm mất khoá `LINE_NOTE` ở response mà code hiện có**: ô lưu `VALUE = NULL` (hoặc chưa có dòng DOC_GRID_ATTR) thì khoá bị bỏ khi serialize JSON (không còn khoá, không phải `"LINE_NOTE": null`). Hiện tượng "response không có LINE_NOTE / cột hiện —" trên SIT khớp với trường hợp **giá trị Ghi chú không được lưu xuống DB** (NULL/không có dòng), không phải lỗi đọc.

## Giả thuyết còn lại cho SIT (cần dữ liệu SIT để kiểm — [Unverified])
1. SIT chạy bản BE/FE cũ hơn nhánh hiện tại (không có commit nào chạm `LINE_NOTE`/`DocGridAttr*` từ 01/12 tới nay cho thấy một lỗi như vậy đã được sửa) — cần số commit đang deploy trên SIT.
2. Cấu hình SIT khác DEV (`DOC_TYPE_FIELD` LNK/GOODS/LINE_NOTE có `VISIBLE_WHEN`/`READONLY_WHEN`, section `S03_GOODS`, chính sách `clearHiddenOnSave`/`saveVisibleOnly` của LNK) làm `DocFieldPolicyService`/`SectionVisibility.stripHidden` xoá ô trước khi ghi.
3. Thao tác thực tế trên SIT chưa nhập được giá trị vào ô (ví dụ chưa rời ô trước khi bấm Lưu).
Câu SELECT cần chạy trên SIT để chốt: `SELECT ROW_NO, FIELD_KEY, VALUE FROM DOC_GRID_ATTR WHERE DOC_HEADER_ID=31273 AND GRID_KEY='GOODS'` (có dòng LINE_NOTE VALUE NULL ⇒ FE không gửi / BE xoá; không có dòng ⇒ không bao giờ lưu) và `SELECT FIELD_KEY, VISIBLE_WHEN, READONLY_WHEN, STATUS FROM DOC_TYPE_FIELD f JOIN DOC_TYPE t ON t.DOC_TYPE_ID=f.DOC_TYPE_ID WHERE t.DOC_TYPE_CODE='LNK' AND f.GRID_KEY='GOODS' AND f.FIELD_KEY='LINE_NOTE'`.

## Test (AC-3)
- Thêm `code/backend/config-engine-service/src/test/java/.../service/impl/DocGridAttrServiceLineNotePm2543Test.java` (3 test `ac1_*`: lưu→đọc lại trả đúng LINE_NOTE; sửa lần 2 ghi đè chỉ ô đổi; xoá bằng chuỗi rỗng không đụng ô khác). 3/3 đạt.
- `./gradlew :config-engine-service:test` (cả module): BUILD SUCCESSFUL — 3340 test, 0 failure, 0 error, 69 skipped.
- Không có SQL sửa dữ liệu/cấu hình ⇒ không có ROLLBACK (không phát sinh thay đổi DB nào ngoài hai thao tác E2E đã hoàn nguyên ở trên).

## Tệp sinh ra
`plans/verify-261215/T-346/`: `e2e-api.cjs` (qua FE :4400), `e2e-api-be.cjs` (token web DEV, gọi BE :8104), `e2e-ui.cjs` (Playwright UI), `log-ui.json`, `ui-*.png`, `put-*-request.json`. Script đọc tài khoản từ bi-mat.env, không in mật khẩu/token.
