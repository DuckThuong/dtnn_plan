# Vòng 83 Nhập hàng (+ vòng 84 R01) — tác động lên code (rà 14/12/2026)

Mốc docs: `docs/business` 9d74ec441 (426ec54ed vòng 83 + bbab43557 vòng 84, có bù mục 5b ở `quan-ly-van-ban.md:196`).
Chỉ đọc code + SELECT trên DEV (`dtnn_business`). Không sửa code, không chạy SQL ghi.

| Ý | Kết luận | FE | BE | DB/config | Độ khó |
|---|---|---|---|---|---|
| R01 chỉ tiêu ĐCNB = QĐ giao NV | **Lệch** (cả hai ca) | — | sửa | sửa (config lưới) | Thấp–Trung bình |
| V84-R01 ĐCNB khi văn bản gốc bị thay: chỉ tiêu + trần theo QĐ giao NV hiện hành; gốc bỏ dòng ⇒ 0 | **Lệch** (chỉ tiêu) · Khớp (trần khi gốc bị thay; gốc bỏ dòng ⇒ 0) · cần test (trần khi QĐ giao NV bị thay) | — | sửa (chung chỗ R01) | có thể sửa nguồn `TRANSFER_QUOTA_QTY` | Trung bình |
| R02 QĐ giao NV ĐCNB ≤ dòng Đến | **Lệch một phần** (ca căn cứ QĐ ĐCNB Chi cục) | — | sửa | — | Thấp |
| R03a chặn trùng vị trí chồng nhau | **Lệch** | — | sửa | đối chiếu luật | Trung bình |
| R03b Ngăn/Lô theo từng dòng (form, bản in, BC KK) | **Chưa có** | sửa | sửa | sửa | Cao |
| R03c dòng hàng thừa bắt buộc Ngăn/Lô | **Chưa có** | sửa | sửa | sửa | Trung bình (đi cùng R03b) |
| T01 chỉ người ký được gán nhận TB/Việc của tôi | **Khớp** | — | — | — | — |

## Các mục phải sửa

### R01 — Lệch (`qd-nhap-hang.md:194`)
- Code: `DocImportQuotaService.shortfalls` (`:152-173`) lấy chỉ tiêu từ **QĐ cấp trên** (`parentDecisions`, `:165`) trước, chỉ khi rỗng mới lấy chính QĐ đầu nhánh (`:167`). `addQuota` (`:260-274`) chỉ cộng các lưới có trong `quota-grid-keys`.
- DEV: QĐ giao NV (QDNH, lưới `WH_ASSIGN`) mang `BRANCH_KEY = <id văn bản gốc>:<Chi cục>` (vd 37675 → `37570:90055`, gốc là QĐ điều chuyển giữa các Chi cục). `AP_DOMAIN DOC_EXECUTION_CONFIG / quota-grid-keys` = `ALLOCATION,TRANSFER_ALLOCATION,INTERNAL_TRANSFER,OTHER_IMPORT,CV_ALLOCATION,ADJUST_ALLOCATION` — **không có `WH_ASSIGN`**.
- Hệ quả: nhánh ĐCNB lấy chỉ tiêu = dòng Đến của văn bản gốc (QĐ điều chuyển giữa các Chi cục / QĐ ĐCNB Chi cục), không phải tổng Số lượng theo Tên hàng của QĐ giao NV, ở **cả hai ca**; nhánh fallback `:167` cũng rỗng vì `WH_ASSIGN` không nằm trong `quota-grid-keys`.
- BE: hình thức `NHAP_DCNB` / `NHAP_DCGCC` → bỏ qua `parentDecisions`, lấy chỉ tiêu từ QĐ giao NV **hiện hành** của nhánh (bản thay thế mới nhất của văn bản mở nhánh), đọc lưới `WH_ASSIGN` (điểm kho → Chi cục qua `rowBranch`). Giữ nguyên các hình thức khác.
- DB/config: không thêm `WH_ASSIGN` vào `quota-grid-keys` dùng chung (sẽ đổi luôn fallback của các hình thức khác dùng QĐ giao NV); khai khóa riêng (vd `quota-grid-keys-dcnb=WH_ASSIGN`) hoặc để cứng trong nhánh ĐCNB.
- FE: không đổi. Test: 2 loại văn bản gốc × (có / không có QĐ giao NV thay thế).

### V84-R01 — ĐCNB khi văn bản gốc bị thay (`qd-nhap-hang.md:203`, mốc bbab43557)
BA: chỉ tiêu và trần số lượng theo **QĐ giao NV còn hiệu lực**, không đổi theo văn bản gốc mới; muốn đổi số thì lập QĐ giao NV thay thế (bị chặn vượt dòng Đến của văn bản gốc mới — mục 5b); văn bản gốc mới **bỏ dòng** Chi cục ⇒ vẫn chỉ tiêu 0, chặn Lệnh / Phiếu.
- **Chỉ tiêu Kết thúc — Lệch.** `parentDecisions` (`DocImportQuotaService.java:245-254`) đi theo `replacement.effectiveId` + `newestVersionWithBranch` của **văn bản gốc** ⇒ gốc bị thay thì chỉ tiêu nhảy theo dòng Đến của gốc mới. Sửa **chung chỗ với R01**: nhánh ĐCNB chỉ đọc QĐ giao NV hiện hành, không đi `parentDecisions`.
- **Gốc bỏ dòng ⇒ 0 — Khớp.** `shortfalls` kiểm `zeroQuota.isZeroQuotaBranch(head)` trước (`:161`); `DocZeroQuotaBranch.isZeroQuotaBranch` (`:97-115`) đọc `BRANCH_KEY` của QĐ giao NV = `<id gốc>:<Chi cục>` ⇒ `isZero(gốc, Chi cục)` (`:74-94`) xét bản thay thế Đã duyệt mới nhất của gốc không còn Chi cục ⇒ chỉ tiêu 0 + chặn Lệnh / Phiếu theo `ZERO_QUOTA_BRANCH_LOCK`. Khi sửa R01 phải giữ thứ tự: kiểm zero-quota **trước** khi lấy chỉ tiêu từ QĐ giao NV.
- **Trần Lệnh / Phiếu khi gốc bị thay — Khớp.** DEV `DOC_FIELD_RULE` LNK `DOC_QTY` / PNK `ACTUAL_QTY` `SUM_SCOPED` `NH_TRANSFER_SITE_KEY;GOODS_ID;TuChoi` (APPLY_WHEN `METHOD IN ('NHAP_DCNB','NHAP_DCGCC')`), cột giới hạn `TRANSFER_QUOTA_QTY` (lưới GOODS của LNK) nguồn SQL ưu tiên `h.DOC_NO = :DECISION_NO` (= số QĐ giao NV của Lệnh), lưới `INTERNAL_TRANSFER`/`WH_ASSIGN`, dòng không phải Đi ⇒ không phụ thuộc văn bản gốc.
- **Trần khi QĐ giao NV bị thay — cần test (chưa kiểm chứng).** Cùng câu SQL loại QĐ đã có bản thay thế Đã duyệt (`NOT EXISTS … REPLACED_DOC_NO`); Lệnh / Phiếu vẫn mang `DECISION_NO` = số QĐ giao NV cũ ⇒ không còn dòng ưu tiên 1, có thể rơi về giới hạn rỗng. Test: lập QĐ giao NV thay thế, lập Lệnh mới trên nhánh. Nếu lỗi ⇒ DB: sửa nguồn `TRANSFER_QUOTA_QTY` đi theo chuỗi `REPLACED_DOC_NO` tới bản hiện hành (áp cả LNK, PNK).
- Chặn QĐ giao NV thay thế vượt dòng Đến của gốc mới: thuộc R02 (`DocBasisQuantityValidator`), so theo số căn cứ người dùng chọn trên QĐ thay thế.
- FE: không đổi.

### R03a — Lệch (`chi-cuc-bb-kk.md:84`)
- Code: `DocStocktakeUniqueGuard.requireOnePerWarehouse` (`:29-46`) gọi `DocAttrRepository.findDocNosByDecisionAndWarehouse` (`:78`) so **bằng nhau** `WAREHOUSE_ID`, không xét cha/con. DEV còn luật `DOC_FIELD_RULE` UNIQUE_SCOPED trên `WAREHOUSE_ID` (tham số `DECISION_NO`) cho BBKK, BCKK_KCL — cũng so bằng nhau.
- Lệch thêm về trạng thái: `BLOCKING_STATUSES` (`:21-22`) chỉ gồm Đã duyệt + Chờ duyệt, javadoc `:14` ghi "Dự thảo không tính"; BA (`chi-cuc-bb-kk.md:84`) chỉ loại Từ chối / Đã hủy ⇒ BB **Dự thảo** cũng phải chặn.
- BE: chặn mọi trạng thái trừ Từ chối / Đã hủy; tìm BB cùng QĐ có vị trí là tổ tiên **hoặc** hậu duệ của vị trí đang lưu (cây `WAREHOUSE`, CONNECT BY như SQL nguồn lưới; nhớ bọc `runUnscoped`, CONNECT BY không được inspector chèn tự động). Giữ key `businessMinutes.validation.stocktake.warehouseTaken` (`messages_vi.properties:138`), chỉnh câu cho ca chồng nhau.
- DB: không thêm cấu hình; đối chiếu luật UNIQUE_SCOPED để không báo lỗi hai lần / lệch câu.
- FE: không đổi (lỗi trả khi Lưu).
- Test: Nhà kho chặn ngăn/lô con và ngược lại; bỏ qua BB Từ chối / Đã hủy.

### R03b — Chưa có (`chi-cuc-bb-kk.md:109`, `chi-cuc-bc-kk-de-xuat.md:70`, `chi-cuc-bc-kk-khong-cl.md:70`)
- DEV: lưới `STOCKTAKE_RESULT` của BBKK **không có cột Ngăn/Lô** (chỉ STOCKTAKE_ITEM_KEY, GOODS_NAME, UOM, UNIT_PRICE, BOOK_QTY, ACTUAL_QTY, DIFFERENCE_QTY, GOODS_ID, NH_SOURCE_ROW). SOURCE_REF nạp lưới gộp `GROUP BY hàng × đơn giá` trên cả cây con của vị trí → mất ngăn/lô theo dòng.
- LEAD chốt theo md: `chi-cuc-bb-kk.md:109` ghi "mỗi dòng ghi ngăn/lô con tương ứng" ⇒ một hàng × đơn giá nằm ở nhiều ngăn/lô thì tách mỗi ngăn/lô một dòng (form, bản in, BC KK).
- BCKK_KCL / BCKK_DXXL đã có cột `LOT_NAME` "Ngăn/Lô", nhưng BBKK nguồn không có ngăn/lô theo dòng để đổ sang.
- DB/config: thêm cột Ngăn/Lô (id + tên) vào lưới BBKK; sửa SOURCE_REF nạp theo **hàng × đơn giá × ngăn/lô**; sửa nguồn cột `LOT_NAME` của 2 BC KK lấy theo dòng BBKK.
- BE: luật kết luận / số liệu đổ BC KK, bản in BBKK (cột Ngăn/Lô ngay sau TT, mỗi dòng ghi ngăn/lô con).
- FE: hiển thị cột Ngăn/Lô trên lưới BBKK (theo cấu hình động; kiểm lại nếu có code riêng màn kiểm kê).

### R03c — Chưa có (`chi-cuc-bb-kk.md:69`)
- Không có cột Ngăn/Lô nên không thể bắt buộc chọn; luật "lô đang có hàng / lô trống" hiện xét theo vị trí ở đầu form.
- DB/config: cột Ngăn/Lô của dòng thêm là SELECT, nguồn = ngăn/lô con trong vị trí đã chọn, bắt buộc với dòng hàng thừa.
- BE: kiểm bắt buộc + ngăn/lô thuộc cây vị trí khi Lưu; áp luật lô có hàng/lô trống theo ngăn/lô của dòng.
- FE: lọc danh sách Tên hàng theo ngăn/lô của dòng.

### R02 — Lệch một phần (`quan-ly-van-ban.md` mục 5b)
- Code: `DocBasisQuantityValidator.validate/check/checkGroup` (`:44-134`) áp cho mọi loại văn bản QLVB nhập (`DocBasisQuantitySource.docTypes()` = DOC_TYPE_CODES + AP_DOMAIN `VB_PHAN_LOAI_NHAP`); văn bản nhập so với dòng **Đến** của căn cứ (`parentTransfer`, `:152-157`); vượt thì `ValidationException` (chặn lưu).
- Ca căn cứ QĐ điều chuyển giữa các Chi cục: so theo phạm vi Chi cục của dòng Đến (`checkGroup` `:117-126`) → khớp "dòng Đến của Chi cục ban hành".
- Ca căn cứ QĐ ĐCNB Chi cục: BA lấy **tổng các dòng Đến**, nhưng `checkGroup` còn so từng điểm kho của dòng căn cứ (`:119-126`) → chặt hơn BA (QĐ giao NV phân bổ khác điểm kho so với căn cứ sẽ bị chặn dù tổng không vượt).
- LEAD chốt theo md: mục 5b ghi rõ "QĐ điều chuyển nội bộ Chi cục: tổng các dòng Đến" ⇒ so tổng theo Tên hàng, bỏ so theo từng điểm kho.
- BE: với QĐ giao NV hình thức ĐCNB căn cứ QĐ ĐCNB Chi cục, chỉ so tổng theo Tên hàng (bỏ so theo từng kho); giữ ca giữa các Chi cục.
- FE, DB: không đổi.
- (Phát hiện từ T-277, lead đã đối chiếu tệp:dòng.)

## Các mục khớp

- **T01** — Việc của tôi chỉ lấy task có `assignee = username` (`MyWorkServiceImpl.java:125`); thông báo gửi đúng `task.assignee()` của bước (`library/lib-approval/.../notify/SignRequestNotifier.java:87`, đổi người: `:95`). Đường đọc của Chi cục đi (`DocAssignedSignerAccess.originViewer`, `:153-163`) chỉ mở xem, không sinh việc/thông báo.
