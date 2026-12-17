# Rà soát docs QLNH — 11/12/2026

Phạm vi: commit `docs/business` sau lần rà ngày 10/12 (`a4f708b9f`) đến `cc9594f99`, tức 9 commit. Ba nhánh của SaCTM được gộp lúc 01:21 ngày 11/12, nội dung làm từ 14:30 đến 14:59 ngày 10/12. Phần còn lại là xuất hàng (ThuDT62), không thuộc QLNH.

## Task phải sửa

| # | Thay đổi docs | Docs yêu cầu | Hiện trạng | FE sửa | BE/DB sửa |
|---|---|---|---|---|---|
| 1 | Lệnh nhập kho thêm trường **Năm kế hoạch** ở vị trí 1 (`lenh-nhap-kho.md`, bảng trường). Commit `768cc779f` ghi đây là sửa theo chốt cũ, không đổi nghiệp vụ | Năm kế hoạch: tự động, khóa, lấy theo năm của văn bản cấp Cục gốc cây (TQ §4.4.1) | DEV: `DOC_TYPE_FIELD` của LNK **không có** `PLAN_YEAR`. Chỉ có DECISION_NO (sort 1) và CONTRACT_NO (sort 3). T-153 mới thêm PLAN_YEAR cho BBDC, BBXNKL, BKCH, PNK | Không | Script thêm `PLAN_YEAR` cho LNK giống 4 chứng từ ở T-153 (cùng nguồn; nhánh kiểm kê lấy năm theo QĐ xử lý), kèm ROLLBACK |
| 2 | Lệnh nhập kho: thứ tự nút **Xóa → Xem văn bản → Gửi duyệt → Chỉnh sửa** | Như cột bên | Chưa rà | Rà thứ tự nút trên form LNK | Không |
| 3 | Phạm vi cây kho: bỏ vế "thuộc mọi Chi cục của user", chỉ còn "mọi Điểm kho user có quyền Xem" | Như cột bên | Lần rà 10/12 (nhóm C) ghi là không phải sửa. Cần rà lại xem code có lọc thêm theo Chi cục của user không | Có thể | Có thể |

## Không phải sửa (đã khớp lô 10/12)

- **Prototype `39cb44b05`, nhánh kiểm kê:**
  - Bảng kê phiếu nhập kho và Báo cáo kết quả nhận Số QĐ xử lý chênh lệch.
  - Ngày ký QĐ và Năm kế hoạch lấy theo QĐ xử lý.
  - Đã khớp T-153: DECISION_NO của 8 chứng từ, 8 luật nhãn và ngày ký, PLAN_YEAR.
- **Chữ docs `768cc779f` (19 tệp), không đổi nghiệp vụ:**
  - Ngoại lệ "Quản trị kho: Đổi người ký ở bản Đã duyệt khi người được Hủy bị khóa hoặc rời đơn vị" (khớp PM-1990 / T-188).
  - Ca chỉ hàng thừa không có BBGN và BBĐC.
  - ⊕ ở node QĐ xử lý.
  - Ràng buộc số ≥ 0 ở Bảng kê cân hàng.

## Câu hỏi BA mới (chưa có trả lời)

`ab1a7571a` thêm 36 câu hỏi BA ở 3 tệp. Mục 5 (kết quả) của cả 3 tệp đều còn trống:

- Vòng 76: nhánh kiểm kê và văn bản — BCKQ, gốc cây ĐCNB, văn bản mở nhánh, Biên bản kiểm kê, Quản lý văn bản.
- Vòng 77: chuỗi duyệt khi bỏ qua chân, Quản trị kho, quyền Hủy, Giám sát, Bên A, quyền Xem, cột Thao tác.
- Vòng 78: BBGN, BBĐC, Nhập hàng vào kho, Bảng kê cân hàng, Lệnh, PNK, Thẻ kiểm kê, thẻ kho, thẻ lô.

Khi BA trả lời sẽ rà tiếp.
