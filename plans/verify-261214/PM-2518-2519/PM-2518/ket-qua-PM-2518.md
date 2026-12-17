# PM-2518 — BBKK 38007 "không xem được văn bản" (T-264, chỉ đọc)

- Jira: DTNN_2026_PM-2518 [Defect][DEV - BBKK] "Lỗi không xem được văn bản", High, tạo 14/12/2026 11:31, báo: Lương Hoàng Thị.
- Mô tả Jira: URL `/document-dynamic/menu/NHAP_HANG_QT/38007?docCode=BBKK&mode=view&goods=MUOI&method=NHAP_CLKK_DK&treeRoot=38005` → bấm **Xem văn bản** → "Không tạo được văn bản từ mẫu in. Vui lòng kiểm tra lại thông tin chứng từ hoặc liên hệ quản trị hệ thống."
- Ảnh Jira (`anh-jira-k-xem-dc-vb.png`): popup "Xem mẫu in chứng từ", chứng từ lúc đó **Dự thảo**, popup hiện *"Không thể hiển thị văn bản / Có lỗi xảy ra khi tải văn bản. Vui lòng thử lại sau."* (câu **mặc định** của FE, không phải câu BE).

## 1. Tái hiện
**KHÔNG tái hiện được** trên DEV lúc rà (14/12/2026 ~14:00–14:30), tài khoản CC-KV3 (`DEV_ACC_LUONG_CHICUC3`, chính người lập 38007).

| Bước | Kết quả |
|---|---|
| Mở URL Jira, bấm Xem văn bản | popup mở, **PDF hiển thị đủ** (BIÊN BẢN KIỂM KÊ, Số BBKK/0001/2026/CC-KV3, Căn cứ QĐ 22/QĐ-CC-KV3, Tổ kiểm kê 2 người, bảng Muoi Iot 15.000/10.000/-5.000, Kết luận) |
| Bấm tab "Bản in theo mẫu hiện tại" (dựng lại từ mẫu) | `GET .../38007/render-current-template` **200**, PDF hiển thị |
| BBKK **Dự thảo khác** (37593 BBKK/0613/2026/CC-HN) qua `view=true` và `render-current-template` (tài khoản quản trị phòng, GET) | **200 PDF** cả hai ⇒ Xem văn bản của BBKK Dự thảo nói chung chạy |

**Khác biệt trạng thái khiến không dựng lại đúng điều kiện lúc lỗi:** lúc báo lỗi 38007 là **Dự thảo** (nhánh `resolve()` → `renderFromTemplate`, `DocTemplateRenderServiceImpl.java:426-448`); hiện là **DaDuyet / EXTERNAL** (`UPDATED_AT` 13:30:09 bởi `luong_chicuc3`, đã gắn file đã ký) nên `resolve()` trả **tệp đã ký đóng băng** (`:433-443`), không đi đường dựng mẫu nữa. Dữ liệu điền mẫu **không đổi** từ 11:28:19 đến nay (DOC_ATTR/DOC_GRID_ATTR đều `CREATED_AT` 11:28:19, chỉ thêm `EXT_APPROVAL_UPDATED_BY` 13:30:09) và đường dựng mẫu bằng chính dữ liệu đó vẫn 200 (`render-current-template`) ⇒ **dữ liệu 38007 không phải nguyên nhân**.

## 2. Bằng chứng (trong thư mục này)
- `anh-jira-k-xem-dc-vb.png` — ảnh lỗi gốc trên Jira.
- `anh-cc3-1-chi-tiet.png`, `anh-cc3-2-sau-bam-xem.png` (PDF hiển thị), `anh-cc3-3-ban-in-mau-hien-tai.png`.
- `api-cc3-sau-bam-xem.json` — `GET /config-engine/api/business-minutes/38007/render?attachment=false&view=true` → 200, `application/pdf;charset=UTF-8`, 58.379 byte.
- `api-cc3-render-mau-hien-tai.json` — `GET .../38007/render-current-template` → 200 PDF.
- `api-cc3-tat-ca.json` — mọi API lúc mở màn (đều 200: `business-minutes/render?code=BBKK&id=38007`, `38005/decision-tree`, `field-options/batch`, `38007?includeDocument=false`…). Không chứa token/mật khẩu (đã kiểm `eyJ|Bearer|password` = 0 khớp).
- `anh-mo-phong-500-*.png` — **mô phỏng ở trình duyệt** (route.fulfill, không đụng DEV) BE trả 500 JSON `message="Không tạo được văn bản từ mẫu in…"`: popup hiện đúng câu BE ⇒ khi BE trả JSON đọc được thì FE hiện đúng câu Jira mô tả.
- `scripts/` — script Playwright chỉ đọc (chặn PUT/PATCH/DELETE và POST ghi; `network-blocked.json` = `[]`).

## 3. Nguyên nhân gốc
Bằng chứng trực tiếp chỉ xác định được **nguồn của chuỗi báo lỗi**; **không có log BE** của lúc lỗi nên nguyên nhân kỹ thuật gốc là **[Inference]**.

**Chắc chắn (đọc code):**
1. Câu "Không tạo được văn bản từ mẫu in. Vui lòng kiểm tra lại thông tin chứng từ hoặc liên hệ quản trị hệ thống." = key `docRender.render.failed`
   (`code/backend/config-engine-service/src/main/resources/messages/messages_vi.properties:267`). Nó chỉ được ném ở 2 chỗ trong
   `code/backend/config-engine-service/src/main/java/vn/gov/gdsr/speccore/configengine/service/impl/DocTemplateRenderServiceImpl.java`:
   - `:715-717` (`renderBytes`): **mọi** `Exception` khi điền mẫu docx/Jasper → gói thành `IllegalStateException`, nguyên nhân thật chỉ ở `log.error("Failed to generate document", e)` (`:716`).
   - `:359-361` (`renderForView`): `pdfConverter.toPdf` lỗi (file-convert-service/LibreOffice) với tệp không phải PDF/ảnh.
   Đường Xem văn bản Dự thảo: FE `dynamic-document-workspace.component.ts:13811-13819` → `GET /{id}/render?view=true` → `DocHeaderController.java:521-536` → `generateForView` (`:304`) → `renderForView(header)` (`:347-363`) → `resolve` (`:426`) → `renderFromTemplate` (`:601`) → `renderBytes` (`:688`) → `renderDocx` (`:721`, `documentGenerator.fillToPdf` `:756`).
2. Popup FE hiện câu **mặc định** (`vi.json:6579` `documentPrint.errorDefault`) khi không đọc được `message` của BE: `document-print-preview-dialog.component.ts:222`, `showPdfError(null)` ở `:326-332`, `blobErrorMessage` `utils/blob-error.util.ts:5-16` trả `null` khi `err.error` **không phải Blob** (spec `blob-error.util.spec.ts:13` khẳng định `{error:{message:'x'}}` → null). Ảnh Jira hiện câu mặc định nên lúc đó phản hồi lỗi **không có `message` JSON đọc được** (VD thân HTML/rỗng của proxy/gateway timeout, lỗi mạng) — khác với câu BE trong mô tả. Hai câu khác nhau trong cùng ticket nghĩa là có **ít nhất hai lần bấm với kết quả khác nhau** (một lần BE trả `render.failed`, một lần phản hồi không đọc được) [Inference].
3. Cấu hình DB liên quan (không thấy lệch): `DOC_TYPE` id 406 `BBKK` — `TEMPLATE_PATH=category/doc-templates/mauin-v55-so-261203/v55so-BBKK-261203.docx`, `TEMPLATE_ENGINE=DOCX`, `OUTPUT_FORMAT=PDF`, `UPDATED_AT` 04/12/2026 09:13 (không đổi quanh giờ lỗi). `DOC_TEMPLATE_FIELD` của 406: 40 dòng, đều STATUS=1 (có dùng `OPTION_LABEL(NH_WH_NAME_TEXT)`, `OPTION_LABEL(NH_LOCATION_TRAIL_TEXT)`, `SIGN_BBKK_K3/K4`…); tôi **chưa** đối chiếu từng khoá, chỉ thấy cùng cấu hình này dựng ra PDF đúng (200) ở trên.

**Giả thuyết về nguyên nhân kỹ thuật lúc 11:31 [Inference — chưa kiểm được]:** lỗi **thoáng qua phía hạ tầng sinh PDF** (file-convert-service/LibreOffice khởi động nguội hoặc quá tải; MinIO lấy mẫu `cachedTemplate`; hoặc DEV đang deploy lại) — căn cứ: (a) cùng dữ liệu, cùng mẫu, đường dựng mẫu hiện 200; (b) BBKK Dự thảo khác (37593) render 200; (c) `renderBytes` nuốt mọi Exception thành một câu chung nên không phân biệt được nguyên nhân. Cần log `config-engine-service` DEV lúc 14/12/2026 ~11:25–11:35 (dòng `Failed to generate document` / `Không chuyển được văn bản sang PDF` kèm stack trace) và log `file-convert-service` để chốt. Không có quyền đọc log DEV trong phạm vi việc này.

## 4. Đề xuất sửa
Chỉ đề xuất, chưa làm.

| # | Tầng | Nội dung | Phạm vi ảnh hưởng | Test cần thêm |
|---|---|---|---|---|
| 1 | Vận hành (không code) | Lấy log BE + file-convert DEV 11:25–11:35 ngày 14/12 để xác nhận giả thuyết; nếu là lỗi nguội/convert thì cân nhắc retry 1 lần cho `pdfConverter.toPdf` | Chỉ DEV | — |
| 2 | BE `DocTemplateRenderServiceImpl.java:715-717` | Giữ câu `render.failed` nhưng **ghi rõ nguyên nhân ở log kèm `docHeaderId`, `docTypeCode`, bước (fill/convert)**; tách `catch` cho lỗi convert để khỏi gộp chung (đã có ở `:359-361`, thiếu ở `renderDocx → fillToPdf`) | Mọi loại chứng từ dùng chung `renderBytes` (toàn bộ Xem văn bản/In/Tải file) | Unit: mẫu hỏng / convert ném lỗi ⇒ `IllegalStateException(render.failed)` + log có docHeaderId |
| 3 | FE `blob-error.util.ts:5-16` + `document-print-preview-dialog.component.ts:326` | Khi `err.error` đã là object (do `ErrorEnvelopeInterceptor` đọc Blob) hoặc lỗi không có message (status 0/502/504) thì hiện câu rõ ràng ("Máy chủ tạo văn bản quá lâu/không phản hồi, vui lòng thử lại") kèm nút **Thử lại**, thay cho câu chung | `DocumentPrintPreviewDialogComponent` dùng chung cho mọi chứng từ nhập/xuất/QLCL; `blobErrorMessage` còn dùng ở `document-list-actions.base.ts:89`, `stock-movement.component.ts:334` | Spec: `{error:{message}}` object ⇒ trả message; status 0/502 ⇒ câu mặc định tách bạch; popup có nút Thử lại gọi lại `loadPdf` |
| 4 | DB | Không phát hiện lệch cấu hình; **không đề xuất sửa DB** | — | — |

## 5. Xác nhận không thay đổi
- Không sửa code/docs, không ghi DB (MCP oracle chỉ SELECT), không SIT, không commit/push. Chỉ có GET (và `POST field-options/batch` do chính màn gọi), không PUT/PATCH/DELETE (`network-blocked.json` = `[]`).
- Lưu ý: thư mục `code/backend`, `code/fe-angular` hiện có file `M` (VD `import-tree-branch-nodes.ts`) **không phải của tôi** — việc của ghế khác trong cùng thư mục làm việc.
- Tác dụng phụ duy nhất: `GET render?view=true` của BBKK Dự thảo 37593 có thể nạp bộ đệm xem trong bộ nhớ BE (`viewCache`, `DocTemplateRenderServiceImpl.java:316-345`), không ghi DB/MinIO.
- Chưa tái hiện được ⇒ chưa thể kết luận chắc nguyên nhân kỹ thuật; cần log DEV (đề xuất #1).
