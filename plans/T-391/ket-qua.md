# T-391 — Kết quả các việc con

## T-424 (T-423 BE D30 + D29 + D31, FE A71) — 17/12/2026

### Lệnh và số test
- BE: `./gradlew :inventory-service:test --offline` ⇒ BUILD SUCCESSFUL, 1536 test, 0 failure, 0 error, 0 skipped (đếm `build/test-results/test/*.xml`). Nhóm thẻ lô: `LotCardTest` 20 test (11 test mới `D30_AC1_*`, `D29_AC2_*`, `D31_AC2_*`), `LotCardKeeperResolverTest` 5.
- FE: `pnpm exec ng test dtnn --watch=false --include="**/storage/lot-card/**/*.spec.ts"` ⇒ TOTAL 33 SUCCESS (test mới tên `A71 AC-2: …`). `tsc --noEmit` sạch.

### Commit
Trưởng team commit 17/12 09:52 trên nhánh `thuongtd6/feat/update-qlnh`. **Lưu ý:** `ls-remote` lúc ~10:00 cho thấy remote BE = `298f782ab`, FE = `d99bdf2c` — tức 2 commit này đã lên `origin` dù trưởng team không chạy lệnh push nào sau commit (chưa xác định được nguồn push). Từ giờ không push thêm khi LEAD chưa duyệt. Commit sau khi tự chạy lại test trên base mới (`code/backend` vừa ff lên `5d3927f98` của T-414):
- BE `298f782ab` — 7 tệp, +343/−14. `:inventory-service:test --offline`: **1.565 test, 0 fail, 0 error, 0 skipped**.
- FE `08305c65` — 7 tệp, +33/−10. Spec `storage/lot-card`: **33/33 SUCCESS**, `tsc -p tsconfig.app.json` 0 lỗi. Sau đó merge cục bộ `804f5296` (nhánh đã push, đã merge main) → `d99bdf2c`; chạy lại tsc 0 lỗi, lot-card 33/33.

Danh sách tệp (giữ để đối chiếu):
- BE (`code/backend/inventory-service/src/...`): `dto/LotCardDto.java`, `repository/LotCardDetailRepository.java`, `repository/LotCardRepository.java`, `service/impl/LotCardAssembler.java`, `service/impl/LotCardKeeperResolver.java`, test `service/impl/LotCardFixture.java`, `service/impl/LotCardTest.java`.
- FE (`code/fe-angular/projects/dtnn/`): `public/translate/en.json`, `public/translate/vi.json`, `…/lot-card/components/lot-card-print-dialog/lot-card-print-dialog.component.spec.ts`, `…/lot-card/pages/lot-card-list/lot-card-list.component.ts`, `lot-card-list.const.ts`, `lot-card-list.const.spec.ts`, `…/lot-card/utils/lot-card.util.spec.ts`.


`git log -1 --stat`:
```
commit 298f782abbed67fc05b653328341e762bd1d4133
feat(qlnh): [T-423/T-424][D30/D29/D31] The lo: thu kho theo Phan quyen kho cho nhanh DCNB/CLKK (liet ke tat ca, ke thua cap cha), so QD xu ly chenh lech KK cho moi lo CLKK, la trong mo ta khong lay ten hang + test

 .../gdsr/speccore/inventory/dto/LotCardDto.java    |   4 +-
 .../repository/LotCardDetailRepository.java        |  52 ++++++++
 .../inventory/repository/LotCardRepository.java    |   8 +-
 .../inventory/service/impl/LotCardAssembler.java   |  85 ++++++++++++-
 .../service/impl/LotCardKeeperResolver.java        |  57 ++++++++-
 .../inventory/service/impl/LotCardFixture.java     |  14 ++-
 .../inventory/service/impl/LotCardTest.java        | 137 +++++++++++++++++++++
 7 files changed, 343 insertions(+), 14 deletions(-)

commit 08305c65cc2c12e867cae3d6de31d48e451aa538
feat(qlnh): [T-423][A71/D31] The lo tach cot Ngan va Lo

 projects/dtnn/public/translate/en.json                 |  3 ++-
 projects/dtnn/public/translate/vi.json                 |  3 ++-
 .../lot-card-print-dialog.component.spec.ts            |  7 +++++++
 .../pages/lot-card-list/lot-card-list.component.ts     |  4 ++--
 .../pages/lot-card-list/lot-card-list.const.spec.ts    | 18 +++++++++++++-----
 .../pages/lot-card-list/lot-card-list.const.ts         |  3 ++-
 .../storage/lot-card/utils/lot-card.util.spec.ts       |  5 +++++
 7 files changed, 33 insertions(+), 10 deletions(-)
```

### Câu hỏi BA
- D30, nhánh `NHAP_LTM_DCGCC` (điều chuyển giữa Chi cục): có lấy Thủ kho theo Phân quyền kho như ĐCNB/CLKK không? **Hiện KHÔNG mở rộng** (LEAD chốt 17/12): `the-lo-hang.md:33,38` chỉ nêu nhánh "Điều chuyển nội bộ (Lương thực · Muối)" và "Nhập chênh lệch kiểm kê" ⇒ giữ tập `NHAP_LTM_DCNB`, `NHAP_LTM_CLKK_DK`, `NHAP_LTM_CLKK_CUC`. DCGCC giữ quy tắc chung (`:38`: vai trò ký sync_position / Thủ kho trên BB nghiệm thu bảo quản). LEAD chuyển câu này cho BA; Dev không tự định nghĩa hành vi.

### E2E
**E2E local vòng 1 (17/12/2026 ~10:30)** — FE `ng serve dtnn` :4400 + inventory-service LOCAL :8103 (`gradlew :inventory-service:bootRun --offline --no-daemon`, commit BE `298f782ab`, DB DEV), SSO thật tài khoản Admin (đơn vị Cục, CC-HN), harness `plans/T-391/harness.cjs` (`INV_LOCAL=http://localhost:8103`, chặn ghi). Kịch bản `e2e-ui.cjs`, `explore.cjs`; ảnh chụp là màn sau đăng nhập (không có ô đăng nhập/mật khẩu).

| AC | Kết quả | Bằng chứng |
|---|---|---|
| AC-2 danh sách có 2 cột Ngăn và Lô | ĐẠT (Vật tư thiết bị) | Tiêu đề bảng đọc từ DOM: `STT, Điểm kho, Kho, Nhà kho, Ngăn, Lô, Mặt hàng, Số văn bản mở nhánh, Số lượng, ĐVT, Ngày bắt đầu nhập, Ngày nhập đầy lô, Phương thức bảo quản, Thủ kho, In thẻ`. Ảnh `e2e-vt-danh-sach.png`, `e2e-luong-thuc.png` (cột Ngăn, Lô có trên cả màn Lương thực/Muối, bảng rỗng). Request đi BE local (`INV_LOCAL hits`: `POST localhost:8103/api/lot-card/search`). |
| AC-2 lá trống mô tả in "Loại {mặt hàng}:" không tên hàng | ĐẠT | Lô `bm26 Lô trống P6 (Ngăn 02)` (key `V-90083-B29738_6-1528`, mặt hàng "Máy phát điện loại 30 KVA", `goodsSpec` = null). `POST localhost:8103/api/lot-card/print` → 200; bản in có 1 lá, dòng đọc từ DOM: `- Loại máy phát điện loại 30 kva:` (sau dấu `:` để trống, không lặp tên hàng, không lấy mô tả cha). Ảnh `e2e-in-la-trong.png`. |
| AC-2 Lương thực · Muối hiện số QĐ xử lý (D29) | **CHƯA E2E ĐƯỢC** | Cả "Lương thực và thực phẩm thiết yếu" (id 77) và "Muối trắng" (id 79) trả **0 lô** (UI "Tìm thấy 0 lô hàng", API `POST /lot-card/search` bỏ lọc ngày → `content` rỗng). Nguyên nhân là dữ liệu DEV, không phải code T-424: `LotCardRepository.FULL_STOCK` so `UPPER(COALESCE(DOC_ATTR GOODS_CATEGORY_CODE, GOODS_CLASS))` = `GOODS_CATEGORY.CATEGORY_CODE`; seed danh mục hàng 16/12 (`song-xuan-seed-danh-muc-hang-261216`) đổi mã Lương thực → `01`, Muối trắng → `04`, còn `DOC_ATTR.GOODS_CATEGORY_CODE` của BB nhập đầy kho `BBNDK_CL` trên DEV vẫn là `LT` (232 BB) và `MUOI` (185 BB), không có BB nào mang `01`/`04`; `GOODS_CATEGORY` không còn mã `LT`/`MUOI`. Do đó lô 1483 (`20013:6`) và 92148 (`36689:6`) không lên danh sách. [Inference] Nhánh Vật tư vẫn ra 53 lô vì nhận diện thiết bị theo AP_DOMAIN `EQUIPMENT_GOODS_CATEGORY` (chưa kiểm giá trị AP_DOMAIN) và nguồn thẻ Vật tư không lọc theo `DOC_ATTR.GOODS_CATEGORY_CODE`; việc mã cũ của Lương thực/Muối là `LT`/`MUOI` suy ra từ giá trị trong DOC_ATTR, chưa thấy tài liệu xác nhận. |
| AC-1 Thủ kho nhiều người theo Phân quyền kho (D30) | **CHƯA E2E ĐƯỢC** | Cùng nguyên nhân (ĐCNB/CLKK chỉ có ở thẻ Lương thực · Muối). Chỉ còn SELECT bên dưới. |

Ghi chú: sau khi xong đã dừng tiến trình BE local; FE :4400 do tôi bật nên cũng dừng (xem cuối mục).

Bằng chứng SELECT (đã có từ trước, chỉ đọc, giữ nguyên), chạy đúng câu SQL production trên DEV (Oracle, chỉ đọc):

**D29 — số QĐ xử lý**
- `AP_DOMAIN IMPORT_GOODS_OPENING_KIND`: `NHAP_LTM_CLKK_CUC` và `NHAP_LTM_CLKK_DK`, `VALUE = 'QĐ xử lý chênh lệch kiểm kê'`, `STATUS = 1`.
- Câu `TREATMENT_DECISIONS` (STATUS=1, `DaDuyet`, `DECISION_KIND` = VALUE trên) cho 2 nhánh:
  - Lô CLKK **cũ** nhánh `20013:6` (BB `BBNĐK-0435-2026-KV1`, id 21637, lô 1483, `PROCESS_KEY` = `NHAP_LTM_CLKK_DK`, BB ghi QĐ kiểm kê `812/QĐ-CC-HN`) ⇒ **`100/QĐ-HNN`** (id 21609).
  - Lô CLKK **mới** nhánh `36689:6` (BB `BBNĐK-0469-2026-CCKVI`, id 36703, lô 92148, `PROCESS_KEY` = `NHAP_LTM_CLKK_DK`) ⇒ **`312/QĐ-DTNN`** (id 36692; QĐ kiểm kê của nhánh là `13/QĐ-CC-HN`, id 36689).
  - Mỗi nhánh có đúng 1 QĐ xử lý Đã duyệt ⇒ số hiển thị khớp kỳ vọng.

**D30 — Thủ kho theo Phân quyền kho** (hợp chuỗi tổ tiên của HAI lô 1483 và 92148 trong cùng một câu, chưa tách theo từng lô; dừng ở BRANCH, vai KEEPER, `WAREHOUSE_PERMISSION STATUS=1 AND CAN_VIEW=1`)
- Câu `KEEPER_GRANTS` trả 86 dòng (user × nút gán), gồm các nút: 6 (BRANCH, "DTNN khu vực I"), 9 (SITE, "Điểm kho Phúc Lý"), 16 (BUILDING, "Nhà kho A2"), 997 (CLUSTER, "Kho Phúc Lý").
- Ví dụ 2 thủ kho gán ở cấp cha của cùng lô: `qa9.hn.thukho` ("QA9 Thủ kho Phúc Lý") và `test.thukho.phucly` ("Test Thủ kho Phúc Lý") cùng được gán ở nút 9, 16 và 997. Khi dùng chuỗi nút của một lô thì cột Thủ kho là danh sách mọi người như vậy (bỏ trùng, sắp theo họ tên) thay vì rỗng.
- Chưa đối chiếu cột Thủ kho trên màn hình/API thật.

**E2E local vòng 2 (17/12/2026, theo LEAD chọn phương án 3)** — **DEV hiện trả 0 lô LT/Muối do lệch mã danh mục — chờ SA/BA.** LEAD đã SELECT xác nhận: `GOODS_CATEGORY` 77→`01`, 79→`04`, 33→`02` (seed `song-xuan-seed-danh-muc-hang-261216`, 16/12); `DOC_ATTR.GOODS_CATEGORY_CODE` của `BBNDK_CL` vẫn `LT` 233 / `MUOI` 185, `BBNTBQ` `LT` 220 / `MUOI` 69. Không sửa code, không ghi DB. Để kiểm đúng D29/D30/D31/A71, chạy với **ánh xạ tạm cục bộ, KHÔNG commit**: một dòng trong `LotCardRepository.FULL_STOCK` đổi `WHERE UPPER(COALESCE(...)) = :categoryCode` thành `WHERE DECODE(UPPER(COALESCE(...)), 'LT', '01', 'MUOI', '04', UPPER(COALESCE(...))) = :categoryCode` (diff lưu ở `e2e-v2-anh-xa-tam.diff`). Xong đã `git checkout` gỡ ánh xạ, `git status` của `code/backend` sạch, HEAD vẫn `298f782ab`.
Môi trường: inventory-service LOCAL :8103 (`bootRun --offline`, HEAD `298f782ab` + ánh xạ tạm), FE `ng serve dtnn` :4400, DB DEV, SSO thật tài khoản Admin; harness `harness.cjs` (`INV_LOCAL`, chặn ghi, `BLOCKED []`). Kịch bản `e2e-v2.cjs` (API + UI Lương thực + in), `e2e-v2b.cjs` (UI Muối; nới `pagination.size` lên 100 để 1 trang chứa lô cần tìm, bộ lọc giữ nguyên), `e2e-v2-compare.cjs` (so tên thủ kho). Kết quả API thô: `e2e-v2-found.json`.

Số lô với ánh xạ tạm: Lương thực **146**, Muối trắng **104** (vòng 1 không có ánh xạ: 0 / 0).

| AC | Kết quả | Bằng chứng |
|---|---|---|
| AC-2 D29: lô CLKK **cũ** hiện số QĐ xử lý | ĐẠT | Lô 1483 (Muối, thẻ `B-21637`, BB `BBNĐK-0435-2026-KV1`): cột "Số văn bản mở nhánh" = **`100/QĐ-HNN`** (đúng QĐ xử lý id 21609, không phải QĐ kiểm kê `812/QĐ-CC-HN`). Dòng UI: `Điểm kho Phúc Lý · Kho Phúc Lý · Nhà kho A2 · E2E1117NDK Ngăn muoi-dcnb · E2E1117NDK Lô muoi-dcnb · Muoi Iot · 100/QĐ-HNN · 100 · 10 · 17/11/2026 · 17/11/2026`. Ảnh `e2e-v2-row-100_Q_HNN.png`. |
| AC-2 D29: lô CLKK **mới** hiện số QĐ xử lý | ĐẠT | Lô 92148 (Lương thực, thẻ `B-36703`, BB `BBNĐK-0469-2026-CCKVI`): cột "Số văn bản mở nhánh" = **`312/QĐ-DTNN`** (QĐ xử lý id 36692; QĐ kiểm kê nhánh là `13/QĐ-CC-HN`). Ảnh `e2e-v2-row-92148.png`. |
| AC-1 D30: lô có ≥2 thủ kho ở cấp cha, cột Thủ kho liệt kê đủ | ĐẠT | Chuỗi nút của lô 1483 và 92148 (SELECT `CONNECT BY` tới BRANCH): 9 SITE, 997 CLUSTER, 16 BUILDING, 6 BRANCH. SELECT `WAREHOUSE_PERMISSION` (`STATUS=1, CAN_VIEW=1`) × `SYNC_POSITION.SIGN_ROLE='KEEPER'` (giá trị `AP_DOMAIN lot-card.keeper-sign-role`) cho **52 họ tên khác nhau** mỗi lô. API trả `keeperName` cho `B-21637`, `B-36703` và thẻ ĐCNB `B-19679` mỗi thẻ 52 tên; `e2e-v2-compare.cjs`: **thiếu 0, thừa 0** so với SELECT (danh sách SELECT ở `e2e-v2-sql-names.txt`). Có cả 2 thủ kho gán ở cấp cha đã nêu: `QA9 Thủ kho Phúc Lý`, `Test Thủ kho Phúc Lý`. UI cột Thủ kho của 3 dòng bắt đầu `AB27V1T2 TEST8 thukho, BM26 TEST7 Thủ kho, …` (939 ký tự, sắp theo họ tên); bản in thẻ `B-36703` (`POST /lot-card/print` 200) dòng "Tên thủ kho bảo quản" cũng là danh sách đó (ảnh `e2e-v2-in-92148.png`). |
| D30 đối chứng: nhánh không phải ĐCNB/CLKK giữ luật cũ | ĐẠT | `B-21395` (QĐ `814/QĐ-CC-HN`) cột Thủ kho = `Phạm Văn Thủ` (1 người); `B-36357` (`1526/QĐ-CC-HN`) 1 người. |
| AC-2 A71/D31: 2 cột Ngăn và Lô trên thẻ Lương thực · Muối | ĐẠT | Tiêu đề bảng (DOM) cả 2 màn: `STT, Điểm kho, Kho, Nhà kho, Ngăn, Lô, Mặt hàng, Số văn bản mở nhánh, Khối lượng (kg), Số bao, Ngày bắt đầu nhập, Ngày nhập đầy lô, Phương thức bảo quản, Thủ kho, In thẻ`; dòng có dữ liệu tách đúng `… Ngăn 1` / `… Lô 1`. Ảnh `e2e-v2-luong-thuc.png`, `e2e-v2-muoi.png`. (Vật tư đã ĐẠT ở vòng 1.) |
| AC-2 lá trống mô tả | ĐẠT (vòng 1) | Không chạy lại. |

Ghi chú:
- Bản in thẻ lô không có ô số QĐ (mẫu FE không dùng `decisionNo`), nên D29 chỉ kiểm trên cột danh sách.
- [Inference] Khi SA/BA chốt cách đồng bộ mã (dữ liệu DEV hay code), kết quả trên sẽ đúng như vòng 2 nếu `DOC_ATTR.GOODS_CATEGORY_CODE` khớp `GOODS_CATEGORY.CATEGORY_CODE`; chưa kiểm được trên dữ liệu đã đồng bộ thật.
- Đã dừng BE :8103 và FE :4400 sau khi chạy.
- Chạy trùng độc lập của THUONGTD6 (cùng ánh xạ tạm, cùng DEV; đã hoàn tác, `git -C code/backend diff` sạch): `e2e-d29-d30.cjs` → `e2e-d29-d30-data.json` (API thô, size 100 phân trang), ảnh `e2e-d29-luong-thuc.png`, `e2e-d30-muoi.png`, `e2e-d29-luong-thuc-clkk-moi-312.png`, `e2e-d31-in-la-trong-luong-thuc.png`. Kết quả trùng vòng 2: Lương thực 146 / Muối 104 lô; lô 1483 → `100/QĐ-HNN`, lô 92148 → `312/QĐ-DTNN` (UI dòng 92148 có `312/QĐ-DTNN`); `keeperName` của 1483 và 92148 mỗi lô 52 tên, so với SELECT `WAREHOUSE_PERMISSION` theo chuỗi nút riêng của lô (lô, ngăn, 16, 997, 9, 6; vai KEEPER) — **diff = 0**; bản in lô Lương thực `QA1201-NHAP-LT1B Lô 3` (goodsSpec null) in `- Loại gạo tẻ - hạt ngắn:` để trống phần sau dấu `:`. Lô này không thuộc nhánh ĐCNB/CLKK nên dòng "Tên thủ kho bảo quản" in rỗng (luật cũ, không thuộc D30). Dòng 1483 trên UI của lần chạy này không tìm thấy do lỗi duyệt trang của kịch bản (không phải lỗi sản phẩm); ảnh dòng 1483 dùng `e2e-v2-row-100_Q_HNN.png`.

### Việc còn lại
1. (Trưởng team đã commit — xem mục Commit.)
2. ~~E2E D29/D30~~ — đã làm ở vòng 2 bằng ánh xạ tạm (không commit), ĐẠT.
3. Lệch mã danh mục LT/Muối trên DEV (`01`/`04` ↔ `LT`/`MUOI`): LEAD đã chuyển câu hỏi (1) sửa dữ liệu / (2) sửa code lên @thuongtd6 + SA. Dev không tự xử lý.
