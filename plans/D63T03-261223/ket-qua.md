# #8 D63-T03 — điểm kho bên giao của QĐ điều chuyển giữa các Chi cục (rà 23/12/2026)

md: `quan-ly-van-ban.md:245` — *QĐ điều chuyển giữa các Chi cục* (kiểu "Tên hàng") ở dòng *Đi* chỉ có Chi cục: **điểm kho bên giao = mọi
điểm kho của Chi cục ở dòng *Đi*** (Danh mục kho).

## Kết luận: KHỚP md — không sửa

| Chỗ dùng | Cách tính | Đối chiếu md |
|---|---|---|
| Ô *Điểm kho bên giao* `DELIVERER_WAREHOUSE_ID` của BBGN (field 27656) và BBDC (field 34477) — nguồn SQL cấu hình (DB) | Lấy giá trị dòng *Đi* (`TRANSFER_DIRECTION='DI'`, cột `BRANCH_UNIT_ID` hoặc `WAREHOUSE_ID`) của QĐ điều chuyển trong chuỗi số QĐ ⇒ mọi kho cấp **SITE** `STATUS=1` thuộc cây con (Chi cục ⇒ mọi điểm kho) hoặc chính điểm kho | Khớp |
| Nhánh Chi cục trên cây `DocBranchScope.branchGridIds` | Bỏ dòng *Đi*, nhánh dựng theo dòng *Đến* (chốt BA 1.10) | Khớp (dòng Đi không mở nhánh) |
| Chi cục kho đi của chân đơn vị đi `DocTransferOrigin` (BKCH / BBDC / BBGN) | Cột `BRANCH_UNIT_ID` dòng *Đi* của QĐ gốc nhánh | Khớp (theo Chi cục) |

## E2E (API `field-options`, chỉ đọc, admin_dtnn, DB DEV)

| QĐ (dòng Đi = Chi cục) | Ô Điểm kho bên giao trả về | Danh mục kho (SITE, đang dùng, thuộc Chi cục) | Kết luận |
|---|---|---|---|
| 416/QĐ-CDTNN — Chi cục Dự trữ TP. HCM (7), BBGN + BBDC | 11 Dĩ An, 12 Củ Chi | 11, 12 | ĐẠT |
| 405/QĐ-CDTNN — DTNN khu vực I (6) | 9 mục: 9, 10, 117, 91846, 92260, 92266, 92267, 92268, 92284 | cùng 9 mục | ĐẠT |
| 390/QĐ-CDTNN — Chi cục DTNN khu vực II (90070) | 100001, 100016, 100030 | cùng 3 mục | ĐẠT |

Chạy lại: `E2E_PASS=… CASES='BBGN|416/QĐ-CDTNN;…' bash run.sh admin_dtnn <tag> DEV` (kịch bản `e8.cjs`; tham số SQL gửi dạng `p.<TÊN>`).
