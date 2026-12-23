# #27 KK-103 kiểm kê — kết quả 23/12/2026 (code + test + E2E local, chưa commit)

Căn cứ: BA vòng 103 R01, vòng 104 R01 / R02 — `chi-cuc-bb-kk.md:83-86`, `chi-cuc-bc-kk-de-xuat.md:63`, `chi-cuc-bc-kk-khong-cl.md:61`.

## Đã sửa

| Phần | BE | FE / DB |
|---|---|---|
| ① BC kiểm kê Dự thảo không khoá ⊕ BB, không chặn Hủy BB | `DocStocktakeRules.holdsReport` bỏ Dự thảo (cây, `requireNoReportYet`, `requireCancellable`, cờ `cancelLocked`); câu báo bỏ "hoặc Xóa" | — |
| ② BC nạp lại khi còn Dự thảo, cố định từ Gửi duyệt | Kiểm lại lúc Gửi duyệt đã có (`requireStocktakeReportSubmittable`). Mới: BC đã lưu mà nhà kho đổi loại ⇒ câu md "Nhà kho <tên> nay có / không có chênh lệch — Xóa báo cáo này và lập …" | Script `update-nhap-hang-261223-kk103-bckk-nap-lai-khi-du-thao.sql` (+ROLLBACK): ACTION_POLICY `{"reloadSourceOnDraft":true}` `DIRECTION='IMPORT'` cho BCKK_KCL, BCKK_DXXL (lưới `STOCKTAKE_RESULT` nguồn SQL). **Đã chạy DEV 23/12 (`85d653905deb`, COMMIT 2 dòng, đã refresh cache)** — khoá có sẵn ở BE nên web DEV có hiệu lực ngay, không chờ deploy |
| ③ BB Dự thảo của người khác vẫn chặn ⊕ BC và rẽ nhánh, câu báo ghi họ tên + ngăn/lô | Cây: BB bị luật nhìn thấy ẩn vẫn tính (`Reads.hiddenMinutes`); lý do mới `MINUTES_DRAFT_OTHERS` + `lockedReasonTexts` ("Còn Biên bản kiểm kê Dự thảo của <họ tên> tại <ngăn/lô>"). Lưu / Gửi duyệt BC: cùng câu thay vì số biên bản. Helper `DocStocktakeDraftHolders` (họ tên `SYNC_USER`, vị trí `WAREHOUSE`) | Node ⊕ mờ hiện câu BE (`addLockedText`), không có thì dịch mã như cũ; i18n `processTree.lockReason.MINUTES_DRAFT_OTHERS` |

Test: `:config-engine-service:test` 3788 / 0 lỗi (69 bỏ qua). FE: `tsc` app + spec đạt, biome lint không lỗi, Karma `process-tree/**` 252/252.

## E2E local (FE :4400 + config-engine local + DB DEV), admin_dtnn, so với BE DEV cũ

| Ca | Dữ liệu | DEV-CU (cũ) | LOCAL (#27) | Kết luận |
|---|---|---|---|---|
| ③ BB Dự thảo người khác chặn ⊕ BC + rẽ nhánh | QĐ 29562 `1178/QĐ-CC-HN`: BB 29572, 29640, 29716 Đã duyệt; BB 29747 Dự thảo của t107.hn.lap (admin không thấy) | Nhánh rẽ `STOCKTAKE_HAS_DIFFERENCE=true`, Nhà kho A2 "duyệt đủ", ⊕ BC KK đề xuất xử lý mở trên dòng nhà kho | BC_KCL / BC_DXXL khoá lý do `MINUTES_DRAFT_OTHERS`, câu "Còn Biên bản kiểm kê Dự thảo của T107 HN Chuyên viên Lập tại bm26 Lô trống P6 (Ngăn 02)" (đúng `LOT_ID` 90083 của BB 29747); không rẽ nhánh; Nhà kho A2 "chưa"; giao diện không còn node / ⊕ BC | ĐẠT |
| ① BC Dự thảo không khoá Hủy BB | QĐ 29886 `1236/QĐ-CC-HN`: BB 29926 Đã duyệt, BC 30807 Dự thảo (thuong_testkho) | Chi tiết BB 29926 `cancelLocked=true` | `cancelLocked=false` | ĐẠT |
| Đối chứng | BB 29572 (nhánh không có BC) | `cancelLocked=false` | `false` | ĐẠT |
| ③ cây QĐ 1236 | BB đã duyệt, mọi BC Đã hủy / Từ chối | không khoá, `HAS_DIFF=false` | như cũ | ĐẠT |

| ② Lưu lại BC Dự thảo ⇒ bảng nạp lại từ BB | BC thử 38750 `BCKCL/0050/2026/CC-HN` (admin_dtnn tự lập, chép BC 30232, QĐ 1236, Nhà kho A2) — gửi lưới sai Thực tế 999 / Chênh lệch -1001 | — (không ghi qua BE cũ) | Lưu 200, đọc lại + DB `DOC_GRID_ATTR`: Thực tế 2000, Chênh lệch 0 theo BB 29926 | ĐẠT |
| ② Mở BC Dự thảo trên giao diện ⇒ nạp lại | như trên, `mode=edit` | — | FE gọi `POST business-minutes/grid-rows`; bảng hiện Ngăn 02 / Lô 02 - 3, sổ sách 2.000, thực tế 2.000 | ĐẠT |

BC thử 38750 đã xoá (STATUS=0) — `tao-moi.tsv`. Kịch bản ghi: `e27b.cjs` + `run-b.sh` (ACT=create / stale / get / delete), giao diện: `ui27b.cjs`.

Ảnh: `anh/` (cây QĐ 1178 hai phía). Chạy lại: `E2E_PASS=… TREE=… DETAIL=… UI=qd|method|goods bash run.sh <user> <tag> LOCAL|DEV` (kịch bản `e27.cjs`).

## Chưa E2E / ghi chú

- **Câu khoá trên giao diện chỉ hiện khi node BC đang hiện.** BPMN `treeWhen` của 2 node BC dựa trên nhà kho đã duyệt đủ; ca thật ở trên (BB ẩn cùng nhà kho với BB đã duyệt) thì node BC ẩn hẳn — đúng như ca BB chưa duyệt người xem thấy được (`MINUTES_NOT_APPROVED`, có từ trước). Câu kèm họ tên hiện ở ⊕ mờ khi nhánh có nhà kho khác đã duyệt đủ — đã có spec FE, chưa có dữ liệu DEV.
- Câu khi Lưu / Gửi duyệt BC (③, ② "nay có chênh lệch") mới kiểm bằng unit test — E2E cần ghi thật (lập / gửi BC).
- ② Gửi duyệt bị chặn (còn BB chưa Đã duyệt / nhà kho đổi loại) chưa E2E: cần Gửi duyệt thật hoặc đổi BB trên DEV — có unit test (`DocHeaderSubmitStocktakeReportTest`, `kk103SavedReportWhoseStorehouseChangedTypeGetsTheMdMessage`). ROLLBACK script: mã `9c265a64d7ee`.
- thuong_test không có quyền xem 2 cây trên (400) — không dùng làm tài khoản đối chứng.
