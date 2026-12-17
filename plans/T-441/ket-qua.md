# T-441 (D60 + D61), gồm việc con T-443

Commit trên `thuongtd6/feat/update-qlnh`, chưa push: BE `88ed47b54`, FE `d9388a77`.

## D60 — Thẻ lô nhánh NHAP_LTM_DCGCC
- `LotCardAssembler.PERMISSION_KEEPER_PROCESSES` thêm `NHAP_LTM_DCGCC`; mức kế thừa giữ như T-391 (chờ BA Q20.3).
- E2E 17/12/2026: giao diện DEV, inventory-service local :8103, DB DEV, tài khoản Admin, chặn ghi (BLOCKED []). Kịch bản `e2e-dcgcc.cjs`.

| Thẻ | BB nhập đầy kho | Lô | Thủ kho (API) | Cột Thủ kho trên giao diện (đọc từ DOM) |
|---|---|---|---|---|
| B-905 | BBNDK_CL-0011-2026-CC-HN | 221 | 52 tên | có, bắt đầu "AB27V1T2 TEST8 thukho, BM26 TEST7 Thủ kho, …" |
| B-1093 | BBNDK_CL-0020-2026-CC-HN | 243 | 52 tên | có, bắt đầu "AB27V1T2 TEST8 thukho, BM26 TEST7 Thủ kho, …" |
| B-1094 | BBNDK_CL-0021-2026-CC-HN | 245 | 52 tên | có, bắt đầu "AB27V1T2 TEST8 thukho, BM26 TEST7 Thủ kho, …" |

Không kèm ảnh: ảnh chụp dòng bị cắt ở cột Mặt hàng, không thấy cột Thủ kho. Dữ liệu API thô: `e2e-dcgcc-found.json`.

SELECT Phân quyền kho theo chuỗi nút của lô 243 (243, 242, 16, 997, 9, 6): 52 họ tên khác nhau. Mới so số lượng, chưa so từng tên.

**Điều kiện chạy:** DEV vẫn lệch mã loại hàng (LT/MUOI so với 01/04, đã báo ở T-391) nên thẻ Lương thực/Muối không lên nếu không có ánh xạ. E2E dùng ánh xạ tạm `plans/T-391/e2e-v2-anh-xa-tam.diff`, đã gỡ, không commit.

## D61 — Điểm kho đi chưa có người ký
- Áp cho chứng từ nhập NHAP_DCNB / NHAP_DCGCC: bước khai `orgField=DELIVERER_WAREHOUSE_ID` (BBGN_k2, BBDC_k2) và Người giao của BKCH (BKCH_k0).
- Câu báo: "Điểm kho đi chưa có người có vai trò ký {tên bước}". Chân bên nhận và chứng từ khác giữ câu chung D6.
- Đổi hành vi: BKCH điều chuyển thiếu Người giao trước đây vẫn gửi được (vai DELIVERER được miễn), nay bị chặn theo quy-uoc-ql-nk.md:155.
- FE: popup Người ký tự báo lỗi trước khi gọi BE nên cũng đổi sang câu riêng.
- Kiểm bằng unit test; chưa chạy Gửi duyệt thật trên DEV.

## Test
- BE toàn module: inventory-service 1588, 0 lỗi; config-engine-service 3505, 0 lỗi, 69 bỏ qua.
- FE: tsc 0 lỗi; spec signer-plan-dialog 75/75.

## Còn hở
Quy trình NHAP_LTM_DCGCC trên DEV (v25) và trong repo không có bước ký bên giao ở BBDC (chỉ có Trưởng điểm kho), nên câu riêng không thể phát sinh cho BBDC giữa các Chi cục. BBGN và BKCH của nhánh này có bước đó.
