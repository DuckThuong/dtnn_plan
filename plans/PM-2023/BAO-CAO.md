# PM-2023 — Bản in PNK Vật tư: Tích lượng kho sử dụng m² → kg (T-221, tổng hợp)

Ngày 11/12/2026. Nhánh `code/backend` `thuongtd6/feat/update-qlnh`. KHÔNG commit, KHÔNG upload, KHÔNG ghi DEV (chỉ SELECT).
Chi tiết: `mau-in/BAO-CAO.md` (T-225, AC-1..3) · `ra-soat-mau-in-khac.md` (T-226, AC-4).

## AC-1 · Mẫu mới
| Tệp | SHA-256 (12) |
|---|---|
| `category-service/src/main/resources/doc-templates/PNK-261210.docx` (cũ, giữ nguyên) | `ECE28EA93061` |
| `.../PNK-261211.docx` (mới) | `C0524C13F704` |

Trưởng nhóm tự kiểm lại: 23 mục zip cùng thứ tự; chỉ `word/document.xml` khác; `m²` cũ/mới = 1/0; thay ngược ` kg.</w:t>` → ` m².</w:t>` ra đúng XML cũ. Chỗ đổi duy nhất: `<w:t xml:space="preserve"> m².</w:t>` → `<w:t xml:space="preserve"> kg.</w:t>`. Họ tên ký PM-1944 giữ nguyên.

## AC-2 · Render thử
`Pnk261211RenderTest` điền mẫu thật 261211 qua `DocTemplateRenderServiceImpl.buildFillData` + `DocxTemplateFiller`, ô `WH_USED_AREA` cấu hình như DEV, giá trị của PNK 37738 (Vật tư, `WH_USED_AREA=1000`) → `- Tích lượng kho sử dụng: 1.000 kg.`. PDF/ảnh: `mau-in/pnk-261211-37738-render.pdf`, `mau-in/pnk-261211-37738-render-p1.png`.
**Giới hạn:** chưa render qua `render-current-template` trên BE local với đủ dữ liệu phiếu (DEV còn trỏ 261210, chưa upload) — các ô khác trong PDF còn `${...}`.

## AC-3 · Script + test
| Tệp (`config-engine-service/src/main/resources/db/`) | Mã tệp |
|---|---|
| `update-nhap-hang-261211-pnk-mau-in-tich-luong-kg.sql` | `2b1623a07698` |
| `update-nhap-hang-261211-pnk-mau-in-tich-luong-kg-ROLLBACK.sql` | `62e17d9f210a` |

- `run-dev-sql.js` chạy thử (không `--execute`, không kết nối DB): mỗi tệp 3 câu (UPDATE / COMMIT bỏ qua / SELECT).
- DEV (SELECT 11/12): PNK `TEMPLATE_PATH = category/doc-templates/mauin-pnk-261210/pnk-261210.docx` → khớp điều kiện WHERE của script.
- Test (XML `build/test-results/test`): `Pnk261211TichLuongKgTest` 5/0 fail, `Pnk261211RenderTest` 3/0 fail. Nhóm render rộng 20 tệp, 184 test, 0 fail (theo báo cáo T-225). Chưa chạy toàn module.

## AC-4 · Mẫu in khác còn m²
Quét mọi .docx trong repo (document/header/footer): **chỉ PNK-261210 còn m²** ở dòng Tích lượng. Thẻ kho, Thẻ kiểm kê, BBGN, LNK, BBGN_X…: không có. Bản in thử DEV: BBNTBQ in "Tích lượng: … kg" (khớp docs), BBBGK "Khối lượng (kg)". Docs hiện hành đều là **kg** (`phieu-nhap-kho.md:94,192,211`, `phieu-xuat-kho.md:168,340`, `quy-uoc-ql-nk.md:36`); `the-kiem-ke.md:100` nói Thẻ kiểm kê không có trường này.
**Giới hạn:** mẫu chỉ có trên MinIO (BBKK, PXK, BBNTBQ, BBBGK…) chưa đọc tệp gốc, chỉ xem bản in đã điền.

## Việc cần @thuongtd6 quyết / làm
1. Upload `PNK-261211.docx` (tên đích `pnk-261211.docx`) vào `ims:category/doc-templates/mauin-pnk-261211/`.
2. Chạy `update-nhap-hang-261211-pnk-mau-in-tich-luong-kg.sql --execute --confirm=2b1623a07698`, rồi `PUT /category/api/doc-type/refresh-cache`.
3. Kiểm `GET /config-engine/api/business-minutes/37738/render-current-template` ra `1.000 kg.`.

## Tệp thay đổi (chưa commit)
- `category-service/src/main/resources/doc-templates/PNK-261211.docx`
- `config-engine-service/src/main/resources/db/update-nhap-hang-261211-pnk-mau-in-tich-luong-kg.sql` + `-ROLLBACK.sql`
- `config-engine-service/src/test/java/.../service/impl/Pnk261211TichLuongKgTest.java`, `Pnk261211RenderTest.java`
- (Hai tệp `update-nhap-hang-261211-don-gia-nhan-dau-cham*.sql` thuộc PM-2024, không phải T-221.)
