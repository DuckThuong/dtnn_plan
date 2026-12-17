# T-446 / T-454 — So sánh cũ/mới 15 ô ĐCNB (DEV, chỉ đọc)

Chạy 17/12/2026 trên DEV 10.15.24.105 (`SET TRANSACTION READ ONLY`, không ghi). Không commit, không chạy script cấu hình.
Công cụ: `plans/T-446/so-sanh.cjs` (cũ/mới trên mọi chứng từ ĐCNB đang có), `ca2.cjs`, `ca3.cjs` (ca tái hiện). Log: `ss-full.txt`, `ss-rest.txt`, `ca2-ket-qua.txt`.
Câu cũ: `goc/<id>.sql` (lấy từ DEV bằng `lay-nguon.cjs`). Câu mới: `cau-moi.cjs` (`moi/<id>.sql`).
Lưu ý: chạy thẳng DB nên **không có luật phân quyền dòng** của hệ thống; `:CURRENT_USERNAME` = người lập chứng từ.

## 1. Cũ/mới trên mọi chứng từ ĐCNB (bằng chứng 1)

"ĐỔI" = bộ tham số của chứng từ mà kết quả mới ≠ cũ (cùng Số QĐ trên chứng từ). Yêu cầu của đề: 0.

| Ô | Loại | Số bộ | ĐỔI | Ghi chú |
|---|---|---|---|---|
| 34136 | PNK lượng | 74 | 0 | |
| 34103 | PNK kho | 74 | **1** | ct 894 |
| 34132 / 34133 / 34139 | PNK giá | 76/74/76 | 0 | |
| 32242 | LNK kho | 84 | 0 | |
| 32254 | LNK hàng | 88 | 0 | |
| 32260 / 32330 | LNK giá | 88/84 | 0 | |
| 32688 | BKCH kho | 50 | **1** | ct 887 |
| 32693 | BKCH giao | 50 | 0 | |
| 27675 | BBGN kho | 49 | 0 | |
| 27656 | BBGN giao | 49 | 0 | |
| 27693 / 27694 / 27705 | BBGN (*) | 55/55/46 | không đổi | câu mới = câu cũ (không lệch giữa số gốc và số nhánh) → bỏ, không cần sửa |
| 34469 | BBĐC kho | 50 | **1** | ct 936 |
| 34477 | BBĐC giao | 50 | 0 | |
| 34454 | BBĐC hàng | 52 | 0 | |
| 24067 | BCKQ kho | 60 | **2** | ct 1034, 1692 |
| 5484 | BBXNKL kho | 48 | **1** | ct 940 |
| 31596 | TBNH kho | 41 | 0 | |

**Kết luận: CHƯA đạt "0 dòng đổi" — 6 chứng từ / 5 ô kho đổi** (34103, 32688, 34469, 24067, 5484). Cả 6 cùng một QĐ: `E2E261013-DCNBLT-DCNB/QĐ-CCHN` (QĐ ĐCNB không có gốc phía trên, `R7` rỗng/không khớp điểm kho người lập):
- Cũ trả danh sách kho đầy đủ (vd 34103/32688: 2381 dòng; 34469/5484: 209 dòng; 24067: `9~Điểm kho Phúc Lý`), mới trả **0 dòng** → ô kho bị rỗng với chứng từ này. Đây là hồi quy cần LEAD/người viết câu mới xử lý (QĐ ĐCNB tự là gốc, người lập không có quyền kho thuộc Chi cục Đến nào → câu mới đang trả rỗng thay vì lùi về hành vi cũ).
- Các ô khác trên cùng QĐ này không đổi.

## 1b. Chứng từ có gốc khác số nhánh (tham khảo)

Các chứng từ mà Số QĐ gốc ≠ Số QĐ nhánh: đổi Số QĐ thành gốc, so cũ(gốc) với mới(gốc). Cột "mới lệch" = mới(gốc) ≠ cũ(nhánh) (ngầm hiểu là mục đích sửa, cần đúng):
- 34136, 34132, 34133, 34139, 34103, 27675, 31596: mới lệch **0**.
- 32242: 9/73 lệch; 32254: 2/76; 32260, 32330: 1; 27656: 3; 34477: 3; 32693: 3; 24067: 2; 5484: 1; 32688: 1; 34454: 1.
- Lệch **đáng ngờ** (mới(gốc) rỗng trong khi cũ(nhánh)/cũ(gốc) có giá trị): 32688 ct 1087 và 5484 ct 1103 (nhánh DCGCC MUOI: mới-gốc 0 dòng; cũ 2381/209), 32242 ct 1554, 1633 (mới-gốc 0 dòng), 24067 (mới-gốc trả `92268~…` giống cũ-gốc, nhưng khác nhánh `9~Điểm kho Phúc Lý` — đúng ý đổi gốc cây). Cần LEAD xem trường hợp mới-gốc = 0 dòng.
- Lệch đúng ý (nhánh rỗng → gốc có dữ liệu): 27656 (ct 16816, 18383, 19887: `10~DK-HN-02 - Điểm kho Đông Anh`), 34477 (ct 16817, 18379, 19889), 32693 (ct 19616, 19655: 19 người giao).
- 32260/32330 ct 22133 (918→103): giá nhánh có `10000`, mới-gốc rỗng (xem mục 2.2, đây là QĐ khác 245→1947).
- 34454 ct 1010 (T100-33→70): nhánh có hàng `46~Gạo…`, mới-gốc rỗng.

## 2. Ca tái hiện nhánh mới (bằng chứng 2)

| Ca | Ô | Cũ | Mới | Kết quả |
|---|---|---|---|---|
| 315/QĐ-DTNN, kho 100016, hàng 1515 | PNK 34136 (lượng) | 1000 | **300** | ĐẠT |
| 245 → 1947 (gốc `QDNH/1947/2026/KV1`), hàng 1515 | LNK 32260 / 32330 | rỗng | **3000** (`3000~3.000~1`) | ĐẠT |
| | PNK 34133 / 34139 | rỗng | **3000** | ĐẠT |
| | PNK 34132 (tên hàng) | rỗng | `1515~Muối ăn` | ĐẠT |
| 918 → 103 (gốc `103/QĐ-CUC-TEST`) | BKCH 32693 (người giao) | 0 (số gốc), 19 (số nhánh) | **19** người giao (khi truyền số gốc) | ĐẠT |
| Kho chưa được giao | kho 34103 / 32242 theo 315 | — | giữ 3 điểm kho được giao (100001, 100016, 100030 + con) | **CHƯA CHỨNG MINH ĐƯỢC** |

- Hàng 1503/1502 với 245→1947: không có giá (đúng: QĐ chỉ có hàng 1515).
- Ca "kho chưa được giao": Chi cục DTNN KV II (90070) chỉ có đúng 3 điểm kho, cả 3 đều được 315 giao, nên không có kho "chưa giao" để thử. Với 245/1947 và 918/103 thử ô kho (34103, 32242) trả 0 dòng cho `admin_dtnn`/`thuong_test` ở cả cũ lẫn mới. **Cần dữ liệu có Chi cục nhiều điểm kho mà QĐ chỉ giao một phần**, hoặc LEAD chỉ định ca.

## 3. Thời gian cũ/mới ở ô kho (bằng chứng 3) — trung bình / tối đa mới (ms)

Lần chạy `ss-full.txt` (đầy đủ), cũ → mới (trung bình), max mới:

| Ô | cũ | mới | max mới |
|---|---|---|---|
| 5484 | 52 | 83 | 307 |
| 24067 | 16 | 48 | 720 |
| 27675 | 86 | 181 | 4497 |
| 31596 | 2 | 20 | 89 |
| 32242 | 44 | 72 | 223 |
| 32688 | 124 | 160 | 1023 |
| 34103 | 125 | 182 | 3250 |
| 34469 | 55 | 76 | 187 (lần 2) |

Lần 2 (`so-sanh.cjs`, cùng dữ liệu): 27675 max 1122 ms, 34103 max 629 ms, 24067 max 651 ms. Chậm nhất là ô gốc-cây 27675/34103 (vài giây ở lần có cache lạnh). Ô lượng/giá: 32260 cũ 22 → mới 231 ms (max 1538 ms), 32330 22 → 199, 34132 127 → 258, 34139 38 → 259 (max 1370). Thời gian dao động theo cache DB; mới chậm hơn cũ khoảng 1.5–10 lần ở ô giá nhưng vẫn dưới 2 s trung bình.

## 4. Chưa làm / cần LEAD

- Test script, đọc xml (bằng chứng 4) — không thuộc T-454.
- Chưa có mã dry-run/ROLLBACK 5579 (AC-4) — phần của việc khác (T-446 gốc).
- **Việc cần LEAD quyết trước khi áp**: (a) 6 chứng từ ĐỔI ở QĐ `E2E261013-DCNBLT-DCNB/QĐ-CCHN` (mới rỗng); (b) mới-gốc rỗng ở 32688 ct 1087, 5484 ct 1103, 32242 ct 1554/1633/…; (c) ca "kho chưa giao".
