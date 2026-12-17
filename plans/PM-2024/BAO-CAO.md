# BAO-CAO PM-2024 (T-229) — LNK/PNK: Đơn giá `1,000,000` khác Thành tiền `2.000.000`

Chỉ đọc: SELECT DEV + đọc mã. Không ghi DEV, không commit, không đổi Jira, không mật khẩu.

## 1. Thành tiền được định dạng ở FE (BE trả số thô)
BE/DB — DOC_TYPE_FIELD (SELECT DEV) LNK/PNK, GRID `GOODS`, FIELD `AMOUNT`, WIDGET=LABEL, READONLY_WHEN=ALWAYS:
- LNK: `SELECT ROUND(TO_NUMBER(:DOC_QTY)*TO_NUMBER(:UNIT_PRICE),0) VALUE, ROUND(...) LABEL FROM DUAL`
- PNK: giống, dùng `:ACTUAL_QTY`.
- LABEL là số thô, không có `TO_CHAR` ⇒ BE không định dạng. (code/backend không có định dạng Thành tiền riêng: cấu hình nằm ở DB.)

FE (`code/fe-angular/projects/dtnn/src/app/features/document-dynamic/`):
- `utils/document-number-display.util.ts:4-13` — `formatDocumentNumber` → `value.toLocaleString('vi-VN', …)` ⇒ `2.000.000` (không phụ thuộc DB/trình duyệt).
- `pages/dynamic-document-workspace/dynamic-document-workspace.component.ts:13441-13444` `formatNumber`; `:12893-12899` `formatColNumber` (năm giữ nguyên, còn lại định dạng VN).
- `…component.ts:10763-10776` hiển thị ô chọn trong lưới: cột số ⇒ nếu nhãn đã dạng VN (`isVnGroupedLabelOf`, `document-number-display.util.ts:22-28`) thì định dạng lại từ VALUE; ngược lại `formatColNumber(col, shown)`.

## 2. Nguyên nhân Đơn giá và so sánh sau sửa
- Nguyên nhân: nhãn ô chọn Đơn giá dựng `TO_CHAR(pr.PRC,'FM999G999G999G990')` KHÔNG có tham số NLS ⇒ dấu nhóm theo NLS phiên DB của ứng dụng ⇒ `1,000,000`. Nhánh `isVnGroupedLabelOf` không nhận được `1,000,000` nên nhãn giữ nguyên.
- Sửa (T-228, LINHDT102): `code/backend/config-engine-service/src/main/resources/db/update-nhap-hang-261211-don-gia-dau-cham.sql:11-25` (mã tệp `a2fe95e8e84c`; ROLLBACK `…-don-gia-dau-cham-ROLLBACK.sql` mã `250c0bbb853e`, lưu nguyên văn SOURCE_REF + UPDATED_BY/AT cũ — lead đã đối chiếu SHA256 4 ô khớp DEV) thêm `'NLS_NUMERIC_CHARACTERS='',.'''` làm tham số thứ 3 cho 4 ô: LNK UNIT_PRICE, LNK TRANSFER_PRICE, PNK UNIT_PRICE, PNK TRANSFER_PRICE (khoá theo DOC_TYPE_CODE+GRID_KEY+FIELD_KEY, chạy lại an toàn).
- Kiểm chứng của tôi (SELECT từ DUAL trên DEV, cùng hàm/định dạng): không NLS → `1,000,000` (theo phiên); có NLS → `1.000.000`; `…D999` có NLS với 2500.5 → `2.500,5`.
- Mẫu 8 ô đã chạy trên DEV (truongvt3: BBGN_X/LXK/PHH/PXK UNIT_PRICE + IMPORT_UNIT_PRICE) dùng đúng tham số NLS này.
- Kết luận: sau khi script chạy, nhãn Đơn giá = `1.000.000`, cùng dạng Thành tiền `2.000.000` (`.` nghìn, `,` thập phân); FE nhận đúng nhãn dạng VN nên không cần sửa FE.
- Kết quả chạy trọn câu nguồn cũ/mới bằng SELECT trên DEV (T-228, NLS phiên `.,`; LNK và PNK cho kết quả giống nhau):

| Ca | VALUE | LABEL cũ | LABEL mới |
|---|---|---|---|
| ĐCNB (PXK 10.000), `GOODS_ID=8` | 10000 | 10,000 | 10.000 |
| Đấu thầu `QA1122-NHAP-VT1-01/HĐMB`, `GOODS_ID=25` | 1500000 | 1,500,000 | 1.500.000 |

  Chạy lại: REPLACE lần 2 trên kết quả lần 1 cho `DBMS_LOB.COMPARE = 0` ở cả 4 ô.
- Cập nhật 11/12 15:50 (lead, SELECT DEV): script ĐÃ được @thuongtd6 chạy trên DEV lúc 15:09–15:10 (log `tools/dev-sql-runner/logs/2026-12-11T08-09-41-063Z-update-nhap-hang-261211-don-gia-dau-cham.sql.json`) và commit `76a5d76e0` (15:20) — không phải do team chạy/commit. Cả 4 ô UPDATED_BY = `nhap-hang-261211-don-gia-dau-cham`, SOURCE_REF có `NLS_NUMERIC_CHARACTERS`. Đối chứng cùng phiên: không NLS `10,000`, có NLS `1.500.000`. Giao diện chưa kiểm ⇒ hiển thị trên màn hình [chưa kiểm] (cần refresh-cache doc-type).
- (Trước khi chạy) DB là bản cũ, UPDATED_BY `nhap-hang-261211-lnk-dcnb-don-gia` / `nhap-hang-261210-pnk-dcnb-don-gia`. Mẫu thay trong script khớp với SOURCE_REF hiện tại của UNIT_PRICE (`…TO_CHAR(pr.PRC,'FM999G999G999G990') LABEL`), nên sẽ không rơi vào lỗi -20202.
- Lưu ý va chạm: hai tệp `update-nhap-hang-261210-pnk-dcnb-don-gia` / `261211-lnk-dcnb-don-gia` (T-138) đang được viết lại; nếu đổi cấu trúc câu nguồn Đơn giá thì phải chạy script đầu rồi mới tới script dấu chấm (hoặc kiểm lại mẫu TO_CHAR).

## 3. DOC_TYPE_FIELD còn `999G` mà CHƯA có NLS (SELECT DEV) — ngoài phạm vi, không sửa
Tổng 14 ô dùng `999G`: 8 có NLS, 6 thiếu.
| DOC_TYPE | GRID | FIELD | Ghi chú |
|---|---|---|---|
| LXK | GOODS | STOCK_QTY | `FM999G999G999G990D999`, UPDATED_BY `xh-fix-261117` — chiều Xuất, **còn dấu phẩy** |
| PXK | GOODS | STOCK_QTY | như trên — chiều Xuất, **còn dấu phẩy** |
| LNK | GOODS | UNIT_PRICE | thuộc T-228 |
| LNK | GOODS | TRANSFER_PRICE (ẩn) | thuộc T-228 |
| PNK | GOODS | UNIT_PRICE | thuộc T-228 |
| PNK | GOODS | TRANSFER_PRICE (ẩn) | thuộc T-228 |
Ngoài phạm vi (chỉ ghi nhận): LXK/PXK STOCK_QTY. Cách sửa tương tự (thêm NLS), làm trong việc riêng.

## AC
- AC-1/AC-2: xem T-228 (mục 2) — script + ROLLBACK có mã tệp, chạy thử `run-dev-sql.js` không `--execute` không lỗi; SELECT DEV ra LABEL dấu chấm, VALUE giữ nguyên.
- AC-3: Thành tiền do FE định dạng (`file:dòng` ở mục 1); Đơn giá sau sửa cùng dạng (SELECT câu nguồn mới trên DEV ra `1.500.000` / `10.000`; chưa kiểm giao diện); liệt kê LXK/PXK STOCK_QTY.
- AC-4: chỉ SELECT, không ghi DEV, không commit, không mật khẩu.
