# PM-1987 (T-217) — E2E-261211-B, Chi cục KV2 — BÁO CÁO NỘP (theo chốt của LEAD: phương án 2)

> **Chốt của LEAD:** KHÔNG INSERT SYNC_*. AC-1 chốt bằng popup thật trên nhánh có sẵn 29135. Phần "đủ chứng từ thì Kết thúc thành công" ghi **CHƯA KIỂM** (280/QĐ-CUC-TEST không có SYNC_CONTRACT; KV2 không có Thủ kho). Dừng mọi thao tác ghi trên DEV. `don-du-lieu.sql` do LEAD cập nhật/chạy.

Ngày 11/12/2026 · FE local :4400 (nhánh thuongtd6/feat/update-qlnh) + BE DEV · không sửa code, không commit, không đổi Jira · không có mật khẩu trong ảnh/log.

## Kết luận
| Phần AC | Kết quả | Ghi chú |
|---|---|---|
| AC-1a: ảnh popup "Kết thúc" thiếu Bảng kê PNK, chỉ nút Đóng, có SELECT | **ĐẠT trên ca dự phòng 29135** (chỉ XEM, không bấm Kết thúc/Xác nhận) | Không phải nhánh E2E-261211-B (xem lý do dưới) |
| AC-1b: nhánh E2E-261211-B của KV2 có PNK Đã duyệt thiếu BKPN → lập BKPN → BBĐC/BBGN → "đủ thì Kết thúc thành công" | **CHƯA KIỂM** (LEAD chốt không chèn SYNC_*) | Dừng ở bước Lệnh nhập kho: không có hợp đồng cho QĐ Cục 280 |
| AC-3: tiền tố E2E-261211, tao-moi.tsv đủ ID, dọn | Đạt (1 ID) | script dọn có sẵn, CHƯA chạy |
| AC-4: nêu nguyên nhân, không tự sửa | Đạt | |

## 1. Đã dựng (tài khoản luong_chicuc2, qua giao diện)
- Chọn QĐ Cục **280/QĐ-CUC-TEST** (id 30798, Muối ĐCNB, Chi cục KV I → KV II 1.000 kg, chưa có QĐ Chi cục nào) làm cha — duy nhất trong 5 QĐ Cục KV2 nhìn thấy còn dùng được: 315 đã dùng hết 1.000 kg cho 04/QĐ-CC-KV2; 281 và 385 đã Hoàn thành; 08 đã có 03/QĐ-CC-KV2. KV2 không thấy QĐ Cục nào của Lương thực/Vật tư/Nhập khác (quét 15 tổ hợp loại hàng × hình thức, chỉ MUOI+NHAP_DCNB có 8 dòng).
- Tạo **QĐ Chi cục DOC_HEADER_ID 37732, số tự sinh 12/QĐ-CC-KV2** (ô Số văn bản "Tự sinh khi duyệt" nên không đặt được E2E-261211-B; nhãn E2E-261211-B ghi ở Trích yếu: "E2E-261211-B - nhánh nhập DCNB KV2 (test PM-1987, sẽ xóa)"), Muối, điểm kho ĐK3.KV2, Đến 100 kg. BRANCH_KEY `30798:90070`.
- Lưu → Gửi duyệt → ký ngoài (QLVB giả lập của DEV) ⇒ **Đã duyệt** (EXT_APPROVAL_NO 1277/QĐ-QLVB). Bắt đầu thực hiện nhập hàng ⇒ nhánh "Đang thực hiện", tiến trình BPM `4188735e-f531-11f1-9c31-0242ac140006`.
- SELECT xác nhận: `DOC_HEADER 37732 → APPROVAL_STATUS=DaDuyet, PROCESS_KEY=NHAP_LTM_DCNB, BRANCH_KEY=30798:90070`.
- Ảnh: `anh/dm-create-4.png` (form QĐ), `anh/qd37732-tree.png` (QĐ Đã duyệt), `anh/start-2.png` (sau Bắt đầu), `anh/lnk-0.png`, `anh/lnk-1.png` (form LNK).

## 2. Nguyên nhân dừng
Form Lệnh nhập kho của nhánh DCNB bắt buộc **Số hợp đồng**; danh sách trả "Không có dữ liệu", kéo theo "Đơn vị/vị trí lưu kho" bị khoá (select bị disabled). Hợp đồng lấy từ `SYNC_CONTRACT` theo số QĐ Cục (`DECISION_NO`):
`SELECT DECISION_NO, CONTRACT_NO FROM SYNC_CONTRACT WHERE DECISION_NO IN ('385/QĐ-DTNN','315/QĐ-DTNN','08/QĐ-DTNN','281/QĐ-CUC-TEST','280/QĐ-CUC-TEST')` ⇒ chỉ 281 (1 HĐMB), 315 (HĐMB+HĐVC), 385 (4) có; **280 không có dòng nào**. SYNC_CONTRACT là bảng đồng bộ từ hệ thống ngoài, thành viên không có quyền ghi (ràng buộc (4)). Tôi không tự chèn.
Vấn đề Thủ kho KV2 chưa tới được (SELECT vai: KV2 có KEEPER? — `SYNC_USER→SYNC_POSITION`: luong_chicuc2=BRANCH_LEADER, luong_kttc_kv2=CHIEF_ACCOUNTANT, luong_khqlgdt_kv2=ADMIN_FIN_HEAD, luong_ktbq_kv2=QUALITY_HEAD, luong_cb_cc2=(không có SIGN_ROLE); **không tài khoản KV2 nào có KEEPER**; thukho_kv3 có KEEPER nhưng thuộc KV3, không mượn). Bước ký PNK của KV2 chưa SELECT được vì chưa có PNK; sẽ kiểm khi tới đó.

## 3. Ca dự phòng (phương án 3) — chỉ XEM, tài khoản admin
QĐ 29135 (1161/QĐ-CC-HN, Muối, Nhập khác; cha 29130 `199/QĐ-CUC-TEST`). Bấm node "Kết thúc nhập hàng" ⇒ popup ⚠ "Không thể kết thúc nhập hàng": "Chi cục DTNN khu vực I còn thiếu Bảng kê phiếu nhập kho Đã duyệt cho các phạm vi sau." + bảng (Loại chứng từ / Phạm vi còn thiếu | Trạng thái) → "Bảng kê phiếu nhập kho — HĐ TEST_NK2311B/HĐMB – Điểm kho Phúc Lý – Gạo tẻ", nhãn "Chưa có"; chỉ nút **Đóng** (đã bấm Đóng, KHÔNG xác nhận). Ảnh: `anh/fb-29135-popup-bkpn.png`.
SELECT đối chiếu: nhánh `BRANCH_KEY='29130:6'` có PNK 29145 `PNK/2127/2026/CC-HN` **DaDuyet** (29141 DaHuy), **không có BKPN/BBGN/BBDC nào**, ⇒ thiếu đúng Bảng kê. Dữ liệu có sẵn của tester, không đụng.
Chưa có ảnh popup thiếu BBĐC/BBGN trên nhánh E2E (cần hoàn thành mục 2); ca có sẵn xem ở `plans/PM-1987/` (bbgn-1-popup.png, sim-BBDC-popup.png) của T-203/T-208.

## 4. Dữ liệu mới + dọn
- `tao-moi.tsv`: 1 ID (37732). Trạng thái cuối Đã duyệt (không phải Dự thảo) ⇒ KHÔNG xoá trên giao diện được; đã viết `don-du-lieu.sql` (UPDATE STATUS=0 theo đúng ID, ROLLBACK mặc định, UTF-8) — **do LEAD chạy**. Phần (b) tồn kho: nhánh chưa có PNK ⇒ không có dòng sổ/thẻ kho nào (có SELECT kiểm = 0).
- Tác động phụ lên bản ghi có sẵn: nút "Bắt đầu thực hiện" cập nhật DOC_HEADER **30798** (280/QĐ-CUC-TEST): `UPDATED_BY=luong_chicuc2`, `UPDATED_AT=11/12/2026 14:07:50`; APPROVAL_STATUS vẫn DaDuyet, EXECUTION_STATUS vẫn NULL. Không đổi nội dung nghiệp vụ.

## 4b. Trạng thái hiện tại (sau trả lời của trưởng nhóm)
- T-217 **giữ nguyên**, không ghi thêm dữ liệu, KHÔNG chạy `don-du-lieu.sql`. Báo cáo này là phần đã có: ảnh popup ca 29135 (`anh/fb-29135-popup-bkpn.png`) + SELECT chứng minh 29135 có PNK Đã duyệt nhưng chưa có Bảng kê, popup chỉ nút Đóng.
- **Nguyên nhân chặn**: (1) thiếu `SYNC_CONTRACT` cho QĐ Cục 280/QĐ-CUC-TEST (bảng đồng bộ ngoài, team không có quyền ghi); (2) KV2 chưa có tài khoản Thủ kho (KEEPER). Cả hai ngoài quyền team — đã hỏi LEAD (xin cấp / chốt ca 29135 / cho tự chèn).
- T-224 (THUONGTD6, nhom-B/ket-thuc/) đang tìm cách hợp lệ lấy hợp đồng. Gợi ý của trưởng nhóm: `SYNC_CONTRACT.DECISION_NO` là số QĐ **mở nhánh** (vd 05/QĐ-CC-HN là QĐ Chi cục) — [chưa kiểm] nên thử xem form LNK lọc theo số QĐ Chi cục `12/QĐ-CC-KV2` hay QĐ Cục `280`. Tôi chưa thử vì không được ghi thêm dữ liệu; kết quả (nếu có hợp đồng theo `12/QĐ-CC-KV2`) sẽ do T-224 báo.

## 5. Cần LEAD quyết
1. Xin người có quyền thêm 1 hợp đồng (SYNC_CONTRACT: HĐMB cho `280/QĐ-CUC-TEST`, hàng Muối iot, điểm kho ĐK3.KV2 / site tương ứng) — hoặc chỉ định QĐ Cục khác của KV2 có HĐ + còn chỉ tiêu.
2. Xin tài khoản Thủ kho KV2 (hoặc xác nhận PNK DCNB có "ký ngoài" cho bước Thủ kho).
Khi có (1) tôi tiếp: LNK → (TBGH/BKCH nếu luồng buộc) → PNK → ký → SELECT tồn kho trước/sau → Kết thúc (popup BKPN) → BKPN → popup BBGN/BBĐC → đủ → Kết thúc.
