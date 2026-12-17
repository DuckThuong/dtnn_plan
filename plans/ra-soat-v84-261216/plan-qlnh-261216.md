# Kế hoạch chỉnh sửa QLNH theo phản hồi BA vòng 84 — 16/12/2026 (T-376)

Ngày lập: 16/12/2026. Theo cấu trúc `plan and other/qlnh-9-12-2026/plan-qlnh-261207.md`. **Chỉ chứa task mới hoặc cần cập nhật**; câu đã đáp ứng / chỉ còn verify task cũ không lập task (xem `tong-ket-v84-261216.md` mục 4).

Mốc đối chiếu:

| Nguồn | Mốc |
|---|---|
| Docs nghiệp vụ | `docs/business` `main` `612fe7ce0` (đã gồm BA-84 15/12 và các mục BA "Đã cập nhật docs") |
| Phản hồi BA | `docs/business/docs/nhap-hang/Q&A/ba-review-261215-1402-nhap-hang-phan-hoi-34-cau-vong-84.md` (**BA-84**) |
| BE | `code/backend` nhánh `thuongtd6/feat/update-qlnh` `66efd7557` (gồm `1533e3e31` PM-2547), package `vn.gov.gdsr.speccore.*` |
| FE | `code/fe-angular` nhánh `thuongtd6/feat/update-qlnh` `109d0bd2` |
| DB | DEV `dtnn_business` (chỉ SELECT, 16/12). SIT không kiểm |
| Plan cũ | `qlnh-9-12-2026/plan-qlnh-261207.md` (#1–#18) · `qlnh-14-12-2026/task-ton-dong-261214.md` (D/A/PM) · `bao-cao-thuc-thi-lo1-261214.md` · `bao-cao-thuc-thi-lo2-261215.md` |

Viết tắt tệp nguồn rà (cùng thư mục `plan and other/qlnh-16-12-2026/`): **P1** = `ra-soat-v84-phan1-sua-code.md` · **1A** = `ra-soat-v84-phan1-nhomA.md` · **1B** = `ra-soat-v84-phan1-nhomB.md` · **2A** = `ra-soat-v84-phan2-nhom-A.md` · **2B** = `ra-soat-v84-phan2-nhom-B.md` · **P2** = `ra-soat-v84-phan2-xac-nhan.md` (gộp 2A + 2B) · **TTD** = `qlnh-14-12-2026/task-ton-dong-261214.md`.
Nhãn: **[Đã xác minh]** / **[Suy luận]** / **[Chưa xác minh]**.

---

## 1. Tổng quan và phạm vi

### 1.1 Bối cảnh
- 14/12 dev gửi 34 câu (`qa-cau-hoi-261214.md`); 15/12 BA trả lời (BA-84), trong đó 8 câu "Dev cần sửa code", 13 quyết định chốt, 10 mục BA đã sửa docs.
- 16/12 rà lại từng câu với docs/code/DB (T-374 phần 1, T-375 phần 2). Kết quả phân loại 34 câu ở `bao-cao-ra-soat-ba-v84-261216.md`: Đã đáp ứng 7 · Cần sửa 20 · Yêu cầu mới 3 · Cần xác nhận 4.
- Nhiều task ở bảng (C) "chờ BA" của TTD nay đã có câu trả lời ⇒ chuyển thành task V84-… (thay mã cũ, không tạo trùng).

### 1.2 Cách làm
1. Đọc BA-84 + 34 câu gốc; 2. Đối chiếu 5 tệp rà (P1, 1A, 1B, 2A, 2B); 3. Gộp với plan cũ — mỗi task V84 ghi cột "Task cũ"; 4. Loại task trùng việc đã DONE ở lô 1/lô 2 (mục 2.2).

### 1.3 Giới hạn kiểm chứng
- Không chạy E2E giao diện; mọi kết luận UI là [Suy luận] từ code. SIT không kiểm.
- Dòng code lấy từ 5 tệp rà; tôi tự kiểm lại `DocHeaderServiceImpl.java:1696,1702`, `DocTypePolicyServiceImpl.java:204-211`, `MyWorkServiceImpl.java:137,143,162`.

---

## 2. Danh sách task và phân loại

### 2.1 Bảng task (sắp theo ưu tiên)

| # | Mã | Câu | Tên | Phân loại | Task cũ (thay/liên quan) | Phạm vi | Ưu tiên | Độ khó |
|---|---|---|---|---|---|---|---|---|
| 1 | **V84-Q02** | Q2 | LNK gỡ chặn Ngày phê duyệt ký ngoài sau hôm nay — **xung đột PM-2547 `1533e3e31`** | Bug | thay D19 (A20); sửa một phần hành vi `1533e3e31` | BE + FE + DB | **Cao** | TB |
| 2 | V84-Q16 | Q16 | Đổi người ký: QTK đơn vị đến không đổi chân đơn vị đi | Bug | thay D3; đảo một phần #4/#18 plan 261207 | BE | Cao | Cao |
| 3 | V84-Q03 | Q3 | Node Chi cục ĐCNB LT·Muối theo QĐ giao NV, chỉ nhánh mở mới | BA-QA Confirmation (+Update sau khi chốt) | thay D9 + D48 (A21, A67) | BE + DB | Cao | Cao |
| 4 | V84-Q04 | Q4 | Số QĐ/Ngày ký theo QĐ điều chuyển cấp Cục (văn bản gốc cây) | Update | thay D10 | DB | TB | TB |
| 5 | V84-Q06 | Q6 | Mẫu in PNK C20a-HD | Update | thay D11 (A30, A69) | DB + mẫu in | TB | TB |
| 6 | V84-Q08 | Q8 | PNK bỏ ô Nợ/Có cả phiếu cũ | Update | thay D12 (A32, A33) | DB | TB | Thấp |
| 7 | V84-Q11 | Q11 | BBĐC đơn giá gia quyền mọi hình thức + Thành tiền = tổng phiếu | Update | thay D15 | DB | TB | TB |
| 8 | V84-Q12 | Q12 | BBGN tổng theo ĐVT (form + in) | Update | thay D16 | DB + BE | TB | TB |
| 9 | V84-B6 | B6 | Việc của tôi: Ngày của việc = Ngày gửi duyệt | Bug | mới (đảo `a2facd563`) | BE | TB | TB |
| 10 | V84-B7 | B7 | Seed `AP_DOMAIN SERIAL_PROGRESS = KhongApDung` | Bug | mới (liên quan D8 đã DONE — phần danh sách chưa làm) | DB (+BE export) | TB | Thấp |
| 11 | V84-Q01 | Q1 | "Đổi người ký" ở ⋮ danh sách cho bản Đã duyệt | New | mới (D38 docs; khác phạm vi D2 đã DONE) | BE + FE | TB | TB |
| 12 | V84-Q20 | Q20 | Thẻ lô: Thủ kho theo Phân quyền kho | Update | thay D30 | BE | TB | TB |
| 13 | V84-Q21 | Q21 | Thẻ lô CLKK: số QĐ xử lý cho mọi lô | Update | thay D29 | BE (+DB) | TB | TB |
| 14 | V84-Q23 | Q23 | Thẻ kho: Mã QHNS nhập tay ≤20 + In sổ | Update | thay D25 (A44) | DB + BE + FE | TB | TB |
| 15 | V84-Q24 | Q24 | Sinh số Thẻ kho/Thẻ KK theo Nguyên tắc sinh số | Update | thay D28 | BE + DB | TB | TB |
| 16 | V84-Q14 | Q14 | BBKK nạp tồn theo cặp (điểm kho × tên hàng) | Verify | thay D21 | DB (+BE nếu lệch) | TB | TB |
| 17 | V84-Q05 | Q5 | Đổi chữ câu báo hết người ký | Update | thay D6 (cổng chặn T-258 đã đạt) | BE + FE | Thấp | Thấp |
| 18 | V84-Q15 | Q15 | QĐ kiểm kê cảnh báo lệch Loại KK ↔ căn cứ | Update | thay D20 | DB + BE + FE | Thấp | TB |
| 19 | V84-Q22 | Q22 | Thẻ lô: lá trống mô tả thì để trống | Update | thay D31 (A55) | BE | Thấp | Thấp |
| 20 | V84-Q25 | Q25 | Số tờ theo trang in thực tế | Update | thay D32 | BE | Thấp | TB |
| 21 | V84-Q26 | Q26 | Thẻ KK ghi chú từng dòng ≤500 | Update | thay D33 | DB + BE + FE | Thấp | TB |
| 22 | V84-Q27 | Q27 | Thẻ KK nhãn "TỔ TRƯỞNG" | Update | thay D27 (A17) | FE + BE + mẫu | Thấp | Thấp |
| 23 | V84-B4 | B4 | Câu báo Tổ kiểm kê thiếu/dư vai | Update | mới (PM-2519) | DB | Thấp | Thấp |
| 24 | V84-B9 | B9 | TBNH thêm Số hợp đồng + Ngày ký HĐ | New | thay A70 | DB (+FE) | Thấp | TB |
| 25 | V84-B10 | B10 | Thẻ lô tách cột Ngăn / Lô | New | thay A71 | FE | Thấp | Thấp |
| 26 | V84-Q13 | Q13 | BBXNKL: test khoá R07 theo cờ ký trong hệ thống | Verify | thay D7 | BE test | Thấp | Thấp |
| 27 | V84-Q17 | Q17 | Đổi tên Danh mục đồng bộ menu/tiêu đề/sheet | BA-QA Confirmation | thay D34 | FE + BE + DB | Thấp | Thấp |
| 28 | V84-B8 | B8 | Khoá trùng Mã bộ phận + chặn BE | BA-QA Confirmation | mới (PM-2059) | BE (tuỳ BA) | Thấp | Thấp |

Tóm tắt phân loại: Bug 4 (Q02, Q16, B6, B7) · Update 16 · New 3 (Q01, B9, B10) · Verify 2 (Q14, Q13) · BA-QA Confirmation 3 (Q03, Q17, B8). Tổng **28 task**, 28 câu; 6 câu còn lại (B1, B5, Q9, Q10, Q19, Q29) đã đáp ứng — không lập task.

### 2.2 Đối chiếu với task đã xong ở plan cũ (AC-3)

| Task V84 | Task cũ liên quan | Trạng thái task cũ | Vì sao không trùng |
|---|---|---|---|
| V84-Q02 | D19/A20 (TTD:126) | Chờ BA Q2 — chưa làm | BA trả lời ⇒ thay mã. `1533e3e31` (PM-2547) là việc BKCH, không phải D19 |
| V84-Q16 | D3 (TTD:115); #4, #18 (plan 261207) | D3 chờ BA; #4/#18 xong 09/12 | #18 làm "QTK đến đổi chân đi" — BA-84 bác ⇒ task sửa ngược, không làm lại #4 |
| V84-Q03 | D9 + D48 (TTD:117); A67-rà (lô 1 xong) | D9/D48 chờ BA | A67-rà chỉ là đầu vào đọc; V84-Q03 là việc sửa |
| V84-Q04/Q06/Q08/Q11/Q12/Q14/Q15/Q20/Q21/Q22/Q23/Q24/Q25/Q26/Q27/Q05/Q13/Q17 | D10/D11/D12/D15/D16/D21/D20/D30/D29/D31/D25/D28/D32/D33/D27/D6/D7/D34 | Đều ở bảng (C) "chờ BA" của TTD — chưa làm | Thay mã cũ; T-258 (cổng chặn D6) đã đạt — V84-Q05 chỉ đổi chữ |
| V84-B7 | D8 (T-286, lô 1 xong) | Xong (Bảng 1 lô 1 dòng 7, ghi "cột serial ở danh sách chờ BA B7 — ngoài phạm vi lô") | V84-B7 chỉ làm phần danh sách/file xuất mà D8 để lại |
| V84-Q01 | D2 (T-308, lô 2 xong); D38 (TTD:139) | D2 xong; D38 chờ BA | D2 ẩn nút khi nhánh Kết thúc (chi tiết); V84-Q01 thêm mục ⋮ ở danh sách |
| V84-B6, B4, B8 | — | Không có task cũ (B8 = PM-2059 chưa ghi trong TTD) | Mới |
| V84-B9, B10 | A70, A71 (TTD:142-143) | Chờ BA | Thay mã cũ |

Task đã DONE ở lô 1/lô 2 (D1, D2, D4, D8, D14, D17, D22, D24, D26, D35–D37, D39–D42, D45, D47, V83-R01/R02/R03/R03a, V84-test, V85) **không** xuất hiện lại trong bảng 2.1.

---

## 3. Phân tích chi tiết từng task (12 mục)

Khung 12 mục: ① Mã/tiêu đề · ② Phân loại + task cũ · ③ Nguồn (mã câu + tệp) · ④ Yêu cầu theo docs/BA · ⑤ Hiện trạng FE/BE/DB · ⑥ Root cause · ⑦ Phạm vi ảnh hưởng / rủi ro · ⑧ Kế hoạch sửa FE/BE/DB · ⑨ AC · ⑩ Test case + regression · ⑪ Ưu tiên / phụ thuộc / độ khó · ⑫ Điểm cần xác nhận.

### #1 V84-Q02 — LNK gỡ chặn Ngày phê duyệt ký ngoài sau hôm nay (ƯU TIÊN CAO — xung đột `1533e3e31`)
1. **Mã:** V84-Q02 — LNK: cận trên Ngày ký = *Có giá trị đến hết ngày*, không phải "hôm nay".
2. **Phân loại:** Bug (code lệch docs). Thay D19 (A20). Phải sửa test của PM-2547 `1533e3e31`; LEAD ghi commit này đã ở MR !1270 [Chưa xác minh — tôi không tra được MR].
3. **Nguồn:** Q2 — BA-84:34, :81; `quy-uoc-ql-nk.md:86` (vòng 78 R06); 1A §2, §6; P1 §2.
4. **Yêu cầu:** LNK ký ngoài: Ngày phê duyệt ≥ Ngày lập và ≤ Có giá trị đến hết ngày; không chặn ngày tương lai. PNK + BKCH giữ ≤ hôm nay.
5. **Hiện trạng [Đã xác minh]:** BE `DocHeaderServiceImpl.java:1695-1702` ném `businessMinutes.submit.extApprovalDate.future` khi ngày > hôm nay và `externalApprovalDateFutureAllowed` = false; `DocTypePolicyServiceImpl.java:204-211` chỉ trả true cho chứng từ QLCL (QUALITY_POLICY). `DocExternalSignDateRules.java:91-96` (PM-2547) bỏ qua luật MAX có MSG_KEY trống, comment ghi chủ ý giữ chặn LNK. Test khoá: `DocExternalSignDateRulesTest.java:185`, `DocHeaderExternalApprovalDateTest.java:53`. DB: luật 10816 MAX TODAY (MSG_KEY `' '`), 10815/10817 COMPARE. FE `submit-approval-dialog.component.ts:203,263` cắt ở hôm nay khi `allowFutureDate` không bật; FE đã đọc được ACTION_POLICY `externalApprovalOptions.allowFutureDate` (`doc-action-policy.util.ts:136`), LNK chưa khai.
6. **Root cause:** dev hiểu ngược `quy-uoc:86` (câu hỏi Q2 đề xuất "Giữ"); PM-2547 củng cố chặn đó bằng test.
7. **Phạm vi/rủi ro:** LNK ký ngoài; không được làm hỏng BKCH (`requireUpperBound`, luật 11377) và PNK (12293). Đổi kỳ vọng 2 test của PM-2547 ⇒ phải báo người làm PM-2547/MR !1270.
8. **Kế hoạch (theo LEAD: dùng cờ có sẵn, không viết luồng mới):** (a) DB: ACTION_POLICY LNK `{"externalApprovalOptions":{"allowFutureDate":true}}` + ROLLBACK; (b) BE: `externalApprovalDateFutureAllowed` trả true thêm khi ACTION_POLICY bật `allowFutureDate` (đọc cùng khoá FE) — điểm gọi ở `DHS:1695` giữ nguyên; (c) DB: luật 10816 STATUS=0 + ROLLBACK; (d) sửa 2 test PM-2547 cho LNK; (e) giữ `requireUpperBound` cho BKCH.
9. **AC:** AC-1 LNK ngày = hôm nay+1 ≤ Có giá trị đến hết ngày ⇒ qua; AC-2 > Có giá trị đến hết ngày ⇒ câu luật 10817; AC-3 < Ngày lập ⇒ câu luật 10815; AC-4 PNK/BKCH ngày tương lai vẫn chặn; AC-5 QLCL không đổi.
10. **Test:** unit `DocExternalSignDateRulesTest`, `DocHeaderExternalApprovalDateTest` (tên chứa AC id); FE spec popup `allowFutureDate`; E2E DEV popup LNK 3 ca; regression BKCH `ac3Bkch…` (PM-2547), PNK.
11. **Ưu tiên:** Cao (đứng đầu plan — code PM-2547 sắp vào nhánh chung đang khoá hành vi BA đã bác). Độ khó TB. Phụ thuộc: thống nhất với người sở hữu PM-2547.
12. **Cần xác nhận:** (i) BA: LNK để trống *Có giá trị đến hết ngày* thì cận trên là gì; (ii) BA/SA: Ngày ký > hôm nay có ảnh hưởng mốc tính tồn không.

### #2 V84-Q16 — QTK đơn vị đến không đổi chân đơn vị đi
1. **Mã:** V84-Q16.
2. **Phân loại:** Bug. Thay D3 (TTD:115); sửa ngược phần "QTK đơn vị đến đổi chân đơn vị đi" của #18/#4 (plan 261207).
3. **Nguồn:** Q16 — BA-84:20, :95; `phan-quyen-dieu-chuyen-noi-bo.md:57-58` (vòng 79 R05); 2B Q16, N3.
4. **Yêu cầu:** chỉ QTK đơn vị đi đổi chân đơn vị đi; QTK đến đổi chân của mình; Cục chỉ Xem; hết QTK đi thì Quản trị HT gán user cho Chi cục đi (thao tác quản trị, không code mới).
5. **Hiện trạng:** `DocBranchUserScope.canAdminister :95,:109,:131-132` (Cục không tính — khớp); `DocSignerAdminService.java:68-79,255-264` dùng `branchesOf(entity)` = đi+đến, comment `:74,:259` ghi ngược docs; `DocApprovedSignerAdmin.canChange :95-96,:173`; test `DocSignerAdminServiceTest :70,:319` khoá hành vi cũ. FE lấy `canChangeSigner` từ BE.
6. **Root cause:** làm theo SaCTM Q-18.4 (09/12) trước khi BA chốt vòng 79 R05.
7. **Phạm vi/rủi ro:** mọi chứng từ liên đơn vị (ĐCNB/ĐCGCC) Chờ duyệt + Đã duyệt; nhầm tập chân "đơn vị đi" sẽ khoá QTK đi.
8. **Kế hoạch:** BE tách chân theo đơn vị (`DocTransferOrigin.branchesOf`): kiểm quyền theo đơn vị sở hữu chân; sửa comment; sửa test cũ. FE/DB không đổi.
9. **AC:** AC-1 QTK đến đổi chân đi ⇒ từ chối; AC-2 QTK đi ⇒ được; AC-3 QTK đến đổi chân đến ⇒ được; AC-4 Cục ⇒ không.
10. **Test:** unit `DocSignerAdminServiceTest`, `DocApprovedSignerAdmin*Test`; E2E DEV 2 tài khoản đi/đến; regression D1 chốt tháng, D2 nhánh Kết thúc.
11. **Ưu tiên:** Cao; độ khó Cao; không phụ thuộc.
12. **Cần xác nhận:** BA: tập chân "đơn vị đi" gồm bước nào; Quản trị HT gán quyền bằng màn nào (có sẵn chưa) [Chưa xác minh].

### #3 V84-Q03 — Node Chi cục ĐCNB LT·Muối theo QĐ giao NV, chỉ nhánh mở mới
1. **Mã:** V84-Q03.
2. **Phân loại:** BA-QA Confirmation (sửa code sau khi SA chốt tiêu chí). Thay D9 + D48 (A21, A67).
3. **Nguồn:** Q3 — BA-84:21, :97; `0-thiet-ke-tong-quan.md:139` (vòng 79 R01); 2A Q3, T-A7; lô 1 A67-rà.
4. **Yêu cầu:** node Chi cục lấy theo QĐ giao NV (văn bản mở nhánh); chỉ áp nhánh mở mới, không migrate nhánh đang chạy.
5. **Hiện trạng:** `DocDecisionTreeService.java:1621-1656` (`branchOf`), `:1057-1109`; view `V_NH_LOCATION_SOURCE` không phân biệt loại QĐ; không có cờ nhánh mới/cũ. Lô 2 D14 ghi ĐCNB còn lệch (chờ D48).
6. **Root cause:** luật mới (v79 R01, v82) chưa có trong code; thiếu tiêu chí nhận diện nhánh mới.
7. **Phạm vi/rủi ro:** cây nhánh ĐCNB LT·Muối đang chạy (`branchKey :1066`); trần SL `TRANSFER_QUOTA_QTY`.
8. **Kế hoạch:** (1) BA ghi câu "chỉ áp nhánh mở mới" vào md (hiện chưa có; BA ghi `tong-quan:401`); (2) SA chốt tiêu chí nhánh mới; (3) sửa `branchOf`/view + nhãn `TRANSFER_QUOTA_QTY`, SQL P3 (theo D48).
9. **AC:** AC-1 nhánh mở mới: node Chi cục theo đơn vị bảng QĐ giao NV; AC-2 nhánh cũ giữ nguyên; AC-3 Điểm kho LNK/BKCH/BBĐC/BBGN ĐCNB lọc theo QĐ giao NV.
10. **Test:** unit `DocDecisionTreeService*Test`; E2E nhánh mới/cũ; regression V83-R01, V84-test (trần SL).
11. **Ưu tiên:** Cao; độ khó Cao; phụ thuộc BA + SA.
12. **Cần xác nhận:** SA: tiêu chí "nhánh mở mới" (theo ngày, theo loại văn bản mở nhánh?); BA: ghi vào md dòng nào.

### #4 V84-Q04 — Số QĐ / Ngày ký theo QĐ điều chuyển cấp Cục
1. **Mã:** V84-Q04.
2. **Phân loại:** Update; thay D10.
3. **Nguồn:** Q4 — BA-84:35; `lenh-nhap-kho.md:27`, `phieu-nhap-kho.md:82-83`, `bang-ke-phieu-nhap-kho.md:20`; 2A Q4, T-A8.
4. **Yêu cầu:** ĐCNB giữa các Chi cục ⇒ QĐ điều chuyển nội bộ cấp Cục; trong 1 Chi cục ⇒ QĐ ĐCNB Chi cục; kiểm kê ⇒ QĐ xử lý chênh lệch; Số QĐ/Ngày ký theo văn bản gốc cây.
5. **Hiện trạng:** `DOC_TYPE_FIELD` `DECISION_NO` PNK 34088 / LNK 32232 / BBĐC 34461 / BKPNK 31575: `SOURCE_REF` không có kind "QĐ điều chuyển giữa các Chi cục" (126 bản Đã duyệt trên DEV); FE có kind (`document-management-options.util.ts:39`).
6. **Root cause:** SQL nguồn chỉ liệt kê 4 kind cũ.
7. **Phạm vi/rủi ro:** PNK/LNK/BBĐC/BKPNK nhánh ĐCNB; SQL BKPNK 31575 chưa đọc hết phần UNION ALL.
8. **Kế hoạch:** DB script thêm kind vào SOURCE_REF ô Số QĐ + Ngày ký, đổi nhãn theo hình thức + ROLLBACK + refresh-cache; đọc nốt SQL 31575.
9. **AC:** AC-1 giữa Chi cục ⇒ chọn được QĐ cấp Cục; AC-2 trong Chi cục ⇒ QĐ ĐCNB Chi cục; AC-3 kiểm kê ⇒ QĐ xử lý CL; AC-4 nhánh khác không đổi.
10. **Test:** SELECT trước/sau; E2E 3 nhánh; regression D45 (PLAN_YEAR LNK), V85.
11. **Ưu tiên:** TB; độ khó TB; phụ thuộc V84-Q03 nếu chung SQL nhánh ĐCNB.
12. **Cần xác nhận:** dev: có cơ chế tự điền theo gốc cây ở FE/tab Căn cứ không [Chưa xác minh].

### #5 V84-Q06 — Mẫu in PNK C20a-HD
1. **Mã:** V84-Q06.
2. **Phân loại:** Update; thay D11 (A30, A69).
3. **Nguồn:** Q6 — BA-84:27; `phieu-nhap-kho.md:92,:210-214`; 2A Q6, T-A9.
4. **Yêu cầu:** bố cục C20a-HD (Mã QHNS, "Bộ phận: Điểm kho…", "Mẫu số C20a-HD", hàng ký hiệu A·B·C·D·1·2·3·4, dòng Cộng "x", câu "04 bản…", 5 ô ký); dựng theo mô tả, không cần docx gốc.
5. **Hiện trạng:** `DOC_TYPE.TEMPLATE_PATH` = `…/mauin-pnk-261211/pnk-261211.docx`; repo `PNK-261211.docx` bố cục cũ; `DOC_TEMPLATE_FIELD` thiếu placeholder mới, dư `${DEBIT_ACCOUNT}`/`${CREDIT_ACCOUNT}`. Tệp trên MinIO DEV [Suy luận].
6. **Root cause:** chưa dựng mẫu mới (chờ docx gốc — BA nay bỏ yêu cầu này).
7. **Phạm vi/rủi ro:** in PNK mọi hình thức; giữ dòng "Tích lượng kho sử dụng … kg".
8. **Kế hoạch:** dựng docx mới + placeholder, upload MinIO, script đổi `TEMPLATE_PATH` + `DOC_TEMPLATE_FIELD` + ROLLBACK (mẫu `update-nhap-hang-261211-pnk-mau-in-tich-luong-kg.sql`).
9. **AC:** AC-1 bản in đủ các thành phần `pnk:210-214`; AC-2 không Nợ/Có; AC-3 còn dòng Tích lượng kg; AC-4 5 ô ký đúng thứ tự.
10. **Test:** `Pnk261211RenderTest`, `Pnk261211TichLuongKgTest` (cập nhật); E2E in phiếu LT/vật tư, ký ngoài/trong, nhiều dòng/0 dòng.
11. **Ưu tiên:** TB; độ khó TB; làm cùng V84-Q08 (cùng mẫu/cấu hình).
12. **Cần xác nhận:** không.

### #6 V84-Q08 — PNK bỏ Nợ/Có, kể cả phiếu cũ
1. **Mã:** V84-Q08.
2. **Phân loại:** Update; thay D12 (A32, A33).
3. **Nguồn:** Q8 — BA-84:26, :94; `phieu-nhap-kho.md:92,:210`; 1B Q8, §3.1, §5.
4. **Yêu cầu:** Nợ/Có theo mẫu in — PNK (C20a-HD không có trường) bỏ ở Xem/In/báo cáo cho mọi phiếu; dữ liệu cũ giữ DB. PXK/PHH mẫu còn trường thì giữ.
5. **Hiện trạng:** `DOC_TYPE_FIELD` 34100/34101 STATUS=1; `DOC_TEMPLATE_FIELD` 14233/14234 STATUS=1; mẫu docx không có Nợ/Có; luật REGEX `afc92b73d`.
6. **Root cause:** mới bỏ ở mẫu in, cấu hình trường chưa tắt.
7. **Phạm vi/rủi ro:** chỉ PNK; không đụng PXK/PHH/PNK-2/TEST_*; FE xử lý trường STATUS=0 còn giá trị [Chưa xác minh].
8. **Kế hoạch:** SELECT báo cáo Jasper; script STATUS=0 cho 34100/34101 + 14233/14234, giữ `DOC_FIELD_RULE`, ROLLBACK, refresh-cache.
9. **AC:** AC-1 form PNK mới không có ô; AC-2 PNK cũ có Nợ/Có mở không lỗi, không hiện; AC-3 in không có; AC-4 `DOC_ATTR` số dòng Nợ/Có giữ nguyên; AC-5 PXK/PHH không đổi.
10. **Test:** E2E tạo/xem/in PNK cũ+mới; SELECT trước/sau; regression Lưu/Gửi duyệt PNK.
11. **Ưu tiên:** TB; độ khó Thấp; không phụ thuộc.
12. **Cần xác nhận:** báo cáo Jasper có cột Nợ/Có không; số 446 PNK cũ chưa tái kiểm.

### #7 V84-Q11 — BBĐC đơn giá gia quyền + Thành tiền
1. **Mã:** V84-Q11.
2. **Phân loại:** Update; thay D15.
3. **Nguồn:** Q11 — BA-84:38; `bien-ban-doi-chieu.md:155-156`; 2A Q11, T-A10.
4. **Yêu cầu:** mọi hình thức: đơn giá = trung bình gia quyền làm tròn nguyên đồng (chỉ hiển thị); Thành tiền = tổng thành tiền các phiếu.
5. **Hiện trạng:** `UNIT_PRICE` 34460 gia quyền chỉ `NHAP_DCNB/DCGCC`, khác dùng `MAX(cg.UNIT_PRICE)`, không ROUND; `AMOUNT` 34463 = SL × đơn giá. BE có tính lại khi lưu không [Chưa xác minh].
6. **Root cause:** vòng 78 R04 chưa mở cho mọi hình thức.
7. **Phạm vi/rủi ro:** BBĐC mới; BBĐC cũ giữ; `TOTAL_QTY` 34464 có thể lệch tập phiếu.
8. **Kế hoạch:** DB SQL nguồn mọi hình thức `ROUND(SUM(Q*P)/NULLIF(SUM(Q),0),0)`; Thành tiền = tổng thành tiền phiếu (làm tròn từng dòng, `quy-uoc-ql-nk.md:37`) + ROLLBACK.
9. **AC:** AC-1 2 phiếu khác giá ⇒ đơn giá làm tròn, Thành tiền = tổng phiếu; AC-2 1 phiếu ⇒ SL × giá; AC-3 làm tròn nửa lên.
10. **Test:** SELECT SQL nguồn với dữ liệu DEV; E2E ĐCNB + hình thức khác; regression bản in BBĐC.
11. **Ưu tiên:** TB; độ khó TB.
12. **Cần xác nhận:** không (BA đã chốt).

### #8 V84-Q12 — BBGN tổng theo ĐVT (form + in)
1. **Mã:** V84-Q12.
2. **Phân loại:** Update; thay D16.
3. **Nguồn:** Q12 — BA-84:39; `bien-ban-giao-nhan.md:97-98`; 2B Q12, N1.
4. **Yêu cầu:** mỗi ĐVT 1 dòng tổng, thứ tự theo ĐVT xuất hiện, không tổng chung khi khác ĐVT, áp bản in.
5. **Hiện trạng:** FE `gridUnitTotalText()` `dynamic-document-workspace.component.ts:13795-13817` bật bằng `ACTION_POLICY.gridTotalsByUnit`; DEV chỉ luật 12785 (QDXH), BBGN không có. Bản in chưa nhóm ĐVT; mẫu `BBGN-261209b.docx` chưa mở [Chưa xác minh].
6. **Root cause:** chưa khai cấu hình cho BBGN; render in chưa hỗ trợ.
7. **Phạm vi/rủi ro:** BBGN mọi hình thức; mẫu in BBGN.
8. **Kế hoạch:** DB luật `gridTotalsByUnit` cho lưới BBGN + ROLLBACK; BE render in N dòng tổng theo ĐVT; FE không đổi.
9. **AC:** AC-1 2 ĐVT ⇒ 2 dòng đúng thứ tự; AC-2 1 ĐVT ⇒ 1 dòng; AC-3 bản in giống form.
10. **Test:** unit render; E2E form + in; regression QDXH (luật 12785).
11. **Ưu tiên:** TB; độ khó TB.
12. **Cần xác nhận:** mã lưới/ô số lượng + ĐVT của BBGN (dev tự tra DB).

### #9 V84-B6 — Việc của tôi: Ngày của việc = Ngày gửi duyệt
1. **Mã:** V84-B6.
2. **Phân loại:** Bug; mới (đảo `a2facd563` 09/12).
3. **Nguồn:** B6 — BA-84:55, :105; `0-thiet-ke-tong-quan.md:371,:374`; 1B B6, §3.4.
4. **Yêu cầu:** nhóm *Việc đang chờ duyệt*: hiển thị/sắp xếp/lọc Từ–Đến/Excel theo ngày gửi duyệt; không đổi khi Đổi người ký; *Việc đã thực hiện* giữ ngày xử lý.
5. **Hiện trạng [Đã xác minh, LEAD kiểm lại]:** `MyWorkServiceImpl.java:137-162` `assignedAt` (sắp xếp `:143`, `actionAt :162`), lọc `:101`, `MyWorkExcelExporter.java:86`; `DOC_HEADER` không có cột ngày gửi duyệt; test `MyWorkServiceImplTest :130-132,:168`.
6. **Root cause:** chọn mốc "giao" để sửa lỗi "giao 1 ngày trước" sau Đổi người ký, lệch docs.
7. **Phạm vi/rủi ro:** màn Việc của tôi + Excel; nhóm Được giao quyền Hủy, liên đơn vị.
8. **Kế hoạch:** chốt nguồn (SELECT `DOC_SIGNATURE.SIGNED_AT` dòng người lập vòng hiện hành / start time process Flowable); map vào DTO; thay `assignedAt` ở `:143,:162`, lọc, Excel; sửa test.
9. **AC:** AC-1 sau Đổi người ký ngày không đổi; AC-2 lọc theo ngày gửi duyệt; AC-3 Excel đúng; AC-4 gửi lại sau Từ chối ⇒ ngày mới; AC-5 Việc đã thực hiện không đổi.
10. **Test:** unit `MyWorkServiceImplTest` (+ ca Đổi người ký), test Excel; E2E DEV.
11. **Ưu tiên:** TB; độ khó TB; phụ thuộc bước chốt nguồn dữ liệu.
12. **Cần xác nhận:** định nghĩa "ngày gửi duyệt" khi gửi nhiều vòng (đề xuất: vòng hiện hành) [Suy luận].

### #10 V84-B7 — Seed trạng thái "Không áp dụng"
1. **Mã:** V84-B7.
2. **Phân loại:** Bug (DB); mới — phần danh sách mà D8 (T-286) để lại.
3. **Nguồn:** B7 — BA-84:23; `nhap-hang-vao-kho.md:114,:122`; 2A B7, T-A2; lô 1 Bảng 1 dòng 7.
4. **Yêu cầu:** "Không áp dụng" là trạng thái thứ 4, hiện ở danh sách + file xuất.
5. **Hiện trạng:** BE `DocSerialProgress.java:56` `KhongApDung`; FE nhãn `document-list.component.ts:203-208`; DB `AP_DOMAIN TYPE='SERIAL_PROGRESS'` chỉ 3 mã [Đã xác minh].
6. **Root cause:** thiếu seed danh mục.
7. **Phạm vi/rủi ro:** bộ lọc danh sách NHVK, file xuất; SIT/PROD cần chạy script.
8. **Kế hoạch:** script INSERT + ROLLBACK + refresh-cache; kiểm file xuất (`DocOptionLabelResolver:718-727`), sai thì sửa BE export.
9. **AC:** AC-1 bộ lọc có "Không áp dụng"; AC-2 danh sách + Excel hiện đúng nhãn.
10. **Test:** E2E danh sách + Excel; SELECT AP_DOMAIN.
11. **Ưu tiên:** TB; độ khó Thấp.
12. **Cần xác nhận:** không.

### #11 V84-Q01 — "Đổi người ký" ở ⋮ danh sách cho bản Đã duyệt
1. **Mã:** V84-Q01.
2. **Phân loại:** New; liên quan D38 (docs) và D2 (đã DONE, phạm vi khác).
3. **Nguồn:** Q1 — BA-84:33, :96; `quy-uoc-ql-nk.md:205`; 2A Q1, T-A6.
4. **Yêu cầu:** bản Đã duyệt hiện "Đổi người ký" ở cả ⋮ danh sách + chi tiết, đúng điều kiện vòng 60 R03.
5. **Hiện trạng:** chi tiết có (`DocHeaderServiceImpl.java:2937`, FE `…workspace.component.ts:2967`); danh sách chỉ `canChangeSigner` (`:2754-2758`; FE `document-list.component.ts:2189`, `document-list-change-signer-action.ts:11`).
6. **Root cause:** cờ `canChangeCancelUser` chỉ tính ở chi tiết.
7. **Phạm vi/rủi ro:** thêm truy vấn mỗi trang danh sách; nhầm 2 popup; liên quan D2 (ẩn khi nhánh Kết thúc), D1 (chốt tháng).
8. **Kế hoạch:** BE gắn cờ cho dòng Đã duyệt bằng `approvedSignerAdmin.canChange` (gom quyền kho 1 lần/trang); FE thêm mục ⋮ mở `onChangeApprovedSigner`.
9. **AC:** AC-1 QTK + người được Hủy bị khoá ⇒ thấy; AC-2 còn active ⇒ không; AC-3 nhánh Kết thúc ⇒ không; AC-4 chốt tháng ⇒ chặn.
10. **Test:** unit BE cờ danh sách; FE spec; E2E; regression D2, D1.
11. **Ưu tiên:** TB; độ khó TB.
12. **Cần xác nhận:** không (BA chốt). D38 không cần sửa md.

### #12 V84-Q20 — Thẻ lô: Thủ kho theo Phân quyền kho
1. **Mã:** V84-Q20.
2. **Phân loại:** Update; thay D30.
3. **Nguồn:** Q20 — BA-84:45, :99; `the-lo-hang.md:38`; 2B Q20, N5.
4. **Yêu cầu:** nhánh ĐCNB/Nhập CL KK: Thủ kho = user chức vụ Thủ kho gán ở Phân quyền kho (cờ Xem, kế thừa xuống Ngăn/Lô), liệt kê tất cả, cách dấu phẩy.
5. **Hiện trạng:** `LotCardKeeperResolver.java:102-120` dùng `SYNC_POSITION.SIGN_ROLE`, không rẽ nhánh, `pick()` không nối danh sách; không đọc `WAREHOUSE_PERMISSION`.
6. **Root cause:** luật chung cũ (trước BA chốt).
7. **Phạm vi/rủi ro:** cột Thủ kho danh sách + in thẻ lô; hiệu năng tra cây quyền.
8. **Kế hoạch:** BE rẽ theo `branchKey`, đọc `WAREHOUSE_PERMISSION` tại nút và tổ tiên, nối dấu phẩy.
9. **AC:** AC-1 2 Thủ kho ⇒ 2 tên; AC-2 gán Điểm kho ⇒ hiện ở Ngăn/Lô; AC-3 không ai ⇒ trống; AC-4 nhánh khác không đổi.
10. **Test:** unit resolver; E2E danh sách thẻ lô.
11. **Ưu tiên:** TB; độ khó TB.
12. **Cần xác nhận:** "chức vụ Thủ kho" lấy từ `SIGN_ROLE` hay nguồn khác.

### #13 V84-Q21 — Thẻ lô CLKK: số QĐ xử lý cho mọi lô
1. **Mã:** V84-Q21.
2. **Phân loại:** Update; thay D29.
3. **Nguồn:** Q21 — BA-84:46, :100; `the-lo-hang.md:32` (vòng 78 R12); 2B Q21, N6.
4. **Yêu cầu:** nhánh Nhập CL KK hiện số QĐ xử lý chênh lệch, suy từ mã nhánh, cho mọi lô kể cả 19 lô cũ.
5. **Hiện trạng:** `LotCardRepository.java:42` lấy `DECISION_NO` của BB nhập đầy kho; `LotCardAssembler.java:53,:187-195`.
6. **Root cause:** đọc số QĐ lưu trên BB, không suy từ nhánh.
7. **Phạm vi/rủi ro:** thẻ lô CLKK; lô cũ.
8. **Kế hoạch:** BE tra QĐ xử lý CL theo mã nhánh; không backfill nếu suy được.
9. **AC:** AC-1 19 lô cũ hiện đúng số QĐ xử lý; AC-2 lô mới đúng; AC-3 nhánh khác không đổi.
10. **Test:** unit assembler; E2E danh sách thẻ lô CLKK.
11. **Ưu tiên:** TB; độ khó TB.
12. **Cần xác nhận:** bảng/field nguồn QĐ xử lý CL theo mã nhánh [Chưa xác minh].

### #14 V84-Q23 — Thẻ kho: Mã QHNS nhập tay ≤20 + In sổ
1. **Mã:** V84-Q23.
2. **Phân loại:** Update; thay D25 (A44).
3. **Nguồn:** Q23 — BA-84:48; `the-kho.md:114,:143`; 2B Q23, N8.
4. **Yêu cầu:** QHNS nhập tay ≤20, không bắt buộc, sửa ở Dự thảo; thẻ cũ trống; In sổ lấy QHNS Điểm kho/Chi cục chung.
5. **Hiện trạng:** `STOCK_CARD` không có cột; `BinCardDto.budgetRelCode :144` = QHNS Chi cục người đăng nhập (`BinCardServiceImpl.java:634,663,743`); FE chỉ hiển thị.
6. **Root cause:** chưa có migration cột + ô nhập.
7. **Phạm vi/rủi ro:** migration DB (gate migration); in thẻ + In sổ.
8. **Kế hoạch:** DDL `STOCK_CARD.BUDGET_REL_CODE VARCHAR2(20)`; entity/DTO/validate; FE ô maxlength 20; In sổ theo nguồn BA chốt.
9. **AC:** AC-1 21 ký tự bị chặn; AC-2 thẻ cũ trống; AC-3 chỉ sửa ở Dự thảo; AC-4 In sổ đúng nguồn.
10. **Test:** unit validate; FE spec; E2E nhập/in.
11. **Ưu tiên:** TB; độ khó TB.
12. **Cần xác nhận:** In sổ = QHNS Điểm kho hay Chi cục người đăng nhập; có áp cho Thẻ KK không.

### #15 V84-Q24 — Sinh số Thẻ kho/Thẻ KK theo Nguyên tắc sinh số
1. **Mã:** V84-Q24.
2. **Phân loại:** Update; thay D28.
3. **Nguồn:** Q24 — BA-84:49, :102; `the-kho.md:115,:173`; `the-kiem-ke.md:191`; 2B Q24, N9.
4. **Yêu cầu:** thẻ mới theo NUMBERING_RULE loại chứng từ; thẻ cũ giữ số.
5. **Hiện trạng:** hard-code `BinCardSummarizer.java:74,:310`, `StockCardServiceImpl.java:86,:151,:377`, `DocNoSequenceGeneratorImpl.java:118-120`; DB `CT-THE-NK` có rule, `CT-THE-KK` NUMBERING_RULE null [Đã xác minh].
6. **Root cause:** định dạng cứng có trước luật v78 R11.
7. **Phạm vi/rủi ro:** UNIQUE(CARD_NO) — seed counter sau số lớn nhất.
8. **Kế hoạch:** BE dùng `DocNumberingService`; DB đặt rule cho `CT-THE-KK` + seed counter + ROLLBACK.
9. **AC:** AC-1 thẻ mới theo rule; AC-2 thẻ cũ nguyên số; AC-3 không trùng.
10. **Test:** unit sinh số; E2E tạo thẻ; regression D26 (Số văn bản = số thẻ).
11. **Ưu tiên:** TB; độ khó TB.
12. **Cần xác nhận:** mã loại `TK/TKK` (docs) ↔ `CT-THE-NK/CT-THE-KK` (DB); định dạng số mới.

### #16 V84-Q14 — BBKK nạp tồn theo cặp (điểm kho × tên hàng)
1. **Mã:** V84-Q14.
2. **Phân loại:** Verify; thay D21.
3. **Nguồn:** Q14 — BA-84:41; `qd-nhap-hang.md:164`, `chi-cuc-bb-kk.md:69`; 2B Q14, N13.
4. **Yêu cầu:** chỉ nạp dòng tồn khớp cả cặp.
5. **Hiện trạng:** SQL `DOC_TYPE_GRID` 1196 lấy tồn theo điểm kho/lô; chưa thấy lọc theo tên hàng QĐ [Chưa xác minh].
6. **Root cause:** chưa xác định (có thể lọc ở chỗ khác).
7. **Phạm vi/rủi ro:** BBKK nhánh kiểm kê.
8. **Kế hoạch:** đọc hết SQL 1196 + `data-261215-bbkk-ngan-lo-theo-dong.sql:74`; E2E; lệch thì chuyển Update (DB).
9. **AC:** AC-1 QĐ (kho A × X, kho B × Y) ⇒ BBKK kho A chỉ nạp X.
10. **Test:** E2E DEV; regression V83-R03.
11. **Ưu tiên:** TB; độ khó TB.
12. **Cần xác nhận:** không (BA chốt luật).

### #17 V84-Q05 — Đổi chữ câu báo hết người ký
1. **Mã:** V84-Q05.
2. **Phân loại:** Update; thay D6 (cổng chặn T-258 đã đạt).
3. **Nguồn:** Q5 — BA-84:36, :82; `lenh-nhap-kho.md:133`, `bang-ke-phieu-nhap-kho.md:74`, `bien-ban-doi-chieu.md:8`; 1A §3, §6.
4. **Yêu cầu:** câu "Chưa có người có vai trò ký cấp <tên cấp>"; không đổi luật; chỉ chân cấp duyệt nội bộ.
5. **Hiện trạng:** `messages_vi.properties:473`, EN `:460`; FE `vi.json:7326`; ném ở `DocSignerPlanService.java:443-447`.
6. **Root cause:** câu viết trước vòng 79 R04.
7. **Phạm vi/rủi ro:** popup Người ký mọi chứng từ dùng chung key.
8. **Kế hoạch:** sửa key BE vi/en + FE; kiểm `stepName` ↔ tên cấp.
9. **AC:** AC-1 BE câu mới; AC-2 FE câu mới; AC-3 chân ngoài không tài khoản bỏ qua; AC-4 luật chặn giữ nguyên.
10. **Test:** `DocSignerPlanSubmitGuardTest` (assert chữ); FE spec `signer-plan-dialog`; regression T-258.
11. **Ưu tiên:** Thấp; độ khó Thấp.
12. **Cần xác nhận:** `<tên cấp>` lấy từ `stepName` hay tên cấp docs; câu ĐCNB `bbdc:8` có gộp vào task này không.

### #18 V84-Q15 — QĐ kiểm kê cảnh báo lệch Loại KK ↔ căn cứ
1. **Mã:** V84-Q15.
2. **Phân loại:** Update; thay D20.
3. **Nguồn:** Q15 — BA-84:42; `quan-ly-van-ban.md:184`; 2B Q15, N2.
4. **Yêu cầu:** chỉ cảnh báo đúng 2 ví dụ, không chặn lưu; "Tổng kiểm kê" không mở rộng.
5. **Hiện trạng:** chỉ luật REQUIRED 13710; WARN chỉ `log.warn` (`DocFieldValidationService.java:947`); FE không có chuỗi cảnh báo.
6. **Root cause:** chưa có kênh trả cảnh báo.
7. **Phạm vi/rủi ro:** có thể đổi hợp đồng API (mảng warnings) ⇒ cần SA.
8. **Kế hoạch:** DB luật WARN; BE trả WARN; FE hiện cảnh báo, không chặn.
9. **AC:** AC-1 2 ca hiện cảnh báo, vẫn lưu; AC-2 ca khác không cảnh báo.
10. **Test:** unit validation; FE spec; E2E.
11. **Ưu tiên:** Thấp; độ khó TB; phụ thuộc SA nếu đổi API.
12. **Cần xác nhận:** SA: có kênh warning chung chưa.

### #19 V84-Q22 — Thẻ lô: lá trống mô tả thì để trống
1. **Mã:** V84-Q22.
2. **Phân loại:** Update (Q22a); Q22b FE đã khớp. Thay D31 (A55).
3. **Nguồn:** Q22 — BA-84:47, :101; `the-lo-hang.md:48`; 1B Q22b, §3.3; 2B Q22a, N7.
4. **Yêu cầu:** chỉ xét lá; lá trống ⇒ để trống sau `:`; không kế thừa cha; giữ `:`.
5. **Hiện trạng:** BE `LotCardAssembler.java:235-236` lấy tên hàng khi trống; `LotCardDto.java:37`; `LotCardTest.java:136` chỉ ca có mô tả; FE `lot-card-print-dialog.component.html:33` in `:` (khớp).
6. **Root cause:** fallback tên hàng có trước BA chốt 15/12.
7. **Phạm vi/rủi ro:** in + danh sách thẻ lô.
8. **Kế hoạch:** bỏ fallback, sửa javadoc, thêm test.
9. **AC:** AC-1 có mô tả ⇒ "Loại X: mô tả."; AC-2 trống ⇒ "Loại X:"; AC-3 không kế thừa cha.
10. **Test:** `LotCardTest` (AC id); FE spec ca rỗng; E2E in.
11. **Ưu tiên:** Thấp; độ khó Thấp.
12. **Cần xác nhận:** BA sửa câu "không có `:`" ở `the-lo-hang.md:48` cho khớp Q22b; `GOODS` trên thẻ là lá hay có thể cha [Chưa xác minh].

### #20 V84-Q25 — Số tờ theo trang in thực tế
1. **Mã:** V84-Q25.
2. **Phân loại:** Update; thay D32.
3. **Nguồn:** Q25 — BA-84:50; `the-kho.md:136`; 2B Q25, N10.
4. **Yêu cầu:** số tờ = số trang in thực tế; áp cả In sổ.
5. **Hiện trạng:** `BinCardPrintData.java:110` `SO_TO="01"`; `StockCardDocumentService.java:224` `SO_TRANG="01"`; mẫu đếm trang `PreservationBookPdfPages.java:50`.
6. **Root cause:** hằng cố định.
7. **Phạm vi/rủi ro:** thời gian render (2 lượt).
8. **Kế hoạch:** render → đếm trang → điền lại.
9. **AC:** AC-1 sổ 3 trang ⇒ ghi 3; AC-2 thẻ 1 trang ⇒ 1.
10. **Test:** unit đếm trang; E2E in thẻ + In sổ.
11. **Ưu tiên:** Thấp; độ khó TB.
12. **Cần xác nhận:** không.

### #21 V84-Q26 — Thẻ KK ghi chú từng dòng ≤500
1. **Mã:** V84-Q26.
2. **Phân loại:** Update; thay D33.
3. **Nguồn:** Q26 — BA-84:51; `the-kiem-ke.md:84`; 2B Q26, N11.
4. **Yêu cầu:** ghi chú dòng ≤500, chỉ sửa ở Dự thảo, giữ khi nạp lại theo Mã số + Đơn giá.
5. **Hiện trạng:** không có ô/cột; in `R_GHI_CHU=""` (`StockCardDocumentService.java:255`).
6. **Root cause:** chưa làm.
7. **Phạm vi/rủi ro:** migration `STOCK_LEDGER`.
8. **Kế hoạch:** DDL cột 500; BE validate/giữ khi nạp lại/in; FE ô lưới.
9. **AC:** AC-1 501 ký tự bị chặn; AC-2 nạp lại giữ ghi chú; AC-3 chỉ sửa Dự thảo; AC-4 in có ghi chú.
10. **Test:** unit; FE spec; E2E.
11. **Ưu tiên:** Thấp; độ khó TB.
12. **Cần xác nhận:** md `the-kiem-ke.md:84` chưa ghi "chỉ sửa ở Dự thảo" — BA bổ sung.

### #22 V84-Q27 — Thẻ KK nhãn "TỔ TRƯỞNG"
1. **Mã:** V84-Q27.
2. **Phân loại:** Update; thay D27 (A17).
3. **Nguồn:** Q27 — BA-84:52, :103; `the-kiem-ke.md:162`; 2B Q27, N12.
4. **Yêu cầu:** mọi thẻ (kể cả đã ký) hiện/in "TỔ TRƯỞNG"; không snapshot.
5. **Hiện trạng:** `stock-card.const.ts:89`, `stock-card-signer-plan-dialog.component.ts:22`, spec `stock-card.facade.spec.ts:125,132`, `make_the_kiem_ke_docx.py:115`, BPMN `stock-card-approval-v1.bpmn20.xml`.
6. **Root cause:** nhãn cũ trước v78 R13.
7. **Phạm vi/rủi ro:** giữ mã vai `TKK_TRUONG_BAN_KIEM_KE`.
8. **Kế hoạch:** đổi nhãn FE/BE/BPMN, sinh lại mẫu docx.
9. **AC:** AC-1 mọi thẻ hiện "TỔ TRƯỞNG"; AC-2 luồng ký không đổi.
10. **Test:** FE spec; E2E in thẻ cũ + mới.
11. **Ưu tiên:** Thấp; độ khó Thấp.
12. **Cần xác nhận:** không.

### #23 V84-B4 — Câu báo Tổ kiểm kê thiếu/dư vai
1. **Mã:** V84-B4.
2. **Phân loại:** Update (DB); mới (PM-2519).
3. **Nguồn:** B4 — BA-84:54; `chi-cuc-bb-kk.md:60,:152`; 2A B4, T-A1.
4. **Yêu cầu:** vi phạm "đúng 1 Tổ trưởng và 1 Thư ký" báo "Tổ kiểm kê phải có đúng 1 Tổ trưởng và 1 Thư ký.".
5. **Hiện trạng:** câu chỉ ở luật 14164 (lưới trống); thiếu/dư báo câu luật 10875–10878 hoặc `teamRoleDuplicate` (`messages_vi.properties:408`).
6. **Root cause:** BA chốt câu theo ca trống, luật MIN/MAX cũ giữ câu riêng.
7. **Phạm vi/rủi ro:** BBKK; câu có `{0}`.
8. **Kế hoạch:** đổi MSG_KEY 10875–10878 (+ key BE nếu cần) + ROLLBACK + refresh-cache.
9. **AC:** 5 ca lỗi (trống, chỉ Tổ trưởng, chỉ Thư ký, 2 Tổ trưởng, 2 Thư ký) cùng câu; đủ ⇒ gửi được.
10. **Test:** E2E 6 ca; regression D24 (luật 14164).
11. **Ưu tiên:** Thấp; độ khó Thấp.
12. **Cần xác nhận:** BA: câu áp cho cả thiếu/dư hay chỉ ca trống.

### #24 V84-B9 — TBNH thêm Số hợp đồng + Ngày ký HĐ
1. **Mã:** V84-B9.
2. **Phân loại:** New; thay A70.
3. **Nguồn:** B9 — BA-84:57; `thong-bao-nhap-hang.md:29-30`; 2A B9, T-A4.
4. **Yêu cầu:** Số hợp đồng (Chọn/Tra cứu, HĐ của nhánh, không bắt buộc) + Ngày ký HĐ (tự điền, khoá).
5. **Hiện trạng:** doc_type 570 không có field CONTRACT [Đã xác minh].
6. **Root cause:** chưa cấu hình.
7. **Phạm vi/rủi ro:** phân quyền dữ liệu SQL nguồn (§16b), nhân bản TBNH.
8. **Kế hoạch:** DB 2 `DOC_TYPE_FIELD` ở `S01_INFO` + ROLLBACK; FE/BE chỉ khi lookup không tự điền.
9. **AC:** AC-1 không chọn HĐ vẫn gửi; AC-2 chọn ⇒ ngày tự điền + khoá; AC-3 đổi/bỏ HĐ ⇒ đổi/xoá.
10. **Test:** E2E; regression Lưu nháp TBNH (#5 plan 261207).
11. **Ưu tiên:** Thấp; độ khó TB; phụ thuộc nguồn HĐ.
12. **Cần xác nhận:** "hợp đồng của nhánh" lấy từ bảng nào (gợi ý `SYNC_CONTRACT_SITE` [Suy luận]); có hiện ở danh sách/in không.

### #25 V84-B10 — Thẻ lô tách cột Ngăn / Lô
1. **Mã:** V84-B10.
2. **Phân loại:** New; thay A71.
3. **Nguồn:** B10 — BA-84:58, :106; `the-lo-hang.md:24`; 2A B10, T-A5.
4. **Yêu cầu:** 2 cột "Ngăn" + "Lô"; nhãn "Số văn bản".
5. **Hiện trạng:** BE `LotCardDto.java:33-34` đã tách; FE gộp `lot-card-list.const.ts:33`, `lot-card.util.ts:4-5`, `vi.json:7271`; nhãn Số văn bản đã đúng.
6. **Root cause:** FE nối chuỗi.
7. **Phạm vi/rủi ro:** màn danh sách thẻ lô, `en.json`, spec.
8. **Kế hoạch:** FE tách cột + key i18n.
9. **AC:** AC-1 có Ngăn+Lô; AC-2 lô dưới Nhà kho ⇒ Ngăn trống.
10. **Test:** FE spec `lot-card-list.const.spec.ts`; E2E.
11. **Ưu tiên:** Thấp; độ khó Thấp.
12. **Cần xác nhận:** không.

### #26 V84-Q13 — BBXNKL: test khoá R07
1. **Mã:** V84-Q13.
2. **Phân loại:** Verify; thay D7.
3. **Nguồn:** Q13 — BA-84:40, :84; `bien-ban-xac-nhan-klcvht.md:56`; 1A §5, §6.
4. **Yêu cầu:** mặc định ký ngoài; khi bật "trong hệ thống" người lập=Bên A tự Gửi + tự Phê duyệt.
5. **Hiện trạng:** `SIGN_SUBMIT_MODES='EXTERNAL'`; không có `creatorCannotDecide` ⇒ không chặn [Đã xác minh].
6. **Root cause:** không có lỗi; thiếu test khoá.
7. **Phạm vi/rủi ro:** ai bật `creatorCannotDecide` cho BBXNKL sẽ vi phạm R07.
8. **Kế hoạch:** thêm test BE; verify E2E khi LEAD bật INTERNAL tạm.
9. **AC:** AC-1 INTERNAL tự gửi + tự duyệt được; AC-2 EXTERNAL không đổi; AC-3 không có `creatorCannotDecide`.
10. **Test:** unit `DocSignerPlanService`/`DocTypePolicy`; regression PM-1995.
11. **Ưu tiên:** Thấp; độ khó Thấp; cần LEAD bật INTERNAL tạm.
12. **Cần xác nhận:** `DocSignPermission` có chặn cách khác không [Chưa xác minh].

### #27 V84-Q17 — Đổi tên Danh mục đồng bộ
1. **Mã:** V84-Q17.
2. **Phân loại:** BA-QA Confirmation; thay D34.
3. **Nguồn:** Q17 — BA-84:43, :98; `0-thiet-ke-tong-quan.md:33`; 2B Q17, N4.
4. **Yêu cầu:** đổi đồng bộ menu + tiêu đề màn + tên sheet Excel.
5. **Hiện trạng:** FE `vi.json:1232,:1317,:2382`; BE sheet `GoodsCategoryServiceImpl.java:432`, `GoodsServiceImpl.java:681`, `GoodsAttributeServiceImpl.java:720`; menu ở `menu_item` [Chưa xác minh].
6. **Root cause:** BA chưa nêu danh mục/tên mới; docs chưa ghi.
7. **Phạm vi/rủi ro:** menu dùng chung.
8. **Kế hoạch:** chờ bảng tên từ BA ⇒ sửa 3 nơi.
9. **AC:** 3 nơi cùng 1 tên theo bảng BA.
10. **Test:** E2E menu/tiêu đề/Excel.
11. **Ưu tiên:** Thấp; độ khó Thấp; phụ thuộc BA.
12. **Cần xác nhận:** danh mục nào, tên mới, sheet có dấu không; nhãn `GOODS_ID` doc 339 (phần còn lại của D34).

### #28 V84-B8 — Khoá trùng Mã bộ phận + chặn BE
1. **Mã:** V84-B8.
2. **Phân loại:** BA-QA Confirmation (+ Update BE tuỳ BA); mới (PM-2059).
3. **Nguồn:** B8 — BA-84:56; `nhap-hang-vao-kho.md:97`; 2A B8, T-A3.
4. **Yêu cầu:** Mã bộ phận trùng trong file ⇒ báo lỗi, không nhập.
5. **Hiện trạng:** FE `grid-import-child.util.ts:160-189` (khoá Serial TB + Mã BP), spec `:111-133`; BE `DocGridImportService` không kiểm.
6. **Root cause:** chỉ kiểm ở FE.
7. **Phạm vi/rủi ro:** gọi API trực tiếp bỏ qua kiểm.
8. **Kế hoạch:** nếu BA đồng ý: BE kiểm trùng khi import.
9. **AC:** 2 dòng cùng serial + mã BP ⇒ lỗi; 2 thiết bị cùng mã BP ⇒ nhập (nếu khoá là cặp).
10. **Test:** unit BE; regression spec FE.
11. **Ưu tiên:** Thấp; độ khó Thấp.
12. **Cần xác nhận:** khoá trùng = (Serial TB + Mã BP) hay Mã BP toàn file; câu báo chuẩn; có chặn BE.

---

## 4. Đối chiếu Task – Docs – FE – BE – DB

| Mã | Docs | FE | BE | DB |
|---|---|---|---|---|
| V84-Q02 | quy-uoc:86 | sửa (cờ) | sửa | sửa |
| V84-Q16 | phan-quyen:57-58 | — | sửa | — |
| V84-Q03 | tong-quan:139 (BA bổ sung) | — | sửa | sửa |
| V84-Q04 | lnk:27; pnk:82-83; bkpnk:20 | — | — | sửa |
| V84-Q06 | pnk:210-214 | — | (render) | sửa + mẫu |
| V84-Q08 | pnk:92,210 | — | — | sửa |
| V84-Q11 | bbdc:155-156 | — | (kiểm) | sửa |
| V84-Q12 | bbgn:97-98 | — | sửa in | sửa |
| V84-B6 | tong-quan:371,374 | (nhãn) | sửa | — |
| V84-B7 | nhvk:114,122 | — | (export) | sửa |
| V84-Q01 | quy-uoc:205 | sửa | sửa | — |
| V84-Q20 | the-lo-hang:38 | — | sửa | — |
| V84-Q21 | the-lo-hang:32 | — | sửa | (tuỳ) |
| V84-Q23 | the-kho:114,143 | sửa | sửa | migration |
| V84-Q24 | the-kho:115,173; the-kiem-ke:191 | — | sửa | sửa |
| V84-Q14 | qdnh:164; bb-kk:69 | — | (tuỳ) | (tuỳ) |
| V84-Q05 | lnk:133; bkpnk:74; bbdc:8 | sửa | sửa | — |
| V84-Q15 | qlvb:184 | sửa | sửa | sửa |
| V84-Q22 | the-lo-hang:48 | — | sửa | — |
| V84-Q25 | the-kho:136 | — | sửa | — |
| V84-Q26 | the-kiem-ke:84 | sửa | sửa | migration |
| V84-Q27 | the-kiem-ke:162 | sửa | sửa | — |
| V84-B4 | bb-kk:60,152 | — | — | sửa |
| V84-B9 | thong-bao:29-30 | (tuỳ) | — | sửa |
| V84-B10 | the-lo-hang:24 | sửa | — | — |
| V84-Q13 | klcvht:56 | — | test | — |
| V84-Q17 | tong-quan:33 | sửa | sửa | sửa |
| V84-B8 | nhvk:97 | — | (tuỳ BA) | — |

## 5. Root cause (gom nhóm)
- **Dev hiểu ngược / làm theo chốt cũ đã bị BA bác:** Q2 (kèm PM-2547), Q16 (SaCTM Q-18.4), B6 (`a2facd563`), Q22a (fallback tên hàng).
- **Cấu hình DB chưa theo docs:** Q4, Q6, Q8, Q11, Q12, B4, B7, B9.
- **Chưa làm (chờ BA trước đây):** Q15, Q20, Q21, Q23–Q27, Q1, B10, Q5.
- **Thiếu thông tin:** Q3, Q14, Q17, B8.

## 6. Phạm vi ảnh hưởng và rủi ro
- **V84-Q02:** sửa kỳ vọng test của PM-2547 — rủi ro đụng việc đang trong MR; phải giữ BKCH/PNK.
- **V84-Q16:** đổi quyền trên chứng từ liên đơn vị đang Chờ duyệt.
- **V84-Q23, Q26:** migration DB — qua gate migration, không sửa migration đã merge.
- **V84-Q15:** có thể đổi hợp đồng API — hỏi SA trước.
- Script DB: mọi script kèm ROLLBACK + refresh-cache; chạy DEV do LEAD.

## 7. Kế hoạch FE / BE / DB theo lớp
- **DB trước:** Q02(a,c), Q04, Q06, Q08, Q11, Q12, B4, B7, B9, Q24 (rule), Q23/Q26 (DDL).
- **BE:** Q02(b,d), Q16, Q03, B6, Q01, Q20, Q21, Q22, Q24, Q25, Q26, Q23, Q15, Q12 (in), Q05, Q13, B8.
- **FE:** Q01, Q05, Q15, Q23, Q26, Q27, B10, Q17.

## 8. Test case và regression
- Test theo AC từng task (mục 3, khoản ⑨–⑩); tên test chứa AC id.
- Regression chung: PM-2547 (BKCH ký ngoài), T-258 (hết chân), D1 (chốt tháng), D2 (nhánh Kết thúc), D4 (BBĐC/BBGN hình thức khác), V83-R03 (BBKK Ngăn/Lô), D26 (số thẻ).

## 9. Câu hỏi cần xác nhận (gom từ mục ⑫)

| # | Task | Hỏi ai | Câu hỏi |
|---|---|---|---|
| 1 | V84-Q02 | BA | LNK để trống "Có giá trị đến hết ngày" thì cận trên Ngày ký là gì? |
| 2 | V84-Q02 | BA/SA | Ngày ký > hôm nay có ảnh hưởng mốc tính tồn không? |
| 3 | V84-Q02 | PM | Thống nhất sửa test PM-2547 (`1533e3e31`) với người sở hữu MR |
| 4 | V84-Q16 | BA | Tập chân "đơn vị đi" gồm bước nào; Quản trị HT gán quyền ở màn nào |
| 5 | V84-Q03 | SA + BA | Tiêu chí "nhánh mở mới"; BA ghi câu vào md |
| 6 | V84-Q05 | BA | `<tên cấp>` = tên bước hay tên cấp docs |
| 7 | V84-Q08 | BA/QA | Báo cáo Jasper nào có cột Nợ/Có |
| 8 | V84-Q15 | SA | Kênh trả cảnh báo (warning) chung |
| 9 | V84-Q20 | BA | Nguồn "chức vụ Thủ kho" |
| 10 | V84-Q21 | BA/SA | Bảng nguồn QĐ xử lý CL theo mã nhánh |
| 11 | V84-Q22 | BA | Sửa `the-lo-hang.md:48` cho khớp giữ `:` |
| 12 | V84-Q23 | BA | In sổ lấy QHNS Điểm kho hay Chi cục |
| 13 | V84-Q24 | BA/SA | Mã loại TK/TKK ↔ CT-THE-NK/CT-THE-KK; định dạng số |
| 14 | V84-Q26 | BA | Bổ sung "chỉ sửa ở Dự thảo" vào md |
| 15 | V84-B4 | BA | Câu chính thức áp cả thiếu/dư? |
| 16 | V84-B9 | BA/SA | Nguồn hợp đồng của nhánh |
| 17 | V84-Q17 | BA | Danh mục nào, tên mới |
| 18 | V84-B8 | BA | Khoá trùng, câu báo, chặn BE |
| 19 | V84-B6 | BA | "Ngày gửi duyệt" khi gửi nhiều vòng |
| 20 | V84-Q13 | LEAD | Bật INTERNAL tạm cho BBXNKL để verify |

## 10. Thứ tự ưu tiên và roadmap
1. **Đợt 1 (Cao):** V84-Q02 (đầu tiên — xung đột PM-2547), V84-Q16, V84-Q03 (song song chờ SA).
2. **Đợt 2 (TB, không chờ ai):** Q04, Q06 + Q08 (cùng PNK), Q11, Q12, B6, B7, Q01, Q20, Q21, Q14.
3. **Đợt 3 (TB, có câu hỏi phụ):** Q23, Q24.
4. **Đợt 4 (Thấp):** Q05, Q22, Q25, Q26, Q27, B10, B4, B9, Q15, Q13.
5. **Chờ BA:** Q17, B8.

## 11. Tổng kết
28 task (Bug 4 · Update 16 · New 3 · Verify 2 · BA-QA 3), mỗi task gắn mã câu + tệp nguồn, không trùng task đã DONE. Câu đã đáp ứng (B1, B5, Q9, Q10, Q19, Q29) chỉ còn verify task cũ — xem `tong-ket-v84-261216.md`.
