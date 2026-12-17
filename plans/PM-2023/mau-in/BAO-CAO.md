# PM-2023 — Mẫu in PNK: "Tích lượng kho sử dụng" đơn vị m² → kg (T-225, bản 2 theo brief m_6o8inyf7a24s)

Ngày 11/12/2026. Làm trên `code/backend` nhánh `thuongtd6/feat/update-qlnh`. KHÔNG commit, KHÔNG upload, KHÔNG ghi DEV (chỉ SELECT). Bằng chứng ở `plans/PM-2023/mau-in/`.

## Kết luận
`PNK-261211.docx` = `PNK-261210.docx` + đúng 1 thay đổi: ` m².` → ` kg.` sau `${WH_USED_AREA}`. Mẫu cũ không bị ghi đè. Họ tên ký PM-1944 (`CHIEF_ACCOUNTANT_NAME`, `BRANCH_LEADER_NAME`, `KEEPER_NAME`) giữ nguyên. Cần LEAD upload tệp + chạy script (xem cuối).

## AC-1 · Mẫu mới chỉ khác mẫu cũ ở đơn vị
- Đơn vị nằm trong MỘT run riêng ` m².` (không bị tách `m` / `²`), nên chỉ sửa đúng run đó.
- Cách làm: sao tệp, thay riêng mục `word/document.xml` trong zip (không mở bằng Word).
- Bằng chứng (`so-sanh-zip.txt`, tạo bằng `so-sanh-zip.ps1`; CRC-32 tính lại từ nội dung giải nén):
  - 23 mục ở cả hai gói, **thứ tự mục giống hệt** (`word/document.xml` vốn nằm cuối ở cả hai).
  - 22/23 mục giống tên, độ dài, CRC. Chỉ `word/document.xml` khác: CRC `5D8DAECF` → `1C2C8CBB`, độ dài 37768 → 37767 byte (`m²` = 3 byte, `kg` = 2 byte).
  - Chưa so kiểu nén (method) và cờ nén từng mục ở mức byte của zip. Chỉ so nội dung giải nén.
- `diff-document-xml.txt`: byte khác đầu tiên ở vị trí 12569; phần đuôi sau chỗ đổi giống nhau từng byte; không có BOM ở cả hai. Một chỗ duy nhất:
  - cũ: `<w:t xml:space="preserve"> m².</w:t>`
  - mới: `<w:t xml:space="preserve"> kg.</w:t>`
- Số lần xuất hiện `${CHIEF_ACCOUNTANT_NAME}`, `${BRANCH_LEADER_NAME}`, `${KEEPER_NAME}`, `${WH_USED_AREA}`: cũ = mới = 1.

| Tệp | SHA-256 | SHA12 |
|---|---|---|
| `PNK-261210.docx` (cũ, đang chạy DEV) | `ECE28EA9306106546FB97540CE12AD76846A576D9DD9321C0961D72B2BF93E56` | `ECE28EA93061` |
| `PNK-261211.docx` (mới) | `C0524C13F704CAE1D358D96D43B3375D697BF5A4E15C1A54216425155FD04CBD` | `C0524C13F704` |

## AC-2 · Render thử
- Dữ liệu: PNK **37738** `PNK/0010/2026/CC-KV3` (Dự thảo, `GOODS_CATEGORY_CODE=VT`, `WH_USED_AREA=1000`) — đọc bằng SELECT trên DEV. Là bản Dự thảo nên in theo mẫu mới.
- Cách render: **không** dùng BE local qua `render-current-template`, vì `DOC_TYPE.TEMPLATE_PATH` trên DEV còn 261210 và DEV chỉ đọc (không upload / không đổi được). Thay bằng chạy renderer trực tiếp trong test `Pnk261211RenderTest`: `DocTemplateRenderServiceImpl.buildFillData` + `DocxTemplateFiller` điền MẪU THẬT 261211; cấu hình ô `${WH_USED_AREA}` đọc từ DEV (ATTR, `#,##0.##`, `DROP_IF_EMPTY`). Repository mock, chỉ trả `WH_USED_AREA=1000`.
- Kết quả: `- Tích lượng kho sử dụng: 1.000 kg.` (cũng ra `1.234,5 kg.` và `2.000 kg.`).
- `.docx` đã điền → PDF qua LibreOffice DEV (`POST 10.15.24.72:8090/convert/pdf`, chỉ gửi số thử): `pnk-261211-37738-render.pdf` (SHA-256 `0F0A4416B3985EBBB0057431D609E2AFFCD14B5E10CE0EA260615CB462F70999`), ảnh `pnk-261211-37738-render-p1.png`, bản điền `pnk-261211-37738-filled.docx`.
- **Giới hạn (CHƯA kiểm):** (1) chưa render qua `render-current-template` trên BE local với đủ dữ liệu phiếu 37738; harness chỉ điền ô `WH_USED_AREA`, nên mọi ô khác trong PDF còn dạng `${...}` — không phải lỗi mẫu; (2) chưa kiểm "Xem văn bản" trên FE sau khi upload + đổi `TEMPLATE_PATH`.

## AC-3 · Script + test
| Tệp (`config-engine-service/src/main/resources/db/`) | SHA-256 | Mã tệp `run-dev-sql.js` |
|---|---|---|
| `update-nhap-hang-261211-pnk-mau-in-tich-luong-kg.sql` | `2B1623A07698637EC4BEE7F0173222242EDABF7141124756DA7BB901A40C1546` | `2b1623a07698` |
| `update-nhap-hang-261211-pnk-mau-in-tich-luong-kg-ROLLBACK.sql` | `62E17D9F210A9A3648BC605AAE375C3FCE27F9A765B6E01FD735A4AD5BCCFBB4` | `62e17d9f210a` |

- Theo mẫu `update-nhap-hang-261210-bbgn-mau-in-261210b`. Script: `UPDATE DOC_TYPE` PNK `TEMPLATE_PATH` → `category/doc-templates/mauin-pnk-261211/pnk-261211.docx`, có điều kiện giá trị cũ ⇒ chạy lại an toàn; comment ghi SHA-256 + SHA12 tệp mẫu. ROLLBACK trả về `category/doc-templates/mauin-pnk-261210/pnk-261210.docx` (giá trị đang chạy trên DEV, SELECT 11/12: `UPDATED_BY=pnk-ho-ten-ky-261210`).
- Khác mẫu BBGN: có thêm `COMMIT;` (cùng kiểu script PNK 261210); `run-dev-sql.js` bỏ qua COMMIT/ROLLBACK trong tệp và tự COMMIT cuối giao dịch.
- Chạy thử `node tools/dev-sql-runner/run-dev-sql.js <tệp>` KHÔNG `--execute` → `dry-run-run-dev-sql.log`: mỗi tệp 3 câu (UPDATE [DML], COMMIT [SKIP_TXN], SELECT [QUERY]), exit 0, **không kết nối DB** (đây là chạy thử tách câu, không phải chạy trên DB). Kiểm điều kiện trên DEV bằng SELECT: điều kiện apply khớp 1 dòng PNK; điều kiện rollback khớp 0 dòng trước khi apply.
- Test (đọc XML `build/test-results/test`, `log-test-ac.txt`): `Pnk261211TichLuongKgTest` 5 ca (`ac1` mẫu mới chỉ khác m²→kg; `ac1` họ tên ký giữ nguyên; `ac2` nhãn/số/đơn vị cùng đoạn; `ac3` script đối xứng; `ac3` mẫu cũ còn m², không bị ghi đè) + `Pnk261211RenderTest` 3 ca = **8 test, 0 fail, 0 error**. Nhóm render rộng (`DocTemplateRender*`, `DocxTemplateBlocksTest`, `Bbgn261210SelectTest`, `DocCurrentTemplatePrintTest` + 2 lớp mới): **20 tệp, 184 test, 0 fail, 0 error, 0 skip**. Chưa chạy toàn module.

## LEAD cần làm
1. Upload `code/backend/category-service/src/main/resources/doc-templates/PNK-261211.docx`, đổi tên đích `pnk-261211.docx`, vào `ims:category/doc-templates/mauin-pnk-261211/` (`dev-upload.js`, khoá = folderPath/tên tệp).
2. Chạy `update-nhap-hang-261211-pnk-mau-in-tich-luong-kg.sql` (`--execute --confirm=2b1623a07698` — chỉ sau khi @thuongtd6 đồng ý), rồi `PUT /category/api/doc-type/refresh-cache`, F5.
3. Kiểm lại: `GET /config-engine/api/business-minutes/37738/render-current-template` ra `Tích lượng kho sử dụng: 1.000 kg.`. PNK đã trình / ký ngoài / đã duyệt giữ tệp đã chốt.

## Tệp thay đổi (chưa commit)
- `category-service/src/main/resources/doc-templates/PNK-261211.docx` (mới)
- `config-engine-service/src/main/resources/db/update-nhap-hang-261211-pnk-mau-in-tich-luong-kg.sql` + `-ROLLBACK.sql` (mới)
- `config-engine-service/src/test/java/.../service/impl/Pnk261211TichLuongKgTest.java`, `Pnk261211RenderTest.java` (mới)
- `plans/PM-2023/mau-in/*` (bằng chứng)

PM-2024 (Đơn giá) không thuộc T-225.
