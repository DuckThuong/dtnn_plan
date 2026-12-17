# T-415 — D15 BBĐC: điều kiện lọc hàng SYNC_CONTRACT_GOODS ↔ GOODS

**TRẠNG THÁI: CHỜ SA** — LEAD chốt 17/12/2026 phương án (1): không viết script theo GOODS_CATEGORY_ID; câu hỏi nguồn ánh xạ đã chuyển SA. Chưa có script, chưa có commit, chưa có SHA12.

## Kết luận: AC-3 áp dụng — DỪNG
Không tìm được ánh xạ tin cậy `SYNC_CONTRACT_GOODS.GOODS_ID` ↔ `GOODS.GOODS_ID`.
Không viết script `update-nhap-hang-261217-d15-bbdc-loc-hang.sql` / `-ROLLBACK.sql`, không commit, không đổi dữ liệu DEV (chỉ SELECT).
AC-1, AC-2: chưa thực hiện vì AC-3 áp dụng. Cần SA chốt nguồn ánh xạ.

Nguồn điều tra: T-421 (THUONGTD9), LEAD đã chạy lại các SELECT dưới đây trên DEV ngày 17/12/2026.

## Bằng chứng (SELECT trên DEV)

### 1. Ba CONTRACT_GOODS_ID của 3 BBĐC
```sql
SELECT CONTRACT_GOODS_ID, GOODS_ID, GOODS_NAME, GOODS_CATEGORY_ID
FROM SYNC_CONTRACT_GOODS WHERE CONTRACT_GOODS_ID IN (4505, 9200000000000001, 400);
```
| CONTRACT_GOODS_ID | GOODS_ID | GOODS_NAME | CAT |
|---|---|---|---|
| 400 | 8 | Gạo tẻ | 77 |
| 4505 | 52 | Muoi Iot | 79 |
| 9200000000000001 | 29 | Phao áo cứu sinh | 33 |

Lưới PNK thật lưu GOODS 1503 "Gạo tẻ trắng các loại", 1515 "Muối ăn", 1505 "Phao áo cứu sinh".

### 2. Hai khoá khác không gian giá trị
```sql
SELECT (SELECT COUNT(*) FROM SYNC_CONTRACT_GOODS) total_sync,
       (SELECT COUNT(*) FROM SYNC_CONTRACT_GOODS s WHERE EXISTS (SELECT 1 FROM GOODS g WHERE g.GOODS_ID=s.GOODS_ID)) matched,
       (SELECT COUNT(*) FROM GOODS) total_goods,
       (SELECT MIN(GOODS_ID)||'-'||MAX(GOODS_ID) FROM GOODS) goods_range FROM DUAL;
```
→ 2277 / **1** / 57 / 1502-1558.

### 3. Mã hàng nguồn không ổn định
```sql
SELECT GOODS_ID, GOODS_CATEGORY_ID, GOODS_NAME, COUNT(*) FROM SYNC_CONTRACT_GOODS
WHERE GOODS_ID IN (8,52) GROUP BY GOODS_ID, GOODS_CATEGORY_ID, GOODS_NAME;
```
- GOODS_ID 8: cat 77 "Gạo tẻ…" (312 dòng) **và** cat 33 "Bè cứu sinh nhẹ" (1 dòng).
- GOODS_ID 52 "Muoi Iot": cat 79 (107), cat NULL (60), cat 33 (1).

### 4. Nối theo GOODS_CATEGORY_ID chỉ là heuristic
```sql
SELECT GOODS_CATEGORY_ID, COUNT(*) FROM GOODS WHERE GOODS_CATEGORY_ID IN (33,77,79) GROUP BY GOODS_CATEGORY_ID;
```
→ cat 33: 22 mặt hàng, cat 77: 31 mặt hàng, cat 79: 1 mặt hàng.
Category là LOẠI hàng, không phải mặt hàng → nối theo cat sẽ gộp sai mặt hàng (vd Phao áo + Xuồng + Máy phát điện cùng cat 33).
T-421 chạy thử heuristic này, giới hạn tay đúng các PNK 37375+37511 / 21485+21579 / 6597, ra 9750/97500000, 154000/15400000, 10000/1000000 — khớp brief **chỉ khi giới hạn tay PNK**, nên không dùng làm SOURCE_REF.

### 5. Mã BE
- `SyncServiceImpl` chép `goodsId` từ API nguồn nguyên trạng, không có bước ánh xạ.
- Không có bảng/cột ánh xạ (`*GOODS*MAP*`, `SOURCE_GOODS`, `EXTERNAL_GOODS`: không có).
- Lưới PNK không có khoá dòng hợp đồng (chỉ GOODS_ID, GOODS_CODE, GOODS_NAME…).

## Câu hỏi cho SA
1. Nguồn chuẩn để ánh xạ mặt hàng hợp đồng đồng bộ (SYNC_CONTRACT_GOODS.GOODS_ID, mã hệ thống nguồn) sang danh mục GOODS nội bộ là gì? Cần bảng ánh xạ, hay sửa bước sync để ghi GOODS_ID nội bộ?
2. Hay lưới PNK phải lưu CONTRACT_GOODS_ID theo dòng để BBĐC lọc thẳng theo dòng hợp đồng?
3. Tạm thời có chấp nhận nối theo GOODS_CATEGORY_ID (rủi ro gộp sai mặt hàng cùng loại) không?
