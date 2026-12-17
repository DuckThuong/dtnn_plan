# Rà V84 nhóm ký/duyệt — Q2, Q5, Q9, Q13 (T-377, con của T-374)

> Chỉ đọc: không sửa code / docs / DB. Nguồn BA: `docs/business/docs/nhap-hang/Q&A/ba-review-261215-1402-nhap-hang-phan-hoi-34-cau-vong-84.md` (Q2:34, Q5:36, Q9:37, Q13:40, mục "Dev cần sửa code":79-88). Câu gốc: `plan and other/qlnh-14-12-2026/qa-cau-hoi-261214.md:25,27,28,31`.
> Mốc code: backend `66efd7557` (nhánh `thuongtd6/feat/update-qlnh`, gồm `1533e3e31` PM-2547). DB DEV `dtnn_business` đọc ngày 16/12/2026.
> Nhãn: [Đã xác minh] / [Suy luận] / [Chưa xác minh].
> **Phạm vi:** T-377 chỉ gồm 4 câu Q2, Q5, Q9, Q13 (theo tên việc). AC-1 ghi "đủ 8 câu" là của việc cha T-374; 4 câu còn lại (Q8, Q19, Q22b, B6) thuộc việc con khác — [Chưa xác minh] tôi không thấy mã việc đó trong hộp thư.
> Viết tắt: `DHS` = `config-engine-service/.../service/impl/DocHeaderServiceImpl.java`; `DESR` = `.../service/impl/DocExternalSignDateRules.java`; `DSPS` = `.../service/approval/DocSignerPlanService.java`; `SAD` = `fe-angular/projects/dtnn/src/app/features/quality/shared/components/submit-approval-dialog/submit-approval-dialog.component.ts`.

## 1. Bảng tổng hợp

| Câu | BA trả lời | Phân loại | Đã có task/commit | Việc đề xuất |
|---|---|---|---|---|
| Q2 | Dev hiểu ngược: LNK không có cận trên "hôm nay"; gỡ chặn ngày ký tương lai | **Bug** (code lệch docs; **xung đột PM-2547**) | `1533e3e31` (PM-2547) giữ chặn LNK; D19/A20 trong `task-ton-dong-261214.md:126` chờ BA — nay BA đã trả lời | **V84-Q02** (mới) |
| Q5 | Chỉ đổi chữ câu báo hết người ký, không đổi luật | **Update** | D6 `task-ton-dong-261214.md:118` (chờ BA Q5) — nay BA đã trả lời; T-258 đã xác nhận cổng chặn đúng | **V84-Q05** (thay D6, không tạo trùng D6) |
| Q9 | Ô 9 không bắt buộc; ngày phê duyệt ký ngoài nhập ở popup, không mở ô nhập tay | **Verify** (đã làm bởi PM-2547) | `1533e3e31` (PM-2547) + script `...bkch-sign-date-khoa` (đã chạy DEV 16/12 11:26); D13 `task-ton-dong:123` | Không tạo task mới; chỉ verify DEV (gộp vào D13) |
| Q13 | Giữ ký ngoài; R07 chỉ áp khi Danh mục bật "trong hệ thống" | **Verify** + test khóa | D7 `task-ton-dong:119` (chờ BA Q13) — nay BA đã trả lời | **V84-Q13** (mới, nhỏ — thay D7) |

---

## 2. Q2 — LNK: gỡ chặn Ngày ký (Ngày phê duyệt ký ngoài) sau hôm nay

### 2.1 Docs
- `_quy-uoc/quy-uoc-ql-nk.md:86` [Đã xác minh]: "Lệnh nhập kho ≥ Ngày lập và ≤ *Có giá trị đến hết ngày* … mốc Lệnh nhập kho **giữ như hiện tại, không thêm cận trên "hôm nay"** (BA chốt vòng 78 R06)". Phiếu nhập kho và Bảng kê cân hàng thì ≤ hôm nay (cùng dòng).
- BA vòng 84: `ba-review-261215-1402-…:34` — "Dev hiểu ngược … Gỡ chặn ngày-ký-tương-lai cho LNK; luật ≤ hôm nay chỉ áp PNK + BKCH".
- Câu hỏi dev đề xuất sai chiều: `qa-cau-hoi-261214.md:25` ("Giữ — không cho ngày ký tương lai").

### 2.2 Code / DB hiện tại [Đã xác minh]
- DB DEV `DOC_FIELD_RULE` (LNK, SIGN_DATE): **10815** COMPARE `SIGN_DATE ≥ DOC_DATE` (msg `validation.compare`); **10816** `MAX TODAY`, `MSG_KEY=' '` (câu báo trống); **10817** COMPARE `DEADLINE_DATE ≥ SIGN_DATE` (câu "Có giá trị đến hết ngày phải lớn hơn hoặc bằng Ngày ký lệnh nhập kho."). `SIGN_DATE` của LNK: `READONLY_WHEN=ALWAYS` (`DOC_TYPE_FIELD` 32238).
- BE popup ký ngoài chặn ngày tương lai bằng câu chung, **không phụ thuộc luật 10816**: `DHS:1695-1703` — `extApprovalDate.isAfter(today) && !externalApprovalDateFutureAllowed(entity)` → ném `businessMinutes.submit.extApprovalDate.future`. `externalApprovalDateFutureAllowed` chỉ trả true cho chứng từ QLCL (`DocTypePolicyServiceImpl.java:204-211`); LNK không thuộc nên luôn bị chặn.
- BE kiểm luật Ngày ký với Ngày phê duyệt: `DHS:1704-1708` → `DESR.requireValid` (`DESR:47-49`) → lọc bởi `signDateCompare` (`DESR:87-99`): COMPARE có dính SIGN_DATE (10815, 10817 → đúng với "≤ Có giá trị đến hết ngày") + MAX **chỉ khi luật có câu báo riêng**.
- FE popup: `SAD:203` `maxApprovalDate = earliest(allowFutureDate ? null : startOfToday(), maxApproval?.date)` và `SAD:263` `[notAfterToday]` khi `allowFutureDate` không bật. `allowFutureDate` chỉ được bật cứng cho QLCL (`dynamic-document-workspace.component.ts:15186`, `doc-approval-flow.service.ts:40`) hoặc qua ACTION_POLICY `externalApprovalOptions.allowFutureDate` (`doc-action-policy.util.ts:136`); LNK **không** khai → vẫn cắt ở hôm nay dù `maxApprovalLimit` = Có giá trị đến hết ngày (`ext-approval-min-date.util.ts:35`, FE commit `7f23653e` 09/12).
- Kết quả: LNK ký ngoài với Ngày phê duyệt trong tương lai (≤ Có giá trị đến hết ngày) bị chặn cả FE lẫn BE.

### 2.3 Xung đột với PM-2547 (AC-3) [Đã xác minh]
Commit `1533e3e31` (PM-2547, 16/12 12:42, "BKCH … ký ngoài chặn ngoài [Ngày lập, hôm nay]") làm hai việc ảnh hưởng LNK:
1. `DESR:56-59` thêm `requireUpperBound` và `DESR:91-96` (comment): luật MAX của SIGN_DATE chỉ xét khi `MSG_KEY` không trống; **"LNK 10816, PNK 12293 = ' ' ⇒ bỏ qua, để câu chung `extApprovalDate.future` của DocHeaderServiceImpl báo như trước"** — tức PM-2547 **chủ ý giữ** chặn ngày tương lai cho LNK bằng câu chung.
2. `DHS:1697-1702` gọi `requireUpperBound` rồi **vẫn ném câu chung** cho loại không có luật riêng — giữ nguyên hành vi chặn LNK.
3. Test khóa hành vi này: `DocExternalSignDateRulesTest.java:185` "Hồi quy LNK: luật MAX TODAY có MSG_KEY trống ⇒ requireValid bỏ qua, ngày tương lai để câu chung extApprovalDate.future báo" và `DocHeaderExternalApprovalDateTest.java:53` "Ngày phê duyệt sau hôm nay ⇒ chặn".
→ Trả lời BA vòng 84 (gỡ chặn LNK) **ngược** với ý PM-2547 + test hồi quy trên. Khi làm V84-Q02 phải sửa hai test đó (đổi kỳ vọng cho LNK), **không** được gỡ cơ chế `requireUpperBound` của BKCH (BKCH vẫn ≤ hôm nay: luật 11377, câu "Ngày ký phải lớn hơn hoặc bằng Ngày lập.").

### 2.4 Root cause & kết luận
Dev đọc `quy-uoc:86` ngược (hiểu "không thêm" là giữ luật ≤ hôm nay có sẵn). Luật 10816 (MAX TODAY, câu trống) là cấu hình cũ chưa gỡ; câu chung ở BE `DHS:1695` và `notAfterToday` ở FE là chốt chặn thực. **Phân loại: Bug (lệch docs).** Cần làm → task V84-Q02.

---

## 3. Q5 — Đổi chữ câu báo hết người ký ở chân nội bộ

### 3.1 Docs
- `nhap-hang/nhap-hang/lenh-nhap-kho.md:133` [Đã xác minh]: "Ca hết chân … chặn Gửi duyệt, báo *"chưa có người có vai trò ký cấp X"*" (BA vòng 79 R04).
- `bang-ke-phieu-nhap-kho.md:74`: "báo *"chưa có người có vai trò ký cấp Trưởng điểm kho"*".
- `bien-ban-doi-chieu.md:8`: ĐCNB "Điểm kho đi chưa có người có vai trò ký X" (vòng 77 R02) và chân ngoài không tài khoản bị bỏ qua (chốt 04/12).
- BA vòng 84 `ba-review-…:36`: chỉ đổi chữ thành *"Chưa có người có vai trò ký cấp <tên cấp>"*, **không đổi luật**, chỉ áp chân cấp duyệt nội bộ.

### 3.2 Code hiện tại [Đã xác minh]
- BE ném câu khi bước không có người giữ vai: `DSPS:443-447` → `businessMinutes.submit.signerNoHolder`; chân ngoài không tài khoản được `continue` trước đó (`DSPS:432-442`: `allowsNoAccount`, `isOutsiderRole`) — luật đã đúng phạm vi.
- Chữ BE: `messages_vi.properties:473` = `Bước ký "{0}" chưa có người giữ vai — không gửi duyệt được.`; EN `messages.properties:460`.
- Chữ FE (popup Người ký): `public/translate/vi.json:7326` `signerFlow.noHolder`; dùng ở `signer-plan-dialog.component.ts:405` (và `:445-446` khi inspection).
- Test: `DocSignerPlanSubmitGuardTest.java:111,115` khớp theo key (`hasMessageContaining("businessMinutes.submit.signerNoHolder")`) — đổi chữ không vỡ test; FE spec `signer-plan-dialog.component.spec.ts:114,405` kiểm `toContain('signerFlow.noHolder')` (theo key).
- Đã có việc: T-258 ĐẠT (`bao-cao-tong-hop-261214.md:78`) — cổng chặn đúng, chỉ còn chữ → D6 (`task-ton-dong:118`) chờ BA Q5. Chưa có commit đổi chữ [Đã xác minh: grep không thấy câu "Chưa có người có vai trò ký cấp" trong `code/`].

### 3.3 Điểm cần lưu ý [Suy luận]
`{0}` hiện là `step.stepName()` (tên bước/khối ký, vd "Kế toán trưởng"); BA muốn "<tên cấp>" (vd "Trưởng điểm kho"). Hai tên có thể trùng nhau ở PNK/BKPNK nhưng cần kiểm LNK (2 khối duyệt: Tài chính – Kế toán / Thủ trưởng đơn vị) xem `stepName` có đúng tên cấp ghi trong docs không. ĐCNB (bbdc:8) có câu riêng "Điểm kho đi chưa có người có vai trò ký X" — **chưa thấy** câu này trong code (grep không ra) [Chưa xác minh phạm vi: có thuộc V84 hay đã nằm trong D4/V77-R02 của việc khác].

**Phân loại: Update (chữ).** → task V84-Q05.

---

## 4. Q9 — BKCH ký ngoài: nhập "ngày phê duyệt" ở đâu, ô 9 khi chưa duyệt

### 4.1 Docs
- `quan-ly-nhap-kho/bang-ke-can-hang.md:75` [Đã xác minh]: ô 9 Ngày ký bảng kê = **Khóa**, **không bắt buộc**, tự điền khi cấp cuối phê duyệt; ký ngoài = ngày phê duyệt người dùng nhập; chưa duyệt thì trống; ≥ Ngày lập, ≤ hôm nay; sai báo "Ngày ký phải lớn hơn hoặc bằng Ngày lập." (BA vòng 78 R05; thay cho ô nhập tay).
- `quy-uoc-ql-nk.md:86`: Ngày phê duyệt nhập ở popup *Hình thức trình ký → Trình duyệt bên ngoài hệ thống*, áp luật ô Ngày ký.
- BA vòng 84 `ba-review-…:37`: ô 9 không bắt buộc, chưa duyệt để trống; ngày ký ngoài nhập tại **popup cập nhật kết quả duyệt**, không mở ô nhập tay ở form chi tiết. (Sửa lại câu trả lời cũ ở `qa-cau-hoi-261214.md:28` "nhập ở chi tiết BKCH".)

### 4.2 Code / DB [Đã xác minh]
- DB DEV: `DOC_TYPE_FIELD` 32687 (BKCH `SIGN_DATE`): `READONLY_WHEN=ALWAYS`, `UPDATED_BY=nhap-hang-261216-bkch-sign-date-khoa` (16/12 11:26) — ô khóa. Luật: 11373 COMPARE `SIGN_DATE ≥ DOC_DATE` + 11377 `MAX TODAY`, cả hai `MSG_KEY="Ngày ký phải lớn hơn hoặc bằng Ngày lập."`. Không có luật REQUIRED cho ô này trong kết quả truy vấn SIGN_DATE.
- BE: `DHS:1695-1708` + `DESR:47-99` (PM-2547) ép Ngày phê duyệt trong [Ngày lập, hôm nay] bằng đúng câu trên; test `DocExternalSignDateRulesTest.java:135-160` (`ac3Bkch…`), `DocSignDateSyncTest` (tự điền Ngày ký khi duyệt).
- FE: popup ký ngoài `SAD:203,263` cắt ở hôm nay; `minApprovalDate` theo luật (`b54c74c5`).

### 4.3 Đối chiếu PM-2547
Khớp: PM-2547 (`1533e3e31`) đã làm đúng yêu cầu BA Q9 (khóa ô khi Dự thảo, tự điền khi cấp cuối duyệt, ký ngoài nhập ở popup, chặn ngoài [Ngày lập, hôm nay]). Không xung đột. Phần còn lại là verify trên DEV (chưa thấy bằng chứng E2E UI) [Chưa xác minh: chưa chạy UI]. **Phân loại: Verify** — không tạo task mới; đưa vào D13 (`task-ton-dong:123`) mục "verify DEV popup BKCH" nếu chưa có.

---

## 5. Q13 — BBXNKL: luật vòng 77 R07 chỉ áp khi ký trong hệ thống

### 5.1 Docs
- `quan-ly-nhap-kho/bien-ban-xac-nhan-klcvht.md:56` [Đã xác minh]: mặc định chỉ *Trình duyệt bên ngoài*; khi Danh mục bật *trong hệ thống*: người lập có thể khác Bên A, **người lập đồng thời là Bên A được tự Gửi duyệt rồi tự Phê duyệt, không chặn** (vòng 77 R07).
- BA vòng 84 `ba-review-…:40`: giữ mặc định ký ngoài; R07 chỉ áp khi Danh mục bật "trong hệ thống"; dev **gate R07** theo cờ.

### 5.2 Code / DB [Đã xác minh]
- DB DEV: `DOC_TYPE` `BBXNKL` (nhập) `SIGN_SUBMIT_MODES='EXTERNAL'`; ACTION_POLICY (rule 10448, `DIRECTION='IMPORT'`) `approvalMethods:["EXTERNAL"]`. Không có `creatorCannotDecide` cho BBXNKL (chỉ các chứng từ XUẤT: BBTK, BCKQ, BKCH_X, BBGN_X, LXK, PXK, PHH, BC_DGTH có cờ này).
- BE: không tìm thấy code riêng cho "R07 vòng 77" (grep `R07`, `selfApprov`, `tự phê duyệt` trong `config-engine-service/src/main` — chỉ trúng R07 vòng 18 về Chi cục, không liên quan). Cơ chế chặn người lập tự duyệt là `creatorCannotDecide` (`DocTypePolicyService.java:127,132`, `DSPS:455-470`, `DocTypePolicyServiceImpl.java:428`) — mặc định **false** ⇒ BBXNKL nhập không chặn người lập tự duyệt, bất kể ký ngoài hay trong hệ thống.
- Nghĩa là hành vi hiện tại **đã đúng** theo BA: ký ngoài (mặc định) thì không có luồng nội bộ; nếu Danh mục bật thêm INTERNAL thì người lập=Bên A tự Gửi+tự Duyệt không bị chặn (vì cờ không bật). Phần "gate theo cờ" chưa có gì để gate.

### 5.3 Kết luận
**Phân loại: Verify + BA/QA Confirmation nhỏ.** Đề xuất một task nhẹ V84-Q13: khóa hành vi bằng test (không đổi logic) và verify E2E khi bật INTERNAL trên môi trường thử. [Suy luận] Nếu sau này ai bật `creatorCannotDecide` cho BBXNKL thì R07 bị vi phạm → thêm test chặn việc đó.

---

## 6. Task đề xuất (12 mục)

### V84-Q02 — LNK: gỡ chặn Ngày phê duyệt (ký ngoài) sau hôm nay, cận trên = Có giá trị đến hết ngày
1. **ID / tiêu đề:** V84-Q02 (thay D19/A20) — LNK gỡ cận trên "hôm nay" cho Ngày ký.
2. **Nguồn:** BA vòng 84 `ba-review-…:34,81`; `quy-uoc-ql-nk.md:86`; vòng 78 R06; mapping A20 `bao-cao-tong-hop-261214.md:93`.
3. **Mô tả:** Với LNK ký ngoài hệ thống, Ngày phê duyệt (thành Ngày ký) chỉ cần ≥ Ngày lập và ≤ Có giá trị đến hết ngày; không bị chặn bởi "hôm nay". PNK và BKCH giữ ≤ hôm nay.
4. **Hiện trạng FE/BE:** BE `DHS:1695-1703` chặn bằng `extApprovalDate.future`; `DocTypePolicyServiceImpl.java:204-211` chỉ cho QLCL; DB luật 10816 MAX TODAY (câu trống). FE `SAD:203,263` cắt ở hôm nay. PM-2547 (`1533e3e31`, `DESR:91-96`) chủ ý giữ chặn LNK; test `DocExternalSignDateRulesTest.java:185`.
5. **Mong đợi:** LNK chọn được ngày tương lai ≤ Có giá trị đến hết ngày (nếu ô đó có giá trị); sai báo câu của luật 10817. PNK/BKCH/QLCL không đổi.
6. **Phạm vi:** BE (đọc cờ chính sách thay vì chỉ QLCL) · DB (script cấu hình + ROLLBACK) · FE (cờ `allowFutureDate` cho LNK + giữ `maxApprovalLimit`); API không đổi.
7. **Root cause:** hiểu ngược `quy-uoc:86`; luật 10816 và chốt chặn chung chưa gỡ cho LNK; PM-2547 củng cố chặn đó.
8. **Bước làm:** (a) ACTION_POLICY LNK `{"externalApprovalOptions":{"allowFutureDate":true}}` (script + ROLLBACK, không sửa script đã merge); (b) `externalApprovalDateFutureAllowed` trả true khi policy bật (BE đọc cùng khóa) — hoặc đặt cờ BE mới đã khai trong `ACTION_POLICY_NAMES` của category-service; (c) đặt STATUS=0 luật 10816 (ROLLBACK STATUS=1); (d) sửa `DocExternalSignDateRulesTest:185` và test `DocHeaderExternalApprovalDateTest` cho LNK; (e) giữ nguyên `requireUpperBound` cho BKCH.
9. **AC:** AC-1 LNK ngày phê duyệt = hôm nay+1 ≤ Có giá trị đến hết ngày ⇒ qua; AC-2 > Có giá trị đến hết ngày ⇒ báo câu luật 10817; AC-3 < Ngày lập ⇒ báo luật 10815; AC-4 PNK/BKCH ngày tương lai vẫn bị chặn; AC-5 QLCL không đổi.
10. **Test:** unit `DocExternalSignDateRulesTest` + `DocHeaderExternalApprovalDateTest` (tên chứa AC id); FE spec `SAD` cờ `allowFutureDate`; E2E DEV popup LNK ký ngoài 3 ca ngày; regression BKCH PM-2547 (`ac3Bkch…`), PNK.
11. **Ưu tiên / phụ thuộc:** TB. Sau PM-2547 (đã merge); phải sửa cùng test của PM-2547. Chạy script DEV do LEAD.
12. **Điểm cần xác nhận:** (i) LNK Có giá trị đến hết ngày trống thì cận trên là gì (BA: không giới hạn?) [Chưa xác minh]; (ii) khi Ngày ký > hôm nay, mốc tính tồn có bị ảnh hưởng không (quy-uoc:86 nói lấy thời điểm cập nhật có giờ) — hỏi BA/SA.

### V84-Q05 — Đổi chữ câu báo hết người ký chân nội bộ
1. **ID / tiêu đề:** V84-Q05 (thay D6) — câu "Chưa có người có vai trò ký cấp <tên cấp>".
2. **Nguồn:** BA vòng 84 `ba-review-…:36,82`; `lenh-nhap-kho.md:133`; `bang-ke-phieu-nhap-kho.md:74`; `bien-ban-doi-chieu.md:8`.
3. **Mô tả:** Thay câu hiện tại bằng câu theo docs ở mọi chỗ báo hết người ký chân nội bộ.
4. **Hiện trạng:** BE `messages_vi.properties:473` + EN `:460`, ném ở `DSPS:443-447`; FE `vi.json:7326`, `signer-plan-dialog.component.ts:405`. Luật phạm vi chân nội bộ đã đúng (`DSPS:432-442`).
5. **Mong đợi:** Câu mới ở BE + FE; tên cấp đúng như docs; luật không đổi.
6. **Phạm vi:** BE (2 file messages) · FE (vi.json + en nếu có) · DB không · API không.
7. **Root cause:** câu cũ viết trước khi BA chốt chữ ở vòng 79 R04.
8. **Bước làm:** sửa `businessMinutes.submit.signerNoHolder` vi/en; sửa `signerFlow.noHolder`; kiểm `stepName` ↔ "tên cấp" cho LNK/BKPNK/BBDC; (ĐCNB bbdc:8 — xác nhận có thuộc task này không).
9. **AC:** AC-1 BE trả đúng câu mới khi cấp duyệt nội bộ không có người; AC-2 FE popup hiện câu mới; AC-3 chân ngoài không tài khoản vẫn bỏ qua (không có câu); AC-4 luật chặn Gửi duyệt giữ nguyên.
10. **Test:** unit `DocSignerPlanSubmitGuardTest` (thêm assert chữ thật, không chỉ key); FE spec `signer-plan-dialog` kiểm text; E2E DEV 1 ca LNK hết người ký; regression T-258.
11. **Ưu tiên / phụ thuộc:** Thấp. Không phụ thuộc task khác.
12. **Điểm cần xác nhận:** `<tên cấp>` lấy từ tên bước hay tên cấp trong docs (LNK: "Tài chính – Kế toán"/"Thủ trưởng đơn vị"); câu ĐCNB bbdc:8 có đồng nhất không.

### V84-Q13 — BBXNKL: khóa hành vi R07 theo cờ ký trong hệ thống
1. **ID / tiêu đề:** V84-Q13 (thay D7) — test khóa + verify R07 BBXNKL.
2. **Nguồn:** BA vòng 84 `ba-review-…:40,84`; `bien-ban-xac-nhan-klcvht.md:56`.
3. **Mô tả:** Giữ mặc định ký ngoài; chỉ khi Danh mục bật "trong hệ thống" thì người lập=Bên A tự Gửi + tự Phê duyệt, không chặn.
4. **Hiện trạng:** DB `BBXNKL` `SIGN_SUBMIT_MODES='EXTERNAL'`, ACTION_POLICY `approvalMethods:["EXTERNAL"]` (rule 10448); không có `creatorCannotDecide`; BE không có code R07 riêng (chỉ `creatorCannotDecide`, mặc định false).
5. **Mong đợi:** Không chặn người lập tự duyệt khi bật INTERNAL; không đổi gì khi chỉ EXTERNAL.
6. **Phạm vi:** BE test · DB không đổi · FE không · API không.
7. **Root cause:** [Suy luận] không có lỗi; docs R07 không có chỗ "gate" trong code vì mặc định đã không chặn.
8. **Bước làm:** thêm test BE cho BBXNKL nhập (`creatorCannotDecide`=false ⇒ `requireNoCreatorSelections` không ném); verify E2E trên môi trường có bật INTERNAL tạm (xin LEAD, rồi hoàn nguyên).
9. **AC:** AC-1 BBXNKL INTERNAL: người lập=Bên A Gửi + Phê duyệt thành công; AC-2 BBXNKL EXTERNAL: luồng ngoài không đổi; AC-3 cấu hình không có `creatorCannotDecide` cho BBXNKL.
10. **Test:** unit `DocSignerPlanService`/`DocTypePolicy` (tên chứa AC id); E2E DEV/SIT; regression PM-1995.
11. **Ưu tiên / phụ thuộc:** Thấp; cần LEAD bật INTERNAL tạm để verify (chưa làm được ở DEV hiện tại vì chỉ EXTERNAL — mapping `PM-1995` ghi "DEV chỉ bật EXTERNAL").
12. **Điểm cần xác nhận:** có cần cờ cấu hình riêng thay vì dựa vào mặc định `creatorCannotDecide`? (đề xuất: không); BA/Tester đồng ý đóng Q13 sau test khóa.

---

## 7. Giới hạn
- Chưa chạy UI/E2E; mọi kết luận dựa trên đọc code + truy vấn DB DEV (chỉ SELECT).
- Q2 mục 2.2: [Suy luận] FE LNK không khai `allowFutureDate` — dựa trên kết quả truy vấn ACTION_POLICY LNK (không có `externalApprovalOptions`).
- Q13: [Chưa xác minh] việc BBXNKL có bị `DocSignPermission` chặn người lập tự phê duyệt theo cách khác (ngoài `creatorCannotDecide`) — chưa đọc hết `DocSignPermission`.
- `git diff` của `code/backend`, `code/fe-angular`, `docs/business` do việc này: không có (chỉ tạo tệp trong `plan and other/qlnh-16-12-2026/`).

