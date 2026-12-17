# Task tồn đọng QLNH — 16/12/2026 (mốc docs `72eb0f0ec`, sau vòng 84 + 86–89; rà lại 17/12 theo mốc `3c3404c57`, gồm vòng 90–91)

> **Rà docs 17/12/2026 (LEAD, anh yêu cầu 11:07 — "update plan và file QA cho những case mà docs xử lý được"):** đối chiếu 33 câu QA với BA-84 + md mốc `3c3404c57` (BA đã merge vòng 90–91 sáng 17/12). Chi tiết từng câu đã xử lý ở `bao-cao-tong-hop-261216.md` mục 3e.1–3e.2 (đã bỏ khỏi file QA theo yêu cầu anh 11:34). Thay đổi trong tệp này:
> - **(A) D5, D21 đổi từ Verify sang Bug dev** — docs đã trả lời (bkch:79 chân Giám sát bị bỏ qua; BA-84:41 nạp theo cặp), E2E 17/12 KHÔNG ĐẠT ⇒ code lệch, **không còn chờ BA**.
> - **(C) → B.2:** D9 + D48 (Q3.1 đã có ở tong-quan:403; Q3-SA dev tự quyết; gộp Q3.2) và V84-B8 (B8.1 dev tự quyết).
> - **B.2 đổi phạm vi:** D49 (quy-uoc:132-136, 203-206, 366 vòng 90 R02 — chứng từ nhập hàng giữ nguyên: PDF, Tải file ở Dự thảo/Chờ duyệt/Đã duyệt/Đã hủy; D49 chỉ còn QLVB + màn QĐ/công văn: Word, Dự thảo + Đã duyệt), D55 (qdnh:145 vòng 90 R02 — popup ở cây có Tải file (Word) · In · Đóng, không còn "chỉ Đóng").
> - **Việc mới D59–D63:** D59 bút toán khi QĐ xử lý bị thay (vòng 90 R01 + 91 R01) · D60 Bug Thẻ lô DCGCC (Q20.2) · D61 Bug câu báo ĐCNB riêng (Q5.1 vế 2) · D62 rà Jasper PNK Nợ/Có (Q8.1) · D63 rà code các sửa T vòng 90–91.
> - **D25 (T-392) mở rộng cho Thẻ KK:** the-kiem-ke:69 đã có ô Mã QHNS (đề xuất cũ Q23.1 "không thêm ô" sai) — LEAD đã OK nhóm 3 làm trong T-427, dùng lại cột `STOCK_CARD.BUDGET_REL_CODE`, không DDL thêm.
> - **Câu hỏi còn gửi BA: 10** (trước 33; bỏ cả 3 dòng "nhờ sửa md" và B6.1 vì đã có kết luận). Còn chặn việc: Q11-SA (D15), CAT-SA (Thẻ lô DEV), Q19.1 (D23), Q20.3 (D30 kế thừa tới Chi cục), Q88-SA (D58).

> **T-401 — mốc docs `72eb0f0ec`** (trước: `612fe7ce0`): cộng dồn vòng 86–89 (BC mục 3c, 3d). Việc mới D49–D58 (D49–D51, D56 sửa code · D52–D55, D57, D58 verify).
>
> **Ảnh hưởng tới lô 3 đang chạy:**
> - **T-387 (D10, đã xong):** D10 chỉ thêm kind "QĐ điều chuyển giữa các Chi cục" cho 34088/32232/34461/31575. SELECT DEV 16/12: bốn ID này đã có kind đó, còn **5579** (Báo cáo kết quả, doc_type 310) chưa có. [Inference] T-387 là nguồn thay đổi ở bốn ID nói trên. Phần 5579 gộp vào D56.
> - **T-389 (D16 BBGN tổng theo ĐVT, đang sửa lại):** cùng chứng từ BBGN với D57. Không đụng nhau: D57 chỉ verify, không có cột serial.
> - **T-390 (V84-B6, Việc của tôi):** D49 sẽ sửa `my-work-preview.service.ts:100` (`downloadAlways`), cùng vùng màn Việc của tôi. Khi mở D49 phải khai tệp để tránh trùng với T-390.
> - **T-394 (verify mục A):** chưa gồm D52–D55, D57, D58. Đây là việc verify mới, cần mở lô sau.
> - **T-385, T-386, T-388, T-391, T-392, T-393, T-371:** không bị vòng 86–89 tác động.

> **T-382:** cộng dồn từ `plan and other/qlnh-14-12-2026/task-ton-dong-261214.md`. Đợt này BA trả lời 34 câu (BA-84). Các task (C) cũ đã có câu trả lời được chuyển lên **B.2** (hoặc **(A)** nếu chỉ còn verify/dev tự xác minh), **giữ mã D/A cũ và ghi kèm (= V84-…)**. Việc mới không có task cũ: V84-B4, V84-B6, V84-B7, V84-B8. Tổng **28 task V84**: B.2 có 24 · (A) có 1 · (C) có 3. Mốc trước: `9d74ec441`.

> Mục đích: một bảng để anh nắm flow — việc nào còn phải làm, đang kẹt ở đâu, ai/bước nào gỡ. **Không chép việc đã xong** (danh sách đã xong ở `bao-cao-tong-hop-261216.md` Bảng 1 và `bao-cao-tong-hop-261214.md` Bảng 1).
> Câu hỏi BA chi tiết ở **`qa-cau-hoi-261216.md`**; câu SA / tester / PM ở **`cau-hoi-SA-tester-PM-261216.md`** (cột "Chờ gì" chỉ ghi mã câu).
> Gộp trùng giữa: task cũ D1–D48 / A## / PM (`task-ton-dong-261214.md`) · 28 task V84 (PL mục 2.1) · 34 câu BA-84 (RS-A mục 3). Mỗi việc chỉ xuất hiện 1 lần; mã trùng ghi trong ngoặc (vd D19 (= V84-Q02)).
> Theo phản hồi của anh (14/12 15:19): tệp này **không ghi việc thao tác repo**. Việc đã có code chỉ ghi phần nghiệp vụ còn thiếu (vd "chờ tester verify DEV").
> Chỉ đọc docs/code + DB DEV (SELECT); không sửa code / docs/business / DB.

Viết tắt nguồn: **BC** = `plan and other/qlnh-16-12-2026/bao-cao-tong-hop-261216.md` · **TTD14** = `plan and other/qlnh-14-12-2026/task-ton-dong-261214.md` · **TH** = `plans/ra-soat-docs-261214/tong-hop-3-phan.md` · **PL** = `plans/ra-soat-v84-261216/plan-qlnh-261216.md` (mục 3, #n) · **RS-A** = `plans/ra-soat-v84-261216/bao-cao-ra-soat-ba-v84-261216.md` · **TL** = `plans/ra-soat-v84-261216/dev-tra-loi-ba-v84-261216.md` · **BA-84** = `docs/business/docs/nhap-hang/Q&A/ba-review-261215-1402-nhap-hang-phan-hoi-34-cau-vong-84.md`.

## Phần LinhDT101 (dev của anh — anh chốt 14/12 17:11: gộp vào plan chung)

Theo file kế hoạch PB8 (`docs/business/docs/xuat-hang/TAI_LIEU_THIET_KE_GIAO_DIEN/3.DTNN - ToanDuAn_Ke hoach va tien do chi tiet.xlsx`, sửa lần cuối 26/11): LinhDT101 nhận BCKQ, BKPNK, Đồng bộ văn bản QLVB (4 hình thức LT/Muối), Thẻ/Sổ kho, Thẻ kiểm kê, Thẻ lô. Các task thuộc phần này (đã có trong các bảng dưới, không tách riêng):

| Mảng | Task | Đang ở |
|---|---|---|
| QLVB | V83-R02 | Lô 1 — T-282 xong (xem `bao-cao-thuc-thi-lo1-261214.md`) |
| QLVB | D39, D40 | Lô 2 — xong |
| Thẻ kho | D26 (= A47), A72-lọc | Lô 2 — xong; A72-lọc rà 16/12 Khớp |
| BCKQ | D35 | Lô 2 — xong |
| Thẻ kho / TKK | D25 (= V84-Q23), D27 (= V84-Q27), D28 (= V84-Q24), D32 (= V84-Q25), D33 (= V84-Q26) | (B.2) — BA đã trả lời ở BA-84 |
| Thẻ lô | D29 (= V84-Q21, A53), D30 (= V84-Q20, A54), D31 (= V84-Q22, A55), A71 (= V84-B10) | (B.2) — BA đã trả lời ở BA-84 |
| BCKQ / BKPNK | D10 (= V84-Q04); PM-2521 (tester verify) | (B.2) / (C) tester |

## Flow

```
(B) anh quyết (mở lô V84, gửi QA) ─► (A) dev làm / rà ─► verify DEV ─► tester verify ─► Jira Closed
                    ▲                                          ▲
(C) BA / SA / tester trả lời câu hỏi (qa-cau-hoi-261216.md)   (D) môi trường DEV/SIT thông
```
Chỉ tính "Hoàn thành" khi verify DEV đạt theo yêu cầu issue (BC, mục Quy tắc).

## Điểm mới phát hiện khi lập tệp này (chưa có trong TTD14)

- **D19 (= V84-Q02) xung đột với commit `1533e3e31` (PM-2547):** commit này giữ chặn ngày ký tương lai cho LNK (`DocExternalSignDateRules.java:91-96`) và có 2 test khoá hành vi BA-84 vừa bác (`DocExternalSignDateRulesTest.java:185`, `DocHeaderExternalApprovalDateTest.java:53`). Đưa lên đầu nhóm Cao.
- **D3 (= V84-Q16)** và **V84-B6** sửa ngược hành vi đã làm 09/12 (plan 09/12 #4/#18; commit `a2facd563`).
- **PM-2039 (= B1):** BA chốt kiểu 2 không cần sheet phụ ⇒ hướng cũ "thêm sheet kiểu 2" bỏ; chỉ còn tester xác nhận để đóng Jira.
- **PM-2013 (= Q29):** BA chốt giữ như hiện tại (thuộc QLCL) ⇒ phía QLNH không còn việc, bỏ khỏi (C).

## Đã chuyển ra khỏi bảng (cập nhật 16/12/2026, T-382)

Giữ nguyên các mục "Đã chuyển ra" của TTD14 (lô 1 T-289; Dọn-E2E `c841d0e9cb26`; lô 2 T-345). Chi tiết ở TTD14 mục "Đã chuyển ra khỏi bảng" và `bao-cao-thuc-thi-lo1-261214.md`, `bao-cao-thuc-thi-lo2-261215.md`.

Thêm 16/12:
- **(B.2 lô 2, ✅ DONE):** D2, D14, D17, D24, D26, D35, D36, D37, D39, D40, D41, D42, D45 — bỏ khỏi B.2 (đã ghi DONE ở TTD14). Phần còn thiếu của từng việc ở Bảng 3 `bao-cao-thuc-thi-lo2-261215.md`.
- **(A) đã rà xong 16/12 (T-360, T-368, T-369):** D46 Khớp · T11-9 Khớp · A72-lọc Khớp · MP-cũ đã cập nhật. Kết luận ở BC Bảng 1. Phần còn lại: KB-211 (Lệch chưa gửi, giữ ở (A)), T11-10 (chuyển B.1).
- **(C) đóng do BA-84 trả lời, không lập task V84:** PM-2013 (Q29 — giữ hiện tại, thuộc QLCL). D38 đóng phần docs (Q1 — md `quy-uoc:205` không cần sửa); phần code lên B.2 là D38 (= V84-Q01).
- **(C) chuyển lên (A) để verify (BA-84 xác nhận code đã khớp):** D5 (Q10), D13 (Q9), D23 (Q19).
- **(C) chuyển lên B.2 (BA-84 đã trả lời):** D3, D6, D7, D10, D11, D12, D15, D16, D19, D20, D25, D27, D28, D29, D30, D31, D32, D33, D38, A70, A71 (mã V84 kèm theo ở B.2). D21 lên (A). D9 + D48, D34 vẫn ở (C) vì còn câu hỏi chặn.

## (A) Làm ngay được — không chờ ai

| Mã | Việc cần làm | Loại | Ưu tiên | Chờ gì | Bước tiếp theo | Nguồn |
|---|---|---|---|---|---|---|
| 🔴 **D21 (= V84-Q14) — đổi thành Bug 17/12** | BBKK chỉ nạp dòng tồn khớp cặp (điểm kho × tên hàng). **E2E T-394 KHÔNG ĐẠT** (QĐ 38235 chỉ Muối, BBKK lô 311 vẫn nạp Gạo SL 60): API `grid-rows` lưới 1196 không nhận tham số QĐ (`DOC_TYPE_GRID_PARAM` 1196 = 0 dòng; FE `document-dynamic-lookup.api.ts:74-82`). Nghiệp vụ đã chốt BA-84:41 ⇒ không chờ BA (Q14-SA đóng 17/12) | Bug DB (+BE) | TB | không | Thêm `DOC_TYPE_GRID_PARAM` `DECISION_NO` → SQL lưới join lưới hàng của QĐ (chỉ cấu hình) hoặc BE suy QĐ từ nhánh; script + ROLLBACK, E2E lại 38235 | PL #16; RS-A #17; `plans/verify-261217/T-394/BAO-CAO.md`; BC 3e.1 Q14-SA |
| 🔴 **D5 (Q10) — đổi thành Bug 17/12** | BKCH hình thức khác + trình trong hệ thống + ô Giám sát nhập tay ⇒ chân *Giám sát* bị bỏ qua như *Người giao*, chuỗi chỉ còn Thủ kho (bkch:79, vòng 77 R06 + BA chốt 15/12). **E2E T-394 KHÔNG ĐẠT:** Gửi duyệt 400 `Bước ký "GIÁM SÁT" chưa có người giữ vai` (38233; 38234 nhập tay cùng lỗi) | Bug BE/BPMN | TB | không (Q10-SA đóng 17/12) | Cho chân GIÁM SÁT (BKCH_k1, `NHAP_LTM_CLKK_DK.bpmn:591`) vào danh sách chân không tài khoản bị bỏ qua ở hình thức khác như NGƯỜI GIAO; test BE; E2E lại. [Unverified] chưa kiểm DEV đã cài BE mới nhất | RS-A #3; TL:19; `plans/verify-261217/T-419/ket-qua.md`; BC 3e.1 Q10-SA |
| D13 (verify Q9) | E2E popup ký ngoài BKCH sau PM-2547: ô 9 khoá, ngày ngoài [Ngày lập, hôm nay] bị chặn | Verify E2E | TB | DEV-SSO | — | RS-A #13; TL:34 |
| D23 (verify Q19) | E2E BBKK: lô trống ⇒ Tên hàng liệt kê mọi mặt hàng lá của loại hàng; lô có hàng ⇒ đúng mặt hàng của lô | Verify E2E | TB | DEV-SSO | — | RS-A #20; TL:41 |
| D52 (verify V86-R01) | E2E bản in BKCH nhập: ô *Đơn vị* in tên Chi cục của nhánh (cả ĐCNB), như PNK/LNK | Verify E2E | Thấp | DEV-SSO | Lệch thì đổi thành Bug DB (`${ORG_UNIT}` BKCH) | BC 3c; V86-R01 |
| D53 (verify V86-T01a) | E2E BKCH nhánh ĐCNB: *Ngày ký QĐ* + `DECISION_NO` lấy theo văn bản gốc cây (QĐ điều chuyển nội bộ Chi cục / QĐ cấp Cục), không lấy QĐ giao NV | Verify E2E | TB | DEV-SSO | Lệch thì sửa `assignDecisionNo` (`import-tree-branch-nodes.ts:305-313`) / nguồn `DECISION_NO` | BC 3c; V86-T01a |
| D54 (verify V87-R02b) | E2E Căn cứ quản lý hàng: văn bản có bản Word tải lên ⇒ Xem hiển thị bản tải lên ở Dự thảo / Chờ duyệt / Từ chối / Đã hủy; Đã duyệt hiển thị bản QLVB | Verify E2E | TB | DEV-SSO | Fail thì đổi thành Bug BE (`RENDER:470-492`) | BC 3c; V87-R02 |
| D55 (verify V87-T02 → **đổi theo vòng 90 R02, 91 T03**) | Popup *Xem văn bản* ở màn cây tiến trình (node QĐ/công văn): hiển thị **bản QLVB trả về** như Căn cứ quản lý hàng khi Đã duyệt, nút **Tải file (Word) · In · Đóng**; riêng văn bản nguồn *ke-hoach*: **Tải file (bản PDF) · Đóng**, không In, không Word. *(Thay mô tả cũ "chỉ nút Đóng" — qdnh:145, quy-uoc:366 sửa 16–17/12)* | Verify E2E | Thấp | DEV-SSO | Lệch thì sửa popup ở cây (không dùng `DocumentPrintPreviewDialog` của chứng từ — quy-uoc:366) | BC 3c; V87-T02; qdnh:145; quy-uoc:366 |
| D59 (vòng 90 R01 + 91 R01) — **mới 17/12** | QĐ xử lý chênh lệch Đã duyệt **không hủy được**; khi bị bản thay thế *Đã duyệt* thay thì **đảo bút toán bản cũ rồi ghi lại**, cả hai mang mốc duyệt của bản thay thế (không ghi lùi, không đụng tháng đã chốt); Hủy riêng Phiếu nhập bù thì không đảo | Rà code (BE inventory) | TB | không | Rà Thẻ kho / Thẻ KK / tồn: có còn luồng "Hủy QĐ thì đảo" và có xử lý bản thay thế chưa; lệch thì tách task Update | quy-uoc:123; qlvb:243; the-kho:39; the-kiem-ke:99, 123, 143 |
| D62 (Q8.1) — **mới 17/12** | Báo cáo Jasper (report-service) nào còn xuất cột Nợ/Có của PNK thì bỏ cho PNK, giữ PXK/PHH (BA-84:26, 94 — Xem/In/báo cáo theo mẫu in) | Rà code/DB | Thấp | không | Tra `REPORT_CONFIG`/`.jrxml` có cột Nợ/Có PNK; có thì tách task | BC 3e.1 Q8.1 |
| D63 (vòng 90 T01–T07, 91 T02–T03) — **mới 17/12** | Rà code các chỗ md sửa vòng 90–91 chưa có trong lô: ĐCNB gồm Vật tư (tong-quan:569, 575); QĐ giao NV ĐCNB không còn là văn bản phụ (tong-quan:455, 506; qlvb:31); qlvb:245; tong-quan:176; quy-uoc:197; tong-quan:67, 318 | Rà code | TB | không | Ghi Khớp / Lệch như BC 3c; lệch thì tách task | `Q&A/ba-review-261216-1615-…-vong-90…md`; `…-1644-…-vong-91…md` |
| D57 (verify V88-R02) | BBGN Vật tư không có cột serial / quy cách thiết bị: SELECT DEV 16/12 đã xong (doc_type 403 không có FIELD_KEY serial), còn E2E mở BBGN Vật tư | Verify E2E | Thấp | DEV-SSO | Còn cột serial thì đổi thành Bug DB (STATUS=0 + ROLLBACK) | BC 3d; V88-R02 |
| D58 (verify V88-R01 + C1) | E2E quyền thao tác node (⊕, Bắt đầu, Kết thúc): user chỉ có quyền kho ở Cục ⇒ chỉ xem trên nhánh Chi cục; user có quyền kho ở Chi cục (dù ORG_UNIT là Cục) ⇒ thao tác được. Kiểm luôn SIT: `AP_DOMAIN IMPORT_BRANCH_RULE.BRANCH_ACTION_OWN_UNIT_ONLY` đã bật chưa (DEV: bật) | Verify E2E | TB | DEV-SSO; BA Q88-SA (thu hẹp 17/12: vòng 88 R01 / tong-quan:601 chốt quyền thao tác theo Quản trị hệ thống, Phân quyền kho chỉ cho xem ⇒ code dùng `CAN_VIEW` có thể lệch; chờ BA chỉ rõ thiết lập nào) | Lệch thì sửa `DocBranchUserScope.canOperate` | BC 3d; V88-R01; C1; tong-quan:601 |
| D4-E2E (verify B5) | E2E giao diện BBĐC/BBGN hình thức khác (FE `ecaf4615`) — người lập trùng cấp cuối không tự Đã duyệt; BKPNK vẫn Đã duyệt | Verify E2E | TB | DEV-SSO | Phần tồn lô 1 Bảng 3 | RS-A #5; TL:21 |
| KB-211 | Đưa 19 mã Lệch (kịch bản 211–271) thành câu hỏi BA/SA | Docs (test) | TB | không | Lập danh sách từ `plans/verify-261215/KB-211-doi-chieu.md` (E1–E9). Chưa gộp vào `qa-cau-hoi-261216.md` | TTD14 (A) KB-211 |

## (B) Chờ anh quyết

### B.1 Quyết định

| Mã | Việc cần làm | Loại | Ưu tiên | Chờ gì | Bước tiếp theo | Nguồn |
|---|---|---|---|---|---|---|
| Gửi-QA | Gửi `qa-cau-hoi-261216.md` cho BA — gửi nguyên file (**10 câu**, chỉ câu docs chưa trả lời); 23 câu đã có kết luận (docs / BA-84 / dev tự quyết) đã bỏ khỏi file 17/12, tra ở BC mục 3e. Câu PM ở `cau-hoi-SA-tester-PM-261216.md` §3 | Vận hành | Cao | anh gửi | Nhận trả lời thì ghi cột Trả lời; câu đóng chuyển vào mục Câu đã đóng của file SA/tester/PM | BC mục 5 (b) |
| Lô-V84 | Mở lô triển khai 28 task V84, chọn task và quyết có tạo Jira không | Vận hành | Cao | anh (BC mục 5 (a)) | Đề xuất thứ tự: D19 (= V84-Q02) → D3 (= V84-Q16) → TB không chờ ai → TB có câu phụ → Thấp → (C) khi có trả lời | BC mục 5 |
| Q2-PM | Báo người làm PM-2547 (`1533e3e31`) trước khi đổi 2 test LNK của D19 (= V84-Q02) | Vận hành | Cao | anh (BC mục 5 (c)) | Thống nhất xong mới sửa test | PL #1 ⑦; câu PM Q2-PM |
| T11-10 | Mở Jira riêng cho nút "KNCL sau khi nhập kho" hiện 2 lần (BPMN CLKK, ngoài phạm vi QLNH) | Vận hành | Thấp | anh (BC mục 5 (d)) | — | TTD14 (A) T11-10 |

### B.2 Task docs **không chờ BA** — làm được ngay khi anh mở lô

Câu hỏi phụ ghi ở cột "Chờ gì" không chặn việc bắt đầu (PL mục 9; TK mục 4.6).

| Mã | Việc cần làm | Loại | Ưu tiên | Chờ gì | Bước tiếp theo | Nguồn |
|---|---|---|---|---|---|---|
| **D19 (= V84-Q02, A20)** | LNK ký ngoài: gỡ chặn Ngày phê duyệt sau hôm nay; cận trên = *Có giá trị đến hết ngày*; PNK + BKCH giữ ≤ hôm nay. **Xung đột commit `1533e3e31` (PM-2547)**: commit này giữ chặn LNK và có 2 test khoá (`DocExternalSignDateRulesTest.java:185`, `DocHeaderExternalApprovalDateTest.java:53`) | DB+BE+FE (Bug) | **Cao (đầu tiên)** | anh mở lô; Q2-PM; BA Q2.1, Q2.2 (không chặn) | Bật cờ `externalApprovalDateFutureAllowed` cho LNK qua ACTION_POLICY `externalApprovalOptions.allowFutureDate` (điểm kiểm có sẵn `DocHeaderServiceImpl.java:1695-1702`, không viết luồng mới) + ROLLBACK; tắt luật 10816; sửa 2 test PM-2547 cho LNK; giữ `requireUpperBound` BKCH (11377) và chặn PNK | PL #1; RS-A #10; TL:31 |
| D3 (= V84-Q16) | QTK đơn vị đến không đổi chân đơn vị đi; QTK đi đổi chân đi; Cục chỉ Xem (sửa ngược #4/#18 plan 09/12) | BE (Bug) | Cao | anh mở lô; BA Q16.1 | Tách chân theo đơn vị (`DocTransferOrigin.branchesOf`), sửa comment `:74,:259`, sửa test `DocSignerAdminServiceTest :70,:319` | PL #2; RS-A #1; TL:17 |
| D10 (= V84-Q04) | Số QĐ / Ngày ký theo QĐ điều chuyển cấp Cục (giữa các Chi cục) cho PNK/LNK/BBĐC/BKPNK | DB (Update) | TB | anh mở lô | Script thêm kind vào `SOURCE_REF` 34088/32232/34461/31575 + ROLLBACK + refresh-cache; đọc nốt UNION ALL 31575 | PL #4; RS-A #11 |
| D11 (= V84-Q06, A30, A69) | Mẫu in PNK C20a-HD dựng theo mô tả (không cần docx gốc) | DB + mẫu in (Update) | TB | anh mở lô | Dựng docx + placeholder, script đổi `TEMPLATE_PATH` + `DOC_TEMPLATE_FIELD` + ROLLBACK; giữ dòng Tích lượng kg. Làm cùng D12 | PL #5; RS-A #8 |
| D12 (= V84-Q08, A32, A33) | PNK bỏ ô Nợ/Có kể cả phiếu cũ; dữ liệu cũ giữ DB; PXK/PHH không đổi | DB (Update) | TB | anh mở lô; BA Q8.1 (không chặn) | Script STATUS=0 cho 34100/34101 + 14233/14234, giữ `DOC_FIELD_RULE`, ROLLBACK | PL #6; RS-A #7 |
| D15 (= V84-Q11) | BBĐC đơn giá gia quyền mọi hình thức (làm tròn nguyên đồng) + Thành tiền = tổng thành tiền các phiếu | DB (Update) | TB | anh mở lô | SQL nguồn 34460/34463 + ROLLBACK | PL #7; RS-A #14 |
| D16 (= V84-Q12) | BBGN tổng theo ĐVT (form + in) | DB+BE (Update) | TB | anh mở lô | Luật `gridTotalsByUnit` cho lưới BBGN + ROLLBACK; BE render in N dòng tổng | PL #8; RS-A #15 |
| V84-B6 | Việc của tôi: "Ngày của việc" nhóm Việc đang chờ duyệt = Ngày gửi duyệt (đảo `a2facd563`) | BE (Bug) | TB | anh mở lô (B6.1 dev tự quyết: vòng gửi hiện hành) | Chốt nguồn ngày gửi duyệt (SELECT `DOC_SIGNATURE.SIGNED_AT` / start process), thay `assignedAt` ở `MyWorkServiceImpl.java:143,162`, lọc, Excel; sửa test | PL #9; RS-A #31 |
| V84-B7 | Seed `AP_DOMAIN SERIAL_PROGRESS = KhongApDung` (phần danh sách/file xuất D8 để lại) | DB (+BE export) (Bug) | TB | anh mở lô | INSERT + ROLLBACK + refresh-cache; kiểm file xuất (`DocOptionLabelResolver:718-727`) | PL #10; RS-A #4 |
| D38 (= V84-Q01) | "Đổi người ký" ở ⋮ danh sách cho bản Đã duyệt (md `quy-uoc:205` không cần sửa) | BE+FE (New) | TB | anh mở lô | BE gắn cờ dòng Đã duyệt bằng `approvedSignerAdmin.canChange`; FE thêm mục ⋮ mở `onChangeApprovedSigner` | PL #11; RS-A #9 |
| D30 (= V84-Q20, A54) | Thẻ lô: Thủ kho theo Phân quyền kho (kế thừa xuống Ngăn/Lô, liệt kê tất cả) | BE (Update) | TB | anh mở lô; BA Q20.1 (không chặn) | Rẽ theo `branchKey`, đọc `WAREHOUSE_PERMISSION` tại nút và tổ tiên | PL #12; RS-A #21 |
| D29 (= V84-Q21, A53) | Thẻ lô CLKK: số QĐ xử lý cho mọi lô, kể cả 19 lô cũ | BE(+DB) (Update) | TB | anh mở lô; BA Q21.1 (không chặn) | Tra QĐ xử lý CL theo mã nhánh, không backfill nếu suy được | PL #13; RS-A #22 |
| D25 (= V84-Q23, A44) | Thẻ kho: Mã QHNS nhập tay ≤20 + In sổ | DB(migration)+BE+FE (Update) | TB | anh mở lô; BA Q23.1 | DDL `STOCK_CARD.BUDGET_REL_CODE VARCHAR2(20)`; ô maxlength 20; In sổ theo nguồn BA chốt | PL #14; RS-A #24 |
| D28 (= V84-Q24) | Sinh số Thẻ kho / Thẻ KK theo Nguyên tắc sinh số; thẻ cũ giữ số | BE+DB (Update) | TB | anh mở lô; BA Q24.1 | `DocNumberingService`; đặt rule `CT-THE-KK` + seed counter + ROLLBACK | PL #15; RS-A #25 |
| D6 (= V84-Q05) | Đổi chữ câu báo hết người ký: "Chưa có người có vai trò ký cấp <tên cấp>" (cổng chặn T-258 đã đạt) | BE+FE (Update) | Thấp | anh mở lô; BA Q5.1 | Sửa `messages_vi.properties:473` (+EN `:460`), FE `vi.json:7326` | PL #17; RS-A #12 |
| D20 (= V84-Q15) | QĐ kiểm kê: cảnh báo đúng 2 ca lệch Loại KK ↔ căn cứ, không chặn lưu | DB+BE+FE (Update) | Thấp | anh mở lô; SA Q15-SA (nếu đổi API) | Luật WARN; BE trả WARN; FE hiện cảnh báo | PL #18; RS-A #18 |
| D31 (= V84-Q22, A55) | Thẻ lô: lá trống mô tả thì để trống, giữ `:` | BE (Update) | Thấp | anh mở lô (theo BA-84 Q22b) | Bỏ fallback `LotCardAssembler.java:235-236`, sửa javadoc, thêm test | PL #19; RS-A #23 |
| D32 (= V84-Q25) | Số tờ theo trang in thực tế, áp cả In sổ | BE (Update) | Thấp | anh mở lô | Render → đếm trang → điền lại (`PreservationBookPdfPages.java:50` làm mẫu) | PL #20; RS-A #26 |
| D33 (= V84-Q26) | Thẻ KK ghi chú từng dòng ≤500, chỉ sửa Dự thảo, giữ khi nạp lại | DB(migration)+BE+FE (Update) | Thấp | anh mở lô (theo BA-84:51) | DDL cột 500; BE validate/giữ/in; FE ô lưới | PL #21; RS-A #27 |
| D27 (= V84-Q27, A17) | Thẻ KK nhãn "TỔ TRƯỞNG" cho mọi thẻ; giữ mã vai `TKK_TRUONG_BAN_KIEM_KE` | FE+BE+mẫu (Update) | Thấp | anh mở lô; SA Q27-SA (không chặn) | Đổi nhãn FE/BE/BPMN, sinh lại mẫu docx | PL #22; RS-A #28 |
| V84-B4 | Câu báo Tổ kiểm kê thiếu/dư vai = câu chính thức (PM-2519) | DB (Update) | Thấp | anh mở lô; BA B4.1 | Đổi MSG_KEY luật 10875–10878 + ROLLBACK + refresh-cache | PL #23; RS-A #30 |
| A70 (= V84-B9) | TBNH thêm Số hợp đồng + Ngày ký HĐ | DB(+FE) (New) | Thấp | anh mở lô; BA B9.1 (nguồn HĐ) | 2 `DOC_TYPE_FIELD` ở `S01_INFO` doc_type 570 + ROLLBACK | PL #24; RS-A #33 |
| A71 (= V84-B10) | Thẻ lô tách cột Ngăn / Lô | FE (New) | Thấp | anh mở lô | Tách cột + key i18n + spec | PL #25; RS-A #34 |
| D49 (= V87-R01) — **phạm vi chỉnh 17/12** | **Chỉ áp cho Căn cứ quản lý hàng (QLVB) + màn QĐ/công văn** (quy-uoc:366 vòng 90 R02; Q87-SA đóng): Tải file **Word** chỉ *Dự thảo* (popup Chi tiết) và *Đã duyệt* (bản QLVB trả về); Chờ duyệt / Từ chối / Đã hủy không có (qlvb:283; nguồn *ke-hoach* chỉ Tải file PDF · Đóng). **Chứng từ nhập hàng KHÔNG đổi:** vẫn tải **PDF**, Tải file ở ⋮ Dự thảo · Chờ duyệt · Đã duyệt · Đã hủy (quy-uoc:132-136, 203-206) ⇒ **không gỡ `downloadAlways` của chứng từ** (hướng cũ ở BC 3c áp nhầm luật QLVB lên chứng từ) | FE (Update) | TB | anh mở lô | Khoanh `WS:14330-14355` + popup QLVB / màn QĐ; trước khi sửa `DLG:312`, `document-list.component.ts:2033`, `my-work-preview.service.ts:100` phải tách cờ theo loại (QLVB vs chứng từ) để không đổi hành vi chứng từ. Làm cùng D50, D55 | BC 3c, 3d; V87-R01; quy-uoc:132-136, 203-206, 366; qlvb:283 |
| D50 (= V87-R02c) | Đã duyệt: Tải file (Word) lấy bản QLVB trả về (`CURRENT_FILE_KEY`), không dùng PDF Xem | BE + FE (Update) | TB | anh mở lô | Thêm endpoint tải bản QLVB cho popup; FE nối vào nút Tải file ở Đã duyệt | BC 3c; V87-R02 |
| D51 (= V87-R02d) | Nút *Gỡ* bản Word tải lên khi còn Dự thảo | BE + FE (New) | Thấp | anh mở lô | BE xoá/vô hiệu bản `DRAFT_WORD` mới nhất (`RENDER:1114` hiện chỉ đè), FE thêm nút | BC 3c; V87-R02 |
| D56 (= V89-R01, V89-T02) | ĐCNB **Vật tư** theo gốc cây như LT·Muối: ô Số QĐ / Ngày ký QĐ của PNK 34088, LNK 32232, BBĐC 34461, BKPNK 31575 và *Số QĐ cấp thực hiện* của Báo cáo kết quả (ID 5579 thiếu kind "giữa các Chi cục") không lấy QĐ giao NV; `assignDecisionNo` không chọn QĐ giao NV cho Vật tư ĐCNB | DB+FE+BE (Update) | TB | anh mở lô; D53 (E2E xác minh trước); cấu hình `branchKinds.opening` của quy trình Vật tư ĐCNB | SELECT lại 5 ô `SOURCE_REF` trước (34088/32232/34461 đã có kind giữa các Chi cục, khác dòng Q4); script thêm kind vào 5579 + ROLLBACK + refresh-cache; sửa `import-tree-branch-nodes.ts:292-313`; xem comment `DocDecisionTreeService.java:1062-1065`. Làm cùng D10 và D53 | BC 3d; V89-R01 |
| D7 (= V84-Q13) | BBXNKL: test khoá luật 77 R07 (người lập = Bên A tự Gửi + tự Phê duyệt khi bật INTERNAL) | BE test (Verify) | Thấp | anh mở lô; (D) Q13-INTERNAL để verify E2E | Thêm test BE; verify khi LEAD bật INTERNAL tạm | PL #26; RS-A #16 |
| D9 + D48 (= V84-Q03; A21, A67) — **từ (C) lên 17/12** | ĐCNB LT·Muối: node Chi cục theo md hiện tại — giữa các Chi cục lấy dòng *Đến* của QĐ Cục; **trong 1 Chi cục = *Đơn vị ban hành* của QĐ điều chuyển nội bộ Chi cục** (vòng 80 R02; kể cả ca lưới không có kho của Chi cục ban hành — Q3.2), chỉ áp nhánh mở mới, không migrate nhánh đang chạy; trần SL từ `WH_ASSIGN`, nhãn `TRANSFER_QUOTA_QTY`, SQL P3 | DB+BE | Cao | anh mở lô (Q3.1 đã có ở tong-quan:403; Q3-SA dev tự quyết) | Sửa `branchOf` / `branchOfIssuer` (`DocDecisionTreeService.java:1057-1109, 1621-1656`), bỏ rơi về điểm kho đầu tiên (`:1649-1655`); node tính lúc sinh nhánh, nhánh cũ giữ. [Inference] kiểm node Chi cục có lưu lúc sinh nhánh không | PL #3; RS-A #2; tong-quan:139, 403; BC 3e.1 Q3.1, Q3.2; mục 5 Q3-SA |
| V84-B8 (PM-2059) — **từ (C) lên 17/12** | Khoá trùng Mã bộ phận khi nhập Excel NHVK kiểu 3 theo cặp (Serial thiết bị + Mã bộ phận), giữ câu báo hiện tại, thêm chặn ở BE | BE | Thấp | anh mở lô (B8.1 dev tự quyết) | Thêm kiểm trùng ở `DocGridImportService` + test | PL #28; RS-A #32; nhvk:97; BC 3e.2 B8.1 |
| D60 (Q20.2) — **mới 17/12, Bug** | Thẻ lô nhánh **điều chuyển giữa các Chi cục** (`NHAP_LTM_DCGCC`): Thủ kho lấy theo **Phân quyền kho** như ĐCNB LT·Muối (ĐCNB gồm cả ca giữa các Chi cục — tong-quan:139). Code T-391 đang giữ quy tắc chung (vai ký / Thủ kho trên BB nghiệm thu) cho DCGCC | BE (Bug) | TB | anh mở lô | Mở rộng nhánh rẽ ở `LotCardKeeperResolver` cho DCGCC + test; E2E 1 lô DCGCC. Quy tắc kế thừa tới đâu vẫn theo Q20.3 khi BA trả lời | the-lo-hang:33, 38; BC 3e.1 Q20.2; `plans/T-391/ket-qua.md` |
| D61 (Q5.1 vế 2) — **mới 17/12, Bug nhỏ** | ĐCNB: chân bên giao (điểm kho đi) chưa có người mang vai ký ⇒ báo **câu riêng** *"Điểm kho đi chưa có người có vai trò ký X"*, không dùng câu chung D6. Code hiện chỉ có `businessMinutes.submit.signerNoHolder` (`DocSignerPlanService.java:445`), không có câu ĐCNB | BE (Bug) | Thấp | anh mở lô | Thêm message key VI/EN + rẽ nhánh khi bước thuộc điểm kho đi của chứng từ ĐCNB; test | bbdc:8; quy-uoc:155; QA mục 2 Q5.1 |
| 🟡 **KẾT LUẬN LỆCH, CHỜ SA/BA** (T-311 — popup không có Sửa/Xong; không commit) D44 | Xác minh Sửa/Xong ở Công văn xuất dự thảo và việc gửi QLVB | FE | TB | anh mở lô | — | TH:170 |

## (C) Chờ BA / tester / SA

| Mã | Việc cần làm | Loại | Ưu tiên | Chờ gì | Bước tiếp theo | Nguồn |
|---|---|---|---|---|---|---|
| PM-2064 (= D18 = A29) | Nhánh Vật tư chỉ có 1 PNK thì node NHVK mở thẳng phiếu (FE `16fa1783`, test dữ liệu thật ĐẠT trên FE local) — Jira đã Resolved | FE | Cao | tester verify DEV (cần DEV-SSO thông) | Verify 1 PNK + F5 trên DEV; gồm cả T-252 nhánh Vật tư KV3 | TTD14 (C) |
| PM-2521 | Cây CLKK chưa hiện "Báo cáo kết quả" khi QĐ xử lý chưa bấm ⊕ (FE `ac737189` [Inference]) — Jira đã Resolved | FE | Cao | tester verify DEV | Dev kiểm diff `ac737189` khớp PM-2521; verify nhánh 22/QĐ-CC-KV3 (doc 38020) | TTD14 (C) |
| PM-2061 | Chốt AC (tiêu đề: khóa Lưu/Nhập Excel/Tải file mẫu khi Hoàn thành; hay mô tả: ngày dd/mm) — Jira đã Resolved | FE | Cao | tester B2 (= Q32) | Nếu theo tiêu đề: kiểm/sửa nút "Tải file mẫu" khi NHVK Hoàn thành | TTD14 (C) |
| T-248 (lỗi tester 2) | Node "Nhập hàng vào kho" tô đậm khi nhánh có dữ liệu NHVK (FE `183d40f5`) | FE | TB | tester verify DEV | Verify cùng PM-2064 | TTD14 (C) |
| PM-2039 (= B1) | File mẫu NHVK kiểu 2 **không** cần sheet "Bo-phan-theo-loai" (BA-84:25) — code đã khớp; Jira đang In Progress | FE | TB | tester TS3 | Tester tải mẫu kiểu 2 (1 sheet) / kiểu 3 (2 sheet) rồi đóng Jira | RS-A #6; TL:22 |
| D34 (= V84-Q17) | Đổi tên Danh mục đồng bộ menu + tiêu đề màn + tên sheet; nhãn `GOODS_ID` doc 339 | FE+BE+DB | Thấp | BA Q17.1 (thu hẹp 17/12: chỉ còn danh sách tên + sheet có dấu không) | Có bảng tên thì sửa 3 nơi | PL #27; RS-A #19 |
| D15 (= V84-Q11) — **chặn lại 17/12** | BBĐC đơn giá gia quyền: script đã chạy DEV nhưng đơn giá rỗng do `SYNC_CONTRACT_GOODS.GOODS_ID` không ánh xạ `GOODS` | DB / sync | TB | BA Q11-SA | Có nguồn ánh xạ thì sửa SQL 34460/34463 hoặc bước sync | `plans/T-415-d15/ket-qua.md` |
| D23 (verify Q19) — **chặn 17/12** | BBKK dòng thêm tay ĐẠT một phần: lô tồn ở hàng cha (GOODS 1503) ⇒ Tên hàng rỗng | Verify | TB | BA Q19.1 | Dữ liệu thử sai thì đóng; không thì Bug nguồn 23797 | `plans/verify-261217/T-418/BAO-CAO.md` |
| CAT (Thẻ lô DEV) — **mới 17/12** | Seed 16/12 đổi mã loại hàng `LT/MUOI/VT` → `01/04/02`, DOC_ATTR cũ giữ mã cũ ⇒ Thẻ lô DEV 0 lô LT/Muối | DB (dữ liệu) | TB | BA CAT-SA | Chốt mã chuẩn + ai đồng bộ dữ liệu | `plans/T-391/ket-qua.md` |
| D43 | Tích hợp văn bản Cấp Thủ tướng | BE+FE+DB | Thấp | SA Q28 | Có đặc tả rồi mới code | TTD14 (C); TH:169 |
| App-I.2 | Xác định phạm vi app mobile của kịch bản mục I.2 (mã 184–280+) | Docs/PM | TB | PM B12 | Nếu có app thì báo PM mở phạm vi riêng | TTD14 (C) |

## (E) Script DB chờ DEV cài bản BE mới rồi mới chạy (anh chốt 14/12 17:38)

> Giữ nguyên từ TTD14 (không có script mới trong đợt rà 16/12). Code BE/FE đã commit trên nhánh nhưng DEV chưa cài bản mới. Script dưới đây **chỉ chạy SAU khi anh báo DEV đã cài bản mới**, rồi verify lại trên DEV. Chạy bằng `tools/dev-sql-runner/run-dev-sql.js <tệp> --execute --confirm=<mã tệp>` (chỉ LEAD, anh OK). File sửa nội dung thì mã tệp đổi → chạy thử lại để lấy mã mới.

| # | Task | Script | Mã tệp | ROLLBACK (mã tệp) | Sau khi chạy | Verify DEV | Vì sao chờ DEV cài bản mới |
|---|---|---|---|---|---|---|---|
| E1 | T-283 D22 (BBKK chọn vị trí từ cấp Nhà kho) | `docs/database/data-261214-bbkk-vi-tri-tu-nha-kho.sql` (UPDATE `DOC_TYPE_FIELD` 12475, doc 406) | `fb66b2ffed6b` | `data-261214-bbkk-vi-tri-tu-nha-kho-ROLLBACK.sql` (`fcd5c5df2055`) | `PUT /category/api/doc-type/refresh-cache`; SELECT cuối MAU_CU=0, MAU_MOI=1 | Lập BB cấp Nhà kho; lập BB ngăn/lô con cùng QĐ phải bị chặn (BE `ea6cdb5e7`, `d86d440d9`) và ngược lại; BB Dự thảo cũng chặn | Mở chọn Nhà kho trước khi có BE chặn trùng thì DEV lập được BB chồng vị trí |
| E1b | T-283 câu báo luật UNIQUE_SCOPED 9279 («Ngăn/Lô này…» → «Vị trí này…») | `docs/database/data-261214-bbkk-luat-trung-vi-tri-cau-bao.sql` (UPDATE `DOC_FIELD_RULE` 9279, chỉ đổi `MSG_KEY`; SELECT đếm khớp DEV = 1 dòng) | `7d801397b95a` | `data-261214-bbkk-luat-trung-vi-tri-cau-bao-ROLLBACK.sql` (`4f0d5658d1de`) | `PUT /category/api/doc-type/refresh-cache`; SELECT cuối CAU_CU=0, CAU_MOI=1 | Lập 2 BB cùng QĐ cùng một Nhà kho → câu «Vị trí này đã có Biên bản kiểm kê khác…» (luật); Nhà kho ↔ ngăn/lô con → câu guard `warehouseTaken`; mỗi lần lưu một câu | Chạy SAU E1 — câu chỉ đúng khi đã chọn được Nhà kho. Luật 9280 (BCKK_KCL) không đổi |
| E2 ✅ **ĐÃ CHẠY DEV 14/12 17:58** (anh chọn chạy ngay; COMMIT, LNK 32601 + PNK 34138 đã sửa nguồn, refresh-cache 200) — mai chỉ cần verify | T-281 V84 (trần Lệnh/Phiếu ĐCNB khi QĐ giao NV bị thay) | `code/backend/config-engine-service/src/main/resources/db/update-nhap-hang-261214-v84-quota-chuoi-thay-the.sql` | `155be88e714c` (commit BE `d92afa025`; khối PL/SQL có COMMIT bên trong) | `update-nhap-hang-261214-v84-quota-chuoi-thay-the-ROLLBACK.sql` (`95796b9fdb64`) | `PUT /category/api/doc-type/refresh-cache`; DBMS_OUTPUT "LNK/PNK: đã sửa nguồn" (lần 2: "không đổi") | Đo trước sửa (DEV 14/12, QĐ 0167 bị 0172 thay, hàng 16, kho 9): `:DECISION_NO='QDNH/0167/2026'` → QUOTA rỗng; sau sửa → 10 (= theo 0172). Lập Lệnh/Phiếu mới trên nhánh QĐ đã bị thay: trần theo bản thay thế | Đi cùng BE chỉ tiêu V83-R01 (`0621ae6b3`) — chỉ tiêu Kết thúc nhập hàng và trần Lệnh/Phiếu phải cùng theo bản thay thế |

| E3 | T-282 V83-R02 (SL theo quyết định của QĐ giao NV ĐCNB = tổng dòng Đến cùng Chi cục) | `code/backend/config-engine-service/src/main/resources/db/update-qdnh-261214-v83-r02-decision-qty-dcnb-chi-cuc.sql` (UPDATE `DOC_TYPE_FIELD` 31711 `WH_ASSIGN.DECISION_QTY`; commit `77dedb325`) | `0217bb90174f` (khối PL/SQL có COMMIT) | `…-ROLLBACK.sql` (`b3116a2064d3`) | `PUT /category/api/doc-type/refresh-cache`; SELECT cuối LEN ≈ 2040, CO_NHANH_DCNB = 1 | QĐ giao NV ĐCNB căn cứ QĐ ĐCNB Chi cục (không căn cứ) có 2 dòng Đến cùng hàng khác điểm kho: phân bổ dồn 1 điểm kho vượt dòng Đến của điểm kho đó nhưng tổng ≤ tổng Đến → lưu được; tổng vượt → chặn (BE `f15c91008`, `2668a75d0`) | Đã chạy tạm 15/12 08:33 để E2E local rồi ROLLBACK 09:03 (DEV hiện bản cũ). Chạy cấu hình mà BE DEV chưa có validator mới thì validator cũ vẫn chặn theo từng điểm kho — hai lớp lệch nhau |

| E4 | T-284 V83-R03 (BBKK cột Ngăn/Lô theo từng dòng; BC KK lấy Ngăn/Lô theo dòng BB) | `code/backend/config-engine-service/src/main/resources/db/data-261215-bbkk-ngan-lo-theo-dong.sql` (DOC_FIELD_KEY ROW_LOT_ID/NAME; lưới BBKK 1196; field 12483, 23797; BCKK 1198/1200; commit `a3e836bb9`, `ccdce293f`) | `18c9b34c9267` (khối PL/SQL có COMMIT) | `…-ROLLBACK.sql` (`caea116b8c87`) | `PUT /category/api/doc-type/refresh-cache`; SELECT cuối 5 mục đạt (CAU_NGUON_MOI 1/1 · COT_ROW_LOT 2/2 · BOOK_QTY_MOI 1/1 · BCKK_MOI 2/2 · ITEM_KEY_MOI 1/1) | Chạy SAU E1 (D22). BB Nhà kho/Ngăn: mỗi hàng × đơn giá × ngăn/lô một dòng, có cột Ngăn/Lô; dòng thêm thiếu Ngăn/Lô / ngoài cây / sai mặt hàng bị chặn (BE `c2ca12d35`, `09335686a`); BB Đã duyệt cấp Nhà kho → BC KK ghi Ngăn/Lô từng dòng | Đã chạy tạm 15/12 10:35 để E2E local rồi ROLLBACK 10:44. Đổi lưới BBKK hiển thị cho mọi người DEV, BE/FE DEV chưa có code chặn + cột |

| E4b | T-285 V83-R03 (Ngăn/Lô đầu form là cha TUỲ CHỌN của 3 cột lưới — BB cấp Nhà kho) | `code/backend/config-engine-service/src/main/resources/db/data-261215-bbkk-ngan-lo-cha-tuy-chon.sql` (DOC_TYPE_FIELD 35400/23797/12483; commit `1e14bb7a6`) | `4194677eb1c4` | `…-ROLLBACK.sql` (`9bc0fd43ac4d`) | refresh-cache; SELECT CHA_TUY_CHON SO=3 DAT=3 | Chạy SAU E4. BB cấp Nhà kho: Ngăn/Lô hiện tên, dòng thêm có danh sách lô + Tên hàng | Thiếu thì BB cấp Nhà kho hiện mã thô / Tên hàng rỗng |
| E5 | T-285 bản in BBKK cột Ngăn/Lô theo `ROW_LOT_NAME` từng dòng | `code/backend/config-engine-service/src/main/resources/db/data-261215-bbkk-in-ngan-lo-theo-dong.sql` (DOC_TEMPLATE_FIELD 12496; commit `6c98a4bb3`) | `d88d844da9d8` | `…-ROLLBACK.sql` (`bc602600febe`) | refresh-cache; SELECT IN_NGAN_LO 1/1 | Xem bản in BB → TT \| Ngăn/Lô, mỗi dòng ghi lô con | Chạy SAU E4 |

> **Trạng thái 15/12 13:50:** E1, E1b, E4, E4b, E5 **đang chạy trên DEV** (tạm cho E2E T-285 từ 11:36/13:23, chưa rollback). **Đề xuất: khi DEV cài bản có các commit này → GIỮ, không rollback; chạy thêm E3.** Nếu cần gỡ trước khi DEV cài bản mới: rollback ngược E5 → E4b → E4 → E1b → E1. [Unverified] Trạng thái DEV sau 15/12 13:50 chưa kiểm lại trong đợt 16/12; RS-A ghi `DOC_TYPE_FIELD` 23797 "sửa 15/12 13:23" vẫn còn trên DEV khi SELECT 16/12.

> **Lô 2 — script DEV (T-345, 15/12; cập nhật LEAD 17:30):** E7 ĐÃ CHẠY DEV 17:14; E6 KHÔNG chạy DEV (chỉ cho môi trường chưa chuyển). Script khác: chạy bằng `tools/dev-sql-runner/run-dev-sql.js <tệp> --execute --confirm=<mã tệp>` khi anh OK; file đổi nội dung thì chạy thử lại lấy mã mới.

| # | Task | Script | ROLLBACK | Sau khi chạy | Verify DEV |
|---|---|---|---|---|---|
| E6 ⛔ **KHÔNG CHẠY DEV** (DEV đã chuyển 165 bản ghi từ 11/12, script đụng 0 dòng — chỉ dùng cho môi trường chưa chuyển) | T-311 D41 (Đơn vị tiếp nhận QĐ xuất 339: chuyển chữ tự do cũ sang 'Khác'; bản in dd/MM/yyyy) | `CE/db/data-261215-qdxh-don-vi-tiep-nhan-khac.sql` (commit `0135042ce`; bản sao chưa commit ở `docs/database/`) | `…-ROLLBACK.sql` | `refresh-cache`; chạy thử để lấy mã tệp | Bản ghi cũ hiện 'Khác' + chữ cũ ở ô Khác; bản in ngày dd/mm/yyyy |
| E7 ✅ **ĐÃ CHẠY DEV 15/12 17:14** (LEAD, mã `bc44447b2b4d`, 1 luật, refresh-cache 200; ROLLBACK `50e6ffb074ec`) — E2E 3/3 ĐẠT | T-311 D42 (QĐ xuất cấp Chi cục mọi hình thức bắt buộc Số văn bản căn cứ) | `CE/db/data-261215-qdxh-chi-cuc-bat-buoc-can-cu.sql` (commit `a65e4bcc2`) | `…-ROLLBACK.sql` | `refresh-cache` | QĐ xuất Chi cục Dự thảo bỏ Số QĐ, Lưu ⇒ báo câu D42 |

> `CE/db` = `code/backend/config-engine-service/src/main/resources/db`. Dọn dữ liệu E2E lô 1 + 2: mã `c841d0e9cb26` (TTD14 mục Đã chuyển ra).

Task V84 có script (D19, D10, D11, D12, D15, D16, V84-B7, D28, V84-B4, A70; migration D25, D33) sẽ bổ sung vào bảng này khi nộp.

## (D) Vận hành / môi trường

| Mã | Việc cần làm | Loại | Ưu tiên | Chờ gì | Bước tiếp theo | Nguồn |
|---|---|---|---|---|---|---|
| DEV-SSO | DEV lỗi đăng nhập `auth/sso/login` 400 "Không truy cập được kho phiên đăng nhập" | Vận hành: DEV | Cao (chặn mọi verify) | người quản DEV | Nhờ kiểm kho phiên; xong thì chạy lại các dòng "chờ SSO". [Unverified] 15/12 lô 2 đã chạy E2E DEV (D42 3/3) — có thể đã thông; chưa kiểm lại 16/12 | TTD14 (D) |
| PM-2518-log | Nếu tester báo lại PM-2518 (Jira đã Resolved), xin log `config-engine` + `file-convert` DEV đúng khung giờ tester gửi | Vận hành: log BE | Thấp | tester báo lại (giờ + traceId, câu TS1) + người có quyền log DEV | Xem exception gốc rồi quyết có sửa không | TTD14 (D) |
| SIT | SIT chưa kiểm được cấu hình nào (kết nối timeout `NJS-510`, tồn 11/12 #11). Đợt rà 16/12 cũng không kiểm SIT | Vận hành: SIT | TB | kết nối SIT | Kiểm lại kết nối SIT rồi đối chiếu cấu hình với DEV | TTD14 (D) |
| A12-tiếp | Gửi duyệt thật LNK đối chứng 38024; thử hết chân cấp 2 LNK (Thủ trưởng); chạy thật A13 (KLCVHT người lập = Bên A tự duyệt) | Vận hành: verify | TB | DEV-SSO | Nếu 38024 vào Chờ duyệt thì Từ chối bằng UI trước khi dọn. (38024 đã xoá cứng ở Dọn-E2E `c841d0e9cb26` — cần lập bản đối chứng mới) [Inference] | TTD14 (D) |
| Q13-INTERNAL | LEAD bật tạm INTERNAL cho BBXNKL trên DEV để verify D7 (= V84-Q13), xong hoàn nguyên | Vận hành: cấu hình DEV | Thấp | LEAD + anh OK | Script bật/hoàn nguyên + refresh-cache | PL #26 ⑪; TL:37 |
