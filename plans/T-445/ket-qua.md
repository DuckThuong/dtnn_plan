# T-445 (D48) — Trần số lượng ĐCNB theo QĐ giao NV

Ngày 17/12/2026. Phạm vi: `DOC_TYPE_FIELD` LNK 32601, PNK 34138 (`GOODS.TRANSFER_QUOTA_QTY`). ID 5579 thuộc T-442, không làm ở đây.

## Luật áp dụng
Căn cứ: `0-thiet-ke-tong-quan.md` §4.4.1; `lenh-nhap-kho.md:98,111`; `phieu-nhap-kho.md:105,124,125`.

| Thứ tự | Nguồn trần |
|---|---|
| 1 | QĐ giao NV có số = Số QĐ trên chứng từ, hoặc bản thay thế nó |
| 2 | QĐ giao NV của nhánh: căn cứ = Số QĐ trên chứng từ (kể cả bản trước/sau khi thay), hoặc cùng `BRANCH_KEY` |
| 3, 4 | Dòng Đến của QĐ điều chuyển — chỉ khi Chi cục chưa có QĐ giao NV nào |

Có QĐ giao NV nhưng không có dòng điểm kho × tên hàng thì trần = 0.

## Bằng chứng
| Kiểm | Kết quả |
|---|---|
| `ca-gia-lap.cjs`: câu SQL thật chạy trên Oracle với dữ liệu giả lập (CTE che tên bảng, không đọc/ghi bảng thật) | 15/15 đạt |
| `so-sanh.cjs`: so trần cũ/mới trên 177 dòng hàng LNK/PNK ĐCNB của DEV (89 bộ tham số), chỉ đọc | 0 dòng đổi trần |
| Test `config-engine-service` (chạy trước commit 7078369fd, cây làm việc chỉ có thay đổi của T-445) | 3517 test, 0 lỗi, 69 bỏ qua (chạy lại sau khi sửa câu báo) |
| Script trần D48 trên DEV | LEAD chạy thật 17/12 14:54: thử 04d7a5d10f9f, thật 3f825c8c4c7f, ROLLBACK b1bdaaaa1497 |
| E2E local (qua API, không qua giao diện) | 16/16 ca đúng kỳ vọng, xem mục E2E |

FE: không đổi tệp nào nên không chạy Karma/tsc.

## Câu báo vượt trần
Md không có câu báo mẫu. Không phân biệt được nguồn lúc báo lỗi nên dùng cách nói chung "theo QĐ", đúng cho cả QĐ giao NV lẫn nhánh cũ lấy QĐ điều chuyển.

| Chứng từ | Câu mới | Cách áp |
|---|---|---|
| PNK (luật 12303) | Số lượng thực nhập vượt số lượng còn lại theo QĐ. {hàng} tại {điểm kho} chỉ còn được nhập tối đa {3} {ĐVT} (đã nhập {2}/{1} {ĐVT}). | Khoá `transferQtyExceeded`, 2 tệp messages, commit 7078369fd. Cần deploy config-engine |
| LNK (luật 11305) | Số lượng nhập kho vượt số lượng còn lại của điểm kho theo QĐ. Số lượng theo QĐ: {1} {UOM}; đã lập: {2} {UOM}; còn lại tối đa: {3} {UOM}. | Script `update-nhap-hang-261217-d48-cau-bao-vuot-tran-lnk.sql` + ROLLBACK. CHƯA chạy, kể cả chạy thử — chờ LEAD |

## E2E local
config-engine local :8104 (mã 7078369fd), DB DEV đã có script trần D48, tài khoản admin CC-HN. Gọi thẳng API `create`, không bấm trên giao diện. Dữ liệu vào dựng từ chứng từ có sẵn (chỉ đọc). Kịch bản `e2e-tran.cjs`, response đầy đủ `run/e2e-all.json`.

- Bậc 1: chứng từ ghi QĐ giao NV 1523/QĐ-CC-HN (WH_ASSIGN: điểm kho 9, hàng 1503, 2.000 kg).
- Bậc 2: chứng từ ghi QĐ điều chuyển 1136/QĐ-CC-HN, trần lấy từ QĐ giao NV 1137/QĐ-CC-HN (2.000 kg).

| Ca | LNK | PNK | Kết quả |
|---|---|---|---|
| (a) SL = 2.000, bậc 1 | 200, nháp 38279 | 200, nháp 38281 | ĐẠT |
| (a) SL = 2.000, bậc 2 | 200, nháp 38280 | 200, nháp 38282 | ĐẠT |
| (b) SL = 2.001, bậc 1 và 2 | 400 "còn lại tối đa: 2.000 Kg" | 400 "tối đa 2.000 Kg (đã nhập 0/2.000 Kg)" | ĐẠT |
| (c) điểm kho 10 không có trong QĐ giao NV | 400 "còn lại tối đa: 0 Kg" | 400 "tối đa 0 Kg" | ĐẠT |
| (c) hàng 1515 không có trong QĐ giao NV | 400 "còn lại tối đa: 0 Kg" | 400 "tối đa 0 Kg" | ĐẠT |
| (d) không phải ĐCNB, còn hạn mức | NHAP_DTHAU 38283, NHAP_KHAC 38284: 200 | NHAP_DTHAU 38285: 200 | ĐẠT |
| (d) NHAP_DTHAU hết hạn mức hợp đồng | 400, vẫn báo theo hợp đồng 3.000 | không thử | ĐẠT |

Dọn: 20 nháp tự tạo (kể cả các lượt thử trước, id 38264–38285 trừ 38265 và 38268 của người khác) đã xoá qua API. Đây là xoá mềm theo thiết kế: cả 20 dòng còn trong DB với STATUS = 0, không hiện trên màn hình và không tính vào phần đã lập (các lượt sau vẫn báo đã lập 0). Dãy số LNK/PNK của CC-HN đã nhảy theo các nháp này. Không Gửi duyệt, không Phê duyệt.

Giới hạn:
- LNK trong E2E vẫn ra câu cũ vì script 11305 chưa chạy.
- Ở bậc 2, WH_ASSIGN và dòng Đến cùng là 2.000 nên E2E không tách được hai nguồn. DEV không có nhánh nào hai số khác nhau trong 177 dòng đã so; việc ưu tiên WH_ASSIGN dựa vào `ca-gia-lap.cjs`.

## Tồn đọng
1. Báo BA: nhánh cũ Chi cục chưa có QĐ giao NV thì giữ trần theo dòng Đến của QĐ điều chuyển. Đây là lựa chọn của Dev (LEAD đồng ý 17/12), docs không nêu.
2. Chờ LEAD chạy script câu báo LNK 11305, rồi refresh-cache.
3. Không sửa theo chỉ đạo: "đã lập" cộng dồn theo Số QĐ + điểm kho. Nhánh `36097:6` có chứng từ mang cả 1524 và 1525, mỗi số được tính riêng một trần nên tổng của nhánh có thể vượt số QĐ giao NV.
