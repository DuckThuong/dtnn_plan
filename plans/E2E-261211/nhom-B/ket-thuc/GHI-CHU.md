# T-224 — GHI-CHU (E2E-261211 nhóm B, popup Kết thúc)

Ngày 11/12/2026. Theo chốt của LEAD: **KHÔNG INSERT SYNC_\***, dừng mọi thao tác ghi trên DEV. Việc trong thư mục này chỉ đọc.

## 1. SQL đối chiếu — `kiem-thieu.sql` (SELECT, tham số `:BRANCH_KEY`)
Bám logic BE: `DocExecutionStatusService.requireFinishableInPass` → `DocVoucherSummaryGuard` (PNK Đã duyệt phải nằm trong lưới `VOUCHERS.IMPORT_VOUCHER_NO` của BKPN Đã duyệt) và `DocFinishCoverGuard` (BBGN/BBĐC Đã duyệt phủ PNK). Đối chiếu ở mức **số phiếu**; BE còn gom theo bộ (Số HĐ × Điểm kho × Hàng) — popup cho biết bộ cụ thể.

### Kết quả nhánh `29130:6` (QĐ 29135 — 1161/QĐ-CC-HN, ca có sẵn của tester)
| Loại | Trạng thái | SL | Số |
|---|---|---|---|
| QDNH | DaDuyet | 1 | 1161/QĐ-CC-HN |
| LNK | DuThao / TuChoi | 1 / 1 | LNK/2755, LNK/2753 |
| PNK | DaDuyet | 1 | PNK/2127/2026/CC-HN (29145) |
| PNK | DaHuy | 1 | PNK/2124/2026/CC-HN (29141) |

- (B) PNK 29145: `TRONG_BKPN = 0` ⇒ **chưa nằm trong Bảng kê PNK nào** → đúng ca popup thiếu Bảng kê.
- (C) PNK Đã duyệt=1, BKPN=0, BBGN=0, BBĐC=0.
- Khớp popup thật (`../anh/fb-29135-popup-bkpn.png`): "Bảng kê phiếu nhập kho — HĐ TEST_NK2311B/HĐMB – Điểm kho Phúc Lý – Gạo tẻ", chỉ nút **Đóng**.

### Kết quả nhánh `30798:90070` (QĐ 37732 — 12/QĐ-CC-KV2)
- Chỉ có QDNH 12/QĐ-CC-KV2 (DaDuyet). Không PNK/BKPN/BBGN/BBĐC nào ⇒ chưa có gì để Kết thúc theo luồng này; **CHƯA KIỂM** nhánh "đủ thì Kết thúc".

## 2. Chưa kiểm (lý do)
- Nhánh E2E-B "đủ chứng từ → Kết thúc thành công": thiếu `SYNC_CONTRACT` cho QĐ Cục 280/QĐ-CUC-TEST (bảng đồng bộ ngoài, LEAD không cho ghi) và KV2 không có tài khoản Thủ kho (KEEPER).
- `PM-1987/them-hop-dong-E2E-261211-B.sql`: đã ghi dòng đầu **"KHÔNG CHẠY — LEAD từ chối ghi SYNC_\*, giữ làm tham khảo"**. Không chạy.

## 3. Không làm
- `ket-thuc-popup.cjs`: **chưa viết/chạy** (LEAD chốt nộp ngay, dừng thao tác DEV). Ảnh popup lấy từ lần chụp của T-217.
- Mục (3) đề xuất gỡ hợp đồng: bỏ theo chốt LEAD.

## 4. Dữ liệu DEV
Không tạo/sửa/xóa dữ liệu nào trong T-224 (chỉ SELECT). Dữ liệu T-217 (DOC_HEADER 37732) do LINHDT101 ghi, nằm trong `tao-moi.tsv` của họ.
