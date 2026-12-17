# V84-test (T-295) — trần `TRANSFER_QUOTA_QTY` khi QĐ giao NV bị thay

Ngày 14/12/2026, DB DEV, chỉ đọc. **Kết luận: LỖI** — trần rỗng khi Lệnh/Phiếu còn mang số QĐ giao NV cũ đã bị thay.

## 1. Nguồn SQL (LNK id 32601, PNK id 34138, lưới GOODS, hai câu giống hệt nhau)
Ưu tiên P=1 khi `h.DOC_NO=:DECISION_NO`, P=2 khi lưới `WH_ASSIGN`, P=3 còn lại; lọc `h.DOC_NO=:DECISION_NO OR DECISION_NO(h)=:DECISION_NO`, loại dòng `DI`, kho thuộc chuỗi cha của `:WAREHOUSE_ID`, và `NOT EXISTS` bản thay thế Đã duyệt (`REPLACED_DOC_NO`).
Hệ quả: QĐ cũ A bị thay bởi B ⇒ A bị loại; B có `DOC_NO`≠A và `DECISION_NO`(B) = văn bản gốc (không phải A) ⇒ không dòng nào ⇒ rỗng.

## 2. Test trên dữ liệu thật
QĐ `QDNH/0167/2026` bị `QDNH/0172/2026` thay (cả hai Đã duyệt, WH_ASSIGN hàng 16, kho 9, SL 10). Chạy đúng câu nguồn, `METHOD=NHAP_DCNB`:
| `:DECISION_NO` | Trần |
|---|---|
| `QDNH/0167/2026` (cũ) | NULL ⇒ **lỗi** |
| `QDNH/0172/2026` (hiện hành) | 10 |
Bằng chứng thêm: `LNK/1863/2026/CC-HN` vẫn mang `DECISION_NO=QDNH/0167/2026`.
Lệnh/Phiếu MỚI lập sau khi chọn QĐ hiện hành thì đúng; lỗi ở Lệnh/Phiếu đã có (và Phiếu kế thừa `DECISION_NO` từ Lệnh).

## 3. Câu sửa (đã chạy thử SELECT đọc-only trên DEV: `:D='QDNH/0167/2026'` ⇒ 10)
Thay 2 chỗ `h.DOC_NO=:DECISION_NO` bằng
`h.DOC_NO IN (SELECT c.DOC_NO FROM DOC_HEADER c LEFT JOIN DOC_ATTR d ON d.DOC_HEADER_ID=c.DOC_HEADER_ID AND d.FIELD_KEY='REPLACED_DOC_NO' WHERE c.DOC_TYPE_CODE='QDNH' AND c.STATUS=1 START WITH c.DOC_NO=:DECISION_NO CONNECT BY NOCYCLE TO_CHAR(d.VALUE)=PRIOR c.DOC_NO)`.
Nhánh `TO_CHAR(b.VALUE)=:DECISION_NO` (văn bản gốc) giữ nguyên. Áp cả LNK và PNK.

Script (CHƯA CHẠY, chưa commit), trong `code/backend/config-engine-service/src/main/resources/db/`:
- `update-nhap-hang-261214-v84-quota-chuoi-thay-the.sql`
- `update-nhap-hang-261214-v84-quota-chuoi-thay-the-ROLLBACK.sql` (đảo đúng 2 phép thay; không lưu nguyên câu cũ vì chỉ REPLACE đoạn ngắn — câu cũ ở mục 1 vẫn còn nguyên khi đảo).
Sau khi chạy: `PUT /category/api/doc-type/refresh-cache`.

## 4. Chưa làm / hạn chế
- Chưa E2E FE :4400 + BE :8104 (không lập QĐ thay thế mới, không chụp ảnh), nên chưa kiểm "nhập vượt có bị chặn" qua giao diện. Luật SUM_SCOPED đọc cùng cột `TRANSFER_QUOTA_QTY` nên trần rỗng ⇒ [Inference] không chặn.
- Chưa kiểm PNK riêng; câu nguồn PNK giống hệt LNK (so trên DEV).
- SIT không kết nối được (timeout).
