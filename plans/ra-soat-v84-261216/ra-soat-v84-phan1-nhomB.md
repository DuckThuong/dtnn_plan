# Rà phản hồi BA vòng 84 — phần 1b: nhóm hiển thị / danh mục (Q8, Q19, Q22b, B6) — T-380 (việc con của T-374)

> Chỉ đọc: không sửa `code/backend`, `code/fe-angular`, `docs/business`, DB. Mốc docs `business` nhánh main; code nhánh `thuongtd6/feat/update-qlnh` (backend HEAD `66efd7557`). DB = DEV `dtnn_business` (truy vấn SELECT 16/12/2026).
> Nguồn phản hồi: `docs/business/docs/nhap-hang/Q&A/ba-review-261215-1402-nhap-hang-phan-hoi-34-cau-vong-84.md` (đường dẫn gọn: `BA-84`). Câu gốc: `plan and other/qlnh-14-12-2026/qa-cau-hoi-261214.md`.
> Nhãn: [Đã xác minh] / [Suy luận] / [Chưa xác minh].
> Phạm vi: tiêu đề việc nêu 4 câu (Q8, Q19, Q22b, B6); AC-1 ghi "8 câu" là của việc cha T-374 — 4 câu còn lại (Q2, Q5, Q9, Q13) thuộc việc con kia, không có trong tệp này.

## 1. Bảng tổng hợp

| Câu | Docs (tệp:dòng) | Code / DB DEV | Đã có task / commit | Phân loại | Kết luận ngắn |
|---|---|---|---|---|---|
| Q8 | `phieu-nhap-kho.md:92, :210`; BA-84 dòng 26, 94 | In đã đúng; form + cấu hình DB còn ô Nợ/Có | D12 (A32, A33) chờ BA — nay BA đã chốt; chưa có commit | **Update** (DB + rà báo cáo) | Cập nhật D12 thành **V84-Q08**, đủ 12 mục (mục 3.1) |
| Q19 | `chi-cuc-bb-kk.md:69, :151`; BA-84 dòng 44 | Cấu hình DB + BE đã khớp docs (sửa 15/12) | D23; T-284/T-285 (V83-R03b); script `data-261215-bbkk-ngan-lo-theo-dong`; `1e14bb7a6`, `ccdce293f`, `a3e836bb9` | **Verify** | Không tạo task mới; còn E2E giao diện (mục 3.2) |
| Q22b | `the-lo-hang.md:48`; BA-84 dòng 47 | FE giữ `:` từ 13/11; BE còn lệch ở phần mô tả (Q22a) | D31 (chờ BA Q22) | **Verify** (b) + **Update** (phần mô tả, lệch cùng dòng) | Cập nhật D31 thành **V84-Q22**, đủ 12 mục (mục 3.3) |
| B6 | `0-thiet-ke-tong-quan.md:371` (BA-84 ghi :369, nay là dòng bảng 371); BA-84 dòng 55, 105 | Mốc = lúc giao task (`assignedAt`) | Không có task. Mốc "giao" là chủ ý của `a2facd563` (09/12) | **Bug** (code lệch docs, BA đã chốt) | Task mới **V84-B6**, đủ 12 mục (mục 3.4) |

---

## 2. Chi tiết từng câu

### Q8 — Nợ/Có của Phiếu nhập kho, phiếu cũ

**Docs**
- `nhap-hang/nhap-hang/quan-ly-nhap-kho/phieu-nhap-kho.md:92`: ô 11 "~~Nợ / Có~~" — **Đã bỏ**: "không còn ô nhập, không in" (BA chốt 11/12). Số thứ tự trường giữ nguyên.
- `phieu-nhap-kho.md:210`: bản in "không có Nợ / Có (đã bỏ trường) và không có dòng *Số hiệu tài khoản*".
- BA-84 dòng 26 và 94: mọi phiếu (kể cả 446 phiếu cũ) không hiện Nợ/Có khi Xem/In/báo cáo; dữ liệu cũ giữ trong DB, không sửa. Quyết định BA: "hiển thị Nợ/Có **theo mẫu in**; mẫu không có thì bỏ, kể cả phiếu cũ". Khác đề xuất dev ("phiếu cũ vẫn hiện").

**Code / DB DEV**
- [Đã xác minh] Mẫu in `category-service/src/main/resources/doc-templates/PNK-261211.docx` (`document.xml`): không có placeholder `${DEBIT_ACCOUNT}` / `${CREDIT_ACCOUNT}` (36 placeholder, không có tài khoản Nợ/Có). `DOC_TYPE.TEMPLATE_PATH` của PNK = `category/doc-templates/mauin-pnk-261211/pnk-261211.docx`. → **In** đã đúng cho mọi phiếu.
- [Đã xác minh] `DOC_TYPE_FIELD` 34100 (`DEBIT_ACCOUNT`) và 34101 (`CREDIT_ACCOUNT`) của PNK: `STATUS=1`, `VISIBLE_WHEN` null, khối `S01_INFO`, sửa lần cuối `admin_dtnn` 13/11. → form **Xem/Sửa/Tạo mới** vẫn hiện ô Nợ/Có (FE render theo cấu hình).
- [Đã xác minh] `DOC_TEMPLATE_FIELD` 14233/14234 (`${DEBIT_ACCOUNT}`, `${CREDIT_ACCOUNT}`) còn `STATUS=1` nhưng mẫu docx không dùng → vô hại, có thể tắt cho gọn.
- [Đã xác minh] Luật REGEX `^[0-9]*$` cho 2 ô: `config-engine-service/src/main/resources/db/update-nhap-hang-261122b-pnk-no-co-chi-so.sql` (commit `afc92b73d`); `DOC_FIELD_RULE` còn hiệu lực.
- [Đã xác minh] `DOC_ATTR` có 4255 dòng Nợ/Có có giá trị trên 2128 chứng từ (mọi loại chứng từ; Nợ/Có là khóa trường dùng chung). Số PNK cụ thể: 446 theo LEAD kiểm 14/12 (`plans/ra-soat-docs-261214/F-bo-sung-ae442e800-nhap.md:34`, kèm 1227 PXK + 54 PHH không liên quan). Tôi không tái kiểm số 446 vì truy vấn nối loại chứng từ lỗi cột; [Chưa xác minh] lại số này.
- [Đã xác minh] Không có code BE/FE đọc `DEBIT_ACCOUNT`/`CREDIT_ACCOUNT` ngoài script trên và test; chưa thấy báo cáo/Excel nào xuất Nợ/Có trong `config-engine-service` (grep `DEBIT|CREDIT`). [Chưa xác minh] Báo cáo Jasper (`report-service`, bảng `REPORT_CONFIG`) có cột Nợ/Có hay không — cần SELECT nguồn dữ liệu báo cáo.

**Đã có task/commit:** D12 (A32, A33) tại `task-ton-dong-261214.md:122`, "chờ BA Q8 (+B11)". `phan-2a-pnk.md:158` (T4) đề xuất STATUS=0 + giữ rule. Chưa có script. Commit `a9ff586a8` (bỏ Nợ/Có khỏi bản in) không có trong repo backend hiện tại (`git show` báo không tồn tại) — nhưng kết quả (mẫu docx không còn Nợ/Có) đã thấy ở `PNK-261211.docx`.

**Root cause:** bỏ Nợ/Có mới làm ở mẫu in; cấu hình trường trên DEV chưa tắt.
**Phân loại:** Update (DB cấu hình) + rà báo cáo.

### Q19 — Lô trống: dòng hàng thừa chọn từ Danh mục đầy đủ

**Docs**
- `nhap-hang/nhap-hang/quyet-dinh/chi-cuc-bb-kk.md:69`: dòng thêm — "TÊN HÀNG chọn từ Danh mục chi tiết hàng"; "lô đang có hàng thì chỉ cho thêm đúng mặt hàng đó, lô trống thì chọn từ Danh mục" (vòng 76 R08); lô có hàng mà mặt hàng ngoài bảng QĐ: không nạp nhưng vẫn thêm dòng thừa đúng mặt hàng của lô (vòng 79 R03). Bộ lọc theo QĐ chỉ áp hàng tự nạp.
- `chi-cuc-bb-kk.md:151`: nhắc lại vòng 76 R08 + 79 R03.
- BA-84 dòng 44: ràng buộc duy nhất của lô trống = loại hàng của nhánh.

**Code / DB DEV**
- [Đã xác minh] DB DEV `DOC_TYPE_FIELD` 23797 (`STOCKTAKE_ITEM_KEY`, lưới `STOCKTAKE_RESULT`, `SOURCE_KIND=SQL`), sửa 15/12 13:23 bởi `bbkk-ngan-lo-dong-261215`. Nhánh dòng thêm tay (`NVL(:NH_SOURCE_ROW,'0')<>'1'`): lấy `GOODS` lá (`NOT EXISTS` con `STATUS=1`), lọc `CATEGORY_CODES` (loại hàng nhánh), và `(NOT EXISTS (SELECT 1 FROM r) OR g.GOODS_ID IN (SELECT G FROM r))` với `r` = mặt hàng đang có tại `ROW_LOT_ID`. Lô trống ⇒ `r` rỗng ⇒ **mọi mặt hàng lá của loại hàng**, không lọc theo bảng QĐ. Khớp docs.
- [Đã xác minh] BE `DocStocktakeRowLotGuard.java:99-110`: lô có hàng thì dòng thêm phải đúng mặt hàng của lô; `lotGoods.isEmpty()` ⇒ không ràng buộc (javadoc `:68-69`: "lô trống thì chọn từ Danh mục — không ràng buộc"). Khớp docs.
- [Đã xác minh] FE `stocktake-row-lot.util.ts:9-47`: chỉ kiểm bắt buộc Ngăn/Lô cho dòng thêm; không chặn mặt hàng theo QĐ.

**Đã có task/commit:** D23 (`task-ton-dong-261214.md:129`, "BBKK dòng hàng thừa đúng mặt hàng của lô", chờ BA Q19); T-284 (BE guard), T-285 (FE `ROW_LOT_ID`) = V83-R03b; backend `a3e836bb9`, `ccdce293f`, `1e14bb7a6` (script đã chạy DEV 15/12 13:23). Câu dev hỏi (14/12) có trước bản sửa 15/12.

**Root cause:** không còn — nguyên nhân cũ là ô Tên hàng chưa lọc theo `ROW_LOT_ID`, đã thay bằng script 15/12.
**Phân loại:** Verify (BA-84 ghi "Dev sai" theo trạng thái trước 15/12; code/DB hiện tại đã khớp).
**Kết luận:** không tạo task. Còn lại: E2E giao diện (tạo BBKK, chọn lô trống ⇒ ô Tên hàng liệt kê hàng ngoài QĐ; lô có hàng ⇒ chỉ đúng mặt hàng) — gắn vào D23 chứ không lập mới. [Chưa xác minh] E2E giao diện.

### Q22b — Dấu `:` trong "Loại {mặt hàng}:" (kèm Q22a vì cùng dòng docs)

**Docs**
- `nhap-hang/luu-kho/the-lo-hang.md:48`: dòng in "Loại {mặt hàng}: {mô tả quy cách}"; nguồn = trường *Mô tả chi tiết* của mặt hàng, **chỉ xét lá**, lá trống mô tả thì "bản in chỉ ghi "Loại {mặt hàng}"", không kế thừa mô tả của cha (BA 15/12).
- BA-84 dòng 47: câu "không có dấu `:`" **sai**, prototype luôn in `:` (`shared/the-lo-hang-common.js` dòng 92 theo `the-lo-hang.md:48`); chỉ phần mô tả rỗng. Dòng 101: Q22a chốt lá trống để trống.

**Code**
- [Đã xác minh] FE `lot-card-print-dialog.component.html:33`: `<strong>Loại {{ goodsName }}:</strong> {{ sentence(goodsSpec) }}` — dấu `:` luôn in, mô tả rỗng thì để trống (`lot-card.util.ts:54-57`, `lotCardSentence`). Blame `d32d8ef1` (13/11). → **Q22b đã khớp**, không cần sửa FE.
- [Đã xác minh] BE `inventory-service/.../LotCardAssembler.java:235-236`: `description` rỗng ⇒ `goodsSpec = text(row[1])` = **tên hàng**. Javadoc `LotCardDto.java:37`: "trống thì tên hàng". Test `LotCardTest.java:136` chỉ kiểm trường hợp có mô tả. → lá trống mô tả vẫn in "Loại gạo: Gạo." thay vì "Loại gạo:" — **lệch docs `the-lo-hang.md:48`** (Q22a).
- [Chưa xác minh] Câu SQL `LotCardDetailRepository.java:49` có lấy đúng `GOODS` lá hay lấy mặt hàng cấp cha (nếu lô gắn mặt hàng cha); cần đọc thêm khi làm task.
- [Chưa xác minh] Dòng ghi chú "dấu `:` trong prototype": không đọc prototype (nằm ngoài docs/business đã mở); dựa theo trích dẫn của `the-lo-hang.md:48`.

**Đã có task/commit:** D31 (`task-ton-dong-261214.md:135`, "Thẻ lô in "Loại {mặt hàng}" khi mô tả trống", BE+FE, chờ BA Q22). Chưa có commit.
**Root cause:** BE đặt fallback tên hàng khi mô tả trống (quyết định cũ trước 15/12).
**Phân loại:** Q22b Verify (FE khớp); phần mô tả (Q22a) Update.

### B6 — "Ngày của việc" của Việc đang chờ duyệt

**Docs**
- `nhap-hang/0-thiet-ke-tong-quan.md:371`: nhóm *Việc đang chờ duyệt* — "Ngày của việc" = **Ngày gửi duyệt** (BA-84 ghi dòng 369 là số dòng cũ; dòng 369 nay là tiêu đề bảng). `:372`: *Việc đã thực hiện* = Ngày xử lý của tôi. `:374`: ô Từ ngày/Đến ngày lọc và Excel dùng "ngày của việc".
- `:364`: Đổi người ký lúc Chờ duyệt = thông báo người cũ hết, sinh cho người mới (không đổi ngày gửi duyệt).
- BA-84 dòng 55, 105: dev sửa code, bám docs; BA chốt ngày gửi duyệt.

**Code**
- [Đã xác minh] BE `MyWorkServiceImpl.java:133-139`: `assignedAt(t)` = `t.getAssignedAt()` (lúc giao task cho người đang giữ), lùi về `createTime`. Dùng ở `:143` (sắp xếp), `:162` (`actionAt`), `:101` (lọc theo ngày), `MyWorkExcelExporter.java:86` (cột Ngày). Đổi người ký ⇒ `assignedAt` đổi ⇒ ngày của việc đổi.
- [Đã xác minh] Chủ ý cũ: commit `a2facd563` (09/12) "moc giao viec theo luc giao cho nguoi dang giu" (bpm-service `TaskAssignmentTimes.java`), vì sau Đổi người ký thẻ hiện "giao 1 ngày trước" sai.
- [Đã xác minh] `DOC_HEADER` không có cột ngày gửi duyệt (cột liên quan: `APPROVED_DATE`, `EXT_APPROVAL_DATE`, `EXT_SEND_REF`…). `DOC_SIGNATURE` có `SIGNED_AT` (comment `MyWorkJdbcRepository.java:68`: Gửi duyệt ký luôn bước giao cho người gửi, tức người lập có dòng ký lúc gửi).
- [Suy luận] Nguồn "Ngày gửi duyệt" khả dĩ: (a) `SIGNED_AT` của dòng ký người lập ở vòng hiện hành; (b) giờ bắt đầu process instance Flowable của vòng hiện hành. Chưa xác minh cả hai trên DEV; gửi lại sau Từ chối phải lấy vòng mới.
- FE: `my-work.dto.ts:31` `actionAt`; `my-work-task-item.component.ts:33` hiển thị `relativeTime(actionAt)`. [Chưa xác minh] nhãn hiển thị thẻ ("Giao … trước" theo comment BE `:134`) — docs không đặt tên nhãn ở thẻ.
- Test: `MyWorkServiceImplTest.java:130-132, 168` khẳng định actionAt = assignedAt (sẽ phải đổi).

**Đã có task/commit:** không có task cho B6 trong `task-ton-dong-261214.md` (tìm `B6`, "ngày của việc": không thấy). Commit `a2facd563` là hướng ngược lại.
**Root cause:** triển khai chọn "thời điểm giao" thay vì "Ngày gửi duyệt" theo docs.
**Phân loại:** Bug (code lệch docs, BA đã chốt 15/12 — BA-84 dòng 105).

---

## 3. Task đề xuất (12 mục)

### 3.1 V84-Q08 — Tắt ô Nợ/Có của PNK, phiếu cũ cũng không hiện (cập nhật D12, A32, A33)

1. **ID tạm:** V84-Q08 (thay D12 / A32 / A33).
2. **Nguồn:** BA-84 dòng 26 + 94; `phieu-nhap-kho.md:92, :210`; Q8 (`qa-cau-hoi-261214.md:17`); B11 (`plans/ra-soat-docs-261214/cau-hoi-BA-cho-QA-docs.md:24`).
3. **Mô tả:** Phiếu nhập kho: không hiện ô Nợ/Có ở form (tạo, sửa, xem) cho mọi phiếu kể cả phiếu cũ; Xem văn bản/In/báo cáo không hiện Nợ/Có; dữ liệu cũ giữ nguyên trong `DOC_ATTR`.
4. **Hiện trạng:** [Đã xác minh] FE: render theo cấu hình, không có code riêng. BE: không đọc Nợ/Có ngoài luật REGEX. DB DEV: `DOC_TYPE_FIELD` 34100/34101 `STATUS=1`; `DOC_TEMPLATE_FIELD` 14233/14234 `STATUS=1`; mẫu docx `PNK-261211` không có Nợ/Có.
5. **Mong đợi:** Form PNK không có ô Nợ/Có; In đúng mẫu C20a-HD; không có báo cáo/Excel PNK hiện Nợ/Có; 446 PNK cũ vẫn còn dữ liệu trong DB.
6. **Phạm vi:** DB (cấu hình) chính; FE/BE không đổi nếu FE bỏ qua trường `STATUS=0` đúng như thiết kế [Chưa xác minh]; API `PUT /category/api/doc-type/refresh-cache` sau khi chạy script.
7. **Root cause:** Mới bỏ ở mẫu in; cấu hình trường chưa tắt; chưa có quyết định cho phiếu cũ (nay BA đã chốt).
8. **Bước làm:** (1) SELECT kiểm báo cáo (`REPORT_CONFIG`/nguồn Jasper) và `DOC_TYPE_FIELD` có tham chiếu Nợ/Có; (2) script DML `UPDATE DOC_TYPE_FIELD SET STATUS=0` cho 34100/34101 (hoặc `VISIBLE_WHEN` luôn sai — chọn cách còn cho Xem phiếu cũ không lỗi), `DOC_TEMPLATE_FIELD` 14233/14234 `STATUS=0`; giữ `DOC_FIELD_RULE`; (3) kèm ROLLBACK; (4) refresh-cache; (5) thử Xem/Sửa/In 1 PNK cũ có Nợ/Có và 1 PNK mới.
9. **AC:** AC-1 form tạo mới PNK không có ô Nợ/Có. AC-2 mở PNK cũ có Nợ/Có: không hiện ô, không lỗi. AC-3 In/Xem văn bản không có Nợ/Có. AC-4 `DOC_ATTR` còn nguyên số dòng Nợ/Có trước/sau. AC-5 PXK, PHH không đổi.
10. **Test:** E2E giao diện trên DEV (tạo, xem, in PNK cũ/mới); SELECT `DOC_ATTR` trước/sau; regression: Lưu PNK không bị REGEX báo lỗi (rỗng hợp lệ), Gửi duyệt PNK, in PNK 36176-nhóm mẫu in.
11. **Ưu tiên + phụ thuộc:** Trung bình. Không phụ thuộc BA (đã chốt). Chạy script DEV do LEAD.
12. **Cần xác nhận:** (a) FE xử lý thế nào khi trường `STATUS=0` mà `DOC_ATTR` còn giá trị — [Chưa xác minh]; (b) có báo cáo Jasper nào hiển thị Nợ/Có (BA-84: "mẫu còn trường thì giữ"); (c) BA xác nhận lại chính sách phiếu cũ — BA-84 dòng 26 đánh ⚠️, dòng 94 đã chốt, nên coi là đã chốt.

### 3.2 Q19 — không tạo task mới (D23 + V83-R03b đã làm; chỉ còn Verify)

Ghi chú gắn vào D23: E2E giao diện lô trống / lô có hàng / hàng ngoài QĐ (xem Q19 ở mục 2). Mã: D23, T-284, T-285, commit `a3e836bb9`, `ccdce293f`, `1e14bb7a6`.

### 3.3 V84-Q22 — Thẻ lô: lá trống mô tả thì để trống, không lấy tên hàng (cập nhật D31)

1. **ID tạm:** V84-Q22 (thay D31).
2. **Nguồn:** BA-84 dòng 47 + 101; `the-lo-hang.md:48`; Q22 (`qa-cau-hoi-261214.md:38`).
3. **Mô tả:** Dòng "Loại {mặt hàng}: {mô tả quy cách}" của Thẻ lô: mô tả lấy từ *Mô tả chi tiết* của mặt hàng lá; lá trống thì để trống sau dấu `:` (vẫn in `:`); không lấy tên hàng, không kế thừa cha.
4. **Hiện trạng:** [Đã xác minh] FE `lot-card-print-dialog.component.html:33` đã đúng (`:` luôn in). BE `LotCardAssembler.java:236` lùi về tên hàng khi mô tả trống; `LotCardDto.java:37` ghi nhận hành vi này; `LotCardTest.java:136` chỉ test ca có mô tả.
5. **Mong đợi:** lá trống mô tả ⇒ in "Loại gạo:" (không có mô tả).
6. **Phạm vi:** BE (`LotCardAssembler`, `LotCardDto` javadoc, `LotCardTest`); FE không đổi; DB không đổi; API `/lot-card/print` và danh sách.
7. **Root cause:** fallback tên hàng viết trước khi BA chốt Q22a (15/12).
8. **Bước làm:** (1) bỏ fallback ở `applyGoodsRow` (`goodsSpec` = mô tả hoặc null/rỗng); (2) cập nhật javadoc DTO; (3) thêm test lá trống mô tả; (4) kiểm chắc `row` là mặt hàng lá (nếu lô gắn mặt hàng cha thì xử lý theo "chỉ xét lá" — cần xác nhận cách gắn).
9. **AC:** AC-1 mặt hàng lá có mô tả ⇒ "Loại X: mô tả." AC-2 lá trống ⇒ "Loại X:" không có tên hàng thừa. AC-3 FE vẫn in `:`. AC-4 không kế thừa mô tả cha.
10. **Test:** unit `LotCardTest` (tên chứa AC id); FE spec `lot-card-print-dialog` ca `goodsSpec` rỗng; E2E in thẻ lô 1 lô lá trống mô tả; regression: thẻ lô vật tư/thiết bị (`card.equipment`).
11. **Ưu tiên + phụ thuộc:** Thấp. Phụ thuộc: không (BA đã chốt Q22a).
12. **Cần xác nhận:** (a) [Chưa xác minh] `GOODS` trên thẻ là lá hay có thể là cha — cần SELECT DEV; (b) dấu chấm cuối: `lotCardSentence` thêm `.` khi mô tả không kết thúc bằng dấu câu — giữ.

### 3.4 V84-B6 — "Ngày của việc" của Việc đang chờ duyệt = Ngày gửi duyệt (mới)

1. **ID tạm:** V84-B6.
2. **Nguồn:** BA-84 dòng 55 + 105; `0-thiet-ke-tong-quan.md:371, :374`; B6 (`qa-cau-hoi-261214.md:46`).
3. **Mô tả:** Trong màn Việc của tôi, nhóm *Việc đang chờ duyệt*, ngày của việc (hiển thị, sắp xếp, lọc Từ/Đến ngày, cột Ngày trong Excel) = ngày gửi duyệt của chứng từ; không đổi khi Đổi người ký.
4. **Hiện trạng:** [Đã xác minh] BE `MyWorkServiceImpl.java:137-139` dùng `assignedAt` (lúc giao cho người đang giữ) ⇒ dùng ở sắp xếp `:143`, `actionAt` `:162`, lọc `:101`, Excel `MyWorkExcelExporter.java:86`. FE hiển thị `actionAt` qua `relativeTime` (`my-work-task-item.component.ts:33`). `DOC_HEADER` không có cột ngày gửi duyệt.
5. **Mong đợi:** Chứng từ gửi duyệt 10/12, đổi người ký 15/12 ⇒ việc của người mới vẫn ghi ngày 10/12 (vòng gửi hiện hành); gửi lại sau Từ chối ⇒ ngày mới.
6. **Phạm vi:** BE `config-engine-service` (MyWorkServiceImpl, MyWorkJdbcRepository nếu lấy từ `DOC_SIGNATURE`); FE chỉ đổi nhãn nếu có chữ "Giao … trước" [Chưa xác minh]; DB không đổi (hoặc đọc bảng có sẵn); API Việc của tôi + Excel.
7. **Root cause:** `a2facd563` (09/12) chọn mốc "giao" để sửa lỗi "giao 1 ngày trước" sau Đổi người ký; mốc này lệch docs.
8. **Bước làm:** (1) chốt nguồn Ngày gửi duyệt trên DEV: SELECT `DOC_SIGNATURE.SIGNED_AT` dòng người lập và start time process instance Flowable cho vài chứng từ Chờ duyệt đã Đổi người ký; (2) thêm vào `MyWorkItemDto` hoặc map theo `OwnerKey` trong `lookup`; (3) thay `assignedAt(t)` ở `:162`, sắp xếp `:143`, lọc; (4) giữ `assignedAt` cho nhãn "giao" nếu cần UI; (5) sửa test.
9. **AC:** AC-1 sau Đổi người ký ngày của việc không đổi. AC-2 lọc Từ/Đến ngày theo ngày gửi duyệt. AC-3 Excel cột Ngày = ngày gửi duyệt. AC-4 gửi lại sau Từ chối ⇒ ngày mới. AC-5 *Việc đã thực hiện* không đổi (ngày xử lý).
10. **Test:** unit `MyWorkServiceImplTest` (sửa `:130-132, :168`, thêm ca Đổi người ký); `MyWorkExcelExporter` test; E2E DEV: gửi duyệt, đổi người ký, kiểm ngày ở thẻ + Excel; regression: nhóm Được giao quyền Hủy, liên đơn vị.
11. **Ưu tiên + phụ thuộc:** Trung bình–Thấp. Phụ thuộc: chốt nguồn dữ liệu ở bước 1; có thể trùng vùng với nhóm sửa my-work khác — rà trước khi làm.
12. **Cần xác nhận:** (a) BA-84 dòng 55 còn nói "nếu muốn thời điểm giao thì sửa quy ước"; dòng 105 BA chốt Ngày gửi duyệt ⇒ coi là chốt, nhưng hỏi lại nếu người dùng vẫn cần biết "giao lúc nào" cho thẻ; (b) định nghĩa "ngày gửi duyệt" khi chứng từ gửi duyệt nhiều vòng; (c) số dòng docs đã lệch (369 → 371).

---

## 4. Việc tiếp theo cho người duyệt

- D12 → thay bằng V84-Q08; D31 → thay bằng V84-Q22; D23 giữ, thêm E2E; V84-B6 là task mới.
- Điểm tôi chưa xác minh: số 446 PNK, báo cáo Jasper có Nợ/Có, hành vi FE với trường `STATUS=0`, nguồn Ngày gửi duyệt, E2E giao diện Q19.

## 5. Bổ sung Q8 — kiểm từng mẫu in có trường Nợ/Có (theo quyết định BA dòng 94)

[Đã xác minh] DB DEV, SELECT 16/12:
- `DOC_TYPE_FIELD` có `DEBIT_ACCOUNT`/`CREDIT_ACCOUNT` (STATUS=1) ở: PHH, PNK, PNK-2, PXK, TEST9981, TEST_PNK.
- `DOC_TEMPLATE_FIELD` ánh xạ `${DEBIT_ACCOUNT}`/`${CREDIT_ACCOUNT}` (STATUS=1) ở: PHH, PNK, PXK, TEST9981.
- PNK: mẫu docx thực tế `PNK-261211.docx` không dùng 2 placeholder này (nên bản in không có Nợ/Có); mẫu C20a-HD của PNK không có trường ⇒ bỏ theo BA.
- PXK, PHH: mẫu in còn trường Nợ/Có hay không [Chưa xác minh] (chưa mở docx của PXK/PHH); nếu mẫu còn thì theo BA "giữ", nên V84-Q08 CHỈ áp PNK, không đụng PXK/PHH.
- `PNK-2`, `TEST_PNK`, `TEST9981`: loại chứng từ thử/phụ, [Chưa xác minh] có dùng thật không; hỏi trước khi tắt.
