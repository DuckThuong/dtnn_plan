# Việc A — script B1 (D56) + ROLLBACK + test

Mục tiêu: Số QĐ của chứng từ nhánh nhập ĐCNB nay là số QĐ gốc cây. ĐCNB giữa các Chi cục ⇒ gốc là QĐ cấp Cục, kind `QĐ điều chuyển giữa các Chi cục`. Ô Số QĐ của 5 loại chứng từ chưa liệt kê kind này; ô số lượng của BB đối chiếu chưa biết tìm QĐ giao NV từ số gốc cây.

## Tệp được tạo (chỉ những tệp này)

- `code/backend/config-engine-service/src/main/resources/db/update-nhap-hang-261217-d56-so-qd-goc-cay.sql`
- `code/backend/config-engine-service/src/main/resources/db/update-nhap-hang-261217-d56-so-qd-goc-cay-ROLLBACK.sql`
- `code/backend/config-engine-service/src/test/java/vn/gov/gdsr/speccore/configengine/service/impl/RootDecisionNoScriptTest.java`
- `plans/T-442/so-sanh-b1.cjs`, kết quả ghi `plans/T-442/so-sanh-b1.md`

## Mẫu để theo

- Script + ROLLBACK: `update-nhap-hang-261217-d48-tran-dcnb-theo-qd-giao-nv.sql` và bản `-ROLLBACK` (cùng thư mục).
- Test: `TransferQuotaAssignScriptTest.java`. So sánh chỉ đọc: `plans/T-445/so-sanh.cjs`.

## Phần 1 — 5 ô `DECISION_NO`

Lấy `SOURCE_REF` ĐANG nằm trong DEV (đọc bằng SELECT, không lấy từ tệp cũ).

| Ô | ID | Đoạn cũ (phải xuất hiện đúng 1 lần) | Đoạn mới |
|---|---|---|---|
| BKCH, BBGN, BBXNKL | 32677, 27659, 5477 | `IN(SELECT l.DOC_HEADER_ID FROM DOC_ATTR l WHERE l.FIELD_KEY='ISSUER_LEVEL' AND l.VALUE='4'))` | `IN(SELECT l.DOC_HEADER_ID FROM DOC_ATTR l WHERE l.FIELD_KEY='ISSUER_LEVEL' AND l.VALUE='4') OR k.VALUE='QĐ điều chuyển giữa các Chi cục' AND :METHOD IN ('NHAP_DCNB','NHAP_DCGCC'))` |
| TBNH, BCKQ | 31594, 5579 | `(k.VALUE IN ('QĐ kiểm kê định kỳ/đột xuất','QĐ kiểm kê từ Cục','QĐ điều chuyển nội bộ Chi cục') AND` | `((k.VALUE IN ('QĐ kiểm kê định kỳ/đột xuất','QĐ kiểm kê từ Cục','QĐ điều chuyển nội bộ Chi cục') OR k.VALUE='QĐ điều chuyển giữa các Chi cục' AND :METHOD IN ('NHAP_DCNB','NHAP_DCGCC')) AND` |

`METHOD` đã có trong `DEPENDS_ON` của cả 5 ô. Phải đặt trong ngoặc như trên để không làm lỏng điều kiện khác. Không sửa phần `:DIRECTION='EXPORT'`.

## Phần 2 — BBDC 34462 `NH_SUM_RECONCILE_LINES_CONTRACT_QTY`

Căn cứ: `docs/business/docs/nhap-hang/nhap-hang/quan-ly-nhap-kho/bien-ban-doi-chieu.md`, dòng tả *Số lượng theo HĐ ký* (ngoại lệ Điều chuyển nội bộ, BA chốt vòng 82 R02): tổng các dòng điểm kho của QĐ giao NV thuộc điểm kho lập biên bản, theo tên hàng, nguồn là bảng của QĐ giao NV, cả hai ca.

Hiện tại: nhánh `:METHOD LIKE 'NHAP_DC%'` chỉ tìm `h.DOC_NO=:DECISION_NO`. Số QĐ Cục không có lưới `INTERNAL_TRANSFER` / `WH_ASSIGN` nên ra rỗng.

Sửa: chỉ nhánh `NHAP_DC%`, tìm QĐ theo bậc 1–4 của D48 (hằng `c_to`): QĐ giao NV có số đang chọn → QĐ giao NV của nhánh (căn cứ, hoặc cùng `BRANCH_KEY`) → dòng Đến của QĐ điều chuyển khi chưa có QĐ giao NV nào. Giới hạn trong Chi cục của `:WAREHOUSE_ID`. Giữ điều kiện tên hàng (theo `:CONTRACT_GOODS_ID`) và điểm kho (`t.SID`) đang có. Nhánh `NHAP_CLKK%` và nhánh hợp đồng giữ nguyên từng chữ.

## Yêu cầu chung của script

- `c_dry := 1` mặc định: chỉ in kết quả rồi ROLLBACK. `c_dry := 0` mới COMMIT.
- Nguồn hiện tại khác cả mẫu cũ lẫn mẫu mới ⇒ `ORA-20001`, không đổi gì (kể cả ô đã đổi trước đó trong khối). Chạy lại lần 2 ⇒ 0 dòng.
- ROLLBACK trả về đúng từng ký tự `SOURCE_REF` và `UPDATED_BY` cũ.
- Không sửa 31580, 31582, và 15 ô ở `plans/T-442/15-o.md` (nhóm 4 làm).

## CẤM

- **Không chạy script trên DEV**, kể cả dry-run (dry-run vẫn có câu UPDATE). Chỉ kiểm bằng SELECT.
- Không commit, không push, không stash, không `git restore`. Không đụng tệp khác trong `code/backend`.
- Không in hay ghi ra tệp mật khẩu / chuỗi kết nối.

## Bằng chứng phải có trong `so-sanh-b1.md`

1. 5 ô `DECISION_NO`: chạy SQL cũ và mới trên DEV với mọi `METHOD` đang dùng của chiều nhập, cộng `METHOD` rỗng và `DIRECTION='EXPORT'`. Ngoài hai METHOD ĐCNB: kết quả phải giống hệt (số dòng + nội dung). Với ĐCNB: chỉ được THÊM QĐ kind `QĐ điều chuyển giữa các Chi cục`, không mất dòng nào. Danh sách phải có 390/QĐ-CDTNN, 385/QĐ-DTNN, 315/QĐ-DTNN. (32677, 27659, 5477 có `EXISTS V_NH_LOCATION_SOURCE`: QĐ Cục chỉ có dòng Đi như 388/QĐ-CDTNN không hiện là đúng.)
2. 34462: với mọi BBDC ĐCNB đang có trên DEV (kho suy từ ô vị trí / lưới của biên bản): cột số lượng cũ, số lượng mới với số QĐ đang lưu, số lượng mới với số QĐ gốc cây. Dòng nào khác nhau thì liệt kê rõ và giải thích, không tự kết luận là đúng.
3. Kết quả test: số test, 0 lỗi, đọc từ tệp xml.

Chạy test: `.\gradlew.bat :config-engine-service:test --tests "*RootDecisionNoScriptTest"`. Gặp `Unable to delete ... output.bin` thì đợi rồi chạy lại, không tắt tiến trình nào.
