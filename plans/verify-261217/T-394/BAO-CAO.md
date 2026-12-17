# T-394 — Verify mục (A): D21, D5, D13, D23, D4-E2E + câu hỏi KB-211 — báo cáo tổng 17/12/2026

Nguồn việc: `plan and other/qlnh-16-12-2026/task-ton-dong-261216.md:58-63`.
Chi tiết từng phần:
- BBKK (D21, D23): `plans/verify-261217/T-418/BAO-CAO.md` (vòng 2, E2E giao diện FE :4400 → DEV, 5 ảnh). Thay cho bản SQL-only vòng 1 ở `T-394/bbkk/BAO-CAO.md`.
- BKCH / BBĐC / BBGN (D5, D13, D4-E2E): `plans/verify-261217/T-419/ket-qua.md` (API thật trên BE DEV, token SSO; bản sao ở `T-394/bkch-bbdc/BAO-CAO.md`).
- KB-211: `plans/verify-261217/T-394/kb211-cau-hoi.md`.

## AC-1 — Kết luận từng ca

| Ca | Kết luận | Giá trị chính (DOM / response / DB) | Mức bằng chứng | Đề xuất |
|---|---|---|---|---|
| D21 (Q14) BBKK chỉ nạp dòng khớp (điểm kho × tên hàng) của QĐ | **KHÔNG ĐẠT** | QĐ 38235 (1559/QĐ-CC-HN, chỉ Phúc Lý × Muối ăn). BBKK lô 311 `goods=LT` ⇒ DOM lưới 1 dòng "Gạo tẻ trắng các loại" SL 60. `POST /config-engine/api/business-minutes/grid-rows` body `{code:BBKK, gridKey:STOCKTAKE_RESULT, params:{DOC_DATE,LOT_ID:311,COMPARTMENT_ID:310,STOREHOUSE_ID:16,WAREHOUSE_ID:311,CATEGORY_CODES:01}}` — không tham số QĐ. DB: `DOC_TYPE_GRID_PARAM` của 1196 = 0 dòng (LEAD SELECT lại 17/12). FE `document-dynamic-lookup.api.ts:74-82` chỉ gửi `{code, gridKey, params}` | E2E giao diện + response + SQL | **Bug/Update DB**: lưới 1196 (+ field 23797) lọc theo (điểm kho × tên hàng) của QĐ mở nhánh; QĐ không có hàng ở lô ⇒ bảng rỗng. Cần SA chốt cách đưa QĐ vào (DOC_TYPE_GRID_PARAM mới hay BE) |
| D23 (Q19) Tên hàng của dòng thêm | **ĐẠT ở lô trống / CẦN BA XEM ở lô có hàng cha** | Lô 231 trống, LT: 22 lựa chọn (Thóc tẻ + Gạo lá), Muối: "Muối ăn" (1515\|0). Lô 311 (tồn Gạo cha 1503): `field-options/batch` `STOCKTAKE_ITEM_KEY` có `ROW_LOT_ID:311` ⇒ `options: []`, DOM "Không có dữ liệu" | E2E giao diện + response | Hỏi BA: tồn ở hàng cha (1503) là dữ liệu test hay lỗi; nếu lỗi ⇒ Bug cho nguồn 23797 chấp nhận hàng đang có tồn kể cả không phải lá |
| D5 (Q10) BKCH hình thức khác, Giám sát trống, gửi duyệt trong hệ thống | **KHÔNG ĐẠT** | BKCH 38233: `PUT /business-minutes/38233/submit {signSubmitMode:INTERNAL}` ⇒ 400 `Bước ký "GIÁM SÁT" chưa có người giữ vai — không gửi duyệt được.` (trace e2686862…). Đối chứng Giám sát nhập tay (38234) cùng 400 | Response API (chưa DOM) | **Bug BE/BPMN**: chân GIÁM SÁT (BKCH_k1, `NHAP_LTM_CLKK_DK.bpmn:591`) phải bỏ qua như NGƯỜI GIAO ở hình thức khác (`bang-ke-can-hang.md:79`). [Unverified] chưa kiểm BE DEV đã deploy bản mới nhất |
| D13 (Q9) Popup ký ngoài BKCH: ngày ký | **ĐẠT** (lưu ý câu báo) | Ngày < Ngày lập ⇒ 400 "Ngày ký phải lớn hơn hoặc bằng Ngày lập."; ngày > hôm nay ⇒ 400 cùng câu (không nói "ngày hiện tại"); ngày = hôm nay + PDF ⇒ 200, `DaDuyet`, `SIGN_DATE=2026-12-17`. Ô 9 `READONLY_WHEN='ALWAYS'` (DOC_TYPE_FIELD 32687) | Response API + cấu hình DB (chưa DOM) | Không mở Bug; gửi BA/tester xác nhận câu báo cho ca ngày > hôm nay |
| D4-E2E (B5) BBĐC/BBGN hình thức khác không tự Đã duyệt; BKPNK vẫn Đã duyệt | **CHƯA KẾT LUẬN** | Không dựng được ca mới: create ⇒ 400 "Đã có Biên bản đối chiếu BBDC/0003… còn hiệu lực" / "…BBGN/0013…". Gián tiếp (DB): BBDC 38131 / BBGN 38133 ChoDuyet, chưa có chữ ký; BKPN 37976 DaDuyet | DB gián tiếp | Cần bộ dữ liệu sạch (QĐ + hợp đồng chưa có BBĐC/BBGN) hoặc tester Từ chối/Hủy 38131/38133 rồi lập lại — đề xuất giao tester/LEAD |

### Giới hạn chung (nêu thẳng)
- D21: ca Gạo hiện ra khi mở BBKK `goods=LT` trên QĐ loại Muối — có thể không phải luồng thực tế; chưa chạy ca "kho A × X, kho B × Y" và lô 323. Kết luận dựa thêm vào: request không mang QĐ + FE không lọc + SQL lưới không join QĐ.
- D21/D23 chạy bằng tài khoản `luong_chicuc1` (Chi cục KV I) vì `luong_chicuc3` không chọn được điểm kho của lô 311.
- D5/D13 chỉ có response API, chưa kiểm DOM (popup, ô 9 khoá).

## AC-2 — KB-211
`kb211-cau-hoi.md`: 19 câu (215, 218, 221, 224, 229, 232, 235, 238, 239, 240, 245, 248, 253, 254, 257, 260, 263, 266, 269), đủ 5 cột Mã | Câu hỏi | Căn cứ | Đề xuất | Trả lời (cột Trả lời để trống). Không sửa `qa-cau-hoi-261216.md`. [Unverified] bằng chứng DB lấy từ SELECT 16/12 của T-368, chưa SELECT lại 17/12.

## AC-3 — Dữ liệu DEV đã tạo
`tao-moi.tsv` cùng thư mục (gộp T-418 + T-419): cần dọn QĐ 38235, BKCH 38233 + tệp 33708 (đã duyệt, không tự xoá được). 38234 và 33707 đã xoá. Không sửa dữ liệu có sẵn, không sửa code/DB.
