# PM-2012 — LNK ĐCNB / ĐC giữa Chi cục: gộp 1 cột Đơn giá (T-193)

Jira DTNN_2026_PM-2012 (Open): *"[DEV - LNK - VT] Bỏ cột đơn giá theo phiếu xuất trong form LNK của Vật tư — chỉ còn 1 trường đơn giá, vẫn tự fill theo giá phiếu xuất đã duyệt"*. Link: `/document-dynamic/menu/NHAP_HANG_QT/create?docCode=LNK&treeNode=chi-cuc-1-sp_LNK&goods=VT&method=NHAP_DCNB&treeRoot=37570`.
Docs `lenh-nhap-kho.md:104,112`: lưới hàng LNK chỉ 1 cột Đơn giá; nhánh Điều chuyển lấy theo đơn giá dòng hàng các PXK điều chuyển Đã duyệt.

**KHÔNG ghi DEV, KHÔNG commit.** Script chỉ chạy thử trong 1 giao dịch rồi `rollback` (B6/B5 dưới đây = gốc).

## 1. Thay đổi

| Tệp | SHA-256 (12) | Việc |
|---|---|---|
| `config-engine-service/src/main/resources/db/update-nhap-hang-261211-lnk-dcnb-don-gia.sql` | `2BA37940A15F` | Theo mẫu PNK PM-1602: UNIT_PRICE → SELECT, `DEFAULT_EXPR=SOURCE_FIRST()`, nguồn gộp 2 nhánh (ĐC: giá PXK ĐC Đã duyệt, `DEFAULT_CHOICE=1` chỉ khi đúng 1 mức giá; hình thức khác: câu nguồn cũ, `DEFAULT_CHOICE=1`), `READONLY_WHEN = METHOD NOT IN (DCNB,DCGCC)`, bỏ `TRANSFER_PRICE?` khỏi DEPENDS_ON; 2 luật REQUIRED + SOURCE_MEMBER chuyển TRANSFER_PRICE → UNIT_PRICE; TRANSFER_PRICE `VISIBLE_WHEN='FALSE'`. AMOUNT không đổi (= Số lượng × Đơn giá). |
| `…-lnk-dcnb-don-gia-ROLLBACK.sql` | `9AEE58D40786` | Khôi phục đúng giá trị cũ đo trên DEV. |
| `…-lnk-dcnb-don-gia-backfill.sql` | `AEF2DF6E9335` (đổi từ `8FA232DC7F7A` chỉ vì sửa chú thích dòng 2: 438/437 → 83/82 cho khớp số đo DEV) | AC-3: chép TRANSFER_PRICE → UNIT_PRICE cho dòng LNK cũ thiếu UNIT_PRICE (chỉ INSERT, `CREATED_BY='nhap-hang-261211-lnk-dcnb-don-gia-bf'`). |
| `…-lnk-dcnb-don-gia-backfill-ROLLBACK.sql` | `F3C676B56E74` | Xoá đúng các dòng backfill đã chép. |
| FE `document-dynamic/services/document-dynamic-field-options.api.ts` | `3068EB77A1D3` | **Lỗi FE phát hiện khi E2E**: `toFieldOption` làm rơi cờ `defaultChoice` ⇒ `SOURCE_FIRST()` coi như nguồn không đánh dấu ⇒ **nhiều mức giá vẫn tự chọn giá đầu** (trái "nhiều giá cho chọn"; PNK PM-1602 trên DEV cũng dính). Sửa: giữ `defaultChoice` (+6 dòng). |
| FE `…/services/document-dynamic-field-options-default-choice.spec.ts` (mới) | `58D41FD19915` | 3 ca: nhiều giá không đánh dấu ⇒ không tự chọn; 1 giá đánh dấu ⇒ tự chọn; nguồn không có cột ⇒ như cũ. Bỏ bản sửa ⇒ **2 FAILED, 1 SUCCESS** (spec bắt đúng lỗi). |

Thứ tự áp lên DEV (khi được duyệt): script chính → backfill → `PUT /category/api/doc-type/refresh-cache` → build FE. Gỡ: backfill-ROLLBACK → ROLLBACK → refresh-cache.

## 2. AC-4 — Chạy thử script (giao dịch rồi rollback, `.tools/t201/RunTxn.java`, `.tools/t193/Bf.java`)

```
B0 gốc        TRANSFER_PRICE | SELECT | VISIBLE_WHEN METHOD IN ('NHAP_DCNB','NHAP_DCGCC') | luật=2
              UNIT_PRICE     | LABEL  | ALWAYS | DEPENDS ...,TRANSFER_PRICE? | 734ch | luật=0
B1 script     TRANSFER_PRICE | VISIBLE_WHEN FALSE | luật=0
              UNIT_PRICE     | SELECT | METHOD NOT IN ('NHAP_DCNB','NHAP_DCGCC') | SOURCE_FIRST() | 1908ch | luật=2
B2 chạy lại   = B1 (không ORA)
B3 ROLLBACK   = B0 ; B4 ROLLBACK lần 2 = B0 ; B5 script lại = B1
B6 rollback giao dịch = B0 (không ghi DEV)

Backfill: B0 thiếu UNIT_PRICE=1 → B1 0 (chép 37566#1=25000) → B2 chạy lại 0 → B3 ROLLBACK.sql 1 → B4 lần 2 1 → B5 rollback giao dịch 1 (= gốc)
```

Test (đọc kết quả):
- BE `config-engine-service` (JUnit XML `build/test-results/test`): DocFieldValidationServiceSubmitStepTest 32/0/0, DocFieldOptionServiceBindTest 8/0/0, …MembershipTest 4/0/0, …RequestMemoTest 5/0/0, …SqlRuleTest 12/0/0 (tests/failures/errors). PM-2012 không sửa Java BE.
- FE Karma: spec mới + source-first + dedupe + bbtk-warehouse **21/21 SUCCESS**; toàn bộ `features/document-dynamic/**/*.spec.ts` **TOTAL: 2929 SUCCESS** (log `plans/PM-2012/fe-test-document-dynamic.log`).

## 3. E2E local (FE :4400 → proxy BE DEV, chỉ mở form, chặn mọi request ghi: `blocked writes: 0`)

Vì không được chạy script lên DEV, lượt **"sau"** MÔ PHỎNG cấu hình sau script ở trình duyệt (`e2e/patch.cjs`): sửa JSON `render` của LNK đúng như script (TRANSFER_PRICE ẩn, UNIT_PRICE SELECT/SOURCE_FIRST/READONLY_WHEN/luật), và lựa chọn của UNIT_PRICE khi ĐC = **đúng nguồn TRANSFER_PRICE thật trên DEV** (nhánh ĐC của câu SQL mới chính là câu nguồn TRANSFER_PRICE — §4 chứng minh cùng kết quả) + `defaultChoice = (đúng 1 giá)`. Lượt **"trước"** = DEV nguyên trạng. Ảnh trong `plans/PM-2012/e2e/`.

### AC-1 — LNK Vật tư NHAP_DCNB, treeRoot 37570 (link Jira), tài khoản Chi cục KV3

| Lượt | Cột lưới hàng | Đơn giá | Ảnh |
|---|---|---|---|
| trước (DEV) | STT, Tên, Ký hiệu, **Đơn giá (theo phiếu xuất)**, ĐVT, Số lượng, **Đơn giá**, Thành tiền, Ghi chú | 2 cột (lỗi Jira) | `truoc-dcnb-37570-luoi.png` |
| sau | STT, Tên, Ký hiệu, ĐVT, Số lượng, **Đơn giá**, Thành tiền, Ghi chú | 1 cột, ô chọn; QĐ 15/QĐ-CC-KV3 hàng 28 chưa có PXK ĐC Đã duyệt ⇒ nguồn rỗng (cũ cũng rỗng) | `sau-dcnb-37570-luoi.png` |
| sau, **giả lập 1 giá** 25.000 | 1 cột | **tự chọn 25,000**, Thành tiền 125.000.000 (5.000 × 25.000) | `sau-dcnb-37570-sim1gia-luoi.png` |
| sau, **giả lập 2 giá** (25.000 + 30.000) | 1 cột | **"-- Chọn --"**, mở ra có 25,000 / 30,000 để chọn | `sau-dcnb-37570-sim2gia-luoi.png`, `sau-dcnb-37570-sim2gia-dropdown.png` |
| như trên nhưng FE **chưa sửa** | 1 cột | tự chọn 25,000 (lỗi `defaultChoice`) | `sau-dcnb-37570-sim2gia-LOI-truoc-sua-FE-luoi.png` |

Dữ liệu thật có PXK ĐC Đã duyệt (Muối, QĐ 03/QĐ-CC-KV3, hàng 52, giá 10.000) — LNK/0006/2026/CC-KV3 (37477, Từ chối) mở **Sửa** (không Lưu):
trước = 2 cột (`Đơn giá (theo phiếu xuất)` 10,000 + `Đơn giá` 10.000); sau = 1 cột `Đơn giá` **10,000** (nguồn DEV trả 1 giá ⇒ DEFAULT_CHOICE=1), Thành tiền 10.000 — `truoc/sau-dcnb-37477-tuchoi-sua-luoi.png`.

Giả lập giá chỉ vì DEV chưa có cây vừa mở được form **tạo mới** vừa có PXK ĐC Đã duyệt cho đúng hàng (QĐ 03/QĐ-CC-KV3 nằm trong cây 385 đã Hoàn thành; mở create không có treeRoot thì ô QĐ bị khoá). Có PXK ĐC Đã duyệt trên DEV: chỉ 02/QĐ-CC-KV3 #52, 03/QĐ-CC-KV3 #52, 1524/QĐ-CC-HN #16 — đều **1 mức giá**; chưa có ca nhiều giá thật.

### AC-2 — NHAP_DCGCC + hình thức không điều chuyển

- DCGCC: DEV có 16 LNK DCGCC (cũ, ID ≤ 1635), không có dòng TRANSFER_PRICE nào; không mở được form tạo mới có dữ liệu ⇒ chứng minh bằng cấu hình + SELECT (§4: ca B/C/D) và Xem LNK 1635: trước 2 cột (TRANSFER "—", Đơn giá 13.190) → sau 1 cột Đơn giá **13.190** (`truoc/sau-dcgcc-1635-luoi.png`). Cấu hình: cùng `METHOD IN ('NHAP_DCNB','NHAP_DCGCC')` cho READONLY_WHEN/luật/nhánh nguồn.
- Không điều chuyển — Đấu thầu LNK/…/CC-HN 37678 (NHAP_DTHAU, Đã duyệt) Xem: trước = sau = 1 cột Đơn giá **1.500.000**, Thành tiền **150.000.000**, ô chỉ đọc (`truoc/sau-dthau-37678-luoi.png`).

## 4. So sánh SELECT nguồn cũ ↔ mới trên DEV (`.tools/t201/Ac2.java`, chạy script trong giao dịch rồi rollback)

| Ca | Nguồn cũ | UNIT_PRICE mới (VALUE, LABEL, DEFAULT_CHOICE) |
|---|---|---|
| A DCNB 1524/QĐ-CC-HN, hàng 16, kho 9 | TRANSFER_PRICE {25000} | {25000, 25,000, **1**} |
| B DCGCC 03/QĐ-CC-KV3, hàng 52, kho 9 | TRANSFER_PRICE {10000} | {10000, 10,000, **1**} |
| C DCGCC như B, kho không tồn tại | {10000} | {10000, 10,000, 1} |
| D DCGCC QĐ không có | 0 dòng | 0 dòng |
| E Đấu thầu HĐMB QA1129, hàng 25 | UNIT_PRICE {1500000} | {1500000, 1,500,000, 1} |
| F Đấu thầu HĐVC QA1201, hàng 16, kho 9 | {25000} | {25000, 25,000, 1} |
| G như F, kho không tồn tại | {25000} | {25000, 25,000, 1} |
| H METHOD NULL, HĐMB QA1129 | {1500000} | {1500000, 1,500,000, 1} |

⇒ ĐC: cùng tập giá với cột "theo phiếu xuất" cũ; hình thức khác: cùng giá với Đơn giá cũ. Nhiều giá ⇒ `COUNT(*) OVER()>1` ⇒ DEFAULT_CHOICE 0 cho mọi dòng (không ca thật, FE xử lý đúng sau sửa — §1, §3).

## 5. AC-3 — LNK đã lưu & phụ thuộc TRANSFER_PRICE

- DEV: **83** dòng LNK GOODS có TRANSFER_PRICE khác rỗng; **82** đã có UNIT_PRICE **bằng đúng** giá đó (0 dòng lệch); **1** dòng thiếu: 37566 (LNK/3128/2026/CC-HN, DCNB, Dự thảo) hàng 1 = 25000 ⇒ script backfill chép (đã chạy thử §2).
- Xem sau thay đổi: 37508 (Đã duyệt) Đơn giá **10,000** / Thành tiền 10.000; 37566 Đơn giá 25,000 (ô chọn ở chế độ Xem tự điền khi nguồn chỉ 1 lựa chọn; vẫn cần backfill để **dữ liệu đã lưu + mẫu in** có UNIT_PRICE) — `sau-dcnb-37508-daduyet-luoi.png`, `sau-dcnb-37566-duthao-thieu-up-luoi.png`.
- Mẫu in: `DOC_TEMPLATE_FIELD` của LNK (DOC_TYPE_ID 386) = `${GOODS_UNIT_PRICE}` → FIELD_KEY `UNIT_PRICE`; **không mẫu in nào dùng TRANSFER_PRICE** (lọc `FIELD_KEY LIKE '%PRICE%'`).
- BE (`code/backend`, bỏ `build/`): `TRANSFER_PRICE` chỉ còn trong 5 script SQL (PNK + LNK) và 1 **chú thích** `DocFieldValidationServiceHelpers.java:98` + test `DocFieldValidationServiceSubmitStepTest` (dùng làm ví dụ luật lưới có APPLY_WHEN) — không có logic lưu/kiểm đọc TRANSFER_PRICE. FE: không có chuỗi `TRANSFER_PRICE`.
- Giữ cột TRANSFER_PRICE (ẩn) thay vì xoá: để không mất dữ liệu lịch sử và ROLLBACK đảo được.

## 6. Còn để ý (ngoài AC, không tự làm)

1. Ô chọn Đơn giá hiện nhãn `10,000` (dấu phẩy, theo `TO_CHAR … 'FM999G999G990'` của phiên DB) trong khi Thành tiền hiện `10.000` — giống hệt PNK PM-1602 đang chạy trên DEV. Muốn thống nhất dấu chấm thì sửa nhãn ở SQL nguồn cả PNK + LNK (thêm `'NLS_NUMERIC_CHARACTERS='',.'''`).
2. Bản sửa FE `defaultChoice` cũng sửa luôn hành vi "nhiều giá cho chọn" của **PNK PM-1602** (trước đây nhiều giá vẫn tự chọn giá đầu) — cần build FE lên DEV cùng đợt.
3. Chưa có dữ liệu DEV nhiều mức giá PXK ĐC cho cùng hàng ⇒ ca "nhiều giá" mới chứng minh bằng giả lập + spec.
