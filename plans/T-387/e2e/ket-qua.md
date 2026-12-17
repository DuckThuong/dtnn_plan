# T-387 E2E — kết quả (T-404, 17/12/2026)

Môi trường: web DEV http://10.15.24.72:8095 + BE/DB DEV, tài khoản admin (kịch bản chạy bằng `dev.cjs`, chặn mọi request ghi trừ khi ALLOW_WRITE=1). Không sửa dữ liệu có sẵn. Chi tiết B4/A70: `plans/T-406/ket-qua.md` (việc con T-406, đã duyệt). Kịch bản bổ sung D10/D15/B7: `t404rest.cjs` (cùng thư mục, chỉ đọc, BLOCKED=[]), log D10: `t404rest-d10.log`.

## Tổng hợp 5 việc

| Việc | Ca | Kết quả | Giá trị response / DOM |
|---|---|---|---|
| D10 | field-options DECISION_NO, PI nhánh 385/QĐ-DTNN (`1813f8b4-f20b-11f1-98b7-0242ac140006`, QĐ 37331, nhánh 37331:90055), METHOD=NHAP_DCNB — LNK / PNK / BBDC / BKPN | ĐẠT | HTTP 200; LNK/PNK/BBDC: 1 mục `{"value":"385/QĐ-DTNN","label":"385/QĐ-DTNN"}`; BKPN: 126 mục, có 385/QĐ-DTNN |
| D10 | Như trên, không PI | ĐẠT | LNK/PNK/BBDC 792 mục, BKPN 855 mục — đều có 385/QĐ-DTNN |
| D10 | Nguồn ô Số QĐ có nhánh 'QĐ điều chuyển giữa các Chi cục' | ĐẠT (SELECT DEV) | DOC_TYPE_FIELD DECISION_NO LNK 32232 / PNK 34088 / BBDC 34461 / BKPN 31575, UPDATED_BY `nhap-hang-261216-d10-qd-dc-giua-chi-cuc` |
| D10 | Mở LNK qua UI nhánh 37331:90055 bằng luong_chicuc3 | CHƯA KIỂM | Không chạy UI ở vòng này; API ở trên là cùng nguồn dữ liệu cho ô Số QĐ |
| D15 | BBDC/0002/2026/CC-KV3 (37537) — giá trị đã lưu | khớp brief | UNIT_PRICE `9750`, AMOUNT `97500000` (GET /business-minutes/37537) |
| D15 | BBDC/0002/2026/CC-KV3 — field-options UNIT_PRICE/AMOUNT với tham số của chính BBĐC (DECISION_NO 03/QĐ-CC-KV3, CONTRACT_NO TEST_03-QĐ-CC-KV3/HĐVC, CONTRACT_GOODS_ID 4505, WAREHOUSE_ID 91889, METHOD NHAP_DCNB) | KHÔNG ĐẠT | HTTP 200, `options: [{}]` (giá trị rỗng). Cùng SQL chạy trực tiếp trên DB DEV với cùng bind: `n=0` |
| D15 | BBDC/0837/2026/CC-HN (21689) — giá trị đã lưu | khớp brief | UNIT_PRICE `154000`, AMOUNT `15400000` |
| D15 | BBDC/0837/2026/CC-HN — field-options (807/QĐ-CC-HN, QA-AUTO-VT-DC-A/HĐVC, CGID 9200000000000001, WAREHOUSE_ID 16, NHAP_DCNB) | KHÔNG ĐẠT | HTTP 200, `options: [{}]` |
| D15 | BBDC-Z2-001/2026 (13541, NHAP_DTHAU) — giá trị đã lưu | khớp brief | UNIT_PRICE `10000`, AMOUNT `1000000` (GET trả DOC_NO trong attrs = `BBDC/0493/2026/CC-HN`, DOC_HEADER.DOC_NO = `BBDC-Z2-001/2026`) |
| D15 | BBDC-Z2-001/2026 — field-options (Z-261101-lt-dthau-GNV/QĐ-CCHN, Z-261101-lt-dthau/HĐMB, CGID 400, WAREHOUSE_ID 16, NHAP_DTHAU) | KHÔNG ĐẠT | HTTP 200, `options: [{}]` |
| B7 | Nguồn bộ lọc: field-options NHVK SERIAL_PROGRESS | ĐẠT | 4 mục, có `{"value":"KhongApDung","label":"Không áp dụng"}` |
| B7 | File xuất danh sách NHVK ra nhãn (không ra mã thô) | ĐẠT (T-398) | `Hoàn thành`, `Đang nhập`, `Hủy theo phiếu` (docHeaderIds 1031, 1030, 2465) |
| B7 | Danh sách / file xuất có dòng `Không áp dụng` | KHÔNG KIỂM ĐƯỢC | SELECT DEV 17/12: DOC_ATTR SERIAL_PROGRESS (STATUS=1) chỉ có DangNhap 17, HoanThanh 101, HuyTheoPhieu 15 — 0 bản ghi `KhongApDung`. Muốn có phải lưu lại NHVK có sẵn (vd 38001) ⇒ sửa dữ liệu có sẵn, ngoài phạm vi |
| B7 | Ô lọc trên UI danh sách NHVK | CHƯA KIỂM | Không chạy UI ở vòng này |
| B4 | 5 ca vi phạm (0TT+1TK, 2TT+1TK, 1TT+0TK, 1TT+2TK, trống) | ĐẠT | HTTP 400 `Tổ kiểm kê phải có đúng 1 Tổ trưởng và 1 Thư ký.`, BUSINESS_VALIDATION_FAILED (T-406 hàng 1–5) |
| B4 | Ca đủ vai lưu được | ĐẠT | HTTP 200, id 38231 `BBKK/0620/2026/CC-HN` và 38232 `BBKK/0621/2026/CC-HN` (T-406 hàng 6) |
| A70 | 37470 chọn HĐ `QA1201-TBNH2-02/HĐMB` | ĐẠT | Ngày ký `22/11/2026`, p-select `p-disabled`, `aria-disabled=true`, `tabindex=-1` (T-406 hàng 8) |
| A70 | Bỏ HĐ (nút x) | ĐẠT | Số HĐ + Ngày ký về rỗng; Hủy, không Lưu — SELECT DEV 37470 UPDATED_BY/UPDATED_AT vẫn null |
| A70 | Không chọn HĐ vẫn Lưu | ĐẠT | POST /create HTTP 200, id 38230, không có CONTRACT_NO (T-406 hàng 10) |

## Ca KHÔNG ĐẠT — đề xuất

**D15 field-options trả rỗng.** Nguyên nhân đã thấy trên DB DEV (SELECT):
- SQL DOC_TYPE_FIELD 34460 (UNIT_PRICE) / 34463 (AMOUNT) lọc hàng bằng `g.VALUE IN (SELECT TO_CHAR(GOODS_ID) FROM SYNC_CONTRACT_GOODS WHERE TO_CHAR(CONTRACT_GOODS_ID)=:CONTRACT_GOODS_ID)`.
- SYNC_CONTRACT_GOODS 4505 → GOODS_ID `52` (Muoi Iot); lưới PNK 37375/37511 → GOODS_ID `1515` (Muối ăn, bảng GOODS). Tương tự CGID 9200000000000001 → `29`, còn PNK 21485/21579 → `1505`. Bảng GOODS không có id 52/29/8 ⇒ join hàng luôn rỗng.
- Phần đơn giá gia quyền (ROUND(SUM(Q*P)/SUM(Q))) đúng: tính tay trên lưới PNK ra (5000×10000+5000×9500)/10000 = 9750 và (60×150000+40×160000)/100 = 154000, khớp brief.
- [Inference] Kết quả 9750/154000 của T-398 (16/12) chạy cùng CGID 4505 / 9200000000000001 không tái lập được hôm nay; tôi không kiểm chứng được lý do.

Đề xuất (cần SA/LEAD chốt, việc này chỉ kiểm thử nên tôi không sửa):
1. Nếu SYNC_CONTRACT_GOODS.GOODS_ID là mã danh mục hàng của hệ thống nguồn (khác GOODS.GOODS_ID): sửa điều kiện lọc hàng `g.VALUE IN (SELECT TO_CHAR(GOODS_ID) FROM SYNC_CONTRACT_GOODS …)` trong SOURCE_REF DOC_TYPE_FIELD 34460/34463 bằng một script mới. Điều kiện này có từ trước; script D15 giữ nguyên nó (`code/backend/config-engine-service/src/main/resources/db/update-nhap-hang-261216-d15-bbdc-don-gia-gia-quyen.sql:7` "giữ nguyên phần lọc phiếu"; chỉ thay đầu câu `:17` `c_r1_new` và đuôi câu `:19` `c_r2_new`). Hướng sửa: đối chiếu qua ánh xạ/GOODS_CODE, hoặc lọc theo GOODS_ID của lưới BBĐC thay vì qua SYNC_CONTRACT_GOODS.
2. Nếu là dữ liệu thử lệch (PNK lập với hàng khác hàng trong HĐ): dựng lại dữ liệu thử khớp HĐ rồi kiểm lại; không cần sửa script.

**B7 'Không áp dụng' trong danh sách / file xuất:** không có dữ liệu trên DEV. Đề xuất tester dựng 1 NHVK mới cho hàng không quản lý serial (BE có commit 3056cb25d) rồi xuất danh sách; hoặc anh OK cho lưu lại NHVK 38001.

## Chứng từ tạo trên DEV
`tao-moi.tsv`: TBNH 38230, BBKK 38231, BBKK 38232 (đều DuThao, admin_dtnn) — chờ xin OK dọn.

---

# Lịch sử — kết quả T-398 (đã huỷ 16:27 16/12/2026)

Môi trường: FE local :4400 → BE DEV / DB DEV (BE local :8104 không chạy lúc kiểm; việc chỉ đổi cấu hình DB). Không sửa dữ liệu có sẵn, không tạo chứng từ (không có dòng nào cho `tao-moi.tsv`).
Kịch bản: `%LOCALAPPDATA%\Temp\dtnn-jira\t398api.cjs`, `t398b4a70.cjs`, `t398b7.cjs`, `t398menu.cjs` (chạy bằng `dev.cjs`).

## Tiền điều kiện — ĐẠT (SELECT DEV)
- DECISION_NO LNK 32232 / PNK 34088 / BBDC 34461 / BKPN 31575 có `QĐ điều chuyển giữa các Chi cục` (G1 490/490/505/784), UPDATED_BY `nhap-hang-261216-d10-qd-dc-giua-chi-cuc`.
- BBDC UNIT_PRICE 34460 bắt đầu `SELECT (SELECT ROUND(SUM(Q*P)/NULLIF(SUM(Q),0),0)` (dài 1699); AMOUNT 34463 bắt đầu `SELECT (SELECT SUM(ROUND(Q*P,0))`, DEPENDS_ON có DECISION_NO.
- AP_DOMAIN SERIAL_PROGRESS: DangNhap, HoanThanh, HuyTheoPhieu, KhongApDung 'Không áp dụng' (STATUS 1).
- DOC_FIELD_RULE 10875–10878 MSG_KEY = `Tổ kiểm kê phải có đúng 1 Tổ trưởng và 1 Thư ký.`
- TBNH S01_INFO: CONTRACT_NO 35412 (SORT 8, SELECT, DEPENDS_ON DECISION_NO), CONTRACT_SIGN_DATE 35413 (LABEL, DEPENDS_ON CONTRACT_NO), NOTICE_SENT_AT dời SORT 10.

## D10 — ĐẠT (API) · UI chưa làm
| Ca | Kết quả | Giá trị |
|---|---|---|
| field-options/batch DECISION_NO, PI nhánh `e417cbe5…` (390/QĐ-CDTNN, VT), METHOD NHAP_DCNB | ĐẠT | LNK/PNK/BBDC: `["390/QĐ-CDTNN"]`; BKPN: 126 mục, có 390 |
| Như trên, không PI | ĐẠT | LNK/PNK/BBDC 792 mục, BKPN 855 mục — đều có 390/QĐ-CDTNN |
| DECISION_SIGN_DATE (390/QĐ-CDTNN) | ĐẠT | LNK `2026-12-10`, PNK label `10/12/2026` |
| UI lập LNK nhánh 37331:90055 (385/QĐ-DTNN, luong_chicuc3) | CHƯA KIỂM | — (brief mới; tôi thử nhánh 359/QĐ-DTNN bằng admin: nhánh Chi cục "Chưa thực hiện", không có ⊕ Lệnh nhập kho) |
| GET field-options PNK/BBDC/BKPN có 385, 315/QĐ-DTNN | CHƯA KIỂM | — |

## D15 — ĐẠT (API) · UI chưa làm
field-options/batch BBDC, bind thật; METHOD thử NHAP_DCNB / NHAP_DTHAU / NHAP_KHAC đều ra cùng số (không còn rẽ theo hình thức, không còn giá HĐ).
| Ca | Kết quả | UNIT_PRICE / AMOUNT |
|---|---|---|
| QĐ 03/QĐ-CC-KV3, HĐ TEST_03-QĐ-CC-KV3/HĐVC, CGID 4505, kho **91891** (PNK 37375 5000×10000, 37511 5000×9500; giá HĐ 500) | ĐẠT | 9750 / 97500000 |
| QĐ 807/QĐ-CC-HN, HĐ QA-AUTO-VT-DC-A/HĐVC, CGID 9200000000000001, kho **1775** (PNK 21485 60×150000, 21579 40×160000) | ĐẠT | 154000 / 15400000 |
| Ví dụ số lẻ — cùng biểu thức trên CTE (MCP oracle) | ĐẠT | (3×10000 + 7×9999)/10 = 9999,3 → 9999; (10001+10000)/2 = 10000,5 → 10001; Thành tiền 1,5×10001 + 2,25×9999 → 15002 + 22498 = 37500 |
| Ca 1 phiếu NHAP_DTHAU (BBDC-Z2-001/2026), kho 91889 / 16 như brief, mở BBĐC Dự thảo trên UI | CHƯA KIỂM | — |

## B7 — ĐẠT một phần
| Ca | Kết quả | Giá trị |
|---|---|---|
| field-options NHVK SERIAL_PROGRESS | ĐẠT | 4 mục, có `KhongApDung` → `Không áp dụng` |
| Xuất danh sách NHVK (POST /export, docHeaderIds 1031, 1030, 2465) — cột Trạng thái ra nhãn | ĐẠT | `Hoàn thành`, `Đang nhập`, `Hủy theo phiếu` (không ra mã thô) |
| Danh sách / file hiện `Không áp dụng` | CHƯA KIỂM ĐƯỢC | DEV không có NHVK nào đang lưu `KhongApDung` (vd NHVK 1031 — PNK/0017, hàng 25 không quản lý serial — vẫn lưu `DangNhap`). Cần lưu lại 1 NHVK (brief: 38001) bằng BE có commit 3056cb25d |
| Bộ lọc danh sách NHVK có 'Không áp dụng' (UI) | CHƯA KIỂM | — |

## B4 — ĐẠT 3/5 ca (gọi BE DEV, không tạo bản ghi)
POST `/business-minutes/create` BBKK (sao từ bản nháp 37593, chỉ đổi lưới STOCKTAKE_TEAM + 2 ô đếm):
| Ca | Kết quả | Response |
|---|---|---|
| chỉ Tổ trưởng | ĐẠT | 400 `Tổ kiểm kê phải có đúng 1 Tổ trưởng và 1 Thư ký.` |
| chỉ Thư ký | ĐẠT | 400 cùng câu |
| 2 Tổ trưởng (2 người khác nhau) + 1 Thư ký | ĐẠT | 400 cùng câu (cùng 1 người thì luật "Người đã chọn ở dòng khác." chặn trước) |
| 2 Thư ký / trống / đủ vai / qua UI | CHƯA KIỂM | — (UI bản nháp 37593 bị chặn trước bởi lỗi "Dòng kết quả 1 là dòng thêm tay (hàng thừa): vui lòng chọn Ngăn/Lô của dòng.") |
SELECT sau: 0 BBKK/TBNH mới do admin_dtnn / luong_chicuc3 tạo hôm nay.

## A70 — ĐẠT (qua menu)
luong_chicuc3: Quản lý nhập hàng → Nhập hàng → Lương thực → Nhập khác → 391/QĐ-CDTNN → ⊕ Thông báo giao hàng → form Tạo mới (không lưu):
- Ô `Số hợp đồng`: 1 mục `TEST1_391-QĐ-CDTNN/HĐMB` (API: CONTRACT_NO theo DECISION_NO 20/QĐ-CC-KV3 cùng kết quả).
- Chọn HĐ → `Ngày ký hợp đồng` = `12/12/2026`, không có ô nhập (khoá).
- Bản cũ TBNH 37882: 2 ô hiện, để trống.
