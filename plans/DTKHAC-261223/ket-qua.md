# E2E LOCAL #28 — Dự thảo của người khác không giữ chỗ (23/12/2026)

BE local config-engine :8104 (nhánh `thuongtd6/feat/update-qlnh`, code chưa commit) so với BE DEV (bản cũ, gọi qua proxy FE :4400). DB DEV `dtnn_business`.
Người A = `luong_chicuc3` (Chi cục KV3), người B = `thukho_kv3` (cùng Chi cục KV3). Chỉ Lưu (POST create) / Xoá bản Dự thảo do chính tài khoản test tạo. Không Gửi duyệt, không ký, không ghi SQL.

## Kết quả

| Ca | Luật | Kết quả |
|---|---|---|
| 1 | BBGN UNIQUE_SCOPED 10895 (`WAREHOUSE_ID` trong phạm vi `CONTRACT_NO`) | **ĐẠT** |
| 2 | LNK SUM_SCOPED 10819 (trần `DOC_QTY` theo `NH_CONTRACT_SITE_KEY,CONTRACT_NO;GOODS_ID`) | **ĐẠT** |
| 3 | BCKQ một bản mỗi nhánh (`DocBranchKeyService.requireOnePerBranch`, AP_DOMAIN `IMPORT_ONE_PER_BRANCH_DOC_TYPE`) — ca thêm | **ĐẠT** (chỉ đo khi Lưu) |
| — | BB kiểm kê ngăn/lô, serial NHVK, kiểm lại khi Gửi duyệt | KHÔNG CHẠY (ngoài phạm vi bắt buộc; Gửi duyệt bị cấm trong phiên này) |

## Ca 1 — BBGN UNIQUE_SCOPED 10895

Dữ liệu: nhánh `37570:90055` (QĐ 15/QĐ-CC-KV3, Vật tư ĐCNB), HĐ `TEST_390-QĐ-CDTNN/HĐVC`, lô `WAREHOUSE_ID=92272` (thuộc ngăn 91890, nhà kho 91889 Vũ Thư), hai PNK Đã duyệt 37726 và 37785. Trước khi chạy, lô và hợp đồng này chưa có BBGN nào.
Trên DEV không có BBGN Dự thảo nào đang có `WAREHOUSE_ID`, nên bản của A do phiên này tạo.
Payload: `out/payload-bbgn-vtdcnb.json` (các ô lấy theo nguồn SQL: lưới GOODS gộp hai PNK, START_DATE 2026-12-11, UOM 2, UNIT_PRICE 0).

| Bước | Người | BE | HTTP | Câu báo / kết quả |
|---|---|---|---|---|
| A lưu bản 1 | luong_chicuc3 | LOCAL | 200 | id 38581 `BBGN/0017/2026/CC-KV3` Dự thảo |
| B lưu cùng khoá | thukho_kv3 | **DEV cũ** | **400** | "Đã có Biên bản giao nhận BBGN/0017/2026/CC-KV3 còn hiệu lực cho bộ này. Chỉ lập mới khi bản đó Từ chối hoặc Đã hủy." |
| B lưu cùng khoá | thukho_kv3 | **LOCAL mới** | **200** | id 38582 `BBGN/0018/2026/CC-KV3` Dự thảo |
| Đối chứng: A lưu bản 2 | luong_chicuc3 | LOCAL | 400 | "Đã có Biên bản giao nhận **BBGN/0017**…" (Dự thảo của A vẫn giữ chỗ, bản của B không được tính) |
| Đối chứng: B lưu bản 2 | thukho_kv3 | LOCAL | 400 | "Đã có Biên bản giao nhận **BBGN/0018**…" (Dự thảo của B giữ chỗ cho chính B) |
| Dọn | B rồi A | LOCAL | 200/200 | Xóa 38582, 38581 — "Xóa biên bản thành công" |

## Ca 2 — LNK SUM_SCOPED 10819 (trần số lượng hợp đồng)

Dữ liệu: HĐ `TEST1_150-CV-CDTNN/HĐMB`, hàng 1555, số lượng hợp đồng 5.000 Kg (`V_NH_GOODS_SOURCE`). Trước khi chạy, chưa có LNK nào còn hiệu lực: LNK 38438 đã Hủy, phần đã dùng là 0. Payload chép từ LNK 38438 (`out/payload-lnk-38438.json`), `DOC_QTY` 3.000.
A 3.000 + B 3.000 = 6.000, lớn hơn trần 5.000. Nếu bỏ Dự thảo của A thì B chỉ có 3.000, không vượt trần.

| Bước | Người | BE | HTTP | Câu báo / kết quả |
|---|---|---|---|---|
| A lưu 3.000 | luong_chicuc3 | LOCAL | 200 | id 38584 `LNK/0021/2026/CC-KV3` Dự thảo |
| B lưu 3.000 | thukho_kv3 | **DEV cũ** | **400** | "Số lượng nhập kho vượt số lượng còn lại của hợp đồng. Số lượng hợp đồng: 5.000 Kg; đã lập: 3.000 Kg; còn lại tối đa: 2.000 Kg." |
| B lưu 3.000 | thukho_kv3 | **LOCAL mới** | **200** | id 38585 `LNK/0022/2026/CC-KV3` Dự thảo |
| Đối chứng: A lưu thêm 3.000 | luong_chicuc3 | LOCAL | 400 | "… đã lập: **3.000** Kg; còn lại tối đa: 2.000 Kg." (chỉ cộng Dự thảo của A, bỏ 3.000 của B) |
| Đối chứng: A lưu thêm 3.000 | luong_chicuc3 | DEV cũ | 400 | "… đã lập: **6.000** Kg; còn lại tối đa: 0 Kg." (bản cũ cộng cả Dự thảo của B) |
| Dọn | B rồi A | LOCAL | 200/200 | Xóa 38585, 38584 |

## Ca 3 — BCKQ một bản mỗi nhánh (ca thêm)

Dữ liệu: nhánh `38388:90055` (QĐ 34/QĐ-CC-KV3). BCKQ 38397 đang Từ chối, BCKQ 38402 đã Hủy, nên nhánh chưa có BCKQ nào còn hiệu lực. Payload chép từ 38397 (`out/payload-bckq-38397.json`).

| Bước | Người | BE | HTTP | Câu báo / kết quả |
|---|---|---|---|---|
| A lưu | luong_chicuc3 | LOCAL | 200 | id 38586 `BCKQ/0006/2026/CC-KV3` |
| B lưu | thukho_kv3 | **DEV cũ** | **400** | "Nhánh đã có chứng từ loại này còn hiệu lực (BCKQ/0006/2026/CC-KV3) — mỗi nhánh chỉ một bản." |
| B lưu | thukho_kv3 | **LOCAL mới** | **200** | id 38589 `BCKQ/0007/2026/CC-KV3` |
| Đối chứng: A lưu bản 2 | luong_chicuc3 | LOCAL | 400 | "Nhánh đã có chứng từ loại này còn hiệu lực (BCKQ/0006/2026/CC-KV3)…" |
| Dọn | B rồi A | LOCAL | 200/200 | Xóa 38589, 38586 |

Chưa kiểm phần "BCKQ kiểm lại một bản mỗi nhánh khi Gửi duyệt" (`DocHeaderServiceImpl.java:1624`), vì phiên này không được Gửi duyệt.

## Dữ liệu tạo trong phiên (`tao-moi.tsv`): SELECT sau khi dọn

```sql
SELECT DOC_HEADER_ID, DOC_NO, DOC_TYPE_CODE, APPROVAL_STATUS, STATUS, CREATED_BY, BRANCH_KEY
FROM DOC_HEADER WHERE DOC_HEADER_ID >= 38581 AND CREATED_BY IN ('luong_chicuc3','thukho_kv3','thuong_test','admin_dtnn');
```
| id | số | loại | người lập | STATUS |
|---|---|---|---|---|
| 38581 | BBGN/0017/2026/CC-KV3 | BBGN | luong_chicuc3 | 0 |
| 38582 | BBGN/0018/2026/CC-KV3 | BBGN | thukho_kv3 | 0 |
| 38584 | LNK/0021/2026/CC-KV3 | LNK | luong_chicuc3 | 0 |
| 38585 | LNK/0022/2026/CC-KV3 | LNK | thukho_kv3 | 0 |
| 38586 | BCKQ/0006/2026/CC-KV3 | BCKQ | luong_chicuc3 | 0 |
| 38589 | BCKQ/0007/2026/CC-KV3 | BCKQ | thukho_kv3 | 0 |

Cả 6 bản đã xoá mềm (STATUS=0, APPROVAL_STATUS vẫn DuThao). Các số BBGN 0017–0018, LNK 0021–0022 và BCKQ 0006–0007 của CC-KV3 đã được cấp nên dãy số sẽ bị nhảy. Không có bản nào bị lưu lọt trên BE DEV cũ: mọi lần lưu trên DEV đều trả 400.

## Ghi chú về cách đo

- `BLOCKED []` ở mọi lần chạy, kể cả các lần đọc không bật `ALLOW_WRITE`.
- `CE_LOCAL hits 2` ở mọi lần chạy LOCAL. Hai lượt này là GET của trang (`import-notices/unseen`, `my-work/summary`). Các lệnh tạo / xoá không đi qua route của trang. Chúng do `api()` của harness gửi thẳng tới `http://localhost:8104/api/...`, nên không được tính vào số hits.
- Bằng chứng hai BE là hai bản khác nhau: cùng một payload nhưng DEV trả "đã lập 6.000" và 400 cho B, còn LOCAL trả "đã lập 3.000" và 200 cho B.
- [Inference] DEV không đặt `CE_LOCAL`, nên `api()` gọi `localhost:4400/config-engine/api` và proxy FE chuyển về BE DEV. Kết luận này đọc từ code `e2e1223.cjs` và cấu hình proxy đã ghi nhận; tôi chưa đọc log phía server để xác nhận.

## Rà code (không sửa)

- Không thấy bug trong phạm vi đã chạy.
- Đã kiểm thêm `DocStocktakeUniqueGuard` (gọi `ownerFor(…, null, null)`, tức không truyền method / processKey). Luật ACTION_POLICY của BBKK (14458) chỉ có điều kiện `DIRECTION = 'IMPORT'`, nên việc không truyền method / processKey không làm mất cờ. Chưa chạy E2E cho BB kiểm kê.
- [Inference] `DocDraftOwnerPolicy` áp cho mọi loại IMPORT có cờ `draftOnlyCreator`. Như vậy QDNH (luật 14402 / 14456) và TTNH (14403) cũng được áp nếu có luật UNIQUE_SCOPED / SUM_SCOPED. Brief chỉ liệt kê 11 loại; nếu chỉ muốn áp cho 11 loại đó thì cần BA / anh xác nhận. Chưa kiểm trên dữ liệu.

## Tệp trong thư mục

- `doc.cjs`: kịch bản (ACT=dump|create|delete|get).
- `run.sh`: chạy theo user, chọn BE LOCAL hoặc DEV.
- `log-c{1,2,3}-*.txt`: log từng bước.
- `out/`: payload và bản dump nguồn.
- `tao-moi.tsv`: danh sách chứng từ đã tạo.
