# PM-2023 · Rà mẫu in khác có "Tích lượng" còn m² (T-226, AC-4) — 11/12/2026

Chỉ đọc: không sửa mẫu, không upload, không ghi DEV (chỉ SELECT + GET), không commit.
Báo cáo mở rộng (quét cả bản in DEV 48 loại): `plan and other/qlnh-11-12-2026/ra-soat-mau-in-tich-luong-261211.md`.

## 1. Phạm vi quét trong repo
- Giải zip `word/document.xml` + mọi `word/header*.xml`, `word/footer*.xml`; tìm `ích lượng`, `m²`, `m2`, `m<sup>2` (không phân biệt hoa thường). Chỉ BBGN_X.docx có thêm 1 header/footer; các tệp còn lại chỉ có `document.xml`.
- 25 tệp .docx trong `code/backend`: `category-service/**/doc-templates` (10), `category-service/**/db/xuat-hang-ddd-261125/BBGN_X.docx` (1), `tools/import-alignment/assets` (6), `tools/the-kho-template` (5), `tools/the-kiem-ke-template` (3). Repo `code/fe-angular`: không có tệp .docx nào được git theo dõi. Hai tệp .xlsx (`template.xlsx`, `Import-chung-thu-CTGD-Gao-2026.xlsx`) không phải mẫu in, không quét.
- Kết quả: **chỉ PNK có "Tích lượng"**; chỉ PNK-261210 còn m². 24 tệp còn lại: 0 kết quả.

## 2. Bảng kết quả

| Mẫu / tệp | DOC_TYPE | Đang chạy trên DEV? (`DOC_TYPE.TEMPLATE_PATH`, SELECT) | Đơn vị hiện tại | Docs (file:dòng) | Ghi chú |
|---|---|---|---|---|---|
| `doc-templates/PNK-261210.docx` | PNK | **Có** — `category/doc-templates/mauin-pnk-261210/pnk-261210.docx`. Trong repo: có tệp cùng tên (không so SHA được với MinIO) | **m²**: "- Tích lượng kho sử dụng: `${WH_USED_AREA}` m²." | `docs/business/docs/nhap-hang/nhap-hang/quan-ly-nhap-kho/phieu-nhap-kho.md:94` (ô 12a = **kg**), `:192` (kg), `:211` (phiếu vật tư in dòng Tích lượng kho sử dụng (kg)); `.../_quy-uoc/quy-uoc-ql-nk.md:36` (kg) | **LỆCH** — chính là PM-2023, đang sửa ở T-225 |
| `doc-templates/PNK-261211.docx` (chưa commit) | PNK | Chưa — DEV vẫn trỏ 261210 | **kg**: "… `${WH_USED_AREA}` kg." | như trên | Bản sửa của T-225; đúng 1 chỗ khác 261210 |
| `doc-templates/PNK-md-261021.docx` | PNK (bản cũ) | Không (DEV không trỏ) | Không có chữ Tích lượng / m² | — | Mẫu cũ |
| `doc-templates/BBGN-261208/261209/261209b/261210/261210b.docx` | BBGN | BBGN: `category/doc-templates/mauin-bbgn-261210b/bbgn-261210b.docx`. Trong repo: có `BBGN-261210b.docx` cùng tên; 4 bản kia là bản cũ | Không có chữ Tích lượng / m² | docs không nêu Tích lượng trên BBGN | Không còn m² |
| `doc-templates/LNK-3chan-261201/261209.docx` | LNK | LNK: `category/doc-templates/mauin-lnk-3chan-261209/lnk-3chan-261209.docx`. Trong repo: có `LNK-3chan-261209.docx` | Không có | docs không nêu | Không còn m² |
| `tools/the-kho-template/the-kho-261204_20261204134200856.docx` (+ 4 bản cũ) | CT-THE-NK (Thẻ kho) | DEV: `category/doc-templates/mauin-the-kho-261204/the-kho-261204.docx`. Trong repo: tên khác (`the-kho-261204_20261204134200856.docx`) — [Inference] cùng bản, không kiểm SHA | Không có | Không có file docs riêng cho Thẻ kho nêu Tích lượng. Brain `gotcha/t-122-go-tich-luong-the-kho…` ghi đã gỡ Tích lượng khỏi Thẻ kho (BA vòng 52) | Không còn m² |
| `tools/the-kiem-ke-template/the-kiem-ke-261119_20261119140715000.docx` (+ 2 bản cũ) | CT-THE-KK (Thẻ kiểm kê) | DEV: `category/doc-templates/mauin-the-kiem-ke-261119/2026/11/19/the-kiem-ke-261119_20261119140715000.docx`. Trong repo: có tệp cùng tên | Không có | `docs/business/docs/nhap-hang/luu-kho/the-kiem-ke.md:100`: Tích lượng kho sử dụng (kg) **không xuất hiện ở Thẻ kiểm kê** | Khớp docs |
| `tools/import-alignment/assets/BBDC, BBGN, BBXNKL, BCKQ, BKCH, LNK.docx` | BBDC, BBGN, BBXNKL, BCKQ, BKCH, LNK | Không — là tài nguyên công cụ, không phải khoá DEV đang chạy | Không có | — | Không còn m² |
| `db/xuat-hang-ddd-261125/BBGN_X.docx` | BBGN_X | Không — DEV chạy `import/doc-templates/mau-in-md-261130/BBGN_X-ba76e63…docx` (không có trong repo) | Không có | — | Không còn m² |
| BBKK | BBKK | DEV: `category/doc-templates/mauin-v55-so-261203/v55so-BBKK-261203.docx` — **không có trong repo** | Không đọc được tệp; bản in thử DEV (id 37593) không có "Tích lượng"/m² | `docs/business/docs/ra-soat-toan-bo-md-quy-trinh-nhap-hang.md:1094`: Biên bản kiểm kê không có Tích lượng (kg) | Chưa xem được mẫu gốc (khối điều kiện) |
| PXK | PXK | DEV: `import/doc-templates/mau-in-md-261130/PXK-58367bc….docx` — **không có trong repo** | Không đọc được tệp; bản in thử DEV (id 37699) không có dòng Tích lượng; `DOC_TEMPLATE_FIELD` PXK không có `WH_USED_AREA` | `docs/business/docs/xuat-hang/phieu-xuat-kho/phieu-xuat-kho.md:168` (ô 5 = kg), `:340` | Docs không nêu dòng này trên mẫu in PXK |
| BBNTBQ | BBNTBQ | DEV: `quality/templates/2026/12/11/…1112-nx_…docx` — không có trong repo | Bản in thử DEV id 37735: "Tích lượng: …… kg." | `docs/business/docs/QL-chat-luong/2-Quan-ly-kiem-tra-kho/BB_NTBQ.md:79` (Tích lượng thực tế (kg)) | Khớp |
| BBBGK | BBBGK | DEV: `quality/templates/2026/12/09/…0912-kg_…docx` — không có trong repo | Bản in thử id 37736: "Khối lượng (kg)", không có chữ "tích lượng" | `docs/business/docs/QL-chat-luong/2-Quan-ly-kiem-tra-kho/Bien-ban-ban-giao-kho.md:75–77` (Tích lượng thiết kế (kg)) | Đơn vị khớp |
| Mẫu còn lại (BBGN_X, BBKTNQ, BBLM, BKCH, BKPN, LNK… tổng 48 loại) | — | DEV; hầu hết không có trong repo | Bản in thử không có "Tích lượng" và không có m² diện tích | — | Chi tiết ở báo cáo mở rộng |

## 3. Docs nêu gì về đơn vị Tích lượng kho sử dụng
Mọi chỗ docs hiện hành đều là **kg**: `phieu-nhap-kho.md:94,192,211`, `phieu-xuat-kho.md:168,340`, `so-du-khoi-tao.md:22`, `quy-uoc-ql-nk.md:36`. m² chỉ còn ở hai trường "theo diện tích (m²)" của Danh mục kho (`danh-muc-kho.md:151,153,167–180`) — không dùng cho PNK.

## 4. Chưa kiểm được
- Tệp .docx đang chạy trên DEV nằm MinIO; DEV không có API tải theo khoá nên chỉ đọc được bản in đã điền. Khối `if:` bị ẩn khi ô trống nên mẫu không có trong repo (BBKK, PXK, BBNTBQ, BBBGK và các mẫu khác) có thể còn chữ cứng chưa lộ.
- "Có trong repo" chỉ so theo tên tệp, không so SHA với MinIO.
