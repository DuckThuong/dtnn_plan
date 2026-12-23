# #9 D61-E2E — câu riêng "Điểm kho đi chưa có người có vai trò ký X" (rà 23/12/2026)

Luật: `bien-ban-doi-chieu.md:8`, `quy-uoc-ql-nk.md:155` (BA vòng 77 R02) — chân điểm kho đi của chứng từ nhập Điều chuyển nội bộ / giữa các Chi cục
không được bỏ qua; chưa có người ký thì chặn Gửi duyệt với câu riêng.

## Code (đã có, không sửa)

- `DocSignerPlanService.requireResolvedForSubmit` (gọi trong `submitInternal` TRƯỚC khi dựng bản trình / start quy trình): bước thuộc
  `DocApprovalEngineAdapter.sourceSiteSteps` (bước khai `orgField=DELIVERER_WAREHOUSE_ID` — BBGN_k2, BBDC_k2 — và Người giao BKCH_k0) mà không
  có người giữ vai ⇒ `businessMinutes.submit.sourceSiteNoHolder` "Điểm kho đi chưa có người có vai trò ký {tên bước}".
- Unit test: `DocSignerPlanSubmitGuardTest` (Đại diện bên giao, Người giao), `DocApprovalEngineAdapterSourceSiteTest`.

## E2E: chưa chạy được bằng dữ liệu sẵn có (chỉ đọc)

Câu chặn chỉ phát khi Gửi duyệt. Chứng từ Dự thảo ĐCNB mà tài khoản test mở được đều CÓ người giữ vai ở chân điểm kho đi ⇒ bấm Gửi duyệt là
gửi thật, không dùng được:

| Chứng từ (Dự thảo) | Chân điểm kho đi | Người giữ vai (kế hoạch ký, `GET signer-plan`) |
|---|---|---|
| BBGN 6465 (admin_dtnn), kho đi 10 Đông Anh | BBGN_k2 PRESERV_TECH | demo.ktv.hn02 |
| BBĐC 16343 (thuong_test), kho đi 10 | BBDC_k2 SITE_HEAD | demo.thukho.hn02 |
| BKCH 19282 (thuong_test) | BKCH_k0 DELIVERER | nguoigiao |

Nhánh có chân điểm kho đi KHÔNG có người giữ vai trên DEV: QĐ Cục có dòng Đi = Dự trữ Đà Nẵng (8) — cả cây Đà Nẵng chỉ 1 người có quyền Xem,
không vai ký (xem `plans/CHANDI-DI-261223/`). Vd QĐ 22185 `104/QĐ-CUC-TEST` (Vật tư, Đi 8 → Đến 6, nhánh `22185:6`), 22269 / 22199 / 21794 (LT).

**Cách E2E đề xuất (ghi DEV, cần anh duyệt):** admin_dtnn lập 1 BBGN Dự thảo ở nhánh `22185:6` với Điểm kho bên giao 13 (Hòa Vang) → Gửi duyệt qua
BE local ⇒ mong đợi 400 "Điểm kho đi chưa có người có vai trò ký Bên bàn giao" (chặn trước khi ghi gì) → xoá bản thử.

## Bổ sung 23/12 chiều — thử lập bản thử theo duyệt của anh: KHÔNG lập được (không ghi gì lên DEV)

Kênh trình ký BBGN là nội bộ (`GET submit-channel` 6465, 23348: `extSignEndpoint` rỗng) ⇒ Gửi duyệt sẽ qua cổng D61. Lần lượt (BE local, admin_dtnn):

| Thử | Nhánh (kho đi Đà Nẵng, không ai giữ vai) | Kết quả lập (`POST create`) |
|---|---|---|
| BBGN chép 23348 | `22185:6` (Vật tư, QĐ 935) | 400 "Đã có Biên bản giao nhận BBGN/0839/2026/CC-HN còn hiệu lực cho bộ này" — luật 10895 `UNIQUE_SCOPED` (Ngăn/Lô × Số hợp đồng); ngăn 2014 chỉ có lô 2015 |
| BBGN đổi vị trí về ngăn 2014 | `22185:6` | 400 "Đơn vị/vị trí lưu kho không thuộc nguồn dữ liệu" |
| BKCH chép 23300 (không có Người giao) | `22199:6` (LT, QĐ 952) | 400 "Văn bản 952/QĐ-CC-HN đã kết thúc nhập hàng" |
| BBĐC chép 21689, đổi QĐ 935 + HĐ của nhánh | `22185:6` | 400 "**Đại diện bên giao — Họ tên không được để trống**" |

**Phát hiện:** BBĐC có ô bắt buộc `DELIVERER_REP_USER` (Đại diện bên giao — Họ tên, ô chọn nguồn người của điểm kho bên giao). Điểm kho đi không có
người ⇒ ô rỗng ⇒ **không Lưu được**, người dùng không tới được bước Gửi duyệt, nên câu D61 của BBĐC trên thực tế không bao giờ hiện — chặn sớm hơn ở
Lưu với câu chung. Tương tự BKCH (ô Người giao chọn người của Chi cục đi). Câu D61 chỉ còn ý nghĩa với bước giao theo VAI (BBGN_k2) — cần nhánh
đi từ Chi cục không có người giữ vai mà CHƯA có BBGN (hoặc có hợp đồng / lô khác). [Inference] Nếu BA muốn người lập thấy câu D61 thay câu
"không được để trống" ở BBĐC / BKCH thì phải nới REQUIRED khi kho đi không có người — hỏi BA.

Không tạo được bản nào ⇒ không có dữ liệu thử cần xoá (`tao-moi.tsv` không có).

## Chốt 23/12 (anh): giữ chặn lúc Lưu — không đổi cấu hình

Đối chiếu md:
- BKCH (`bang-ke-can-hang.md` dòng 14): *Họ và tên người giao hàng* "✔ khi trình ký trong hệ thống" — DEV rule 11390 `APPLY_WHEN STEP='SUBMIT'
  AND SIGN_SUBMIT_MODE='INTERNAL'` khớp. Lưu Dự thảo được; Gửi duyệt trong hệ thống bị chặn bằng câu bắt buộc (kiểm trước cổng D61).
- BBĐC (`bien-ban-doi-chieu.md` dòng 118): *Đại diện bên giao — Họ tên* ✔ không điều kiện — DEV rule 12482 kiểm khi Lưu (kèm SIGNER_ROLE SITE_HEAD).
  Kho đi không có người ⇒ không Lưu được ⇒ câu D61 (dòng 8) không hiện ở BBĐC. **Anh chốt giữ như hiện tại** (chặn lúc Lưu), không hỏi BA.
- Câu D61 thực tế chỉ hiện ở BBGN (bước bên giao giao theo vai). Kết quả nghiệp vụ như nhau: chân bên giao ĐCNB không bị bỏ qua.
