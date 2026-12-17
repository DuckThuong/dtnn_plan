# T-283 (V83-R03a + D22) — E2E local qua API, 15/12/2026

BE local `config-engine-service` :8114 (`gradlew :config-engine-service:bootRun --args=--server.port=8114`, log `bootrun-8114-r2.log`,
Started 09:26:48), nhánh `thuongtd6/feat/update-qlnh` HEAD `3390d66c1` (có `ea6cdb5e7` + `d86d440d9`), trỏ DB DEV DTNN_BUSINESS.
Cây làm việc lúc chạy có thay đổi CHƯA commit của việc khác (serial PNK: DocSerialProgress, DocImportSerialRules, …) — không đụng BBKK.
Token: đăng nhập web DEV (DTNN_ADMIN), KHÔNG ghi ra tệp (grep `eyJ…` trong `e2e-rel-*.json`, `bootrun-8114-r2.log`: 0 kết quả).
Script: `plans/verify-261214/scripts/t283-e2e-released.js` (RUN / UPDATE / CLEAN). Chỉ tạo BB Dự thảo, tự xoá đúng id script tạo.

DEV lúc chạy CHƯA áp D22: DOC_TYPE_FIELD 12475 `UPDATED_BY=qlnh-nguon-chon-cham-261208`, MAU_CU=1, MAU_MOI=0 (đọc 15/12 09:1x).
Thứ tự kiểm khi tạo (DocHeaderServiceImpl): luật 9279 (validateDynamicFields) → guard `requireOneStocktakePerWarehouse` → kiểm nguồn
(deferred `sourceMembership.run()`). Vì vậy BB cấp Ngăn/Nhà kho mà guard KHÔNG chặn sẽ dừng ở "outside the configured source";
guard CHẶN thì báo warehouseTaken trước bước đó.

## Bảng ca (tệp `e2e-rel-<ca>.json`, đủ request/response)

| Ca | Dữ liệu trước | Lưu | Kỳ vọng | Thực tế | traceId |
|---|---|---|---|---|---|
| K0 đối chứng | QĐ 910: BB 37593 **Dự thảo** ở Lô 1223 | BB Ngăn 1222 (cha) | Chặn warehouseTaken | **ĐẠT** 400 «…already has stocktake record BBKK/0613/2026/CC-HN (location: E2E1114BLK Lô BG lt-dcnb8) under decision 910/QĐ-CC-HN…» | 0b9c2c3a-e1ef-4f53-ba69-7e5732f3a734 |
| R1 | QĐ 1286: BB 30514 **Từ chối** ở Lô 90110, không BB hoạt động nào chồng | BB Ngăn 90109 (cha) | Guard không chặn | **ĐẠT** 400 «outside the configured source» (không phải warehouseTaken) | caaa1afd-63cd-4c00-a47e-c4674407a93e |
| R2 | như R1 | BB Nhà kho 16 (tổ tiên) | Guard không chặn | **ĐẠT** như R1 | e10d3fe1-2e3e-47a9-86d8-492cce637c61 |
| R3 | như R1 | BB đúng Lô 90110 | 9279 + guard không chặn | **ĐẠT** 200, tạo **38111** BBKK/0616/2026/CC-HN Dự thảo | — |
| R4 | QĐ 1286 SAU R3 (38111 **Dự thảo** ở Lô 90110) | BB Ngăn 90109 — y hệt yêu cầu R1 | Chặn warehouseTaken (Dự thảo giữ chỗ) | **ĐẠT** 400 «…BBKK/0616/2026/CC-HN (location: QA1127-NHAP-LT2-KH Lô 1) under decision 1286/QĐ-CC-HN…» | ae4aa6fe-6fa0-42f9-8706-1a132eeba788 |
| R5 | như R4 | BB Nhà kho 16 — y hệt R2 | Chặn warehouseTaken | **ĐẠT** cùng câu R4 | 935be61a-354e-4167-8368-02ba8546df77 |
| R6 (AC-2) | như R4 | BB đúng Lô 90110 (trùng hẳn) | Chặn MỘT câu của luật 9279 | **ĐẠT** 400, body chỉ một `detail`: «Đơn vị/vị trí lưu kho: Ngăn/Lô này đã có Biên bản kiểm kê khác (chưa hủy, chưa từ chối)…» | de762cec-ee9d-4c6c-b384-8e5384117255 |
| U1 | 38111 Dự thảo | PUT sửa chính 38111, giữ Lô 90110 | 200 (loại chính nó) | **ĐẠT** 200, DuThao | — |
| D1 | QĐ 722: BB 18714 **Đã hủy** ở Lô 1000 (BCDX 18715 Đã hủy) | BB Ngăn 999 (cha) | Guard không chặn | **ĐẠT** «outside the configured source» | 3d2b9fe0-3965-4a07-8937-bd89f3feabc3 |
| D2 | như D1 | BB Nhà kho 998 | Guard không chặn | **ĐẠT** như D1 | 69771d4b-4805-45d7-aba1-6206b690b68e |
| D3 | như D1 | BB đúng Lô 1000, sổ sách 1500 | — | Không dùng: 400 lệch số sổ sách (dữ liệu payload sai, không phải trùng) | 375367b9-f09a-4e71-9b3d-10be328f551b |
| D3b | như D1 | BB đúng Lô 1000, sổ sách 0 | 9279 + guard không chặn | **ĐẠT** 200, tạo **38112** BBKK/0617/2026/CC-HN Dự thảo | — |
| X2 khác QĐ | QĐ 1286 có 38111 Dự thảo ở Lô 90110 | QĐ 722, BB Ngăn 90109 | Không warehouseTaken | **ĐẠT** «outside the configured source» | ad925e29-9e2f-4ab1-9545-5fbcc7d91c26 |
| X1 khác QĐ | như X2 | QĐ 722, BB Lô 90110 | — | Không kết luận: 400 «Nhà kho "998" does not match the source data» (payload sai Nhà kho; Lô 90110 không thuộc cây QĐ 722) | 5f4148f5-a039-4fa5-8a0f-c7f09a8e8b0b |

Khác QĐ lưu thành công (200) đã có E2E ở T-293 ca 4 (QĐ 04/KV3 Lô 92272 khi QĐ 22 giữ cùng Lô, BB 38063, traceId
531c4d25-9a00-4642-a29d-5aa4ab1da72f). Chiều Lô có trước → chặn Ngăn/Nhà kho cũng đã có ở T-293 H1/H2 (QĐ 910).

Dọn: `CLEAN` xoá 38111, 38112 (HTTP 200). DB sau dọn (09:30): 38111 / 38112 STATUS=0; 37593 DuThao STATUS=1, 30514 TuChoi,
18714 DaHuy giữ nguyên. Không đụng BB của người khác.

## Chưa chứng minh E2E được (chờ D22 trên DEV)

- **Chiều BB Nhà kho / Ngăn có TRƯỚC → lưu BB Lô con bị chặn**, và lưu THÀNH CÔNG BB cấp Nhà kho / Ngăn: cần
  `data-261214-bbkk-vi-tri-tu-nha-kho.sql` (mã dry-run fb66b2ffed6b) áp lên DEV. Hiện chỉ có unit
  (`DocStocktakeUniqueGuardTest`) + IT repository (`DocHeaderNumberToTextNoCastIT#ac1_stocktakeLookupMatchesOverlappingLocations`).
  Logic guard đối xứng (OVERLAP_SQL = tổ tiên ∪ hậu duệ), nhưng [Inference] đó là suy từ mã, chưa phải E2E.
- Sau D22 + `data-261214-bbkk-luat-trung-vi-tri-cau-bao.sql` (7d801397b95a), câu của R6 sẽ đổi thành «Vị trí này đã có…».

## D22 — kiểm code

Chọn vị trí từ cấp Nhà kho do CẤU HÌNH nguồn (cột SELECTABLE trong SOURCE_REF của 12475) quyết định, không phải code BE/FE:
`DocFieldOptionService` bật `selectableOnly` khi nguồn có cột SELECTABLE. DEV hiện chỉ LOT → **chưa khớp**, sửa bằng script trên
(chưa chạy, chờ LEAD). Lưới kết quả kiểm kê nạp theo cây con COALESCE(:LOT_ID,:COMPARTMENT_ID,:STOREHOUSE_ID,:WAREHOUSE_ID) nên không đổi.
