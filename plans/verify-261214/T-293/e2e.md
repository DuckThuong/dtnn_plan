# T-293 (V83-R03a) — E2E local qua API: BB kiểm kê chặn vị trí chồng nhau

Lần 1: 14/12/2026 (KV2/KV3). Lần 2 (sau trả lại, vòng 2): 15/12/2026 (QĐ 910/QĐ-CC-HN). BE local `config-engine-service` :8104, nhánh `thuongtd6/feat/update-qlnh` (có `ea6cdb5e7` + `d86d440d9` của T-292; hai commit này KHÔNG phải sản phẩm của T-293), trỏ DB DEV (`10.15.24.105/orcl`). Token lấy bằng đăng nhập web DEV, KHÔNG ghi vào tệp (đã grep `eyJ` trong `e2e-hn-*.json` và `bootrun-8104-r2.log`: 0 kết quả).
Script: `plans/verify-261214/scripts/t293-e2e.js` (KV2/KV3, lần 1) và `scripts/t293-e2e-hn.js` (QĐ 910, lần 2). Chỉ gọi POST /business-minutes/create; BB nào được tạo mới bị DELETE bởi đúng script.

## KẾT LUẬN (trung thực)

- **Chiều "BB Lô có trước → lưu BB Ngăn / Nhà kho (cha / tổ tiên)" ĐÃ chứng minh E2E trên DEV** (ca H1, H2, QĐ 910/QĐ-CC-HN), kể cả khi D22 chưa áp.
- **Chiều "BB Nhà kho / Ngăn có trước → lưu BB Lô con", và việc LƯU THÀNH CÔNG BB cấp Nhà kho / Ngăn: CHƯA chứng minh được E2E.** Chặn bởi D22 chưa áp lên DEV (xem mục "Vì sao"). Chờ LEAD áp D22.
- **Từ chối / Đã hủy không chặn: CHỈ unit + IT repository, KHÔNG phải E2E** (xem ca 6).
- DEV hiện chưa áp D22: `DOC_TYPE_FIELD 12475` (WAREHOUSE_ID của BBKK) → `UPDATED_BY=qlnh-nguon-chon-cham-261208`, `SELECTABLE` chỉ `1` khi `WH_LEVEL='LOT'`. Script sửa: `docs/database/data-261214-bbkk-vi-tri-tu-nha-kho.sql` (+ `-ROLLBACK.sql`) — chờ LEAD áp, chưa phải "đã sửa".

## Bảng ca

| Ca | Kỳ vọng | Thực tế | traceId | Tệp (trong `T-293/`) |
|---|---|---|---|---|
| H1 — QĐ 910: BB **37593** (admin_dtnn, Dự thảo, Lô 1223 / Ngăn 1222 / Nhà kho 1221, Điểm kho 9) có trước → lưu BB **Ngăn 1222** (cha của Lô) cùng QĐ | 400 + 1 câu warehouseTaken | **ĐẠT**: 400 `This location, or a location containing it or inside it … already has stocktake record BBKK/0613/2026/CC-HN (location: E2E1114BLK Lô BG lt-dcnb8) under decision 910/QĐ-CC-HN … Each location is allowed only one stocktake record.` Không tạo BB. | 218ae22e-a4dc-48c7-bafc-0c8878871006 (lần chạy cuối; lần trước 84e408c2-669e-4860-b934-408f34665a1c) | `e2e-hn-H1-ngan-sau-lo.json` |
| H2 — như H1 nhưng lưu BB **Nhà kho 1221** (tổ tiên) | 400 + warehouseTaken | **ĐẠT**: cùng câu, nêu BBKK/0613/2026/CC-HN. Không tạo BB. | 345b8164-36da-4d6f-b5e2-078966045026 (trước: a63664ba-95e8-444d-9b33-1bce7d1fa8dd) | `e2e-hn-H2-nha-kho-sau-lo.json` |
| H3 — đối chứng: lưu BB đúng **Lô 1223** (trùng hẳn) | 400 do luật UNIQUE_SCOPED (không phải guard, đúng phân vai trong javadoc guard) | **ĐẠT**: 400 `Đơn vị/vị trí lưu kho: Ngăn/Lô này đã có Biên bản kiểm kê khác (chưa hủy, chưa từ chối) trong cùng quyết định kiểm kê.` | 430d7bb1-e1e8-43dc-85d1-70c7fc781882 | `e2e-hn-H3-trung-hen.json` |
| H4 — đối chứng thứ tự kiểm: BB **Nhà kho 252** (cùng Điểm kho 9, không chồng BB nào của QĐ 910) | guard KHÔNG bắt; tới bước kiểm nguồn → "outside the configured source" (D22 chưa áp) | **ĐÚNG như kỳ vọng**: 400 `Field Đơn vị/vị trí lưu kho is outside the configured source.` | 7de452d1-5ed3-49e6-ac67-efc4bd05e2ab | `e2e-hn-H4-doi-chung-khong-chong.json` |
| 4 — Khác QĐ không chặn: QĐ 04/KV3 lưu BB Lô 92272 khi QĐ 22 đang giữ chính Lô 92272 (38017 Dự thảo) | 200, Dự thảo | **200**, `BBKK/0006/2026/CC-KV3`, docHeaderId 38063; đã DELETE 200 (DB: STATUS=0, UPDATED_AT 14/12 18:03:36) | 531c4d25-9a00-4642-a29d-5aa4ab1da72f | `e2e-X1-kv3-khac-QD.json`, `e2e-dondep-KV3.json` |
| 5 — QĐ 18/QĐ-CC-HN (id 36754) | dựng ca Nhà kho có trước | **KHÔNG CHỨNG MINH ĐƯỢC**: QĐ 18 đã có BCDX/0069/2026/CC-HN (36758, Đã duyệt) → `DocStocktakeReportGuard` chặn mọi tạo BB mới cùng QĐ + Chi cục. Không dựng được trạng thái "trước" mà không hủy BC của người khác (không làm). | — | — |
| 6 — BB Từ chối / Đã hủy không chặn | không chặn | **KHÔNG dựng được E2E**: (a) lưu BB cấp Nhà kho/Ngăn cần D22; (b) trong QĐ 910 các BB Từ chối (21976) / Đã hủy (29520) nằm cùng Ngăn/Nhà kho với BB Đã duyệt/Dự thảo khác (21983, 29523, 29636) nên guard vẫn chặn vì BB khác, không tách riêng được. **Chỉ unit + IT repository**, KHÔNG tính là E2E: unit `DocStocktakeUniqueGuardTest#ac1_releasedStatusesDoNotBlockButDraftDoes`; IT `DocHeaderNumberToTextNoCastIT#ac1_stocktakeLookupMatchesOverlappingLocations` (truy vấn `findStocktakeHolds`, Từ chối/Đã hủy bị loại, Dự thảo tính). | — | — |
| 7 — BB Nhà kho / Ngăn có trước → lưu BB Lô con; lưu thành công BB cấp Nhà kho/Ngăn | 400 warehouseTaken / 200 | **CHƯA CHẠY — chờ LEAD áp D22** (ưu tiên dựng trên QĐ 910/QĐ-CC-HN: không có BCDX; chỉ tạo BB Dự thảo, tự xoá, ghi id tạo/xoá). | — | — |

BB do script lần 2 tạo: **không có** (cả 4 lần gọi đều 400; không có `docHeaderId`; `e2e-hn-dondep.json` không cần). BB 37593 của admin_dtnn giữ nguyên (DB sau chạy: DuThao, STATUS=1). Không xoá BB của người khác.

## Vì sao H1/H2 tới được guard còn Nhà kho / Ngăn KV3 lại báo "outside the configured source"

Hai kết quả không ngược nhau; chúng cùng do **thứ tự kiểm trong mã** + **có hay không BB đang giữ chỗ**:

Thứ tự trong `DocHeaderServiceImpl` (tạo mới):
1. `:822` `validateMinutes` (vd "Ngày kiểm kê không được sau thời điểm hiện tại" — gặp ở lần chạy nháp đầu của lần 2, nên DOC_DATE phải ≤ hiện tại).
2. `:823` `validateDynamicFields` → bên trong `:2424` `docFieldValidationService.validate` (gồm UNIQUE_SCOPED 9279 → ca H3). **Kiểm nguồn (SOURCE_MEMBER) KHÔNG chạy ở đây**: hàm trả về một `Runnable` hoãn (`:2426-2429`, gọi `sourceMembershipValidator.validate`).
3. `:836` `validateDecisionBranch`, rồi `:838` `guards.requireOneStocktakePerWarehouse` → `DocStocktakeUniqueGuard.requireOnePerWarehouse` (`DocStocktakeUniqueGuard.java:60-81`).
4. `:846` `sourceMembership.run()` — **bây giờ mới** kiểm WAREHOUSE_ID thuộc nguồn; câu báo `docSourceMembership.invalidField` (`DocSourceMembershipValidator.java:251-252`).
(Đường sửa: `:1013` → `:1029` guard → `:1037` sourceMembership.run(), cùng thứ tự.)

Guard chỉ ném khi `DocAttrRepository.findStocktakeHolds` (`DocAttrRepository.java:65-79`) thấy BB **đang giữ chỗ** (`STATUS<>0` `:74`, không Từ chối/Đã hủy `:73`, cùng DECISION_NO) có `DOC_HEADER_WAREHOUSE(source=WAREHOUSE_ID)` nằm trong tổ tiên + hậu duệ của vị trí đang lưu (`OVERLAP_SQL`, `DocStocktakeUniqueGuard.java:45-50`).

Còn bước kiểm nguồn (4) với D22 chưa áp: nguồn WAREHOUSE_ID (`DOC_TYPE_FIELD 12475`) khai cột `SELECTABLE` = 1 chỉ cho `WH_LEVEL='LOT'`; `containsSqlOption` bật `selectableOnly` khi nguồn có cột đó (`DocFieldOptionService.java:293`, `:421`, `DocFieldOptionServiceHelpers.java:180`) ⇒ giá trị Nhà kho/Ngăn bị loại dù nằm trong cây của QĐ (cây nguồn = hậu duệ + tổ tiên của `V_NH_LOCATION_SOURCE.WAREHOUSE_ID`: QĐ 910 → Điểm kho 9, 10; QĐ 04/22-KV3 → Điểm kho 90056 — đọc DB DEV 15/12; Ngăn 1222 → 1221 → 9 và Nhà kho 91889 → 90058 → 90056 đều thuộc cây).

Áp vào hai nhóm ca:
- **QĐ 910, Ngăn 1222 / Nhà kho 1221 (H1, H2):** BB 37593 đang giữ Lô 1223 (Dự thảo, STATUS=1) ⇒ bước 3 ném warehouseTaken **trước** khi tới bước 4. Đối chứng H4 (Nhà kho 252, không chồng BB nào): bước 3 không bắt, bước 4 báo "outside the configured source" — chứng minh đúng thứ tự.
- **QĐ 04/KV3, Nhà kho 91889 / Ngăn 91890 (R3, R4 lần 1, chạy 14/12 18:03 +07):** bước 3 không bắt vì không có BB đang giữ chỗ trong QĐ 04 lúc đó ⇒ rơi xuống bước 4 → "outside". **Đính chính lần 1:** bản e2e.md cũ ghi "QĐ 04 đang giữ Lô 91891 bằng 3 BB Dự thảo 38051/38052/38059" là SAI. Đọc DB 15/12: ba BB này đều `STATUS=0` với `UPDATED_AT` 14/12 17:30:37 / 17:31:01 / 17:46:30 — trước lúc chạy R3 (18:03), nên `findStocktakeHolds` loại chúng (`h.status<>0`). R3/R4 vì vậy không phải bằng chứng của guard và vẫn **không tính là đạt** (như đã ghi). [Suy luận từ UPDATED_AT: tôi không có bản ghi trạng thái DB đúng 18:03.]
  (Các dòng `DOC_HEADER_WAREHOUSE` của ba BB vẫn còn trong DB nhưng bị lọc bởi `h.status<>0`.)

## Thử không thành (lần 1), KHÔNG dùng làm bằng chứng

- KV2 (`luong_chicuc2`, QĐ 13/QĐ-CC-KV2): mọi tạo BB trả `The branch already has a stocktake report (BCDX/0001/2026/CC-KV2)…` (traceId ví dụ 15875ea3-83eb-48a2-b99a-fa7ff13cfa53) — `DocStocktakeReportGuard`, chỉ kiểm khi tạo mới, cùng QĐ + Chi cục.
- KV3 QĐ 22: cùng luật (BC 38019 Đã duyệt, traceId ví dụ 19f3dc7f-ce41-4ed0-b71f-45436db08f35).
- Các QĐ khác (394/398/392/TEST-CLKK-…) với tài khoản KV3: `No inbound-goods workflow found…` hoặc `Số QĐ kiểm kê không được để trống`.

## Việc còn lại cho AC-1 (E2E)

1. LEAD áp `docs/database/data-261214-bbkk-vi-tri-tu-nha-kho.sql` lên DEV (cần `MAU_MOI=1`, SELECTABLE cho Nhà kho/Ngăn).
2. Sau đó chạy lại trên QĐ 910: tạo BB Nhà kho/Ngăn Dự thảo (ghi id), lưu BB Lô/Ngăn con → 400; rồi xoá đúng BB do script tạo. Cần bổ sung ca vào `t293-e2e-hn.js`.
