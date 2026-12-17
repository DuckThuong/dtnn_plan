# T-371 / PM-2543 — Script dựng nền gốc SYNC trên DEV (CHƯA CHẠY)

Đích: DEV `dtnn_business` @ 10.15.24.105:1521/orcl. **Không chạy trên SIT.** Phải có anh OK mới chạy `01` và `99`.

| Tệp | Loại | Việc |
|---|---|---|
| `00-kiem-truoc.sql` | chỉ đọc | Số/id sắp tạo còn trống; QĐ Bộ 38050, kho 6/9, khuôn 38064 / HĐ 9500000000002006 vẫn còn |
| `01-insert-goc-sync.sql` | **GHI** | 1 QĐ gốc SYNC cấp Cục + 1 HĐ mua bán cho CC KV I; tự chặn nếu đã có; in id ra DBMS_OUTPUT |
| `02-kiem-sau.sql` | chỉ đọc | Đếm theo nhãn, lưới ALLOCATION, HĐ qua đúng câu `DocBranchContracts`, dòng hàng HĐ |
| `99-rollback.sql` | **GHI** | Xoá đúng các dòng `01` tạo (nhãn + số/id); dừng nếu còn chứng từ UI trỏ tới |
| `03-doi-goods.sql` | **GHI** | Đổi GOODS_ID 16 → `c_goods_new` (đầu tệp, 1537 \| 1519) ở DOC_GRID_ATTR 2655347 (QĐ 38204 ALLOCATION) + SYNC_CONTRACT_GOODS 3712 (GOODS_ID, GOODS_NAME lấy từ GOODS) |
| `04-kiem-doi-goods.sql` | chỉ đọc | Kiểm trước/sau 03 và 98: 2 dòng trên, JOIN GOODS, chứng từ con trỏ tới QĐ/HĐ |
| `98-rollback-doi-goods.sql` | **GHI** | Trả 2 dòng về 16 / 'Gạo Tẻ - Hạt ngắn', UPDATED_* về NULL; `c_goods_new` phải trùng lúc chạy 03 |

Thứ tự: `00` → (anh OK) `01` → `02` → chép id vào `plans/T-371/tao-moi.tsv` → làm tiếp bằng UI (QĐ giao NV CC KV I → Lệnh nhập kho).
Dọn: xoá chứng từ UI trước → (anh OK) `99` → `02` (kỳ vọng 0).

Đổi hàng (GOODS 16 không có trong bảng GOODS DEV ⇒ ô "Tên hàng" WH_ASSIGN rỗng): `04` → (anh OK, chốt 1537/1519) sửa `c_goods_new` → `03` → `04`.
Hoàn tác: `98` (cùng `c_goods_new`) → `04`; hoặc bỏ qua 98 nếu chạy `99`. 03/98 tự chặn nếu đã có chứng từ con trỏ tới QĐ 38204 / HĐ T371.
Lưu ý: 1537 GOODS_NAME = "Gạo trắng trong - Hạt ngắn", 1519 = "Gạo tẻ trắng" — đều khác chữ "Gạo Tẻ - Hạt ngắn" của SIT 31273; tên dòng hàng LNK sẽ theo GOODS DEV.

## Dữ liệu tạo

Nhãn chung: `CREATED_BY = 'thuongtd6-t371-pm2543-261216'`.

| Bảng | Id | Nội dung |
|---|---|---|
| DOC_HEADER | SEQ_DOC_HEADER (in ra) | `T371-PM2543-NH-LT-01/QĐ-CDTNN`, IMPORT, QDNH, SYNC, NHAP_DAU_THAU, DaDuyet, PROCESS_KEY NHAP_LTM_DTHAU, DECISION_NO = QĐ Bộ `TEST-NHKH-LT-01/QĐ-BTC` |
| DOC_ATTR | sequence ×12 | như khuôn 38064, đổi DOC_NO + ABSTRACT (khu vực I) |
| DOC_GRID_ATTR | sequence ×4 | ALLOCATION dòng 1: BRANCH_UNIT_ID 6 · GOODS_ID 16 · DOC_QTY 1000000 · UOM 5 |
| DOC_CROSS_REF | sequence ×1 | DECISION → 38050 |
| DOC_HEADER_WAREHOUSE | sequence ×1 | WAREHOUSE 6, SOURCE ALLOCATION.BRANCH_UNIT_ID |
| SYNC_CONTRACT | 9500000000003711 | `T371-PM2543-LT-01/HĐMB`, MUA_BAN, STATUS 1, DECISION_NO = số QĐ gốc trên |
| SYNC_CONTRACT_GOODS | 9500000000003712 | GOODS_ID 16 "Gạo Tẻ - Hạt ngắn", 500000 × 11312 = 5656000000, UOM 5 |
| SYNC_CONTRACT_SITE | 9500000000003713 | WAREHOUSE 9 Điểm kho Phúc Lý (cha 6), 500000 |

## Lưu ý đã tra (DEV 16/12)

- SIT (10.0.1.111) không kết nối được lúc soạn ⇒ chưa đối chiếu được gốc `SYNC-261124B-NH-LT-012` trên SIT; khuôn lấy từ seed `TEST-NHKH-LT` trên DEV.
- Bảng `GOODS` trên DEV **không có** GOODS_ID 16 (lưới chứng từ DEV vẫn dùng 16 ở 495 dòng). Hệ quả: `V_LNK_HANG_HD.UOM` (lấy `GOODS.UOM`) sẽ NULL cho HĐ này; `V_NH_GOODS_SOURCE` dùng `NVL(cg.UOM, g.UOM)` nên vẫn ra 5. Nếu Lệnh nhập kho không tự điền ĐVT thì chọn tay UOM 5 trên UI, không sửa GOODS.
- Điểm kho của HĐ chọn Phúc Lý (9) vì chưa có số liệu điểm kho của LNK SIT 31273.
