# T-262 — Rà và tái hiện PM-2518 + PM-2519 trên DEV (chỉ đọc)

> Tệp này là bản gộp. Bài chi tiết của các việc con nằm ở:
> - `PM-2518/ket-qua-PM-2518.md` (T-264, THUONGTD6, đã duyệt)
> - `PM-2519/ket-qua-PM-2519.md` (T-265, LINHDT101)
>
> Trưởng nhóm đã tự chạy lại cả hai issue để kiểm chéo. Kết luận của hai bài khớp với lần chạy lại.

Rà ngày 14/12/2026, khoảng 13:50–14:20, trên DEV `http://10.15.24.72:8095`. DB DEV `dtnn_business` chỉ chạy SELECT.

**Ràng buộc đã giữ (AC-4):**
- Không sửa code, docs hay dữ liệu. Không chạy SQL ghi. Không đụng SIT. Không push.
- Playwright chặn (abort) mọi request PUT/PATCH/DELETE và mọi POST ghi (`scripts/pw.js:17-35`).
- Kết quả: `network-blocked.json` = `[]`, `PM-2519/ket-qua-bam-luu.json` có `requestGhiSauBamLuu: []`.
- Đối chứng sau khi bấm Lưu: DOC_HEADER 37593 vẫn `UPDATED_AT = null` và vẫn 2 dòng Tổ kiểm kê.
- Bằng chứng không chứa mật khẩu hay token. Script đọc tài khoản từ `bi-mat.env` và không in ra.
- Lưu ý T-265: LINHDT101 bấm Lưu trên form Thêm mới BBKK (QĐ 37367) mà **không bật chặn request ghi**.
  - FE chặn ở bước validate nên không có request lưu.
  - T-265 đã đối chứng: `COUNT(DOC_HEADER BBKK tạo sau 13:54) = 0`.
  - Lần chạy lại của trưởng nhóm có bật chặn.
- `code/backend` đang có thay đổi chưa commit: `DocBranchKinds.java` (M) và `DocBranchKindsIssuedByTest.java` (??). Thay đổi này **không thuộc T-262**, là của việc khác trong cùng thư mục làm việc. T-262 không sửa tệp nào trong `code/` hay `docs/`.

Docs: đường dẫn trong brief là `docs/nhap-hang/quyet-dinh/chi-cuc-bb-kk.md`. Đường thật là `docs/business/docs/nhap-hang/nhap-hang/quyet-dinh/chi-cuc-bb-kk.md`, số dòng vẫn khớp với brief.

---

## PM-2518 — BBKK 38007 (BBKK/0001/2026/CC-KV3) không xem được văn bản

### AC-1. Tái hiện: KHÔNG tái hiện được ở thời điểm rà

| Thời điểm | Trạng thái chứng từ | Kết quả | Bằng chứng |
|---|---|---|---|
| 11:31 (tester, Jira) | **Dự thảo** (cây: "1.1 … Dự thảo"; nút Xóa / Gửi duyệt / Chỉnh sửa) | Popup "Không thể hiển thị văn bản". Jira ghi câu BE: "Không tạo được văn bản từ mẫu in…" | `PM-2518/jira-PM-2518-anh-tester.png` |
| 13:30:09 | Đã duyệt bằng tệp ký ngoài (`SIGN_SUBMIT_MODE=EXTERNAL`, `DOCUMENT_LINK` 32423 role `EXTERNAL_APPROVAL`) | — | SELECT `DOCUMENT_LINK` / `DOC_HEADER` |
| ~13:55 (tôi, luong_chicuc3) | Đã duyệt | Mở được văn bản. `GET /config-engine/api/business-minutes/38007/render?attachment=false&view=true` → **200** `application/pdf`, 58.379 byte | `PM-2518/anh-cc3-1-chi-tiet.png`, `anh-cc3-2-sau-bam-xem.png`, `api-cc3-sau-bam-xem.json`, `api-cc3-tat-ca.json` |
| ~14:06 (luong_chicuc3) | Đã duyệt | Tab "Bản in theo mẫu hiện tại": `GET …/38007/render-current-template` → **200** PDF (dựng lại từ mẫu với đúng dữ liệu hiện tại). Thêm 3 biến thể `/render` (có hoặc không `view`, `hideUnissuedDocNo`) → đều 200 PDF | `anh-cc3-3-tab-mau-hien-tai.png`, `api-cc3-tab-mau-hien-tai.json`, `api-cc3-render-bien-the.json` |
| ~14:10 (admin) | BBKK **Dự thảo** 37593 và **Từ chối** 36333 (nhánh sinh lại từ mẫu, giống trạng thái 38007 lúc 11:31) | `/render?view=true` và `/render-current-template` → **200** PDF cả 4 lần | `api-admin-render-du-thao.json` |

**Dữ liệu lúc lỗi và lúc rà khớp nhau trên những gì đối chiếu được:**
- Ảnh tester cho thấy Tổ kiểm kê có 2 dòng (Tổ trưởng, Thư ký). Kết quả kiểm kê có 1 dòng Muoi Iot: 15.000 / 10.000 / −5.000.
- DB hiện tại có đúng các dòng đó (`DOC_GRID_ATTR` của 38007). Có thêm 1 dòng `ATTACHMENT`, upload 11:27:59, tức trước lúc lỗi.
- `DOC_TYPE` BBKK: `TEMPLATE_PATH=category/doc-templates/mauin-v55-so-261203/v55so-BBKK-261203.docx`, `UPDATED_AT=04/12/2026`, nên mẫu in không đổi trong ngày.
- Mẫu hiện tại dựng lại được đúng bộ dữ liệu này.

### AC-2. Nguyên nhân gốc: CHƯA xác định được, cần log BE

**Đường đi của câu lỗi đã xác định được:**
- FE: nút Xem văn bản ở `dynamic-document-workspace.component.html:299-307`, hàm `onPreviewPrint()` ở `.ts:13804`.
  - Chế độ xem gọi `GET …/business-minutes/{id}/render?attachment=false&view=true` (`.ts:13819`, `document-file.api.ts:45-61`).
  - FE đọc `message` của Blob lỗi qua `blob-error.util.ts:5-16`.
- BE: `DocHeaderController.java:521-535` → `DocTemplateRenderServiceImpl.generateForView` (:304) → `renderForView` (:316 và :347) → `resolve` (:426).
  - Chứng từ Dự thảo đi nhánh `isRegenerable` (:465) → `renderFromTemplate` → `renderBytes` (:688).
- Câu `docRender.render.failed` (`messages_vi.properties:267`) chỉ được ném ở 2 chỗ. Cả 2 bọc mọi exception gốc:
  - `DocTemplateRenderServiceImpl.java:715-717` (`catch (Exception e)`, log `"Failed to generate document"`). Bọc lỗi của: chuẩn bị dữ liệu in, chọn khối `if:` trong docx, fill docx4j, đổi sang PDF qua file-convert/LibreOffice (`LibreOfficeHttpPdfConverter.java:33-64`).
  - `:358-361`: đổi bản đóng băng sang PDF lỗi. Nhánh này không áp cho Dự thảo.

**Giả thuyết và mức chắc chắn:**
- [Inference] Bản Dự thảo 38007 lúc 11:31 đi nhánh `:715-717`. Mẫu không đổi, dữ liệu khớp, cùng nhánh dựng lại từ mẫu nay chạy được (38007, 37593, 36333). Vì vậy nguyên nhân nhiều khả năng **tạm thời / phụ thuộc môi trường**, không phải lỗi dữ liệu hay cấu hình của BBKK. Ví dụ: file-convert/LibreOffice hoặc MinIO lỗi đúng lúc đó, hoặc BE DEV đang khởi động lại hay deploy.
- [Unverified] Tôi không truy cập được log `config-engine-service` / `file-convert-service` trên DEV. Vì vậy chưa chỉ được exception gốc tới tệp:dòng.
- Không loại trừ được trường hợp dữ liệu 38007 đổi giữa 11:31 và 13:30: không có bảng lịch sử `DOC_ATTR`, và `DOC_HEADER.UPDATED_AT` chỉ còn mốc 13:30:09.

### AC-3. Hướng sửa đề xuất

1. **Ops/BE (việc chính, cần người có quyền log DEV):** tra log `config-engine-service` khoảng 11:28–11:32 ngày 14/12.
   - Tìm `Failed to generate document`, hoặc `Sinh văn bản PDF để xem: docHeaderId=38007` kèm stacktrace.
   - Tra thêm log `file-convert-service` cùng khoảng giờ.
   - Có cause thì mới quyết sửa ở đâu:
     - Lỗi convert hoặc timeout: hạ tầng. Có thể thêm retry 1 lần cho `pdfConverter`.
     - Lỗi docx4j hoặc `DocxTemplateBlocks`: sửa mẫu hoặc code.
2. **BE (đề xuất cải thiện chẩn đoán, phạm vi nhỏ):**
   - Ở `DocTemplateRenderServiceImpl.java:716`, log kèm `docHeaderId` / `docTypeCode` (hiện chỉ có `"Failed to generate document"`).
   - Trả `traceId` trong message lỗi để tester gửi kèm Jira.
   - Ảnh hưởng: mọi loại chứng từ có mẫu in. Không đổi hành vi.
   - Test cần thêm: unit test `renderBytes` khi `pdfConverter` ném lỗi → log có docHeaderId, message vẫn là `docRender.render.failed`.
3. **Jira:** đề xuất phản hồi tester rằng không tái hiện được lúc 14:00, kèm ảnh `anh-cc3-2-sau-bam-xem.png`. Nhờ tester báo lại kèm giờ chính xác (và traceId nếu có) nếu gặp lại. Chưa đóng issue cho tới khi có log.
4. **FE (theo T-264):** ảnh tester hiện câu **mặc định** của FE "Có lỗi xảy ra khi tải văn bản…" (`documentPrint.errorDefault`). Câu BE thì không hiện.
   - `blobErrorMessage` (`utils/blob-error.util.ts:5-16`) trả null khi `err.error` không phải Blob hoặc phản hồi không có `message` (ví dụ 502/504/status 0).
   - Lúc đó `document-print-preview-dialog.component.ts:222,326-332` rơi về câu mặc định.
   - T-264 đã mô phỏng trong trình duyệt (route.fulfill, không đụng DEV): BE trả 500 JSON thì popup hiện đúng câu BE (`PM-2518/anh-mo-phong-500-*.png`).
   - [Inference] Jira ghi câu BE còn ảnh lại hiện câu FE, nên có ít nhất 2 lần bấm cho kết quả khác nhau.
   - Đề xuất: tách câu cho lỗi không đọc được message, thêm nút **Thử lại**.
   - Phạm vi: dialog dùng chung cho mọi chứng từ, và `blobErrorMessage` còn dùng ở `document-list-actions.base.ts:89`, `stock-movement.component.ts:334`.
   - Test: spec `blob-error.util` cho object/status 0/502, spec dialog cho nút Thử lại.
5. DB: không thấy lệch cấu hình, không đề xuất sửa DB.

---

## PM-2519 — Câu báo khi để trống Tổ kiểm kê

### AC-1. Tái hiện: KHÔNG còn tái hiện, DEV đã báo câu mới

| | Câu báo | Bằng chứng |
|---|---|---|
| Tester 11:36 | "Vui lòng thêm ít nhất 1 dòng cho Tổ kiểm kê." (toast và inline) | `PM-2519/jira-PM-2519-anh-tester.png` |
| Tôi ~14:15 (admin, BBKK Dự thảo 37593 chế độ sửa, xoá 2 dòng Tổ kiểm kê **chỉ trên giao diện**, bấm Lưu) | Toast và dòng cảnh báo trong bảng: **"Tổ kiểm kê phải có đúng 1 Tổ trưởng và 1 Thư ký."** | `PM-2519/anh-1-form-sua.png`, `anh-2-to-kiem-ke-trong.png`, `anh-3-sau-bam-luu.png`, `ket-qua-bam-luu.json` |

Request/response: FE chặn ngay ở bước validate nên **không phát request ghi nào** (`requestGhiSauBamLuu: []`, `requestBiChan: []`). Câu báo do FE dựng từ cấu hình DB tải về lúc mở form (`field-options` / cấu hình loại chứng từ).

### AC-2. Nguyên nhân gốc (của câu cũ) và hiện trạng

- Câu cũ là kiểm **số dòng tối thiểu dùng chung cho mọi bảng con**, không riêng BBKK. Nguồn: `DOC_TYPE_GRID.MIN_ROWS`, với `STOCKTAKE_TEAM` id 2508 có MIN_ROWS = 1.
  - FE: `dynamic-document-workspace.component.ts:16154` (và `:12411`): `` this.minRowsMessageOf(grid.gridKey) ?? `Vui lòng thêm ít nhất ${minRows} dòng cho ${name}.` ``
  - BE: `DocFieldValidationService.java:271-274`, dùng key `businessMinutes.validation.grid.minRows` (`messages_vi.properties:117`).
- Ghi đè theo bảng con bằng ACTION_POLICY `minRowsMessages` (`GridMinRowsMessages.java:27-45`, FE `minRowsMessageOf` `.ts:16128`). Trước sửa, BBKK không có khoá `STOCKTAKE_TEAM` nên rơi về câu chung.
- **Đã sửa bằng cấu hình** (không phải do T-262 làm):
  - Commit `890f7cb3e`, 14/12 13:38, nhánh `thuongtd6/feat/update-qlnh`. Commit đã có trên `origin/thuongtd6/feat/update-qlnh`; T-262 không push.
  - Rule 14164 trên DEV có `CREATED_AT` 13:33:58 (theo T-265).
  - Script `config-engine-service/src/main/resources/db/update-nhap-hang-261214-bbkk-to-kiem-ke-thieu-dong.sql` (dòng 37 và 44).
  - Trên DEV: `DOC_FIELD_RULE` **14164** có `RULE_PARAM = {"minRowsMessages":{"STOCKTAKE_RESULT":"Chưa có hàng để kiểm kê","STOCKTAKE_TEAM":"Tổ kiểm kê phải có đúng 1 Tổ trưởng và 1 Thư ký."}}`.
- Khi Tổ đã có dòng nhưng thiếu hoặc thừa vai, các luật sẵn có vẫn báo riêng: 10875/10876 `NH_TEAM_LEADER_COUNT` MIN/MAX 1 "{0}: phải có đúng 1 Tổ trưởng."; 10877/10878 `NH_TEAM_SECRETARY_COUNT` "{0}: phải có đúng 1 Thư ký.".

### AC-3. Đối chiếu docs và hướng còn lại

- Docs:
  - `chi-cuc-bb-kk.md:60`: "**Bắt buộc có đúng 1 *Tổ trưởng* và 1 *Thư ký*** (BA chốt vòng 17)".
  - `:152`: "Tổ kiểm kê phải có **đúng 1 Tổ trưởng và 1 Thư ký** (BA chốt vòng 17)."
  - Câu đang chạy trên DEV khớp nguyên văn `:152`, nên **đề xuất giữ câu này**.
  - Docs không có câu báo riêng cho trường hợp Tổ trống. Tôi đã ghi câu hỏi BA **B4** vào `plans/ra-soat-docs-261214/cau-hoi-BA-cho-QA-docs.md`, không gửi riêng.
- Còn lại cần làm (ngoài phạm vi chỉ đọc của T-262):
  1. **DB:** áp cùng script lên SIT/UAT khi phát hành, rồi `PUT /category/api/doc-type/refresh-cache` (script dòng 11).
     - Phạm vi: chỉ BBKK (`DOC_TYPE_ID` 406). Không đổi MIN_ROWS, không đổi code.
  2. **Test cần thêm:**
     - E2E/UI: BBKK Tổ trống → bấm Lưu và Lưu và gửi duyệt → câu mới. Tổ có 1 dòng Tổ trưởng → "Tổ kiểm kê: phải có đúng 1 Tổ trưởng/Thư ký" (thiếu Thư ký). 2 Tổ trưởng → câu MAX.
     - BE: gọi thẳng API lưu với `STOCKTAKE_TEAM` rỗng → 400 với câu mới (`GridMinRowsMessages`). Bước này chưa chạy trên DEV vì là request ghi.
  3. **Jira PM-2519:** chuyển cho tester kiểm lại trên DEV, kèm `anh-3-sau-bam-luu.png`.

---

## Tệp bằng chứng

`PM-2518/`:
- `jira-PM-2518-anh-tester.png`
- `anh-cc3-1-chi-tiet.png`, `anh-cc3-2-sau-bam-xem.png`, `anh-cc3-3-tab-mau-hien-tai.png`
- `api-cc3-*.json`, `api-admin-render-du-thao.json`
- `network-*.json`
- `scripts/` (`pw.js`, `repro.js`, `repro2.js`, `repro3.js`, `jira-att.js`, `repro-2519.js`)

`PM-2519/`:
- `jira-PM-2519-anh-tester.png`
- `anh-1/2/3-*.png`
- `ket-qua-bam-luu.json`
- `network-*.json`
