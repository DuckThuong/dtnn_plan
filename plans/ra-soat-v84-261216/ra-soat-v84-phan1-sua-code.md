# Rà phản hồi BA vòng 84 — phần 1: 8 câu "Dev cần sửa code" (T-374)

> Chỉ đọc: không sửa code, docs hay DB. Nguồn: `docs/business/docs/nhap-hang/Q&A/ba-review-261215-1402-nhap-hang-phan-hoi-34-cau-vong-84.md` (viết tắt BA-84). Câu gốc: `plan and other/qlnh-14-12-2026/qa-cau-hoi-261214.md`.
> Mốc: backend `66efd7557` (nhánh `thuongtd6/feat/update-qlnh`, gồm `1533e3e31` PM-2547); DB DEV `dtnn_business` đọc ngày 16/12/2026.
> Chi tiết và 12 mục của từng task nằm ở 2 tệp con (đã duyệt):
> - Nhóm A (ký/duyệt: Q2, Q5, Q9, Q13): [`ra-soat-v84-phan1-nhomA.md`](ra-soat-v84-phan1-nhomA.md) (T-377)
> - Nhóm B (hiển thị/danh mục: Q8, Q19, Q22b, B6): [`ra-soat-v84-phan1-nhomB.md`](ra-soat-v84-phan1-nhomB.md) (T-380)
> Nhãn: [Đã xác minh] / [Suy luận] / [Chưa xác minh]. Các dòng [Đã xác minh] ghi "LEAD kiểm lại" là những dòng trưởng nhóm đã tự đối chiếu lại khi duyệt.

## 1. Bảng tổng hợp 8 câu

| Câu | Docs (tệp:dòng) | Code / DB DEV (tệp:dòng) | Đã có task/commit | Phân loại | Kết luận / task |
|---|---|---|---|---|---|
| Q2 | `quy-uoc-ql-nk.md:86`; BA-84:34 | BE `DocHeaderServiceImpl.java:1695-1703`; `DocExternalSignDateRules.java:91-96`; FE `submit-approval-dialog.component.ts:203,263`; DB luật 10816 MAX TODAY, `MSG_KEY=' '` | `1533e3e31` (PM-2547) giữ chặn; D19/A20 | **Bug** (xung đột PM-2547) | **V84-Q02** (thay D19/A20). Nhóm A §2, §6 |
| Q5 | `lenh-nhap-kho.md:133`; `bang-ke-phieu-nhap-kho.md:74`; BA-84:36 | `DocSignerPlanService.java:432-447`; `messages_vi.properties:473`; FE `vi.json:7326` | D6; T-258 (cổng chặn đạt) | **Update** (chỉ đổi chữ) | **V84-Q05** (thay D6). Nhóm A §3, §6 |
| Q8 | `phieu-nhap-kho.md:92,210`; BA-84:26,94 | DB `DOC_TYPE_FIELD` 34100/34101 STATUS=1; `DOC_TEMPLATE_FIELD` 14233/14234; mẫu `PNK-261211.docx` không có Nợ/Có | D12/A32/A33; chưa có commit | **Update** (cấu hình DB, ẩn theo mẫu in) | **V84-Q08** (thay D12/A32/A33), chỉ áp PNK. Nhóm B §Q8, §3.1 |
| Q9 | `bang-ke-can-hang.md:75`; `quy-uoc-ql-nk.md:86`; BA-84:37 | DB `DOC_TYPE_FIELD` 32687 `READONLY_WHEN=ALWAYS`; luật 11373/11377; `DocHeaderServiceImpl.java:1695-1708` | `1533e3e31` (PM-2547) + script `bkch-sign-date-khoa`; D13 | **Verify** | Không tạo task; verify DEV gộp vào D13. Nhóm A §4 |
| Q13 | `bien-ban-xac-nhan-klcvht.md:56`; BA-84:40 | DB `DOC_TYPE` BBXNKL `SIGN_SUBMIT_MODES='EXTERNAL'`; ACTION_POLICY 10448; không có `creatorCannotDecide` | D7 | **Verify** + test khóa | **V84-Q13** (thay D7, nhỏ). Nhóm A §5, §6 |
| Q19 | `chi-cuc-bb-kk.md:69,151`; BA-84:44 | DB `DOC_TYPE_FIELD` 23797 (sửa 15/12); `DocStocktakeRowLotGuard.java:99-110` | D23; T-284/T-285; `a3e836bb9`, `ccdce293f`, `1e14bb7a6` | **Verify** | Không tạo task; thêm E2E giao diện vào D23. Nhóm B §Q19 |
| Q22b | `the-lo-hang.md:48`; BA-84:47,101 | FE `lot-card-print-dialog.component.html:33` (đã in `:`); BE `LotCardAssembler.java:236` lấy tên hàng khi mô tả trống (lệch Q22a) | D31 | **Verify** (Q22b) + **Update** (Q22a) | **V84-Q22** (thay D31). Nhóm B §Q22b, §3.3 |
| B6 | `0-thiet-ke-tong-quan.md:371,374`; BA-84:55,105 | `MyWorkServiceImpl.java:133-162` (`assignedAt`); `MyWorkExcelExporter.java:86` | Chưa có task; `a2facd563` đi hướng ngược lại | **Bug** | **V84-B6** (mới). Nhóm B §B6, §3.4 |

## 2. Q2 — xung đột với PM-2547 (AC-3) [Đã xác minh, LEAD kiểm lại]
- `DocHeaderServiceImpl.java:1695-1703`: nếu `extApprovalDate` sau hôm nay và loại chứng từ không phải QLCL thì gọi `requireUpperBound`, sau đó vẫn ném câu chung `businessMinutes.submit.extApprovalDate.future`. Kết quả là LNK luôn bị chặn.
- `DocExternalSignDateRules.java:91-96` (PM-2547): luật MAX của SIGN_DATE chỉ được xét khi có `MSG_KEY` riêng. Comment ghi rõ: "LNK 10816, PNK 12293 = ' ' ⇒ bỏ qua, để câu chung … báo như trước".
- Test khóa hành vi này: `DocExternalSignDateRulesTest.java:185` (`lnkBlankMaxMessageIsSkippedForFutureDate`) và `DocHeaderExternalApprovalDateTest.java:53`.
- DB DEV: 10815 COMPARE ≥ DOC_DATE; 10816 MAX TODAY với `MSG_KEY=' '`; 10817 COMPARE với câu "Có giá trị đến hết ngày phải lớn hơn hoặc bằng Ngày ký lệnh nhập kho."; cả ba STATUS=1.
- Ảnh hưởng: V84-Q02 phải sửa 2 test trên, gỡ chặn cho LNK (bằng cờ policy và tắt luật 10816), nhưng **giữ** `requireUpperBound` cho BKCH (11377) và giữ chặn ≤ hôm nay cho PNK.

## 3. Danh sách task đề xuất (đủ 12 mục ở tệp con)

| ID tạm | Thay cho | Phạm vi | Ưu tiên | Tệp:mục |
|---|---|---|---|---|
| V84-Q02 | D19/A20 | BE + FE + DB | TB | nhomA §6 |
| V84-Q05 | D6 | BE + FE (chữ) | Thấp | nhomA §6 |
| V84-Q08 | D12/A32/A33 | DB (PNK) | TB | nhomB §3.1 |
| V84-Q13 | D7 | BE test + verify | Thấp | nhomA §6 |
| V84-Q22 | D31 | BE | Thấp | nhomB §3.3 |
| V84-B6 | (mới) | BE (+ nhãn FE nếu có) | TB–Thấp | nhomB §3.4 |

Không tạo task cho Q9 (gộp vào D13) và Q19 (gộp vào D23). Hai câu này chỉ còn verify E2E.

## 4. Điểm còn mở (chuyển sang bước tổng hợp T-376)
- Q2: nếu LNK để trống "Có giá trị đến hết ngày" thì Ngày ký bị giới hạn đến đâu; Ngày ký sau hôm nay có ảnh hưởng mốc tính tồn không. [Chưa xác minh]
- Q5: `<tên cấp>` lấy theo `stepName` hay theo tên cấp ghi trong docs; câu ĐCNB ở `bien-ban-doi-chieu.md:8`. [Chưa xác minh]
- Q8: số 446 PNK cũ (số này lấy từ lần trưởng nhóm kiểm ngày 14/12, chưa kiểm lại); báo cáo Jasper có cột Nợ/Có không; FE xử lý thế nào khi trường STATUS=0 mà vẫn còn giá trị; PXK/PHH/PNK-2/TEST_* không thuộc phạm vi. [Chưa xác minh]
- Q13: `DocSignPermission` có cơ chế nào khác chặn người lập tự phê duyệt không. [Chưa xác minh]
- Q22: `GOODS` in trên thẻ là mặt hàng lá hay có thể là mặt hàng cha. [Chưa xác minh]
- B6: lấy "Ngày gửi duyệt" từ đâu (`DOC_SIGNATURE.SIGNED_AT` của người lập ở vòng hiện hành, hay thời điểm bắt đầu process Flowable). [Suy luận]
- Q9, Q19: chưa chạy E2E giao diện.

## 5. AC-4
`git status --short` ở `code/backend`, `code/fe-angular`, `docs/business` đều rỗng (LEAD kiểm ngày 16/12). Việc này chỉ tạo tệp trong `plan and other/qlnh-16-12-2026/`.
