# Phần 3/3 — Rà docs QLNH: Kiểm kê (BB KK, BC KK đề xuất) + Lưu kho (Thẻ kho, Thẻ kiểm kê, Thẻ lô hàng)

Ngày 14/12/2026 · T-240 (gộp T-249 + T-250). Chỉ đọc: không sửa code, không sửa tài liệu, không ghi DB DEV (AC-4).

| Mục | Giá trị |
|---|---|
| Diff | `docs/business` `git diff cc9594f99 origin/main` (`origin/main` = `cc8d6320a`). Nguồn chốt: Q&A vòng 76–80 |
| Số hunk `-U0` (lead đã đếm lại) | `chi-cuc-bb-kk.md` 6 · `chi-cuc-bc-kk-de-xuat.md` 1 · `the-kho.md` 6 · `the-kiem-ke.md` 7 · `the-lo-hang.md` 3 (dòng 32–33 chung 1 hunk, báo cáo tách thành H8 + H9) — **tổng 23 hunk**, 30 dòng bảng |
| Code | `code/backend`, `code/fe-angular` nhánh `thuongtd6/feat/update-qlnh` (BE HEAD `a5bf3bc38`) |
| DB | DEV `DTNN_BUSINESS`, chỉ SELECT/DESCRIBE. SIT chưa kiểm |
| Chi tiết | Kiểm kê + Thẻ lô: [phan-3a-kiem-ke-the-lo-hang.md](phan-3a-kiem-ke-the-lo-hang.md) (T-249) · Thẻ kho + Thẻ kiểm kê: [phan-3b-the-kho-the-kiem-ke.md](phan-3b-the-kho-the-kiem-ke.md) (T-250, mục G = 10 câu SELECT) |

**5 phân loại (theo brief):** `MỚI` = Docs mới chưa triển khai · `ĐÃ CÓ` = Code đã có nhưng docs chưa cập nhật · `KHÔNG` = Không ảnh hưởng logic · `REG` = Nguy cơ regression · `BA` = Cần BA xác nhận. Một dòng có thể mang nhãn chính + nhãn phụ.

Lead tự kiểm lại (14/12): số hunk 5 tệp; `LotCardAssembler.java:236` (mô tả trống → tên hàng); `lot-card-print-dialog.component.html:33` (dấu `:` cứng); DEV `DOC_TYPE_FIELD` 12475 nguồn có `WH_LEVEL='LOT' THEN 1` (SELECTABLE chỉ Lô); `COUNT(*) DOC_FIELD_RULE` chứa "Chưa có hàng để kiểm kê" = 0. Các số liệu còn lại lấy từ báo cáo con (mỗi báo cáo ghi rõ phần nào đã chạy lại).

---

## A. Bảng tác động

### A1. Kiểm kê — `docs/nhap-hang/nhap-hang/quyet-dinh/chi-cuc-bb-kk.md`, `chi-cuc-bc-kk-de-xuat.md`

| # | Tài liệu | Nội dung thay đổi (cũ → mới) | Nghiệp vụ ảnh hưởng | Source FE/BE/DB hiện tại | Đánh giá | Hướng xử lý |
|---|---|---|---|---|---|---|
| H1 | bb-kk.md:58 | "chọn đến cấp **lô**" → "**cho chọn từ cấp Nhà kho trở xuống** (Nhà kho · Ngăn · Lô; vòng 76 R06)"; lọc Tên hàng theo **cặp (điểm kho × tên hàng)** (vòng 79 R02) | BBKK — ô Đơn vị/vị trí lưu kho | DB `DOC_TYPE_FIELD` 12475 (`WAREHOUSE_ID`): `CASE WHEN w.WH_LEVEL='LOT' THEN 1 ELSE 0 END SELECTABLE` ⇒ chỉ Lô. FE `dynamic-document-workspace.component.ts:11019` chỉ khoá node `selectable===false`; BE `DocFieldOptionService.java:292-297`. Lưới 1196 đã `CONNECT BY` từ `COALESCE(:LOT_ID,…,:WAREHOUSE_ID)` ⇒ chọn Nhà kho nạp được tồn con. `DocStocktakeUniqueGuard.java:40-41` so `WAREHOUSE_ID` bằng nhau ⇒ BB Nhà kho + BB lô con cùng QĐ không bị coi là trùng | MỚI + REG + BA | DB: `SELECTABLE=1` cho `BUILDING/COMPARTMENT/LOT` (J1). Chờ BA1 về chồng phạm vi |
| H2a | bb-kk.md:69 | "tự nạp hàng đang tồn ở ngăn/lô" → **chỉ nạp hàng có Tên hàng trong bảng QĐ**, lọc theo cặp (điểm kho × tên hàng); QĐ không có hàng ở lô ⇒ bảng rỗng (vòng 76 R07, 79 R02) | BBKK — lưới kết quả kiểm kê | `DOC_TYPE_GRID` 1196 `SOURCE_REF` không nối `PERIODIC_STOCKTAKE` (`DBMS_LOB.INSTR=0`), chỉ lọc `CATEGORY_CODES`. FE `grid-row-source.util.ts:66,289`; BE `DocStocktakeRules.java:178-195` không lọc theo QĐ ⇒ hàng ngoài QĐ vẫn nạp | MỚI | DB: thêm điều kiện cặp vào `SOURCE_REF` (J2) |
| H2b | bb-kk.md:69 | Dòng thêm: "Danh mục hàng DTQG" → "Danh mục chi tiết hàng"; **lô có hàng chỉ thêm đúng mặt hàng đó, lô trống chọn Danh mục** (R08); mặt hàng ngoài QĐ vẫn thêm dòng thừa (79 R03) | BBKK — dòng hàng thừa | Ô `STOCKTAKE_ITEM_KEY` (23797) nhánh dòng thêm trả mọi `GOODS` lá `STATUS=1`; chỉ có luật `REQUIRED` (5294). BE không kiểm "đúng mặt hàng của lô" (`DocHeaderGuards.java:337` chỉ kiểm 1 BB/lô) | MỚI + BA | DB lọc nguồn ô; BE chặn khi Lưu nếu BA muốn chặn cứng (J3, BA2) |
| H3 | bb-kk.md:71 | Đơn giá hàng thừa = 0 → thêm "**không ghi tăng tồn**, xử lý hàng thừa ngoài phạm vi" (78 R15) | BBKK; tồn kho | `StockStocktakeAdjustment.java:79-87` chỉ xử lý dòng thiếu; `DocStocktakeRules.java:146-151` trả null cho dòng thừa; chỉ có `decrease()` ghi movement âm | ĐÃ CÓ | Không việc code; test hồi quy (J15) |
| H4 | bb-kk.md:78 | Bảng rỗng không cho Lưu, câu *"Chưa có hàng để kiểm kê"* → thêm ca QĐ không liệt kê hàng ⇒ bảng rỗng, **giữ nguyên câu báo** | BBKK — Lưu | Chặn có: `MIN_ROWS=1` lưới 1196, `DocFieldValidationService.java:263-275`. Câu báo **chưa có trên DEV** (đếm = 0); đang ra câu chung `messages_vi.properties:117`. Script `update-nhap-hang-261126b-bbkk-cau-bao-bang-rong.sql:22` có sẵn chưa chạy | MỚI | Chạy script + `refresh-cache` (J4) |
| H5 | bb-kk.md:86→86-87 | Tách 1 dòng markdown dính thành 2 dòng, nội dung giữ | — | — | KHÔNG | Không làm |
| H6 | bb-kk.md:150→151 | Bắt buộc: "(chọn đến lô)" → "(từ cấp Nhà kho trở xuống)" + dòng hàng thừa đúng mặt hàng của lô | BBKK — kiểm bắt buộc | `REQUIRED` 2820 (`WAREHOUSE_ID`), 5223 (`ACTUAL_QTY`), `UNIQUE_SCOPED` 9279; vế cấp vị trí vướng H1, vế mặt hàng chưa có (H2b) | MỚI | Gộp J1 + J3 |
| H7 | bc-kk-de-xuat.md:13 | Thêm: **ca chỉ hàng thừa** (không QĐ xử lý) sau BC *Đã duyệt* → *Kết thúc*, **vẫn có BCKQ** (Số QĐ, Năm KH theo QĐ kiểm kê — 76 R01) | Cây nhánh CLKK; BCKQ | `DocExecutionStatusService.java:709-726`; BPMN `NHAP_LTM_CLKK_DK.bpmn:18,1219`, `NHAP_LTM_CLKK_CUC.bpmn:29,1149`; `DocPlanYearResolver.java:63-64,103-112`; FE `import-tree-branch-nodes.ts:157-169,185-186`. Test BE: `DocExecutionStatusImportStartTest.java:453` | ĐÃ CÓ | Không việc code; dọn comment `import-tree-branch-extras.ts:91` + spec FE (J8) |

### A2. Thẻ kho — `docs/nhap-hang/luu-kho/the-kho.md`

| # | Tài liệu | Nội dung thay đổi (cũ → mới) | Nghiệp vụ ảnh hưởng | Source FE/BE/DB hiện tại | Đánh giá | Hướng xử lý |
|---|---|---|---|---|---|---|
| K1 | the-kho.md:95 | Sửa Dự thảo: "chỉ *Diễn giải*" → "*Diễn giải* **và *Mã QHNS***" (78 R10) | Chi tiết Thẻ kho — chế độ sửa | BE `BinCardServiceImpl.java:250-257` chỉ `setDescription`; FE `bin-card-detail.component.html:133-135` 1 textarea; DB `STOCK_CARD` không có cột QHNS (`DESCRIBE`, 33 cột) | MỚI | J9 |
| K2a | the-kho.md:114 (mới) | Trường 11 **Mã QHNS** — nhập tay, không bắt buộc, in đầu S21-H (78 R10, 79 R12) | Form + bản in Thẻ kho/Sổ kho | Hiện **tự suy từ Chi cục người đăng nhập**: `WarehouseTreeHelper.java:274-283` ← `WarehouseRepository.java:56-67`; gán `BinCardServiceImpl.java:634,663,742-743`; in `BinCardPrintData.java:102`. FE chỉ hiển thị (`bin-card-print-dialog.component.html:15`) | MỚI + REG + BA | J9; 1.349 thẻ cũ sẽ mất QHNS khi in lại (BA6) |
| K2b | the-kho.md:115 (mới) | Trường 12 **Số thẻ kho** readonly, theo Nguyên tắc sinh số (mã `TK`), sinh khi *Tổng hợp thẻ* (78 R11, 79 R10) | Số thẻ, trình ký, tên tệp | Thời điểm đúng: `BinCardSummarizer.java:303,310`. Nhưng số ghép tiền tố cứng (`:73-81`), không đọc `DOC_TYPE.NUMBERING_RULE`; DB `CT-THE-NK` (509) rule `{MaChungTu}/{So}/{ChiCuc}`, không có mã `TK`; số thật `TK-2026/994`. FE không hiện ô Số thẻ | ĐÃ CÓ (thời điểm) + MỚI (hiển thị) + BA | J10 (hiển thị); J14 chỉ sau BA7 |
| K3a | the-kho.md:135 | Đầu trang: **Đơn vị = Chi cục của Điểm kho của thẻ** (79 R08); Mã QHNS = giá trị nhập tay | Bản in | Đơn vị đúng: `BinCardDtoFiller.java:117`, `BinCardPrintData.java:101`. QHNS chưa (như K2a) | ĐÃ CÓ (Đơn vị) + MỚI (QHNS) | J9 |
| K3b | the-kho.md:136 | **Số tờ** "hệ thống tự đánh khi in" (78 R10) | Bản in | BE cứng `"01"` `BinCardPrintData.java:109-110`; FE cứng `bin-card-print-dialog.component.html:31`, `bin-card-book-dialog.component.html:93` | MỚI + BA | J11 chờ BA8 |
| K3c | the-kho.md:137 | Quy cách phẩm chất = câu cố định "Đúng quy định tại HĐ số … ngày …, phụ lục hợp đồng kèm theo." | Bản in Thẻ kho | Đã có: `BinCardPrintData.java:114-115`, FE `bin-card-print-dialog.component.html:40-41`. In sổ nhiều HĐ nối "; " (`BinCardServiceImpl.java:571-576`) [Unverified: chưa chạy in sổ] | ĐÃ CÓ | Test hồi quy (J15) |
| K4 | the-kho.md:141→143 | Kiểm kê cuối kỳ: số in = *Số lượng tồn (thực tế)* của thẻ KK Đã duyệt, khớp đơn giá theo dòng (78 R14) | Dòng Kiểm kê cuối kỳ | `StockLedgerRepository.java:245-259` (`ACTUAL_QTY`, khớp `UNIT_PRICE`); `BinCardStockHistory.java:110-119`; `BinCardServiceImpl.java:581-583,640-649` | ĐÃ CÓ | Test hồi quy (J15) |
| K5 | the-kho.md:160 | Tiêu đề chế độ sửa: thêm "và *Mã QHNS*" | Nút chế độ sửa | Như K1 | MỚI | Gộp J9 |
| K6 | the-kho.md:173 | Popup trình ký: Số văn bản = "số chứng từ" → **số thẻ kho** (`TK`), không dùng số phiếu (78 R11) | Gửi duyệt ngoài Thẻ kho; `EXT_APPROVAL_NO` | FE nạp số phiếu: `bin-card-detail.component.ts:548`, `bin-card.facade.ts:242,296,373,397`; BE tin client `BinCardServiceImpl.java:343-348`. Thẻ KK làm đúng (`StockCardServiceImpl.java:391-395`). DEV: 28 thẻ EXTERNAL, 16 có `EXT_APPROVAL_NO=VOUCHER_NO` | MỚI + REG | J10; không backfill thẻ cũ |

### A3. Thẻ kiểm kê — `docs/nhap-hang/luu-kho/the-kiem-ke.md`

| # | Tài liệu | Nội dung thay đổi (cũ → mới) | Nghiệp vụ ảnh hưởng | Source FE/BE/DB hiện tại | Đánh giá | Hướng xử lý |
|---|---|---|---|---|---|---|
| T1 | the-kiem-ke.md:36 | "do **ban** kiểm kê đếm" → "do **tổ** kiểm kê đếm" | Chữ | Không có chuỗi logic; nhãn vai ký xem T6 | KHÔNG | Không làm |
| T2 | the-kiem-ke.md:69 (mới) | Trường 6 **Mã QHNS** nhập tay (79 R09); vòng 80 (`bb9447d0f`): "[Unverified: bắt buộc?]" → "**Không bắt buộc**" | Form + bản in Thẻ KK | Tự suy từ người đăng nhập: `StockCardServiceImpl.java:819-820,913,926`; in `StockCardDocumentService.java:215`; `updateStockCard` không ghi QHNS (`:186-189`); FE `stock-card-detail.component.ts:774-789`. DB không cột | MỚI + REG | J9 (chung K2a) |
| T3a | the-kiem-ke.md:82→83 | "Số **ban** kiểm kê đếm được" → "Số **tổ** …" | Chữ | Luật nhập không đổi `StockCardServiceImpl.java:643-673` | KHÔNG | Không làm |
| T3b | the-kiem-ke.md:84 (mới) | Hàng **Ghi chú** nhập tay từng dòng, không bắt buộc, in cột Ghi chú; giữ khi nạp lại theo Mã số + Đơn giá (78 R09) | Màn nhập kiểm kê; bản in | FE không có ô Ghi chú; khoá giữ số `stock-card-detail.component.ts:501,602,1024-1025` mới giữ `actualQty`. BE `StockLedgerDto` không có field; in cứng rỗng `StockCardDocumentService.java:255`. DB `STOCK_LEDGER.DESCRIPTION VARCHAR2(500)` có sẵn | MỚI + BA | J12 chờ BA9 |
| T4 | the-kiem-ke.md:102-103 (mới) | Hàng thừa ngoài phạm vi, **không ghi tăng tồn**, công thức không có số hạng hàng thừa (78 R15) | Công thức tồn | `StockStocktakeAdjustment.java:81-83` chỉ ghi thiếu (cùng H3) | ĐÃ CÓ | Test hồi quy (J15) |
| T5 | the-kiem-ke.md:152 | Đầu trang: Đơn vị = Chi cục của Điểm kho của thẻ; QHNS = giá trị nhập tay | Bản in | Đơn vị đúng `StockCardServiceImpl.java:914` → `StockCardDocumentService.java:214`; QHNS chưa | ĐÃ CÓ (Đơn vị) + MỚI (QHNS) | J9 |
| T6 | the-kiem-ke.md:162 | Khối ký "TRƯỞNG BAN KIỂM KÊ" → "**TỔ TRƯỞNG** (tổ kiểm kê)" | Bản in; popup Người ký | Mẫu docx còn chữ cũ; BE `StockCardApprovalAdapter.java:37,50,54` (`stockCardBoardHeadSign`, `TKK_TRUONG_BAN_KIEM_KE`); FE `stock-card.const.ts:89`, `stock-card-signer-plan-dialog.component.ts:22`. DEV `DOC_SIGNATURE` 23 dòng `stockCardBoardHeadSign` | MỚI + REG + BA | J13: chỉ đổi nhãn, giữ mã (BA10) |
| T7 | the-kiem-ke.md:191 | Popup trình ký: Số văn bản = **số thẻ kiểm kê** (mã `TKK`) | Gửi duyệt ngoài Thẻ KK | Đúng: `StockCardServiceImpl.java:391-395`, FE `stock-card-detail.component.ts:971-980`. "Theo Danh sách chứng từ" lệch: `CT-THE-KK` (587) `NUMBERING_RULE` NULL, số `TKK-2026/127` | ĐÃ CÓ + BA | Theo BA7 |

### A4. Thẻ lô hàng — `docs/nhap-hang/luu-kho/the-lo-hang.md`

| # | Tài liệu | Nội dung thay đổi (cũ → mới) | Nghiệp vụ ảnh hưởng | Source FE/BE/DB hiện tại | Đánh giá | Hướng xử lý |
|---|---|---|---|---|---|---|
| H8 | the-lo-hang.md:32 | Thêm: nhánh *Nhập chênh lệch KK* — Số văn bản mở nhánh = **số QĐ xử lý chênh lệch** (78 R12) | Thẻ lô nhánh CLKK | BE `LotCardRepository.java:37-53` lấy `DECISION_NO` của `BBNDK_CL`; `LotCardAssembler.java:53`. DB `DECISION_NO` của `BBNDK_CL`/`BBKTNK_CL` **không có `:METHOD`** (PNK/BBGN/BCKQ có). DEV: 19 BB Đã duyệt trỏ QĐ kiểm kê (số do sub-agent đếm, chưa chạy lại) | MỚI + REG + BA | J5 (DB thêm `:METHOD` hoặc BE suy theo nhánh); BA4 về BB cũ |
| H9 | the-lo-hang.md:33 | ĐCNB LT·Muối: Thủ kho "để trống, ghi tay khi in" → **lấy theo Phân quyền kho**, nhiều người nối dấu phẩy (78 R12, 79 R11) | Thẻ lô ĐCNB | `LotCardKeeperResolver.java:58-85` không phân kiểu nhánh; `pick` `:102-107` cố ý không nối danh sách (RCA-053); `RoleScopeDao.java:62-70,238-242` chỉ lấy tầng gán gần nhất | MỚI + REG + BA | J6 (BE) — chỉ đổi cho 2 nhánh, giữ luật chung để không hồi quy RCA-053; BA3 |
| H10 | the-lo-hang.md:38 | Dòng Thủ kho: nhánh ĐCNB + CLKK = user chức vụ Thủ kho gán vào kho trên *Phân quyền kho* (`CAN_VIEW`); không ai thì trống; nhiều thì nối "," | Thẻ lô — Thủ kho | Như H9; `LotCardAssembler.java:121-128` không join; FE in nguyên `keeperName` (`lot-card-print-dialog.component.html:49`) | MỚI + BA | Gộp J6 |
| H11 | the-lo-hang.md:48 | Chú thích "Loại {mặt hàng}: {mô tả}": không phải Quy cách của Thẻ kho; không thêm ô nhập (79 R09); **nguồn = *Mô tả chi tiết* của mặt hàng, trống thì chỉ "Loại {mặt hàng}"** (vòng 80) | Bản in thẻ lô | Nguồn đúng `GOODS.DESCRIPTION` (`LotCardDetailRepository.java:47-53`). Lệch: BE `LotCardAssembler.java:236` trống → **tên hàng**; FE `lot-card-print-dialog.component.html:33` dấu `:` cứng. Không có ô nhập (khớp R09) | MỚI + BA | J7 (BE + FE); BA5 |

**Ghi nhận chung:** đổi tên "Danh mục hàng DTQG" → "Danh mục chi tiết hàng" là đổi tên toàn bộ docs (commit `f1e4a1c3e`), chưa rà nhãn FE ở phần này — đề nghị gộp vào rà nhãn chung (không tính vào phần 3).

---

## B. Task Jira đề xuất (AC-3)

Chưa tạo issue nào (không có quyền Jira ở bước rà). Có issue sẵn thì cập nhật vào đó.

| # | Tiêu đề | Mô tả ngắn | FE | BE | DB | Từ dòng | Chờ BA |
|---|---|---|---|---|---|---|---|
| J1 | BBKK: chọn vị trí từ cấp Nhà kho | `SELECTABLE=1` cho `BUILDING/COMPARTMENT/LOT` ở nguồn `WAREHOUSE_ID` (12475); kiểm lưới nạp tồn con; xem lại `DocStocktakeUniqueGuard` nếu BA cấm chồng phạm vi | — | Tuỳ BA1 | Script + ROLLBACK | H1, H6 | BA1 |
| J2 | BBKK: lưới chỉ nạp hàng thuộc QĐ theo cặp (điểm kho × tên hàng) | Nối lưới `PERIODIC_STOCKTAKE` của QĐ vào `SOURCE_REF` lưới 1196 | — | — | Script + ROLLBACK | H2a | — |
| J3 | BBKK: dòng hàng thừa đúng mặt hàng của lô | Lọc nguồn `STOCKTAKE_ITEM_KEY` (dòng thêm) theo hàng đang có ở lô; lô trống chọn Danh mục chi tiết hàng; chặn ở BE nếu cần | — | Tuỳ BA2 | Script + ROLLBACK | H2b, H6 | BA2 |
| J4 | BBKK: chạy script câu báo "Chưa có hàng để kiểm kê" | Chạy `update-nhap-hang-261126b-bbkk-cau-bao-bang-rong.sql` trên DEV/SIT + `refresh-cache` | — | — | Chạy script có sẵn | H4 | — |
| J5 | Thẻ lô: Số VB mở nhánh CLKK = số QĐ xử lý | Thêm `:METHOD` cho `DECISION_NO` của `BBNDK_CL`, `BBKTNK_CL` (như PNK) hoặc BE suy theo nhánh | — | Tuỳ phương án | Tuỳ phương án | H8 | BA4 |
| J6 | Thẻ lô: Thủ kho theo Phân quyền kho (ĐCNB LT·Muối, CLKK) | `LotCardKeeperResolver` nhận kiểu nhánh; mọi user chức vụ Thủ kho + `CAN_VIEW=1`, nối ", "; không ai thì trống; giữ luật chung các nhánh khác; test đủ ca | — | Có | — | H9, H10 | BA3 |
| J7 | Thẻ lô: "Loại {mặt hàng}" khi Mô tả chi tiết trống | BE bỏ fallback tên hàng (`LotCardAssembler.java:236`, comment `LotCardDto.java:37`); FE chỉ in `:` + mô tả khi có; test BE + FE | Có | Có | Dữ liệu E2E | H11 | BA5 |
| J8 | Dọn comment/test BCKQ ca chỉ hàng thừa (thấp) | Bỏ comment "chờ BA C1" `import-tree-branch-extras.ts:91`; thêm spec FE | Có | Test | — | H7 | — |
| J9 | Mã QHNS nhập tay cho Thẻ kho + Thẻ kiểm kê | Cột `STOCK_CARD.BUDGET_REL_CODE` (đề xuất `VARCHAR2(20)`, null); entity/DTO; ghi khi Dự thảo (`BinCardServiceImpl.java:250-257`, `StockCardServiceImpl.java:186-189`); in lấy theo thẻ; FE ô nhập; migration qua gate | Có | Có | Migration | K1, K2a, K3a, K5, T2, T5 | BA6 |
| J10 | Thẻ kho: Số VB trình ký ngoài = Số thẻ kho + hiện ô Số thẻ | FE `documentNo` → `cardNo` (5 chỗ); BE ép `extApprovalNo = cardNo` như `StockCardServiceImpl.java:391-395`; không backfill | Có | Có | — | K2b, K6 | — |
| J11 | Thẻ kho: Số tờ tự đánh khi in | Thay `"01"` cứng (BE + 2 dialog FE + mẫu) | Có | Có | Mẫu docx | K3b | BA8 |
| J12 | Thẻ kiểm kê: cột Ghi chú từng dòng | DTO + giữ theo Mã số + Đơn giá + lưu `STOCK_LEDGER.DESCRIPTION` + in `R_GHI_CHU`; FE cột nhập | Có | Có | Tuỳ BA9 | T3b | BA9 |
| J13 | Thẻ kiểm kê: nhãn "Trưởng ban kiểm kê" → "Tổ trưởng" | Đổi nhãn mẫu docx, `stock-card.const.ts:89`, `stock-card-signer-plan-dialog.component.ts:22`, spec; **giữ mã** step/vai | Có | Mẫu | — | T6 | BA10 |
| J14 | Luật sinh số Thẻ kho/Thẻ KK theo DOC_TYPE (nếu BA muốn) | `DocNoSequenceGenerator` đọc `NUMBERING_RULE`; mã `TK`/`TKK`; tránh trùng `CARD_NO` cũ | — | Có | Có | K2b, T7 | BA7 (chỉ làm sau khi chốt) |
| J15 | Test hồi quy theo docs mới | Hàng thừa không tăng tồn (H3/T4); Đơn vị in (K3a/T5); Quy cách Thẻ kho + In sổ nhiều HĐ (K3c); Kiểm kê cuối kỳ nhiều đơn giá (K4) | — | Test | — | H3, K3a, K3c, K4, T4, T5 | — |

Thứ tự gợi ý: J4 → J1 + J2 + J3 (một lượt script BBKK + refresh-cache) → J10 → J9 → J6, J7, J5 → J12, J13 → J11, J14 (sau khi BA chốt) · J8, J15 làm kèm.

---

## C. Câu cần BA chốt (gom riêng)

| # | Câu hỏi | Vì sao | Chặn |
|---|---|---|---|
| BA1 | BBKK chọn ở cấp Nhà kho/Ngăn: có cho lập thêm BB cho ngăn/lô con trong cùng QĐ không? | `DocStocktakeUniqueGuard.java:40-41` so bằng nhau ⇒ một hàng có thể bị kiểm 2 lần | J1 |
| BA2 | Lô trống: dòng hàng thừa chọn mọi mặt hàng lá hay chỉ trong phạm vi QĐ/loại hàng? Chặn cứng ở BE khi Lưu hay chỉ lọc ô? | Docs R08 chỉ nói "chọn từ Danh mục" | J3 |
| BA3 | Thẻ lô — "kho tương ứng" khi lấy Thủ kho theo Phân quyền kho là Điểm kho hay nút gán (Ngăn/Lô)? User gán ở cấp cao hơn có tính không? | Code tra theo SITE, chỉ tầng gần nhất | J6 |
| BA4 | 19 BB nhập đầy kho nhánh CLKK đã duyệt đang trỏ QĐ kiểm kê: giữ hay chuyển sang QĐ xử lý? | Đổi dữ liệu đã duyệt | J5 |
| BA5 | Mặt hàng nhiều cấp: lá trống mô tả, cha có mô tả thì lấy mô tả nào? Khi trống in "Loại {mặt hàng}" không dấu `:` — xác nhận | Docs chỉ nói "của mặt hàng" | J7 |
| BA6 | Mã QHNS: (a) 1.349 thẻ cũ khi in lại để trống hay lấy QHNS Chi cục như nay? (b) In sổ nhiều thẻ lấy QHNS thẻ nào? (c) độ dài/định dạng (DEV đề xuất `VARCHAR2(20)`) | Đổi nguồn in ⇒ thẻ cũ rỗng | J9 |
| BA7 | Số thẻ: mã `TK`/`TKK` "theo Danh sách chứng từ" nhưng DB chỉ có `CT-THE-NK`/`CT-THE-KK` (rule NULL); số hiện `TK-2026/994`. Giữ định dạng hiện hành hay theo rule? Đồng bộ thẻ cũ? | Đổi bộ đếm có rủi ro trùng `CARD_NO` | J14 |
| BA8 | Số tờ "tự đánh khi in": 1 thẻ = 1 tờ hay theo số trang in? Áp cho In sổ? | Mẫu dùng `${SO_TO}` 2 chỗ | J11 |
| BA9 | Ghi chú dòng Thẻ KK: độ dài tối đa; chỉ sửa ở Dự thảo? | Docs ghi [Unverified] độ dài | J12 |
| BA10 | Mã vai `sync_position` của "Tổ trưởng" (`quy-uoc-ql-nk.md:188` còn [Unverified]); 23 chữ ký cũ hiển thị nhãn nào? | DEV không có `SIGN_ROLE` `TKK_*` | J13 |

---

## D. Giới hạn kiểm chứng

- Không chạy UI, không chạy test: kết luận FE là suy từ mã [Inference], trừ chỗ ghi đã xác minh trong báo cáo con.
- SIT chưa kiểm. Mẫu docx đọc bản trong `code/backend/tools/` — [Inference] trùng bản MinIO.
- Một số số đếm DEV (19 BBNDK_CL, số kho nhiều Thủ kho, 88 dòng `GOODS`) do sub-agent của T-249 đếm, chưa chạy lại.
- AC-4: không sửa code, không sửa docs, không ghi DB DEV (chỉ SELECT/DESCRIBE).
