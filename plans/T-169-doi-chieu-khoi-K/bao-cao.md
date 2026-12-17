# T-169 — Đối chiếu khối (K) nhánh kiểm kê: BKCH / BBDC / BKPN

SHA12 của NHAP_LTM_CLKK_CUC.bpmn đã dùng (src/main/resources/.../workflows, Get-FileHash SHA256, 12 ký tự đầu): **5DCA297D92A7**. Số dòng `CUC:` ở dưới theo đúng bản này.

Chỉ báo, không sửa. Ba nguồn: docs · `NHAP_LTM_CLKK_DK.bpmn` · `NHAP_LTM_CLKK_CUC.bpmn`.

- DK/CUC = `code/backend/category-service/src/main/resources/db/nhap-hang-md-20261021/workflows/NHAP_LTM_CLKK_{DK,CUC}.bpmn` (viết tắt `DK:`, `CUC:`; số = dòng).
- Q = `docs/business/docs/nhap-hang/_quy-uoc/quy-uoc-ql-nk.md`; TQ = `docs/business/docs/nhap-hang/0-thiet-ke-tong-quan.md`; QLNK = `docs/business/docs/nhap-hang/nhap-hang/quan-ly-nhap-kho/`.
- Bản `plan and other/qlnh-bbgn-bpmn-gop-dev-261210/NHAP_LTM_CLKK_CUC.dev-v27+bbgn.bpmn` có cùng nội dung ở 3 node này (cũng **không có** sp_BKPN; số dòng riêng của bản này không kiểm lại) — kết luận áp cho cả hai.

## Bảng kết luận

| Chứng từ | Docs nói gì | DK | CUC | Kết luận |
|---|---|---|---|---|
| **BKCH** Bảng kê cân hàng | 3 khối ký Người giao · Giám sát · Thủ kho, 3 cấp duyệt; nhánh kiểm kê "giữ như hình thức khác" (Q:161); Người giao (nhà cung cấp) không tài khoản thì bỏ qua → còn Giám sát → Thủ kho (Q:155). Có ở nhánh kiểm kê, nằm trong khối (K) sau KT2 (TQ:242; TQ:221-228) | `sp_BKCH` DK:578-643: 3 userTask DELIVERER → SUPERVISOR → KEEPER (DK:589, 603, 619); treeWhen DK:584 | `sp_BKCH` CUC:621-637: chỉ start→end, **không có bước ký**; documentation CUC:622 "Chỉ ký ngoài hệ thống"; treeWhen CUC:627 giống DK | **LỆCH.** Có node, đúng điều kiện hiện, nhưng thiếu chuỗi ký trong hệ thống. Docs cho phép ký trong hệ thống (theo cấu hình Hình thức gửi duyệt, Q:161) → CUC không ký được trong hệ thống. Ghi chú trong CUC:622 trích `quy-uoc:137` nhưng dòng đó nay là tiêu đề (Q:137-138), trích dẫn cũ. |
| **BBDC** Biên bản đối chiếu | 2 khối Đại diện bên nhận (người lập, ký lúc Gửi duyệt) · Đại diện bên giao; 1 cấp duyệt (Q:163); "hình thức khác" theo cấu hình Hình thức gửi duyệt, mặc định ngoài, bật trong hệ thống được; người lập phải là bên nhận (Q:163); QLNK/bien-ban-doi-chieu.md:4 áp cho "Nhập chênh lệch kiểm kê"; TQ:251 | `sp_BBDC` DK:1122-1166: CREATOR (DK:1133) → DELIVERER scope SITE (DK:1146); treeWhen DK:1128 | `sp_BBDC` CUC:1108-1124: chỉ start→end, **không có bước ký**; documentation CUC:1109 "Chỉ ký ngoài hệ thống… (quy-uoc:139)"; treeWhen CUC:1114 giống DK | **LỆCH** (cùng dạng BKCH). Dòng trích `quy-uoc:139` là dòng trống/tiêu đề, trích dẫn cũ. |
| **BKPN** Bảng kê phiếu nhập kho | Có ở nhánh có chênh lệch; **không có** ở nhánh không chênh lệch (QLNK/bang-ke-phieu-nhap-kho.md:3); 2 khối Người lập · Trưởng điểm kho, 1 cấp duyệt (Q:162; bang-ke-phieu-nhap-kho.md:9, 69); xác nhận trước Kết thúc, bắt buộc Đã duyệt (TQ:279) | `sp_BKPN` DK:1188-1231: CREATOR (DK:1198) → SITE_HEAD scope SITE (DK:1211); treeWhen DK:1193 (có chênh lệch + QĐ xử lý đã duyệt) | **KHÔNG CÓ** `sp_BKPN`. Grep `BKPN` trong CUC.bpmn = 0 dòng; không có flow `docTypeCode eq 'BKPN'` ở `KHU_VUC_gw` (CUC:33) | **THIẾU.** Chứng từ BKPN gửi vào quy trình CUC không có nhánh nào ở gateway `Loại chứng từ?`. Cần thêm node theo mẫu DK:1188-1235 (đã được xác nhận ở góp ý của SL: T-151 nhận phần này cùng TBNH). |

## Điểm đúng (không lệch)

- Điều kiện hiện cây của BKCH/BBDC (và BKPN ở DK) đều là `STOCKTAKE_HAS_DIFFERENCE='true' AND STOCKTAKE_RESOLUTION_APPROVED='true'` — khớp TQ:277-281 (chỉ sinh sau QĐ xử lý chênh lệch Đã duyệt).
- DK đủ cả 3 chứng từ, chuỗi ký khớp Q:161-163.
- `finishWhen` đã có ở CUC:29 (grp_KHU_VUC) giống DK:19.

## Việc đề xuất (không làm trong T-169)

1. CUC: bổ sung `sp_BKPN` (+ flow `KHU_VUC_to_BKPN`/`from_BKPN`) theo DK:1188-1235 — thuộc T-151.
2. CUC: BKCH/BBDC bổ sung các bước ký giống DK:589-638 và DK:1133-1165, hoặc BA xác nhận CUC cố ý chỉ ký ngoài (khi đó sửa documentation CUC:622, 1109 theo Q:161, 163 hiện tại, vì "chỉ ký ngoài" không phải mặc định bắt buộc trong docs).
3. Câu hỏi cần BA: ở quy trình CUC (QĐ kiểm kê do Cục) cấu hình Hình thức gửi duyệt của BKCH/BBDC có khác DK không? [Unverified] — docs không nêu khác biệt giữa DK và CUC cho ba chứng từ này.

Giới hạn: tôi chưa đối chiếu với `Danh mục chứng từ` (`docs/danh-muc/chung-tu.md`) và dữ liệu DB cấu hình hình thức gửi duyệt; kết luận chỉ dựa trên docs + 2 tệp BPMN trong working tree.
