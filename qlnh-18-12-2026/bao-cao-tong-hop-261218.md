# Báo cáo tổng hợp QLNH — 18/12/2026 (rà docs vòng 92–96 + luật "Nhìn thấy chứng từ theo trạng thái", mốc docs `71e46da64`)

> **Mốc docs:** `71e46da64` (`docs/business` `main`, 18/12/2026 09:54). Mốc trước: `afddf1404` (18/12 08:52, task tồn đọng 09:30). Mốc của báo cáo 16/12: `3c3404c57` (17/12).
> **Phạm vi so với mốc trước:** từ `afddf1404` đến `71e46da64` có **35 commit**. Chỉ **2 commit sửa md nhập hàng**, đều của SaCTM: `1922e5d56` (vòng 96) và `9bb39ecea` (luật *Nhìn thấy chứng từ theo trạng thái*). Còn lại: 26 commit QLCL (TuLV13), 1 commit xuất hàng (ThuDT62 `1125347dd`), 1 commit HDSD / kịch bản kiểm thử (SaCTM `32411a442`), 5 commit merge. Kết quả rà ở **mục 3f**.
> **Mốc code:** BE `4e4f566d0`, FE `8b2f1dd5` (nhánh `thuongtd6/feat/update-qlnh`). DB: DEV `dtnn_business`, chỉ SELECT ngày 18/12. Không kiểm SIT.
> **Tệp cùng thư mục:** `task-ton-dong-261218.md` (flow việc còn tồn, cộng dồn) · `qa-cau-hoi-261218.md` (gửi BA, 2 câu) · `qa-cau-hoi-261218-ngoai-ba.md` (gửi SA, 1 câu) · `cau-hoi-SA-tester-PM-261218.md` (PM, 1 câu + theo dõi nội bộ).
> Tệp này không sửa code, docs/business hay DB. Phần 34 câu BA-84 (mục 3b) và các vòng 86–91 (mục 3c–3e) giữ ở `plan and other/qlnh-16-12-2026/bao-cao-tong-hop-261216.md` (**BC16**), không chép lại.
> `T-423-dac-ta-viec-con.md` (16/12) không chuyển sang thư mục này: D29, D30, D31, A71 đã xong ở lô 3.

Viết tắt: **TTD** = `task-ton-dong-261218.md` · **BR10** = `docs/business/docs/nhap-hang/Q&A/ba-reply-261217-1300-nhap-hang-10-cau-con-lai.md` · **V96** = `Q&A/ba-review-261218-0855-nhap-hang-vong-96-sau-ap-dung-vong-95.md` · **RS** = `docs/ra-soat-toan-bo-md-quy-trinh-nhap-hang.md`.
Tên md viết gọn (gốc `docs/nhap-hang/`): quy-uoc = `_quy-uoc/quy-uoc-ql-nk.md` · tong-quan = `0-thiet-ke-tong-quan.md` · qlvb = `quan-ly-van-ban.md` · phan-quyen = `_quy-uoc/phan-quyen-dieu-chuyen-noi-bo.md` · the-kho / the-kiem-ke / the-lo-hang = `luu-kho/*.md` · bbdc, bbgn, bkch, pnk = `nhap-hang/quan-ly-nhap-kho/*.md`.

## Phạm vi

**Đợt 1 — Rà 35 commit docs `afddf1404` → `71e46da64` (18/12, LEAD).**
- Lọc theo đường dẫn: chỉ `nhap-hang/0-thiet-ke-tong-quan.md`, `_quy-uoc/quy-uoc-ql-nk.md`, `quan-ly-van-ban.md`, Q&A vòng 96 và `ra-soat-toan-bo-md-quy-trinh-nhap-hang.md` thuộc QLNH.
- Đọc thêm các md QLCL có nối với nhập hàng: `Bien-ban-ban-giao-kho.md`, `07-bien-ban-nhap-day-kho.md`, `0-Thiet-ke-tong-quan.md`. Kết luận: chỉ đổi luật riêng của QLCL, không đổi ô nào QLNH đọc (Số QĐ BBBGK, BB nhập đầy kho của Thẻ lô).
- Đối chiếu code BE (config-engine, inventory) + SELECT DEV: `DOC_FIELD_RULE` ACTION_POLICY, `DATA_PERMISSION_RULE` 107.

**Phạm vi làm việc:** chỉ **Web** (BE + `fe-angular`). App mobile không thuộc vùng làm việc (anh chốt 18/12).

**Đợt 2 — Gom tình hình từ 16/12 đến 18/12 09:30.** Lấy từ `task-ton-dong-261216.md` (bản 18/12 09:30) và các tệp kết quả mà tệp đó dẫn. **[Unverified]** LEAD không đọc lại từng tệp kết quả của đợt này.

**Quy tắc:** chỉ tính "Hoàn thành" khi verify ĐẠT theo yêu cầu của issue. Không có E2E nào trong đợt rà 18/12.

## 1. Bảng 1 — Công việc đã hoàn thành (16/12 → 18/12 09:30)

Nguồn: TTD mục *Đã xoá khỏi bảng*. Tiêu chí xoá: đã commit **và** E2E local / verify ĐẠT.

| Jira ID/Task | Nội dung | Commit | Kết quả verify | Trạng thái |
|---|---|---|---|---|
| Lô 3 (T-385…T-393) | 26 việc V84: D19, D3, D38, D10, D11, D12, D16, V84-B6, D6, V84-B7, V84-B4, A70, D29, D30, D31, A71, D25, D27, D28, D32, D33, D20, D7, Q13-INTERNAL, Lô-V84, Q2-PM | Theo kết quả từng task T-385…T-393 | Đạt theo tệp kết quả từng task. DDL D25/D33 đã có trên DEV (`STOCK_CARD.BUDGET_REL_CODE`, `STOCK_LEDGER.LINE_NOTE`, SELECT 17/12) | **Hoàn thành (local)** |
| Verify (T-394) | D13, D52, D57; KB-211 đã chuyển thành câu hỏi | — | `plans/verify-261217/T-394/BAO-CAO.md`; `plans/lo4-261217/verify/BAO-CAO.md` | **Hoàn thành** |
| Lô 4 | D49, D50, D51, D55 (T-439) · D60 (T-441) · D5 (T-430) · D21 (T-431) · D48 (T-445) · D54 luồng chính · phần rà D59/D62/D63 | Theo `plans/T-439-e2e`, `T-441`, `T-445`, `verify-261217/T-430` | Đạt. D5, D21, D48 mới đạt **qua API**; phần bấm trên giao diện còn ở TTD #10 VR-UI | **Hoàn thành (API)** |
| D9 (T-447) | Node Chi cục nhánh ĐCNB mở mới = Đơn vị ban hành | BE `2241af082` | E2E giao diện đạt ca A, D, E, F. Ca B/C chỉ có unit test (form khoá Đơn vị ban hành theo tài khoản) | **Hoàn thành (có giới hạn)** |
| QLVB-BC (T-463) | Breadcrumb / tiêu đề Xem chi tiết – Chỉnh sửa; Quay lại hỏi xác nhận | FE `6fef9370`, `8b2f1dd5` | E2E 3/3 đạt, `plans/lo4-261217/verify-qlvb-bc/BAO-CAO.md` | **Hoàn thành** |
| T-442 / T-435 (D56) | Số QĐ / Ngày ký QĐ theo gốc cây; popup Kết thúc khử trùng chứng từ | BE `46e7c52c6`, `93e9e94ad`, `0a61123df`, `4e4f566d0`; FE `351ec832` | E2E ca 1–5 đạt (`plans/T-442/e2e/BAO-CAO.md`). Anh chốt 18/12 09:35: bỏ phần E2E còn lại, đóng T-442/T-435 | **Hoàn thành (anh chốt)** |
| Script DEV 18/12 | E3 V83-R02 (08:48) · E8 D56 19 ô T-446 (08:54) · D56 6 ô (17/12 16:13) | Mã script ghi ở `tools/dev-sql-runner/logs/run-log.md` | 19/19 ô, refresh-cache 200 | **Hoàn thành** |
| **PM-2534** (+ PM-2570 phần chức danh, gạch trích yếu) | Mẫu in QĐ nhập hàng theo mẫu giấy Chi cục (QĐ giao NV điểm kho, DTHAU/TTIEP) + QĐ 59 cấp Cục (QĐ giao chỉ tiêu); tên Chi cục đầy đủ mọi văn bản cấp Chi cục | BE `3d21fa690` (mẫu QDNH-261218, bước `GRID_SUM`, script + ROLLBACK, test) | E2E local FE :4400 + BE local 4 văn bản ĐẠT; `:config-engine-service:test` 3641/0; script đã chạy DEV 18/12 (`b56e4d1959c3`) — `plans/PM-2534-261218/ket-qua.md` | **Hoàn thành (local)** — dòng Tổng cộng phụ lục trên web DEV cần deploy BE; SIT chưa chạy script |
| Rà docs 18/12 (bản này) | 35 commit `afddf1404` → `71e46da64` | — (chỉ đọc) | QLNH: 2 điểm Lệch (mục 3f), 2 câu BA, 1 task mới | **Hoàn thành rà soát** |

## 2. Bảng 2 — Công việc còn tồn đọng

Chi tiết, docs minh chứng và hướng xử lý từng dòng ở TTD mục (A)–(D).

| Jira ID/Task | Nội dung cần xử lý | Nguyên nhân | Mức độ ưu tiên | Hướng xử lý |
|---|---|---|---|---|
| **VIS-1812 (TTD #25, mới)** | Dự thảo chỉ người lập thấy; Chờ duyệt chỉ chuỗi ký + Cục + Quản trị kho; QLVB Dự thảo chỉ người soạn thấy | Luật mới 18/12 (`9bb39ecea`). DEV không bật cờ nào cho loại chứng từ nhập hàng; `hideUntilTurn` thiếu Cục + Quản trị kho; QLVB không lọc | **Cao** | Script ACTION_POLICY + cờ BE mới + lọc QLVB; làm cùng/sau #15, #16. Chờ BA VIS-1, VIS-2 cho cây và Thẻ kho |
| **D59-b (TTD #4)** | Bản thay thế QĐ xử lý chênh lệch Đã duyệt phải đảo bút toán bản cũ | Hiện chỉ chuyển EXPIRED ⇒ ghi giảm 2 lần | **Cao** (rủi ro sai tồn) | BE `DocReplacementGuard.java:152-174`, `StockStocktakeAdjustment.java:77` |
| **#15 (D58 + V94/V95/V96)** | Quyền thao tác = chức năng QTHT ∩ phạm vi Xem; Quản trị kho = cấp Chi cục + *Đổi người ký*, **chỉ trong phạm vi Xem** (V96) | Code chỉ đọc `CAN_VIEW`; `canAdminister` chỉ nhận grant đúng nút Chi cục | TB (để sau) | Cổng interface cho vế QTHT (mặc định có); xét kho chứng từ ∈ cây con Xem. Chờ SA Q88 cho nguồn chức năng |
| #16 V95-R01 | Cấp tài khoản theo nút Xem cao nhất | `DocumentManagementAccess.java:123-128` đọc `ORG_UNIT_ID` | TB (để sau) | Làm sau #15 (cùng tệp) |
| D56 + D53 (TTD #2) | Còn E2E ⓐ BCKQ sau Kết thúc, ④ D53 3 cây, ⑤ Năm KH | SSO DEV lỗi 400 từ 09:20; anh chốt bỏ qua phần E2E ⓐ | TB | Không làm tiếp thì xoá mềm 38301 |
| D59-a, D59-c, D63-1, D63-T03, D54-b, D62-a | Chặn Hủy QĐ xử lý CL; test khoá; kind QĐ giao NV ĐCNB; vế điểm kho bên giao; Từ chối giữ bản Word; mẫu Jasper Nợ/Có | Lệch docs vòng 90–91 (BC16 mục 3e) | TB / Thấp | TTD #5–#8, #12, #13 |
| D60, D23, QHNS-SO, D34, CHAN-DI, BBBGK-SOQD, CAT, D15 | 8 việc từ BA trả lời 10 câu (BR10) | BA chốt 17/12 | TB (để sau) | TTD #17–#24 |
| D61-E2E, VR-UI, D4-E2E | E2E giao diện còn thiếu | Chưa ai nhận (T-461, T-462); D4 thiếu dữ liệu sạch | Thấp | TTD #9, #10, #14 |
| PM-2064 + T-248, PM-2521, PM-2061, PM-2039 | Tester verify DEV / chốt AC / đóng Jira | Tồn từ 14/12 | Cao (tester) | TTD (C) |
| D44, D43 | Công văn xuất dự thảo; văn bản Cấp Thủ tướng | Chờ SA/BA; chờ đặc tả phân hệ Quản lý kế hoạch | — | TTD (C) |
| Câu hỏi còn mở | **BA 2** (VIS-1, VIS-2) · **SA 1** (Q88) · PM 0 | Luật mới 18/12; câu cũ chưa trả lời. B12 và KB-211 (19 mã) đóng 18/12 vì phạm vi chỉ Web, còn kịch bản mục I.2 là phiên bản APP | — | Gửi theo `qa-cau-hoi-261218.md`, `qa-cau-hoi-261218-ngoai-ba.md` |
| Môi trường | SIT đối chiếu cấu hình; PM-2518-log; A12-tiếp; dọn dữ liệu E2E 38255, 38249, 38301 | Hạ tầng / dữ liệu | TB | TTD (D) |

## 3. Bảng 3 — Thay đổi nghiệp vụ từ tài liệu QLNH (vòng 92–96 + 18/12)

Vòng 86–91 ở BC16 mục 3c–3e. Tóm tắt vòng lấy từ RS:1440-1462.

| Tài liệu | Thay đổi mới | Ảnh hưởng FE/BE | Tình trạng triển khai |
|---|---|---|---|
| the-kiem-ke (vòng 92 T01) | Chỉ sửa chú thích :143 ("thay chốt vòng 47") | Không | Không có việc |
| tong-quan:345, quy-uoc:362 (vòng 93 + BA QLCL `ba-reply-261217-1521`) | Số QĐ của BB bàn giao kho nhận thêm văn bản cấp Cục gốc của nhánh, phải Đã duyệt | DB QLCL (ô ẩn `TREE_BRANCH_DOC_NO`, luật 13262) | **[Inference] khớp**, còn E2E (TTD #22) |
| tong-quan:593-601, quy-uoc:93, 197, qlvb:176 (vòng 94 R01) | Bỏ "Cục chỉ xem" cố định; quyền thao tác = chức năng QTHT ∩ phạm vi Xem | BE `DocBranchUserScope`, `DocDecisionBranchGuard`, `DocDecisionTreeService` | **Lệch** — TTD #15 |
| the-kho:143 (vòng 94 R02, 95 T02) | In sổ lấy Mã QHNS của phiếu NK/XK mới nhất có giá trị | BE `BinCardServiceImpl.java:650, 679` | **Lệch** — TTD #19 |
| phan-quyen:7 (vòng 94 T02) | Định nghĩa "chân đơn vị đi" | BE `DocTransferOrigin.java:34-52` | **Lệch một phần** — TTD #21 |
| tong-quan:593, qlvb:61, 176 (vòng 95 R01) | Cấp tài khoản = nút cao nhất gắn cờ Xem | BE `DocumentManagementAccess`, `DocBranchUserScope`; DB 3 ô `ISSUER_LEVEL` | **Lệch** — TTD #16 |
| quy-uoc:93, phan-quyen:60 (vòng 95 R02) | Quản trị kho = chức năng *Đổi người ký* (QTHT) + user cấp Chi cục | BE `DocSignerAdminService`, `DocApprovedSignerAdmin`, `MyWorkServiceImpl` | **Lệch** — TTD #15 |
| **quy-uoc:93, 97, 133, 203, 219; tong-quan:593 (vòng 96 R01, T01 — mới)** | Quản trị kho chỉ Đổi người ký chứng từ có kho **thuộc phạm vi Xem của chính user**; đồng bộ định nghĩa ở 5 chỗ | BE `DocBranchUserScope.administerChecker` (:109-135) | **Lệch** — gộp TTD #15 (mục 3f) |
| **quy-uoc:293-306, tong-quan:603, qlvb:45 (`9bb39ecea` — mới)** | *Nhìn thấy chứng từ theo trạng thái*: Dự thảo chỉ người lập; Chờ duyệt theo chuỗi ký + Cục + Quản trị kho; QLVB Dự thảo chỉ người soạn | BE `DocListVisibilityService`, `DocumentManagementServiceImpl`; DB ACTION_POLICY | **Lệch / chưa có** — TTD #25 (mục 3f) |
| (QLCL, TuLV13, 26 commit) | Luật nhìn thấy theo người của QLCL, BB tạm giao nhận, QCVN-TCVN, chỉ tiêu vật tư… | Thuộc QLCL | Ngoài phạm vi QLNH, không có việc |
| (Xuất hàng, ThuDT62 `1125347dd`) | Dự thảo chỉ Người lập xem và sửa ở mọi chứng từ xuất; phương pháp 100% qua cân ở Bảng kê cân hàng | Cùng `config-engine-service` | Ngoài phạm vi QLNH. Lưu ý: cờ của VIS-1812 phải giới hạn `DIRECTION=IMPORT` |

## 3f. Rà 35 commit `afddf1404` → `71e46da64` (18/12/2026, LEAD)

Chỉ đọc code (BE nhánh `thuongtd6/feat/update-qlnh` `4e4f566d0`) và SELECT DEV ngày 18/12. Không chạy E2E. Phần LEAD tự kiểm: `DocListVisibilityService.java:147-275, 322-361`; `DocBranchUserScope.java:84-135`; `DocumentManagementServiceImpl.java:248-265`; `DocumentManagementAccess.java:168-181`; DB `DOC_FIELD_RULE` ACTION_POLICY (18 dòng có cờ); `DATA_PERMISSION_RULE` ID 107. Số dòng md đã đối chiếu ở mốc `71e46da64`.

| Ý | Luật docs | Kết luận code / DB | Sửa ở đâu | Task |
|---|---|---|---|---|
| V96-R01 (`1922e5d56`; quy-uoc:93, 97; V96:9-10) | Quản trị kho chỉ Đổi người ký chứng từ có kho thuộc phạm vi Xem của chính user. Gán Xem ở nút Chi cục ⇒ cả Chi cục; gán ở một Điểm kho ⇒ chỉ điểm kho đó | **Lệch** — `administerChecker().test(branchIds)` (`DocBranchUserScope.java:109-135`) so `branchIds` (nút Chi cục của nhánh) với tập kho được gán. Chỉ grant **đúng** nút Chi cục mới tính: gán ở Điểm kho ⇒ không là Quản trị kho; gán ở Chi cục ⇒ đủ cả Chi cục | BE: truyền kho của chứng từ, xét kho ∈ cây con của các nút được gán Xem | #15 |
| V96-T01 (quy-uoc:97, 133, 203, 219; tong-quan:593) | Đồng bộ định nghĩa Quản trị kho = user cấp Chi cục có chức năng *Đổi người ký* ở QTHT | Docs thuần. Code như V95-R02 (chưa đọc chức năng QTHT) | — | #15 |
| VIS-a (`9bb39ecea`; quy-uoc:299) | **Dự thảo** chỉ người lập thấy trên Danh sách / Tra cứu; không ai khác, kể cả cấp Cục và Quản trị kho | **Lệch (cấu hình)** — cơ chế có sẵn: cờ `draftOnlyCreator` (`DocListVisibilityService.java:162, 251-256`; chi tiết `:337`). DEV: cờ chỉ bật cho 18 loại QLCL, **0 loại nhập hàng**. Luật 107 `NH_READ_DOC_HEADER` lọc theo kho + `CREATED_BY`, không lọc trạng thái | DB (ACTION_POLICY, `APPLY_WHEN DIRECTION=IMPORT`) | #25 ① |
| VIS-b (quy-uoc:300) | **Chờ duyệt**: người lập · chân ký cấp đang chờ · chân ký cấp đã ký · user cấp Cục (chỉ xem) · Quản trị kho; chân ký cấp sau chưa thấy | **Chưa có** — `hideUntilTurn` (`:261-275`, chi tiết `:339-341`) cho người lập, người giữ bước mở, người đã ký. **Thiếu** user cấp Cục và Quản trị kho. Sửa thẳng `hideUntilTurn` sẽ đổi hành vi QLCL (md QLCL: Chờ duyệt chỉ người tạo, người đã ký, người đến lượt) | BE (cờ mới) + DB | #25 ② |
| VIS-c (quy-uoc:301, 303-304) | Đã duyệt · Từ chối · Đã hủy theo phạm vi đơn vị/kho; người lập luôn thấy; giữ 2 ngoại lệ ký liên Chi cục và Quản trị kho đơn vị đi | **Khớp** — luật 107 giữ phạm vi kho cho các trạng thái này; ngoại lệ ký liên Chi cục đi qua *Việc của tôi* | — | — |
| VIS-d (quy-uoc:305; qlvb:45) | Văn bản Căn cứ quản lý hàng: **Dự thảo** chỉ người soạn thấy; từ Chờ duyệt theo phạm vi đơn vị, không áp luật chuỗi ký | **Chưa có** — spec danh sách `DocumentManagementServiceImpl.java:248-265` và `DocumentManagementAccess.visibleSpecification` (`:168-172`) chỉ lọc theo phạm vi đơn vị, không lọc Dự thảo theo người soạn | BE | #25 ③ |
| VIS-e (cây tiến trình) | md chỉ nói "Danh sách và Tra cứu" (quy-uoc:295) | Bật `draftOnlyCreator` sẽ **tự ẩn** node Dự thảo của người khác trên cây (`DocDecisionTreeService.java:1561, 1573` gọi `hiddenOwnDraft`). Chờ duyệt trên cây chưa lọc | Tuỳ BA | Câu **VIS-1** |
| VIS-f (Thẻ kho / Thẻ KK) | tong-quan:603 nằm ở mục phân quyền Quản lý nhập hàng · Lưu kho | **[Inference]** `inventory-service` chỉ dùng `DraftVisibility` cho Sổ bảo quản và Bảo hành (`DocumentAccessGuard.java:93, 289`; `PreservationBookServiceImpl.java:471`). Thẻ kho / Thẻ KK không lọc Dự thảo. Nếu áp luật thì xung đột với *Tổng hợp thẻ* (the-kho:13) | Tuỳ BA | Câu **VIS-2** |
| md cũ trái luật mới | bbdc:67, bbgn:58: Dự thảo do "Người có quyền thao tác kho" Chỉnh sửa / Xóa | Dev làm theo luật mới 18/12 (bản chốt mới nhất); không gửi BA, như cách xử lý ngày 17/12 với Q22.1 và Q26.1 | — | Ghi ở `qa-cau-hoi-261218.md` §2 |
| QLCL `Bien-ban-ban-giao-kho.md`, `07-bien-ban-nhap-day-kho.md` | Chỉ đổi luật riêng QLCL (không kiểm lại Dự thảo người khác khi Gửi duyệt; bỏ chữ "không còn…") | Không đổi Số QĐ BBBGK (TTD #22) và không đổi dữ liệu BB nhập đầy kho mà Thẻ lô đọc | — | — |

Đếm 3f: **Khớp 1** (VIS-c) · **Lệch / chưa có 4** (V96-R01, VIS-a, VIS-b, VIS-d) · **Docs thuần 1** (V96-T01) · **Chờ BA 2** (VIS-e, VIS-f). Việc mới: **#25 VIS-1812**; V96 gộp vào #15.

**Dev tự chốt (không hỏi BA):**
- "User cấp Cục" trong VIS-b dùng định nghĩa vòng 95 R01 (nút gán Xem cao nhất là Cục). "Quản trị kho" dùng định nghĩa vòng 95 R02 + vòng 96 R01. Vì vậy #25 dùng chung hàm của #15 và #16.
- "Chân ký các cấp đã ký" tính theo `DOC_SIGNATURE` của chứng từ (như `signedBy` hiện tại). Chân bị bỏ qua (không có tài khoản ký số) không có người nên không phát sinh.
- Chỉ bật cho chiều nhập (`DIRECTION=IMPORT`). Xuất hàng có md riêng (ThuDT62) và nhóm xuất tự làm.

## 4. Đối chiếu, gộp trùng

- **V96-R01 ↔ #15:** cùng vùng code `DocBranchUserScope` / `DocSignerAdminService`. Gộp vào #15, không lập task riêng.
- **VIS-1812 ↔ #15, #16:** VIS-b cần 2 hàm "là user cấp Cục" (#16) và "là Quản trị kho của chứng từ" (#15). Làm #25 sau hoặc cùng #15, #16 để không viết 2 lần.
- **VIS-1812 ↔ QLCL:** cùng `DocListVisibilityService`. Không sửa nghĩa cờ `hideUntilTurn` vì 18 loại QLCL đang dùng. Thêm cờ mới cho nhập hàng.
- **VIS-1812 ↔ xuất hàng:** cùng `config-engine-service`. Script phải có `APPLY_WHEN` theo `DIRECTION=IMPORT`.
- **Q88 (SA) ↔ #15, #25:** cả hai cần nguồn chức năng QTHT (*thao tác*, *Đổi người ký*). Một câu SA phủ cả hai việc.
- **Q11 (ngoài BA):** đóng. BA chốt sửa ở bước đồng bộ, anh chốt nhóm mình làm (#24).
- **D48:** chỉ báo BA để biết (dev chọn, LEAD đồng ý 17/12), không phải câu hỏi.

## 5. Kết luận và kế hoạch

**Số liệu:**
- **Mốc docs hiện hành:** `71e46da64` (trước: `afddf1404`). 35 commit, 2 commit chạm QLNH.
- **Kết quả rà 18/12:** Khớp 1 · Lệch / chưa có 4 · Docs thuần 1 · Chờ BA 2. Việc mới: 1 (#25 VIS-1812). Việc mở rộng: #15 (thêm V96).
- **Hoàn thành từ 16/12 đến 18/12 09:30:** lô 3 (26 việc), verify T-394, lô 4 (D5, D21, D48 mới đạt qua API), D9, QLVB-BC, T-442/T-435 (anh chốt đóng), script DEV 18/12.
- **Còn tồn (TTD (A)):** 22 dòng, gồm 2 việc Cao: #25 VIS-1812 và #4 D59-b.
- **Câu hỏi còn mở:** BA 2 · SA 1 · PM 0. **Phạm vi chỉ Web (anh chốt 18/12):** app mobile không thuộc vùng làm việc ⇒ đóng B12 và App-I.2, gác 19 mã KB-211 (kịch bản mục I.2.2.2–I.2.2.5 viết cho app).

**Thứ tự ưu tiên đề xuất:**
1. **D59-b** (rủi ro ghi giảm tồn 2 lần), rồi D59-a và D59-c (cùng vùng code).
2. **#15 + #16 + #25** làm thành một lô "phân quyền": #15 viết cổng QTHT + phạm vi Xem (V96) → #16 cấp tài khoản → #25 cờ hiển thị (phần Dự thảo ① và QLVB ③ làm được ngay, không chờ BA).
3. Các việc BR10 không chờ ai: D60, D23, QHNS-SO, CHAN-DI, CAT, D15; D34 cần gửi BA bảng tên sheet rút gọn.
4. E2E còn thiếu (VR-UI, D61-E2E, D53 ④) khi DEV SSO ổn định.

**Làm tiếp được ngay (trong phạm vi đã giao):**
- #25 ① và ③: script bật `draftOnlyCreator` cho chứng từ nhập hàng (dry-run + ROLLBACK) và lọc Dự thảo QLVB. Hai phần này không phụ thuộc VIS-1, VIS-2, trừ việc ẩn node trên cây (cờ tự kéo theo; nếu BA trả lời "không ẩn trên cây" thì phải tách điều kiện ở `hiddenOwnDraft`).
- Lập danh sách loại chứng từ nhập hàng có luồng duyệt (SELECT `DOC_TYPE` nhập) để đưa vào script.

**Cần anh xác nhận:**
- (a) Mở lô "phân quyền" (#15, #16, #25) và thứ tự so với D59-b.
- (b) Gửi `qa-cau-hoi-261218.md` (2 câu VIS) cho SaCTM; gửi Q88 cho SA.
- (c) Có bật ngay phần Dự thảo (#25 ①) trên DEV trước khi BA trả lời VIS-1 không. Khi bật, node Dự thảo của người khác cũng ẩn trên cây.
