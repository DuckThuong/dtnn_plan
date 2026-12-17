# T-213 — E2E-261211 nhóm B (CC-KV2): PM-1987 + PM-1990 + PM-1988 — BÁO CÁO CUỐI

Ngày 11/12/2026. FE local :4400 (nhánh `thuongtd6/feat/update-qlnh`, HEAD `4a77aa12`) + BE DEV. Không sửa code, không commit, không đổi Jira. Ảnh/log/báo cáo không chứa mật khẩu.
Chi tiết: `PM-1987/BAO-CAO-PM-1987.md`, `PM-1990-1988/BAO-CAO-PM-1990-1988.md`.

## Kết luận theo AC
| AC | Kết quả | Ghi chú |
|---|---|---|
| AC-1 PM-1987 popup Kết thúc thiếu Bảng kê PNK | **ĐẠT trên nhánh có sẵn 29135** (theo LEAD chốt phương án 2) | Popup THẬT, chỉ nút Đóng; chỉ mở popup, KHÔNG bấm Kết thúc/xác nhận |
| AC-1 phần "lập + duyệt Bảng kê ⇒ popup BBĐC/BBGN ⇒ đủ thì Kết thúc thành công" | **CHƯA KIỂM** | 2 nguyên nhân dưới |
| AC-2 PM-1990 / PM-1988 | **ĐẠT** | 23441 không nút; 36393, 936 có nút (không bấm); BBĐC 0499 hiện đủ 13 PNK xuống dòng |
| AC-3 dữ liệu E2E + dọn | Đạt — 1 ID trong `tao-moi.tsv`; không có Dự thảo để Xóa; script dọn `don-du-lieu.sql` (ROLLBACK mặc định) **chờ LEAD chạy** | |
| AC-4 | Đạt | Nguyên nhân nêu rõ, không tự chèn SYNC_*, không sửa code |

## PM-1987 — popup Kết thúc trên nhánh 29135 (chỉ xem)
- QĐ Chi cục 29135 `1161/QĐ-CC-HN` (Muối, Nhập khác; cha 29130 `199/QĐ-CUC-TEST`), BRANCH_KEY `29130:6`.
- SELECT (DEV, 11/12/2026) toàn bộ `DOC_HEADER` có `BRANCH_KEY='29130:6'`:

| ID | Loại | Số | APPROVAL_STATUS | STATUS |
|---|---|---|---|---|
| 29135 | QDNH | 1161/QĐ-CC-HN | DaDuyet | 1 |
| 29136 | LNK | LNK/2753/2026/CC-HN | TuChoi | 1 |
| 29137 | LNK | LNK/2755/2026/CC-HN | DuThao | **0 (đã xoá)** |
| 29141 | PNK | PNK/2124/2026/CC-HN | DaHuy | 1 |
| 29145 | PNK | PNK/2127/2026/CC-HN | **DaDuyet** | 1 |

  ⇒ Có PNK Đã duyệt (29145); **không có Bảng kê PNK (BKPN) nào**, cũng không có BBGN/BBĐC; không có chứng từ Dự thảo/Chờ duyệt còn hiệu lực (29137 Dự thảo đã xoá mềm; 29136 Từ chối; 29141 Đã huỷ). Nhánh thiếu đúng Bảng kê PNK.
- Giao diện (admin): bấm node "Kết thúc nhập hàng" ⇒ popup ⚠ "Không thể kết thúc nhập hàng" — "Chi cục DTNN khu vực I còn thiếu Bảng kê phiếu nhập kho Đã duyệt cho các phạm vi sau." + bảng *Loại chứng từ / Phạm vi còn thiếu | Trạng thái*: "Bảng kê phiếu nhập kho — HĐ TEST_NK2311B/HĐMB – Điểm kho Phúc Lý – Gạo tẻ" | "Chưa có"; **chỉ nút Đóng** (đã bấm Đóng). Ảnh: `anh/fb-29135-popup-bkpn.png`, cây: `anh/fb-29135-tree.png`.
- Dữ liệu có sẵn của tester, không ghi gì lên nhánh này.
- SQL đối chiếu dùng lại được (chỉ SELECT, tham số `:BRANCH_KEY`): `ket-thuc/kiem-thieu.sql` (T-224). Chạy lại 11/12/2026 với `29130:6` ⇒ PNK 29145 `TRONG_BKPN=0`; kết quả ghi ở `ket-thuc/GHI-CHU.md`.

### Phần CHƯA KIỂM — nguyên nhân
1. **QĐ 37732 (12/QĐ-CC-KV2, căn cứ 280/QĐ-CUC-TEST) không có hợp đồng đồng bộ**: form Lệnh nhập kho bắt buộc Số hợp đồng, lấy từ `SYNC_CONTRACT` theo `DECISION_NO`; `280/QĐ-CUC-TEST` có 0 dòng ⇒ không lập được LNK/PNK. SYNC_CONTRACT là bảng đồng bộ ⇒ không INSERT (theo LEAD). Tệp `PM-1987/them-hop-dong-E2E-261211-B.sql` (T-224 soạn) **KHÔNG được chạy**, chỉ giữ làm tham khảo.
2. **CC-KV2 không có Thủ kho**: SELECT vai `SYNC_USER→SYNC_POSITION` các tài khoản KV2 được cấp (BRANCH_LEADER, CHIEF_ACCOUNTANT, ADMIN_FIN_HEAD, QUALITY_HEAD, cán bộ không vai ký) — không ai có KEEPER ⇒ dù có HĐ cũng không ký được PNK.

## PM-1990 / PM-1988 (chỉ xem, admin, FE local)
| Ca | Kỳ vọng | Quan sát | Ảnh |
|---|---|---|---|
| BBĐC 23441 | Không nút Đổi người ký | 0 nút | `PM-1990-1988/anh/T218-PM1990-local-23441-khong-nut.png` |
| BBĐC 36393 | Có nút | 1 nút, không bấm | `PM-1990-1988/anh/T218-PM1990-local-36393-co-nut.png` |
| BBĐC 936 | Có nút | 1 nút, không bấm | `PM-1990-1988/anh/T218-PM1990-local-936-co-nut.png` |
| BBĐC 0499 (13106) | Đủ 13 PNK, xuống dòng | 13 số, `white-space: normal`, không cắt | `PM-1990-1988/anh/T218-PM1988-local-BBDC-0499-13-PNK-xuong-dong.png` |

## Dữ liệu E2E-261211-B và dọn
- SELECT `DOC_HEADER` có `ABSTRACT LIKE '%E2E-261211%'` hoặc `BRANCH_KEY='30798:90070'` ⇒ chỉ **37732** (QDNH, DaDuyet, STATUS=1). Không có bản Dự thảo ⇒ không có gì để Xóa trên giao diện.
- 37732 Đã duyệt ⇒ `don-du-lieu.sql`: xoá mềm STATUS=0, ROLLBACK mặc định; khối xoá cứng bảng con (DOC_ATTR 11, DOC_GRID_ATTR 5, DOC_CROSS_REF 1, DOC_HEADER_WAREHOUSE 1) để tuỳ chọn. **Do LEAD chạy.**
- Ngoài DB: tiến trình BPM `4188735e-f531-11f1-9c31-0242ac140006`; số QLVB giả lập 1277/QĐ-QLVB — ghi nhận, chưa xử lý.
- Tác động phụ bản ghi có sẵn 30798 (280/QĐ-CUC-TEST): chỉ UPDATED_BY/UPDATED_AT đổi do "Bắt đầu thực hiện"; trạng thái nghiệp vụ không đổi.
- Các chứng từ 37679/37697/37698/37699 (QĐXH/LXK/PXK KV2, tạo 10:17–11:26 cùng ngày bởi luong_chicuc2) **không phải** của nhóm B (nhóm B bắt đầu ~14:00) — không đụng.
