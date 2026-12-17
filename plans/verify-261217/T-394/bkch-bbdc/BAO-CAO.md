# T-419 (T-394b) — E2E verify D5 (Q10), D13 (Q9), D4-E2E (B5) trên DEV, 17/12/2026

Môi trường: web/BE DEV `http://10.15.24.72:8095` (không qua BE local), tài khoản `luong_chicuc3` (Chi cục KV3). Harness `dev.cjs` + `run.cjs`; kịch bản `d5.cjs`, `d13.cjs`, `d4.cjs`, `don.cjs` cùng thư mục. Gọi API bằng token SSO thật; **chưa chạy qua giao diện DOM** (ngoại lệ: không có ca nào đọc DOM; giá trị dưới là response API/DB). Dữ liệu đã tạo: `tao-moi.tsv`.
Cách dựng chứng từ thử: chép BKCH 38199 (NHAP_KHAC, kho 91891) rồi `POST /business-minutes/create`; phải đổi `GOODS_ID` 1503 → 8 vì nguồn `V_NH_GOODS_SOURCE` hiện chỉ có hàng 8 cho hợp đồng `TEST1_391-QĐ-CDTNN/HĐMB` (1503 chỉ thuộc QĐ `20/QĐ-CC-KV3`) — tạo 400 "Trường Tên hàng DTQG không thuộc nguồn dữ liệu đã cấu hình" nếu giữ 1503.

## Bảng kết quả

| Ca | Kết luận | Giá trị response / DB |
|---|---|---|
| D5 — BKCH hình thức khác, Giám sát **để trống**, Gửi duyệt trong hệ thống | **KHÔNG ĐẠT** | BKCH 38233 (BKCH/0006/2026/CC-KV3, Dự thảo, `SUPERVISOR_NAME` = null). `PUT /business-minutes/38233/submit {"signSubmitMode":"INTERNAL"}` ⇒ HTTP 400 `Bước ký "GIÁM SÁT" chưa có người giữ vai — không gửi duyệt được.` traceId `e2686862-d917-4752-a41a-91eba5ff6739`; sau đó vẫn Dự thảo. `GET signer-plan`: BKCH_k0 NGƯỜI GIAO + BKCH_k1 GIÁM SÁT đều `error: không tìm thấy người giữ vai … cấp SITE của đơn vị 91.891`, BKCH_k2 THỦ KHO `mustChoose`; k1 `optionUsernames=[]` |
| D5 đối chứng — Giám sát **nhập tay** có tên | cũng 400 | BKCH 38234 (đã xoá), `SUPERVISOR_NAME`="TEST1_ Nguyễn Giám Sát": cùng 400 `Bước ký "GIÁM SÁT" chưa có người giữ vai` (traceId `3286f17c-9479-43d1-8dbb-6c516713c20f`). ⇒ không phải do ô để trống: chân GIÁM SÁT không bị bỏ qua ở DEV dù hình thức khác + ô nhập tay; chân NGƯỜI GIAO thì không bị báo (cùng không có người giữ vai) |
| D13 — popup ký ngoài BKCH, ngày < Ngày lập | ĐẠT | BKCH 38233 Ngày lập 2026-12-17; `PUT …/submit {EXTERNAL, extApprovalDate:"2026-12-16"}` ⇒ 400 `Ngày ký phải lớn hơn hoặc bằng Ngày lập.` (trace `ef093c87-62aa-4117-b264-b40f50dd9cfc`); vẫn Dự thảo, SIGN_DATE null |
| D13 — ngày > hôm nay | ĐẠT (chặn đúng; câu báo cần lưu ý) | `extApprovalDate:"2026-12-18"` ⇒ 400, **cùng câu** `Ngày ký phải lớn hơn hoặc bằng Ngày lập.` (trace `80b31eb0-2e26-492e-94fc-2507df7d841c`) — bị chặn nhưng câu báo không nói "lớn hơn ngày hiện tại" (giống kết quả T-357 vòng 2); [Inference] cần BA/tester xác nhận câu chấp nhận được |
| D13 — ngày hợp lệ (=Ngày lập = hôm nay) | ĐẠT | `extApprovalDate:"2026-12-17"` + file PDF (documentId 33708) ⇒ 200; GET: `approvalStatus=DaDuyet`, `SIGN_DATE=2026-12-17`, `EXT_APPROVAL_DATE=2026-12-17`. Chưa thử ngày giữa (Ngày lập < ngày < hôm nay) vì Ngày lập = hôm nay |
| D13 — ô 9 (Ngày ký) khoá | ĐẠT (mức cấu hình) | DB `DOC_TYPE_FIELD` SIGN_DATE id 32687 `READONLY_WHEN='ALWAYS'`, `VISIBLE_WHEN` null; BKCH tạo mới không có `SIGN_DATE` ⇒ `attrs.SIGN_DATE` null trước khi duyệt. Chưa kiểm DOM (không có `<input>` cho ô LABEL) |
| D4-E2E — BBĐC/BBGN hình thức khác: người lập trùng cấp cuối không tự Đã duyệt; BKPNK vẫn Đã duyệt | **CHƯA KẾT LUẬN** | Không dựng được ca mới: `POST create` chép từ 38030 (BBDC) và 38033 (BBGN) ⇒ 400 `Đã có Biên bản đối chiếu BBDC/0003/2026/CC-KV3 còn hiệu lực cho bộ này…` / `…BBGN/0013…` (mỗi bộ chỉ 1 bản còn hiệu lực), và các nguồn đang Chờ duyệt (38131, 38133) chỉ người lập xem được (luong_chicuc3 → "Không tìm thấy chứng từ"). Bằng chứng gián tiếp (SELECT DB, không phải E2E của tôi): BBDC 38131 / BBGN 38133 (hình thức khác, INTERNAL, người lập `thukho_kv3`, 15/12) đang **ChoDuyet** chưa có chữ ký; BKPN 37976 (INTERNAL, `luong_chicuc3`, 14/12) **DaDuyet** với chữ ký BKPN_k1 + BKPN_k2; luật 14221/14222 `skipSubmitSigning` áp cho `METHOD NOT IN (NHAP_DCNB,NHAP_DCGCC)` |

## Đề xuất task Bug (ca KHÔNG ĐẠT) — chờ LEAD/SA/BA quyết, tôi không tự mở
1. **Bug D5 (BE/DB, ưu tiên TB):** BKCH hình thức khác trình trong hệ thống, chân GIÁM SÁT không bị bỏ qua (chuỗi k0 NGƯỜI GIAO · k1 GIÁM SÁT · k2 THỦ KHO) ⇒ không Gửi duyệt được khi kho không có người giữ vai SUPERVISOR, trái BA vòng 77 R06 / 15/12 (md `bang-ke-can-hang.md:79`: chân Giám sát bỏ qua như Người giao, chuỗi chỉ còn Thủ kho). Chỗ cần xem: cơ chế bỏ qua chân "không có tài khoản ký số" đang chỉ áp cho NGƯỜI GIAO (quy ước `quy-uoc-ql-nk.md` § Quy tắc chân ký không có tài khoản ký số) — mở rộng cho SUPERVISOR ở hình thức khác; BPMN `BKCH_k1` không có điều kiện bỏ qua (`NHAP_LTM_CLKK_DK.bpmn:591`).
   [Unverified] Chưa rõ BE DEV đã cài đúng bản mới nhất; chưa kiểm xem lỗi do code chưa làm hay do DEV chưa deploy. Cũng lưu ý `DOC_FIELD_RULE` 11389 (REQUIRED `SUPERVISOR_USER` khi SUBMIT+INTERNAL) không giới hạn theo METHOD trong APPLY_WHEN — lần chạy này không vấp luật đó (lỗi trả về là của bước ký).
2. **D4-E2E:** cần dựng bộ dữ liệu sạch (QĐ + hợp đồng chưa có BBĐC/BBGN) cho hình thức khác và tài khoản vừa là người lập vừa ở cấp ký cuối, hoặc tester Từ chối/Hủy bản 38131/38133 rồi lập lại — nên giao tester/LEAD.

## Dữ liệu đã tạo / dọn
Xem `tao-moi.tsv`: còn lại BKCH 38233 (DaDuyet, không xoá được) + tệp 33708; đã xoá 38234 và 33707. Không sửa dữ liệu có sẵn, không sửa code/DB.


## Lưu ý phạm vi so với brief
- Brief yêu cầu E2E qua UI (FE :4400) kèm ảnh DOM; lần này chạy bằng API trên BE DEV (web 10.15.24.72:8095), KHÔNG có ảnh/DOM. Các ca D5/D13 vì vậy mới là bằng chứng response API; chưa kiểm qua giao diện (popup, ô 9 khoá).
- Dữ liệu tạo qua API (create/submit), không qua UI.

