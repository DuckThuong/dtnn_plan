# T-423 — Đặc tả việc con (Thẻ lô D30 + D29 + D31 + A71)

> Lập 17/12/2026 bởi trưởng team (SL-DEV-GROUP-1). Nguồn: `docs/business/docs/nhap-hang/luu-kho/the-lo-hang.md` (:24, :32, :38, :48),
> BA-84 (`docs/business/docs/nhap-hang/Q&A/ba-review-261215-1402-nhap-hang-phan-hoi-34-cau-vong-84.md` Q20, Q21, Q22, B10),
> PL `plans/ra-soat-v84-261216/plan-qlnh-261216.md` #12, #13, #19, #25; câu phụ `qa-cau-hoi-261216.md` Q20.1, Q21.1, Q22.1 (không chặn — làm theo cột "Đề xuất").
> Nhánh code: `thuongtd6/feat/update-qlnh` (làm thẳng trong `code/backend`, `code/fe-angular`). Thư mục có tệp chưa commit của người khác — **chỉ `git add` đúng tệp của mình**, không stash/checkout/clean.

## Bổ sung của LEAD (17/12) — áp cho CẢ hai việc con

- Tên test phải chứa mã việc **và** AC: D30/D29/D31 (BE), A71 (FE) — vd `D30_AC1_haiThuKhoGanOCapDiemKho_lietKeDuHaiTen`.
- `./gradlew :inventory-service:test` (BE) / Karma spec lot-card (FE) xanh TRƯỚC commit.
- **NGAY SAU commit chạy `git -C <repo> log -1 --stat`** và dán vào bằng chứng: chỉ đúng tệp của việc, đúng message (17/12 đã có commit lẫn giữa nhóm).
- E2E local: 1 lô có 2 thủ kho gán ở cấp cha (đối chiếu SELECT `WAREHOUSE_PERMISSION`); 1 lô CLKK **cũ** (vd nhánh `20013:6` ⇒ `100/QĐ-HNN`) + 1 lô CLKK **mới** (vd nhánh `36689:6` ⇒ `312/QĐ-DTNN`, hoặc `35625:6` ⇒ `33/QĐ-DTNN`).
- Ghi kết quả (lệnh, số test, `git log -1 --stat`, bằng chứng E2E, không mật khẩu) vào **`plans/T-391/ket-qua.md`** — mỗi việc con một mục riêng có tiêu đề mã việc.

## Dữ kiện đã tra DEV (SELECT 17/12)

- `AP_DOMAIN DOC_EXECUTION_CONFIG`: `full-stock-doc-types = BBNDK_CL`, `lot-card.keeper-sign-role = KEEPER`.
- BB nhập đầy kho (`BBNDK_CL`) có cột `DOC_HEADER.PROCESS_KEY` = mã quy trình của nhánh: `NHAP_LTM_DCNB`, `NHAP_LTM_CLKK_DK`, `NHAP_LTM_CLKK_CUC`, `NHAP_LTM_DCGCC`, `NHAP_LTM_DTHAU`, `NHAP_LTM_KHAC`, `NHAP_LTM_TTIEP`. 250 BB Đã duyệt cũ không có `BRANCH_KEY`.
- **19 BB Đã duyệt nhánh CLKK** (`PROCESS_KEY LIKE 'NHAP_LTM_CLKK%'`) = "19 lô cũ" của Q21.
- QĐ xử lý chênh lệch kiểm kê = chứng từ cùng `BRANCH_KEY` có `DOC_ATTR FIELD_KEY='DECISION_KIND'` = giá trị `AP_DOMAIN TYPE='IMPORT_GOODS_OPENING_KIND' CODE=<PROCESS_KEY>` (DEV: "QĐ xử lý chênh lệch kiểm kê", khai cho `NHAP_LTM_CLKK_DK` và `NHAP_LTM_CLKK_CUC`). Ví dụ nhánh `20013:6`: BB ghi `812/QĐ-CC-HN` (QĐ kiểm kê), QĐ xử lý Đã duyệt = `100/QĐ-HNN`. Nhiều nhánh test cũ (vd `13973:6`, `16389:6`) KHÔNG có QĐ xử lý Đã duyệt.
- `WAREHOUSE_PERMISSION(USER_ID = SYNC_USER.KEYCLOAK_ID, WAREHOUSE_ID, CAN_VIEW, STATUS)`; chức vụ qua `SYNC_USER.POSITION_ID → SYNC_POSITION.SIGN_ROLE`. Mẫu truy vấn cây: `library/lib-approval/.../RoleScopeDao.java` (`BRANCH_CAPPED_ANCESTORS`, `HOLDERS`).

## Việc con BE — D30 + D29 + D31 (inventory-service)

### D30 — Thủ kho theo Phân quyền kho (AC-1)
- Chỉ áp cho thẻ Lương thực · Muối có BB nhập đầy kho mà `PROCESS_KEY` ∈ {`NHAP_LTM_DCNB`, `NHAP_LTM_CLKK_DK`, `NHAP_LTM_CLKK_CUC`} (md :33, :38). Nhánh khác (kể cả `NHAP_LTM_DCGCC`, thẻ Vật tư) **giữ nguyên** luật cũ (`pick()`).
- Thủ kho = mọi user `STATUS=1` có chức vụ `SIGN_ROLE = lot-card.keeper-sign-role` (KEEPER — đề xuất Q20.1), có `WAREHOUSE_PERMISSION STATUS=1 AND CAN_VIEW=1` tại **nút kho của thẻ (lô/ngăn) hoặc bất kỳ tổ tiên nào tới Chi cục** (dừng ở BRANCH như `BRANCH_CAPPED_ANCESTORS`; quyền ở Cục không tính). **Liệt kê TẤT CẢ** (không chỉ nơi gán gần nhất), họ tên (`FULL_NAME`, rỗng thì username), bỏ trùng, sắp theo họ tên, nối `", "`. Không ai ⇒ để trống (null).
- Cần đưa `PROCESS_KEY` vào câu `FULL_STOCK` (`LotCardRepository`) → `LotCardAssembler.fullStock` → `Target` (hoặc cờ `byPermission`). Truy vấn quyền: một lượt cho cả trang (gom theo nút kho), không N+1 theo thẻ; bọc ngoài phân quyền dữ liệu như các tra cứu đi kèm (đang chạy trong `runUnscoped`). Viết `CONNECT BY` (không `WITH`).
- Test (tên chứa D30 + AC id): `D30_AC1_haiThuKhoGanOCapDiemKho_lietKeDuHaiTen`, ca gán ở Điểm kho ⇒ hiện ở Lô, ca không ai ⇒ trống, ca nhánh `NHAP_LTM_DTHAU` không đổi.

### D29 — Số QĐ xử lý CL cho mọi lô CLKK (AC-2)
- Thẻ có `PROCESS_KEY` có dòng `IMPORT_GOODS_OPENING_KIND` (đọc AP_DOMAIN, không hardcode chữ) và có `BRANCH_KEY`: `decisionNo` = `DOC_NO` của chứng từ `STATUS=1`, Đã duyệt, cùng `BRANCH_KEY`, `DECISION_KIND` = VALUE đó (nhiều bản ⇒ bản duyệt muộn nhất). Không tìm thấy ⇒ giữ số trên BB (hành vi cũ). Không di trú dữ liệu (Q21.1).
- Lưu ý: luật thủ kho đối chiếu biên bản (`onRecord`) đang khoá theo `decisionNo` — **giữ số QĐ gốc của BB cho phần tra biên bản**, chỉ đổi số hiển thị (vd tách trường nội bộ hoặc đổi sau `keepers.resolve`). Nhánh khác không đổi.
- Test: `D29_AC2_loCLKKCu_hienSoQdXuLy`, `D29_AC2_khongCoQdXuLy_giuSoTrenBB`, nhánh DTHAU không đổi.

### D31 — Lá trống mô tả (AC-2)
- `LotCardAssembler.applyGoodsRow`: bỏ fallback `goodsSpec = tên hàng` khi `DESCRIPTION` trống ⇒ `goodsSpec = null`. Chỉ xét chính mặt hàng (lá) của thẻ, không lấy mô tả cha. Sửa javadoc `LotCardDto.goodsSpec`.
- Test: `D31_AC2_laTrongMoTa_goodsSpecNull` + ca có mô tả giữ nguyên.

### Hoàn thành
- `./gradlew :inventory-service:test` xanh (dán số test/kết quả). Commit trên `thuongtd6/feat/update-qlnh`, message `feat(inventory): [T-423][D30/D29/D31] ...`, chỉ add tệp của việc này.
- E2E local (inventory-service chạy local trỏ DEV DB): `POST /api/lot-card/search` (hoặc gọi qua FE local) với lô thuộc nhánh `20013:6` ⇒ Số văn bản = `100/QĐ-HNN`; một lô ĐCNB/CLKK có ≥2 user Thủ kho được gán ở cấp cha ⇒ cột Thủ kho 2 tên (nêu tên user + nút gán, SELECT đối chiếu `WAREHOUSE_PERMISSION`). Không ghi mật khẩu/token vào bằng chứng.
- Không sửa DB DEV. Không đổi API (chỉ giá trị trả).

## Việc con FE — A71 + kiểm bản in lá trống (fe-angular)

- `lot-card-list.const.ts`: thay cột `location` bằng 2 cột **Ngăn** (`compartmentName`) và **Lô** (`lotName`) đặt sau Nhà kho, đánh lại `index`. Key i18n mới `lotCard.column.compartment` = "Ngăn", `lotCard.column.lot` = "Lô" ở `vi.json` + `en.json` (bỏ key `lotCard.column.location` nếu không còn dùng). `lot-card-list.component.ts:122` bỏ trường `location` nếu không còn dùng; `lotCardLocation` giữ nếu nơi khác còn gọi.
- Lô nằm thẳng dưới Nhà kho (không qua Ngăn) ⇒ ô Ngăn trống.
- Bản in (`lot-card-print-dialog.component.html:33`): BE trả `goodsSpec = null` khi lá trống ⇒ phải in `Loại {mặt hàng}:` rồi **không có gì** (không "." thừa, không tên hàng). Kiểm `lotCardSentence(null|'')` trả `''`; thêm spec.
- Spec (tên chứa A71/D31 + AC id): `lot-card-list.const.spec.ts` (A71 AC-2: có 2 cột `compartmentName`, `lotName`), `lot-card-print-dialog.component.spec.ts` / `lot-card.util.spec.ts` (D31 AC-2 lá trống).
- Chạy spec module lot-card xanh (dán kết quả) + build/lint tệp đổi; commit `feat(lot-card): [T-423][A71] ...` trên `thuongtd6/feat/update-qlnh`, chỉ add tệp của việc này. E2E local: màn Lưu kho → Thẻ lô hàng có 2 cột Ngăn, Lô; In thẻ lô lá trống mô tả (chụp ảnh, che thông tin đăng nhập).
