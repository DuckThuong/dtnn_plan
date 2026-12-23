# #2 D56 + D53 — E2E phần còn lại 23/12/2026 (FE :4400 + config-engine local + DB DEV, chỉ đọc)

Luật: `0-thiet-ke-tong-quan.md:559, 566, 569, 575`, `bang-ke-can-hang.md:68-69`, `phieu-nhap-kho.md:82-83` — chứng từ nhánh Điều chuyển nội bộ lấy
*Số QĐ / Ngày ký QĐ* theo **gốc cây** (trong 1 Chi cục → QĐ ĐCNB Chi cục; giữa các Chi cục → QĐ cấp Cục); nhánh đang có chứng từ còn hiệu
lực gắn số QĐ của chính nhánh thì giữ số đó tới Kết thúc (điều kiện B.3, `DocTransferHeldDecision`).

ⓐ BCKQ sau Kết thúc: **anh chốt bỏ 18/12**.

## ④ D53 — bấm ⊕ trên cây, đọc ô tự điền (KHÔNG Lưu, `BLOCKED []`)

| Ca | Cây / nhánh | Gốc (`rootDecisionNo`) | Đang giữ (`currentDecisionNo`) | Form ⊕ tự điền | Kết luận |
|---|---|---|---|---|---|
| Trong 1 Chi cục, **chưa có chứng từ**, có QĐ giao NV 1568 | 38607 / `38607:6` (admin_dtnn) | 1561/QĐ-CC-HN | — | BKCH: **1561/QĐ-CC-HN**, 23/12/2026 · PNK (đối chứng D56): **1561/QĐ-CC-HN** | **ĐẠT** (trước sửa: lấy QĐ giao NV) |
| Trong 1 Chi cục, nhánh đang dùng số QĐ giao NV | 36097 / `36097:6` | 1524/QĐ-CC-HN | 1525/QĐ-CC-HN (BKCH 36350, PNK 36359, BBGN, BBĐC… Đã duyệt gắn 1525) | BKCH: 1525/QĐ-CC-HN, 02/12/2026 | ĐẠT theo B.3 |
| Giữa các Chi cục, có QĐ giao NV 841 | 18673 / `18673:6` | F1-261116-muoi-dcnb-CUC/QĐ-CDTKV1 | — | BKCH: **F1-261116-muoi-dcnb-CUC/QĐ-CDTKV1**, 16/11/2026 | ĐẠT (trước sửa: 893) — xem ghi chú dữ liệu |
| Giữa các Chi cục, không QĐ giao NV | 35486 / `35486:90070` (luong_chicuc2) | 08/QĐ-DTNN | 03/QĐ-CC-KV2 (BKCH 37125 Chờ duyệt gắn 03) | BKCH: 03/QĐ-CC-KV2, 04/12/2026 | ĐẠT theo B.3 |
| Trong 1 Chi cục chỉ có QĐ ĐCNB | 38638, 37390 | — | — | Nhánh chưa mở ⇒ không có ⊕ Bảng kê cân hàng | Không chạy được (dữ liệu) |

Ô *Ngày ký QĐ* và *Năm kế hoạch* gọi nguồn với `DECISION_NO` = số form vừa điền (request `field-options/batch` trong log) ⇒ theo cùng QĐ.

**Ghi chú dữ liệu 18673 (không phải lỗi code):** QĐ ĐCNB Chi cục 18674 `F1-261116-muoi-dcnb-DCNBCC/QĐ-CCHN` (Đã duyệt) **không có
`BRANCH_KEY`** (lập trước khi có mã nhánh) nên `DocTransferHeldDecision` không coi là QĐ của nhánh ⇒ không giữ số; trong khi BKCH 19273
(Chờ duyệt), 19282 (Dự thảo), LNK 19066, TBNH 19040 của nhánh gắn số DCNBCC ⇒ BKCH lập mới ra số QĐ Cục, nhánh lẫn 2 số. Dữ liệu thử cũ
(16/11); sửa nếu cần: gán `BRANCH_KEY='18673:6'` cho 18674 (anh quyết).

## ⑤ Năm KH theo gốc cây

- `DocPlanYearResolver`: QĐ = năm *Ngày ban hành* của văn bản cấp Cục gốc (đi ngược căn cứ); chứng từ nhập = năm của QĐ nhánh (liên kết
  DECISION). Form: ô *Năm kế hoạch* nguồn theo `DECISION_NO` = số gốc / số đang giữ (log).
- DB DEV (mọi chứng từ nhánh ĐCNB / ĐCGCC có `BRANCH_KEY`): **không bản nào mang Năm KH khác năm của gốc cây**. DEV không có cây nào gốc
  và nhánh khác năm (cùng 2026) ⇒ không bấm được ca lệch năm.
- Phát hiện kèm (không thuộc D56): một số chứng từ để **trống** `PLAN_YEAR` — tháng 12 còn BBBGM 1/3, BBTGN_VT 1/1 (hồ sơ QLCL gắn nhánh
  theo mã nhánh, không có liên kết DECISION nên `decisionYear` không suy được). BCKQ / BBXNKL / PKNCL tháng 12 đủ năm. Nếu màn danh sách lọc
  theo Năm KH thì 2 loại QLCL này không ra — tách việc nếu cần.

## Dọn dữ liệu thử

QĐ Cục 38301 `407/QĐ-CDTNN` (Dự thảo, admin_dtnn, tạo 18/12 cho ca ⓐ, không chứng từ con) — anh chốt bỏ ⓐ ⇒ xoá mềm. **Chưa xoá được:** `DELETE business-minutes/delete/38301` qua BE local trả 400 `businessMinutes.policy.readOnly` (QĐ nhập hàng chỉ sửa / xoá từ màn Căn cứ quản lý hàng — header `X-Doc-Screen` thuộc `doc-policy.editing-screens`). Xoá tay ở màn Căn cứ quản lý hàng.
