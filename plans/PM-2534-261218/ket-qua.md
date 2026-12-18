# PM-2534 — Mẫu in QĐ nhập hàng theo mẫu giấy Chi cục + QĐ 59 cấp Cục (18/12/2026)

Nguồn yêu cầu: Jira DTNN_2026_PM-2534 comment LuongHT3 18/12 09:39 + 10:17; ảnh mẫu `can-cu-mau.jpg`, `dieu-mau.jpg`, `phu-luc-mau.jpg`;
chat BA (dòng 2 = QĐ căn cứ được trỏ đến, dòng 3 bỏ, dòng 4 = HĐ của QĐ căn cứ; "tương tự sửa cả VB cấp Cục" theo QĐ 59 `qd59-*.jpg`).
Anh ThuongTD chốt 18/12: dòng 1 cố định / dòng 2 = VB căn cứ + VB cấp trên; Chi cục chỉ QĐ giao NV điểm kho hình thức DTHAU, TTIEP;
phụ lục mỗi dòng lưới điểm kho + HĐ theo mặt hàng; Cục chỉ QĐ giao chỉ tiêu kế hoạch. Kèm PM-2570 (chức danh + trích yếu mờ chân chữ).

## Thay đổi

| Phần | Tệp |
|---|---|
| Mẫu in mới (chỉ `word/document.xml` khác 261216) | `code/backend/category-service/src/main/resources/doc-templates/QDNH-261218.docx` (sha `0b5e5be5f499`), dựng bằng `build-qdnh-261218.js` |
| BE: bước `GRID_SUM(<lưới>.<cột>)` cho dòng Tổng cộng (đúng cả bản xem trước chưa lưu) | `DocTemplateGridSum.java`, `DocTemplateRenderServiceImpl#putGridSums`, `AppConstants.TemplateFieldTransform.GRID_SUM_PREFIX` |
| Script cấu hình: 15 khoá `NH_QDNH_*`, 25 ô `DOC_TEMPLATE_FIELD`, `DOC_TYPE.TEMPLATE_PATH` | `config-engine-service/src/main/resources/db/update-nhap-hang-261218-pm2534-qdnh-mau-in-chi-cuc-cuc.sql` + `-ROLLBACK.sql` |
| Test | `Qdnh261218Pm2534Test` (23), `DocTemplateRenderServiceGridSumTest` (6), `DocTemplateGridSumTest` (3) |

Ràng buộc gặp khi chạy: `DOC_FIELD_KEY.SOURCE_REF` VARCHAR2(2000 BYTE) ⇒ tách căn cứ dòng 2 thành `NH_QDNH_CC_VB` + `NH_QDNH_CC_VB_TREN`;
`DocFieldOptionService.isAllowedSql` cấm `;` ở mọi chỗ trong câu nguồn (kể cả chuỗi) ⇒ dấu nối dùng `CHR(59)`.

## Đã chạy trên DEV (anh đồng ý 18/12)

| Giờ | Việc | Kết quả |
|---|---|---|
| 11:13 | upload mẫu bản 1 → `mauin-qdnh-261218/` | 200 (không dùng — script bản 1 lỗi ORA-12899, ROLLBACK, DEV sạch) |
| 11:18 | upload v2 + script `0e3fed4badc2` | COMMIT; 15 khoá, 25 ô, TEMPLATE_PATH → v2 |
| 11:2x | upload v3 (`0b5e5be5f499`) + script `b56e4d1959c3` (v2 → v3) + refresh-cache | COMMIT, 200; TEMPLATE_PATH → `category/doc-templates/mauin-qdnh-261218-v3/qdnh-261218.docx` |

ROLLBACK: mã `77c7f75e9b8f` (đưa v2/v3 về 261216, gỡ 25 ô + 15 khoá theo CREATED_BY `qdnh-pm2534-261218`).
SIT: chưa chạy — TEMPLATE_PATH SIT khác đường dẫn, phải tải mẫu đang dùng về so trước.

## E2E local (FE :4400 + BE config-engine local :8104, DB DEV, chặn mọi request ghi — BLOCKED [])

Màn Căn cứ quản lý hàng → `/document-management/<id>/view` → Xem văn bản; PDF do BE local dựng (qua file-convert DEV), ảnh trang ở `e2e-v3/`.

| Văn bản (Dự thảo) | Loại | Kết quả |
|---|---|---|
| 21848 — 906/QĐ-CC-HN | QĐ giao NV điểm kho, NHAP_DTHAU, 2 dòng, có HĐ | ĐẠT: đầu trang 3 dòng tên đầy đủ, chức danh đầy đủ, căn cứ 979 · Công văn 44/CV-CUC-TEST · hợp đồng QA9-IN-01/HĐMB · đề nghị Phòng QLHDT; Điều 1–3, Nơi nhận theo mẫu; Phụ lục trang 2, Tổng cộng 1.000 / 10.000.000 |
| 19925 — 789/QĐ-CC-HN | như trên, NHAP_TTIEP | ĐẠT (như 21848) |
| 26177 — 1042/QĐ-CC-HN | NHAP_DTHAU, VB căn cứ không có HĐ | ĐẠT: dòng căn cứ hợp đồng tự bỏ; hàng thóc ⇒ Điều 2 "của quy chuẩn kỹ thuật quốc gia hiện hành" |
| 1146 — T100-26/QĐ-CCNB | QĐ giao chỉ tiêu cấp Cục | ĐẠT theo QĐ 59: BỘ TÀI CHÍNH, căn cứ 2 QĐ (TTg + BTC) · TT 89/92 · QĐ 383 · đề nghị; Điều 1–3; Nơi nhận Lãnh đạo Cục / TCQLH; Phụ lục trang 2 dòng Cộng. Ghi chú: dữ liệu test ghi đơn vị ban hành "Chi cục DTNN Ninh Bình" nên đầu trang / chức danh in theo dữ liệu đó |

Unit test: `./gradlew :config-engine-service:test` — 3641 test, 0 failures, 0 errors.

## Còn lại

- BE DEV chưa có `GRID_SUM`: trên web DEV ô Tổng cộng phụ lục trống tới khi deploy BE.
- Văn bản Đã duyệt giữ file đã chốt (không dựng lại theo mẫu mới).
- Chưa commit.
