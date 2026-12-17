# PM-2004 — "Tải file" (menu ⋮) danh sách chứng từ động tải về sai đuôi (T-189)

Trạng thái: AC-1..AC-4 xong. AC-2 bổ sung 2026-12-11: header response, SHA-256 tải về = gốc, tệp mở được cho .png/.pdf/.docx + unit test luồng tải. Giới hạn: DEV không có BBXNKL Đã duyệt kèm .png (dùng 37564 Đã hủy làm mẫu định dạng) và không có BBXNKL kèm .docx (dùng TEST_BBGN 188, cùng đường tải).

## AC-1 — Nguyên nhân gốc
Luồng: menu ⋮ action `download` → `document-list.component.ts:2020 onRowAction` → `DocumentListActionsService.run` (`document-list-actions.service.ts:82`) → `download()` (`:343`) → `api.renderDocument(id, true)` = `GET /config-engine/api/business-minutes/{id}/render?attachment=true` (`DocHeaderController.java:521`, class `@RequestMapping("/business-minutes")`) → `fileResponse` (`:553`).

- BE không sai: `fileResponse` đặt Content-Type bằng `ContentTypeUtils.detect(bytes, fileName)` (Tika) nên tệp .png trả `image/png`. Chứng từ đã duyệt ký ngoài (`SIGN_SUBMIT_MODE=EXTERNAL`) trả đúng tệp người dùng tải lên (`DocTemplateRenderServiceImpl.resolve()` → `findFrozen`, dòng 433-443).
- **FE sai**: `documentFileName(base, blob.type)` (`document-file-name.util.ts:104`) → `fileExtensionOf` (`:91`) chỉ biết docx/doc, MỌI MIME khác trả `pdf`. Tệp `image/png` bị `saveAs` thành `<tên>.pdf` (nội dung vẫn là byte PNG) → trình xem PDF không mở được.

### Đối chiếu commit main d24700c21 (inventory `RenderedDocumentMediaType`)
Cùng triệu chứng (tệp ký ngoài là ảnh bị coi là PDF) nhưng khác vị trí: d24700c21 sửa BE inventory-service (Thẻ kho/Thẻ kiểm kê) vì ở đó BE gắn cứng `application/pdf`. Ở config-engine BE đã detect theo nội dung/tên tệp (Tika) nên không cần sửa BE; lỗi ở FE đặt đuôi. Hai sửa không trùng file, không xung đột. Không đụng tệp BE nào.

## Sửa
`fileExtensionOf` tra bảng MIME→đuôi: pdf, docx, doc, png, jpg, gif, bmp, webp, tiff, xls, xlsx; MIME lạ vẫn `pdf` như cũ.
Tệp: `code/fe-angular/projects/dtnn/src/app/features/document-dynamic/utils/document-file-name.util.ts` (+ `.spec.ts`). Hàm này dùng chung cho các đường tải khác của `documentFileName` (cùng code) nên sửa chung; không mở rộng ngoài đường tải.

## AC-3 — Kiểm thử
- Thêm vào `document-file-name.util.spec.ts` (nhóm `fileExtensionOf`): png→png, jpeg→jpg, `documentFileName(..., 'image/png')`→`.png`.
- `ng test dtnn --include **/document-file-name.util.spec.ts`: 34/34 SUCCESS.
- Cả module: `ng test dtnn --include "**/features/document-dynamic/**/*.spec.ts"`: **2921/2921 SUCCESS**.
- `tsc --noEmit` (tsconfig.app.json): không lỗi.
- `biome check document-file-name.util.ts`: còn 1 lỗi format do CRLF khi checkout, không do phần sửa — xác minh của trưởng nhóm: `git ls-files --eol` cho `i/lf w/crlf`, `core.autocrlf=true`. Bổ sung 2026-12-11: bản chuyển LF của HEAD và của bản sửa đều có đúng 15 dòng chênh định dạng (dòng 38-79, ngoài đoạn sửa 88-115) ⇒ có sẵn từ trước, không do phần sửa. Spec `*.spec.ts` bị biome.json loại trừ (`!projects/dtnn/**/*.spec.ts`).
- Chạy lại 2026-12-11 (có spec mới): spec mới + util 37/37 SUCCESS; cả module `document-dynamic` **2924/2924 SUCCESS**; `tsc --noEmit -p projects/dtnn/tsconfig.app.json` exit 0.

## AC-2 — ĐẠT (theo cách 3 trưởng nhóm đã chốt: lấy bytes thật qua BE DEV + unit test luồng tải FE)

### (1) Bytes thật từ DEV (chỉ GET, token tự lấy bằng đăng nhập SSO Chrome ẩn, không in token)
Lệnh: `node tools/dev-sql-runner/dev-get-file.js "<path>" <tệp ra>` (đã sửa nhẹ tool để in thêm `Content-Type`, `Content-Disposition`; không in Authorization).
Endpoint = đúng endpoint nút Tải file gọi: `GET /config-engine/api/business-minutes/{id}/render?attachment=true` (FE gửi thêm `view=false` = mặc định BE).
Tệp gốc: `GET /config-engine/api/documents/files/{FILE_ID}/download` (FILE_ID lấy từ `DOCUMENT_LINK` LINK_ROLE=EXTERNAL_APPROVAL ⋈ `DOCUMENT_FILE`).

| Chứng từ | Trạng thái | Content-Type (render) | Content-Disposition (render) | Byte | SHA-256 tải về = tệp gốc | Magic |
|---|---|---|---|---|---|---|
| 37564 `BBXNKL/0793/2026/CC-HN` (FILE_ID 32480) | **Đã hủy** (DaHuy) — chỉ dùng làm mẫu định dạng .png, không có BBXNKL Đã duyệt kèm .png | `image/png;charset=UTF-8` | `attachment; filename="9CE33DC8-9D13-42D7-BD26-B96C671AF936.png"` | 313077 (= FILE_SIZE) | `6CF77E8B7CA6975EAB8BC55340393182E542E40924BB28EB79F1144F57E6C6B9` ✔ | `89 50 4E 47` PNG |
| 36534 `BBXNKL/0788/2026/CC-HN` (FILE_ID 30835) | Đã duyệt | `application/pdf;charset=UTF-8` | `attachment; filename="ky-ngoai-test.pdf"` | 629 (= FILE_SIZE) | `369CFD22F15AC561DB92DA5802B32A5918791FD524E4F6DD1E9AE89F611739E7` ✔ | `25 50 44 46` %PDF |
| 188 `TEST-BBGN-001` (loại `TEST_BBGN`, FILE_ID 159) — **không phải BBXNKL**: DEV không có BBXNKL kèm .docx; loại khác dùng chung đường tải | Đã duyệt | `application/vnd.openxmlformats-officedocument.wordprocessingml.document;charset=UTF-8` | `attachment; filename="test-template.docx"` | 1292 | `415BB0F0408E22C4D87ABF67B26B3ED3C36FCE9471FEE8341BE05F9745B6AE86` ✔ | `50 4B 03 04` ZIP, có `word/document.xml` |

Mở được: `ac2/tai-ve-37564.png` hiển thị ảnh (màn "Biên bản xác nhận khối lượng công việc hoàn thành"); `ac2/tai-ve-36534.pdf` mở được, nội dung "QA1201 NHAP-VT1 - van ban ky ngoai he thong - kiem thu"; `.docx` là gói OOXML hợp lệ. Tệp ở `plans/PM-2004/ac2/` (tai-ve-* = render, goc-* = tệp gốc).
⇒ BE trả đúng byte + đúng MIME; FE chỉ cần đặt đúng đuôi theo `blob.type`.

### (2) FE: luồng tải với đúng Content-Type thu được ở (1)
Spec mới `services/document-list-actions.service.download-ext.spec.ts`: `service.run('download', row)` → `renderDocument(id, true)` trả Blob có type đúng như DEV → bắt tên tệp + Blob ở file-saver thật (`<a download>`, `URL.createObjectURL`):
- `image/png;charset=UTF-8` ⇒ `Biên bản xác nhận KLCVHT BBXNKL_0793_2026_CC-HN.png`, Blob lưu đúng là Blob BE trả (byte PNG nguyên vẹn).
- `application/pdf;charset=UTF-8` ⇒ `.pdf`; docx MIME ⇒ `.docx`.
- Kiểm ngược: tạm trả `document-file-name.util.ts` về HEAD ⇒ ca .png **FAIL** (`Expected '...CC-HN.pdf' to be '...CC-HN.png'`), khôi phục phần sửa ⇒ xanh.
- Không cần Content-Disposition ở FE: `download()` đặt tên theo `documentDownloadBase` + đuôi theo MIME.

### (3) Playwright local — không làm (không bắt buộc theo chỉ đạo).

### Ghi chú trước đây
Đã làm:
- Truy vấn DEV (chỉ SELECT): KLCVHT = loại `BBXNKL` (Biên bản xác nhận khối lượng công việc hoàn thành); không có mã `KLCVHT`. Bảng `DOC_HEADER` ⋈ `DOCUMENT_LINK` (OBJECT_ID, LINK_ROLE=EXTERNAL_APPROVAL) ⋈ `DOCUMENT_FILE`.
- BBXNKL có .png: doc_header 37564 (`BBXNKL/0793/2026/CC-HN`), 37561, 37538 — **cả ba `DaHuy`, không có bản Đã duyệt kèm .png**. Tệp `import/documents/2026/12/10/9ce33dc8-…png`.
- BBXNKL Đã duyệt + .pdf: 36534 (`BBXNKL/0788/2026/CC-HN`), 36435, 36049… tệp `ky-ngoai-test.pdf`. Chưa tìm thấy .docx.
- FE local `localhost:4400` đăng nhập được (tài khoản admin trong bi-mat.env, không ghi mật khẩu ở đây).

Chưa làm được / vì sao:
- Chưa bấm ⋮ → Tải file trên màn BBXNKL (menu/tab chứa BBXNKL chưa tìm ra; trình duyệt tự động bị khoá giữa chừng hai lần).
- Gọi trực tiếp `/config-engine/api/{doc-header|business-minutes}/{id}/render?attachment=true` bằng token cookie `access_token` của phiên FE: **401** ⇒ chưa có header Content-Type/Content-Disposition, chưa có SHA-256 tệp tải về và tệp gốc, chưa có ảnh mở tệp.
- Password-grant Keycloak với client `dtnn-client-id`: `unauthorized_client` (client chỉ cho code flow).

Cần để hoàn tất: một cách lấy token hợp lệ (hoặc người chạy tay UI), và chốt dùng 37564 (.png, DaHuy — "Tải file" có hiện ở mọi trạng thái Đã hủy không?) hay chứng từ .png Đã duyệt khác.

### Bổ sung — SHA-256 (tính lại bằng Get-FileHash trên thư mục `plans/PM-2004/ac2/`)
| Tệp | Kích thước | SHA-256 |
|---|---|---|
| tai-ve-37564.png (tải về, doc_header 37564) | 313077 | 6CF77E8B7CA6975EAB8BC55340393182E542E40924BB28EB79F1144F57E6C6B9 |
| goc-32480.png (tệp gốc) | 313077 | 6CF77E8B7CA6975EAB8BC55340393182E542E40924BB28EB79F1144F57E6C6B9 |
| tai-ve-36534.pdf (tải về, doc_header 36534) | 629 | 369CFD22F15AC561DB92DA5802B32A5918791FD524E4F6DD1E9AE89F611739E7 |
| goc-30835.pdf (tệp gốc) | 629 | 369CFD22F15AC561DB92DA5802B32A5918791FD524E4F6DD1E9AE89F611739E7 |

- Hai cặp trùng SHA-256; magic byte tệp .png = `89 50 4E 47 0D 0A 1A 0A`, tệp .pdf bắt đầu `%PDF-1.4`.
- Cập nhật: tệp `tai-ve-*` được tạo bằng `dev-get-file.js` gọi thẳng endpoint render (không qua nút trên FE); header và kiểm mở tệp đã có ở mục (1) phía trên. .docx: dùng TEST_BBGN 188 (không phải BBXNKL).


## AC-4
Không ghi DEV (chỉ GET + SELECT), không tạo chứng từ, không commit. Thay đổi ở working tree `code/fe-angular` (util + spec util + spec mới download-ext) và `tools/dev-sql-runner/dev-get-file.js` (in thêm header).

