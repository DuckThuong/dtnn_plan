# PM-2546 vùng A (T-366) — bảng nguồn nhãn "Gửi duyệt" / "Lưu và gửi duyệt"

Phạm vi: `code/fe-angular/projects/dtnn/public/translate/vi.json` (số dòng theo bản trước khi sửa; sửa không làm lệch dòng) + mã FE + cấu hình DB.
Quy tắc: CHỈ đổi nhãn NÚT. Không đổi trạng thái, mã action, quyền, toast/thông báo, câu confirm, tiêu đề popup, docs/business.

## 1. vi.json — dòng ĐÃ ĐỔI (14 khoá, đều là nhãn nút)

| Dòng | Khoá (đường dẫn gần nhất) | Cũ | Mới | Loại | Bằng chứng là nút |
|---|---|---|---|---|---|
| 2243 | `…action.saveAndSubmit` | Lưu và gửi duyệt | Lưu và gửi trình | NÚT | nhóm `action` |
| 2321 | `…action.submit` (lồng sâu) | Gửi duyệt | Gửi trình | NÚT | nhóm `action` |
| 2788 | `…action.saveAndSubmit` | Lưu và gửi duyệt | Lưu và gửi trình | NÚT | nhóm `action` |
| 2789 | `…action.submit` | Gửi duyệt | Gửi trình | NÚT | nhóm `action` |
| 3115 | `…action.saveAndSubmit` | Lưu và gửi duyệt | Lưu và gửi trình | NÚT | nhóm `action` |
| 3116 | `…action.submit` | Gửi duyệt | Gửi trình | NÚT | nhóm `action` |
| 4377 | `…action.saveAndSubmit` | Lưu và gửi duyệt | Lưu và gửi trình | NÚT | nhóm `action` |
| 5249 | `…action.saveAndSubmit` | Lưu và gửi duyệt | Lưu và gửi trình | NÚT | nhóm `action` |
| 5465 | `…action.submit` | Gửi duyệt | Gửi trình | NÚT | nhóm `action` |
| 6597 | `documentPrint.submit` | Gửi duyệt | Gửi trình | NÚT | popup xem trước, nút theo chế độ (document-print-preview-dialog.component.ts:79) |
| 6599 | `documentPrint.saveAndSubmit` | Lưu và gửi duyệt | Lưu và gửi trình | NÚT | như trên |
| 6618 | `documentList.rowAction.submit` | Gửi duyệt | Gửi trình | NÚT (row-action) | document-list-row-actions.ts:39 `labelKey: 'documentList.rowAction.submit'` |
| 7105 | `…action.submit` | Gửi duyệt | Gửi trình | NÚT | nhóm `action` |
| 7106 | `…action.saveAndSubmit` | Lưu và gửi duyệt | Lưu và gửi trình | NÚT | nhóm `action` |

Đã có sẵn "Gửi trình" (không đổi): `documentList.rowAction.submitTrinh` (6619), `documentSubmitLabel.BCKQ`, `documentSaveAndSubmitLabel.BCKQ` (cấu hình `rowActionLabelKeys`/`trinhKyLabels` trong DB).

## 2. vi.json — dòng GIỮ NGUYÊN "gửi duyệt"

| Nhóm | Dòng | Lý do giữ |
|---|---|---|
| Toast / thông báo thành công, kết quả | 2286, 2820, 3147, 4337-4338, 4348, 4358-4359, 5186, 5202, 5379, 6334-6350, 6354-6370, 6644, 7127 | Thông báo kết quả hành động, không phải nút |
| Tiêu đề / mô tả popup xác nhận | 2261-2264, 3125, 7119-7122 (`submitTitle`, `saveSubmitTitle`, mô tả) | Tiêu đề popup, không thuộc 2 nhãn của Jira. 7121 `saveSubmitTitle`: bản sửa của tôi KHÔNG đổi; nếu thấy "Lưu và gửi trình" thì không phải do tôi (xem mục 5) |
| Popup "Gửi duyệt — Ký số" | 5418 `submitTitle`, 5419 `submitConfirm` ("Ký số và gửi duyệt") | Tên popup ký số + nút xác nhận của popup đó; không thuộc 2 nhãn của Jira, giữ nguyên |
| Hình thức gửi duyệt | 5438-5441 (`title`, `mode`, `internal`, `external`) | Tên ô/lựa chọn Hình thức, cũng là nhãn trường DB `SIGN_SUBMIT_MODE`; không phải nút Gửi duyệt |
| Ghi chú / câu hướng dẫn | 1073, 1735, 1761, 6285-6286, 6596, 7157-7159, 7320-7322 | Nội dung giải thích / cảnh báo |
| Câu quyền | 7539 `documentSubmitOnlyRepresentative` | Câu báo lỗi quyền |

## 3. Mã FE (ngoài vi.json)

| Chỗ | Loại | Đổi? |
|---|---|---|
| `leadership-report.component.html:66` label | NÚT | Có → "Gửi trình" (đã có sẵn trong cây khi tôi vào, không do tôi sửa; lead đã xem diff và xác nhận đúng) |
| `bin-card.const.ts:191`, `stock-card.const.ts:229` `saveAndSubmit` | NÚT | Có → "Lưu và gửi trình" |
| `dynamic-document-workspace.component.ts` `btnConfirmLabel`, fallback `documentSubmitLabel/SaveAndSubmitLabel` | NÚT | Có |
| `row-actions.component.ts` (dtnn/log/notify) :28 | Chú thích | Không — row-actions nhận nhãn qua `labelKey`, không có chữ cứng |
| `workspace.component.ts:1945` `title: 'Xác nhận gửi duyệt'` | Tiêu đề popup | Không |
| `document-list-submit-actions.ts:143` 'Gửi duyệt — Ký số' / 'Ký số và gửi duyệt' | Tiêu đề + nút xác nhận popup ký số | Không — nút xác nhận này giữ nguyên vì không thuộc 2 nhãn của Jira |
| `submit-sign-chain.util.ts:21`, spec | Tiêu đề popup ký số | Không |
| Phần còn lại (`*.dto.ts`, `*.util.ts`, `*.facade.ts`, `*.spec.ts`, `.html` chú thích) | Chú thích / tên test | Không |

## 4. Cấu hình DB (đọc DEV, SELECT only)

- Backend (`code/backend` *.sql, *.xml, *.properties): "gửi duyệt" chỉ ở chú thích SQL, bpmn, `messages*.properties` (thông báo lỗi). Không có nhãn nút.
- `docs/database`: chú thích / mô tả thiết kế; `schema-oracle.sql` toàn COMMENT. Không có nhãn nút.
- DEV (`dtnn_business`):
  - Cột nhãn: `DOC_TYPE_FIELD.LABEL`, `DOC_TYPE_LIST_COL.LABEL`, `MENU_ITEM(.PROCESS).LABEL`, `DOC_FIELD_KEY.LABEL_VI`: chứa "gửi duyệt" chỉ ở **1 dòng** (`SIGN_SUBMIT_MODE` = "Hình thức gửi duyệt", nhãn ô, không phải nút).
  - `DOC_FIELD_RULE` `RULE_KIND='ACTION_POLICY'` (719 dòng): chỉ 3 dòng có "gửi duyệt" (id 10693, 10694 = `gridHints` "…khi Gửi duyệt"; 9859 = `submitConfirmText` "Gửi duyệt biên bản này?" — câu confirm). Không có nhãn nút.
  - Nhãn nút trong cấu hình đi qua KHOÁ i18n (`rowActionLabelKeys.submit = documentList.rowAction.submitTrinh`, cờ `trinhKyLabels:true`) → giá trị lấy từ vi.json.
- **Kết luận: không có nhãn nút trong DB ⇒ không cần script UPDATE/ROLLBACK.**

## 5. Ghi chú tệp
- Tệp tôi sửa: `projects/dtnn/public/translate/vi.json` (14 dòng) — hết.
- Các tệp khác đang `M`/`??` trong `code/fe-angular` (leadership-report, bin-card/stock-card const, workspace, document-management-detail, `storage-submit-label.spec.ts`, `dynamic-document-workspace-pm2546-nhan-nut.spec.ts`) KHÔNG do tôi tạo/sửa.
- Giữa phiên, `vi.json` bị đưa về bản HEAD (không còn 15 dòng đã sửa) bởi một thao tác khác; tôi áp lại đúng 14 dòng nút và không đụng `saveSubmitTitle`.
