# Báo cáo tổng hợp QLNH — 23/12/2026 (rà docs vòng 97–117, mốc docs `fdfd50375`)

> **Mốc docs:** `fdfd50375` (`docs/business` `main`, 23/12/2026 01:38). Mốc trước: `71e46da64` (18/12 09:54).
> **Phạm vi so với mốc trước:** 90 commit.
> - 23 commit của SaCTM sửa md nhập hàng: BA rà vòng 97–117, ngày 18–22/12. Kết quả rà ở **mục 3g**.
> - 2 commit TuLV13 sửa danh mục thuộc tính hàng hoá. Ngoài phạm vi QLNH; hanx4 đã làm phía BE ở `fb99cf507`.
> - 1 commit ThuDT62 sửa 1 dòng `quan-ly-van-ban.md` cho chiều Xuất.
> - Còn lại: QLCL, xuất hàng, testcase System Test, merge.
>
> **Mốc code:** BE `d5691260b`, FE `68e8257c` (nhánh `thuongtd6/feat/update-qlnh`). DB: DEV `dtnn_business`, chỉ SELECT ngày 23/12. Không kiểm SIT/UAT.
>
> **Tệp cùng thư mục:**
> - `task-ton-dong-261223.md`: việc còn tồn, cộng dồn.
> - `cau-hoi-261223.md`: câu hỏi gom theo người nhận (BA 1 câu, SA 1 câu, PM 0).
>
> Tệp này không sửa code, docs/business hay DB. Vòng 92–96 giữ ở `plan and other/qlnh-18-12-2026/bao-cao-tong-hop-261218.md` (**BC18**).

Viết tắt: **TTD** = `task-ton-dong-261223.md` · **V<n>** = `docs/nhap-hang/Q&A/ba-review-2612*-nhap-hang-vong-<n>-*.md`. Tên md viết gọn như TTD.

## Phạm vi

**Đợt 1 — Rà 90 commit docs `71e46da64` → `fdfd50375` (23/12, LEAD).**
- Đọc 21 tệp Q&A vòng 97–117 và diff 19 md nhập hàng.
- Rà code + DB DEV bằng 4 agent chỉ đọc, chia theo nhóm luật:
  - nhìn thấy / giữ chỗ;
  - Kết thúc / kiểm kê;
  - Lưu kho / chốt tháng / Lệnh–PNK;
  - ràng buộc ngày / số lượng.
- **[Unverified]** LEAD chỉ tự kiểm lại các điểm then chốt:
  - script VIS-1812;
  - dấu script trên DEV;
  - md `quy-uoc:41, 293-310`.
- Các dòng `file:dòng` còn lại lấy từ báo cáo của agent.

**Đợt 2 — Gom việc đã làm từ 18/12 11:35 đến 23/12.**
- Nguồn: `git log` BE/FE (tác giả thuongtd6), nhật ký `run-log.md`, SELECT dấu script trên DEV, memory dự án.
- Thư mục `plans/` **không có tệp kết quả E2E nào** mới hơn bản 18/12.

**Phạm vi làm việc:** chỉ Web (anh chốt 18/12).

**Quy tắc:**
- "Hoàn thành" = đã commit **và** verify ĐẠT.
- Việc chỉ mới commit ghi "Code xong (chưa E2E)".
- Đợt rà này không chạy E2E nào.

## 1. Bảng 1 — Công việc đã làm (18/12 11:35 → 23/12)

| Jira ID/Task | Nội dung | Commit | Kết quả verify | Trạng thái |
|---|---|---|---|---|
| PM-2607, PM-2609, PM-2611, PM-2612 | Thay thế văn bản mở nhánh đã Kết thúc; nhận giá trị đã lưu; Sửa/Xóa/Gửi duyệt Dự thảo của người khác bị chặn ở loại bật `draftOnlyCreator`; chuông Đã hủy | BE `c7389804f`; DEV có rule 14402 (QDNH), 14403 (TTNH), tag `jira2609-duthao-261221` | Chưa thấy tệp kết quả | **Code xong + cấu hình DEV** |
| PM-2540 | Cây tiến trình nhập: so Đơn vị ban hành theo quy tắc AP_DOMAIN (DTNN = Dự trữ Nhà nước) | BE `d5691260b` + script/ROLLBACK | DEV đã seed AP_DOMAIN (2 dòng `pm2540-ap-domain-261222`). SIT/UAT chưa seed | **Code xong (DEV)** |
| Issue 27 | Chứng từ nhập chỉ nhận hàng hoá cấp cuối | BE `442a17bbf` + script | Script đã có trên DEV (tag `hang-cap-cuoi-261222`). SIT: đã xoá 2.727 chứng từ hàng cấp cha ngày 22/12, nhưng SIT chưa có khoá | **Code xong (DEV)** — SIT còn ở TTD (D) |
| Ô chọn chậm | Tách làn song song cho ô chọn; chặn lưu luật phân quyền nặng (> 1500 ms) | BE `ff01c1ea1`, `ffeb4886d` | Nguyên nhân 22/12: pool song song dùng chung 6 luồng (memory dự án) | **Code xong** |
| PM-2579 | Căn cứ quản lý hàng: văn bản nhập thêm ô đơn vị ban hành | BE `2df5ce014` | Script đã có trên DEV; ô này TuyenHD sửa lại ngày 21/12 | **Code xong (DEV)** |
| PM-2586 | Người lập không có quyền xem kho vẫn thấy chứng từ mình lập trên cây (chỉ xem) | BE `cfe20294d` | Chưa thấy tệp kết quả | **Code xong** |
| PM-2561 | Các chân ký độc lập: đã ký chân trước vẫn Từ chối được ở chân sau | BE `5ddf8fdeb` | Chưa thấy tệp kết quả | **Code xong** |
| PM-2562, PM-2599, PM-2550 | Tab tra cứu TBNH; bản in PNK chỉ in họ tên người giao hàng; bỏ khoảng trống ở mục đơn vị thực hiện | BE `3cbf221bc`, `7a0a59dda`; FE `380c7e50` | Script PM-2562 và PM-2599 **chưa thấy trên DEV** (TTD E12, E13) | **Code xong** |
| 11 việc TTD (A0) | D59-a/b/c, D63-1, D54-b, V95-R01, D60, QHNS-SO, D34, CHAN-DI, VIS-1812 (code), Lưu kho V99/V100 | Xem TTD (A0) | Chưa thấy tệp kết quả E2E. Script V95, D34, VIS chưa chạy DEV | **Code xong (chưa E2E)** |
| UAT sign-role | Gán vai ký theo chức vụ trên UAT; gộp script về 02, thêm `C1_QLH_TP/PP` vào `GOODS_MGMT_HEAD` | `plan and other` `78eeb06`, `d0ad5ba` | Theo memory: verify SIT trước, check UAT sau khi anh đổi VPN | **Vận hành** |
| Backup DB | Sao lưu trước khi dọn SIT | `plan and other` `724602a` | — | **Vận hành** |
| Rà docs 23/12 (bản này) | 90 commit `71e46da64` → `fdfd50375` | Chỉ đọc | QLNH: 9 việc mới (#26–#34), mở rộng #25, đóng 2 câu BA | **Hoàn thành rà soát** |

> Jira: chưa đọc lại trạng thái issue ngày 23/12. PM-2534 vẫn Open (lần đọc 18/12); anh chưa xác nhận chuyển trạng thái.

## 2. Bảng 2 — Công việc còn tồn đọng

Chi tiết, docs minh chứng và hướng xử lý từng dòng ở TTD.

| Jira ID/Task | Nội dung cần xử lý | Nguyên nhân | Mức độ ưu tiên | Hướng xử lý |
|---|---|---|---|---|
| **#26 KT-97** | Kết thúc chỉ chặn Chờ duyệt; Dự thảo sau Kết thúc chỉ Xem · Xóa; khoá serial sau Kết thúc | DEV bật 2 cờ `FINISH_BLOCK_*`; guard Dự thảo chỉ áp TBNH; serial không xét nhánh | **Cao** — đổi hành vi Kết thúc | Làm 3 phần trong 1 lượt (DB + BE + FE) |
| **#25 VIS-1812** | Script chưa chạy; thiếu TBNH, NHVK, BCKQ chiều nhập, node QĐ con trên cây | Script 18/12 cố ý chưa phủ TBNH; vòng 102 mới thêm NHVK, TBNH | **Cao** | Deploy BE → chạy E9 → bổ sung ②–⑤ → E2E 4 tài khoản |
| **#28 DT-KHAC** | Dự thảo của người khác không giữ chỗ: kiểm trùng, trần số lượng, serial | Kiểm toàn vẹn `runUnscoped` chưa phân biệt người lập | **Cao** — đi cùng #25: đã ẩn Dự thảo mà vẫn chặn theo nó thì người dùng bị chặn vì bản mình không thấy | Một điều kiện chung `CREATED_BY = user` ở 4 chỗ |
| **#27 KK-103** | BC KK Dự thảo không khoá; kiểm lại khi Gửi duyệt; BB Dự thảo người khác vẫn chặn, kèm họ tên | `holdsReport` tính DRAFT; thiếu `reloadSourceOnDraft`; cây lọc trước khi tính điều kiện | TB | BE + DB |
| **#31 LNK-PNK** | Bản in PNK lấy Lệnh đúng; hạn lệnh; PNK lưu số/ngày Lệnh; chặn Hủy Lệnh | SQL `NH_PNK_LNK_TEXT` / `ORDER_DEADLINE_DATE` tính cả Dự thảo; chưa có ô lưu | TB | DB + BE |
| **#32 NGAY-115**, **#33 SL-116** | Ràng buộc ngày; số nguyên theo ĐVT | Chưa có luật. `UNIT_QTY_SCALE` thiếu 27 ĐVT, Tấn đang = 3 | TB | DB `DOC_FIELD_RULE` + BE luật ĐVT + FE |
| **#29 LK-113**, **#30 CHOT-THANG** | Thẻ KK Sửa/Xóa theo người tạo; Lưu kho vào Việc của tôi + chuông; chốt tháng mọi chứng từ + Lưu kho | MyWork bỏ `STOCK_CARD`; chưa có `NTF_TEMPLATE`; `LATCH_DATA_DOC_TYPE` chỉ có loại có STOCK_EFFECT | TB | BE inventory + DB + FE. #30 chờ câu LK-1 phần Thẻ kho |
| **#34 NHO-106-112** | QHNS ≤ 20; câu báo bảng BBGN rỗng; BCKQ Đổi người ký ở menu ⋮; BBXNKL khi bật INTERNAL | Cấu hình DB lệch | Thấp (nhanh) | 1 script DB + ROLLBACK |
| A0 (11 việc) | E2E các việc code chiều 18/12 | Chưa ai chạy E2E; DEV BE chưa deploy | **Cao** (đóng việc) | E2E local theo từng việc |
| #15, #16 | Quyền thao tác QTHT ∩ Xem; cấp tài khoản theo Xem | #15 chờ SA Q88; #16 code xong, script E10 chưa chạy | TB | Như bản 18/12 |
| D56+D53, D63-T03, D61-E2E, VR-UI, D62-a, D4-E2E, D23, BBBGK-SOQD, CAT, D15 | Như bản 18/12 | — | TB / Thấp | TTD (A2) |
| Môi trường | Deploy BE DEV; script SIT (PM-2534, PM-2540, issue 27); 72 chứng từ xuất bị chèn lại trên SIT | Hạ tầng / quyết định của anh | TB | TTD (B), (D) |

## 3. Bảng 3 — Thay đổi nghiệp vụ từ tài liệu QLNH (vòng 97–117)

| Tài liệu | Thay đổi mới | Ảnh hưởng FE/BE | Tình trạng triển khai |
|---|---|---|---|
| tong-quan:416, 458; qdnh:203-205; nhvk:127; bbkk:83 (V97 R01, V107 R01, V111 R01) | Kết thúc chỉ bị chặn bởi Chờ duyệt (Dự thảo, serial Đang nhập, BB KK Dự thảo không chặn) | DB `IMPORT_BRANCH_RULE`; BE `DocExecutionStatusService` | **Lệch** — #26 ① |
| tong-quan:416; quy-uoc:122, 132, 204 (V98 R01) | Dự thảo sau Kết thúc chỉ Xem · Xóa (+ Tải file), trừ BCKQ | BE `DocBranchActionGuard`; FE cờ `finishedDeleteAllowed` | **Lệch** — #26 ② |
| quy-uoc § Nhìn thấy (V97 R02) | Cây tiến trình áp cùng luật: node ẩn, số `N.x` tính trên bản thấy | BE `TreeView.hidden` (code có); node QĐ con chưa lọc | **Một phần** — #25 ⑤ |
| quy-uoc:368 và 6 md biên bản (V97 R03, V114 R01) | Kiểm trùng khi Lưu bỏ qua Dự thảo của người khác; BB KK Gửi duyệt kiểm trùng / chồng vị trí | BE `DocUniqueValueChecker`, `DocBranchKeyService`, `DocStocktakeUniqueGuard` | **Lệch** — #28 ① |
| quy-uoc:306-308; the-kho:93; the-kiem-ke:56 (V99 R01, V100 R01, V113 R02) | Ngoại lệ Lưu kho: Dự thảo hiện cho mọi user có Xem; người lập = người Gửi duyệt | BE inventory `CardPendingVisibility`, `CardSubmitter` | **Khớp** (`581757aa9`), còn E2E — A0 |
| nhvk:22; tbnh:15, 104 (V102) | Luật nhìn thấy áp cho NHVK và Thông báo giao hàng | BE `DocImportSerialVoucherService`, `DocImportNoticeStatus`; DB | **Chưa có** — #25 ②③ |
| bbkk:85-86; tong-quan:229, 549 (V103 R01) | BC KK Dự thảo không khoá ⊕ / Hủy BB | BE `DocStocktakeRules.holdsReport` | **Lệch** — #27 ① |
| SUM_SCOPED Lệnh / PNK (V103 R02, V104 T01) | Trần số lượng bỏ Dự thảo của người khác; kiểm lại khi Gửi duyệt | BE `DocFieldValidationService` | **Lệch** (phần kiểm lại khi Gửi: Khớp) — #28 ② |
| bckk-dx:63; bckk-kcl:61; bbkk:83 (V104 R01, R02) | BC KK kiểm lại khi Gửi duyệt; BB Dự thảo người khác vẫn chặn, kèm họ tên | DB `reloadSourceOnDraft`; BE cây + câu báo | **Một phần / Lệch** — #27 ②③ |
| nhvk:106 (V104 R03) | Serial trên Dự thảo của người khác không giữ chỗ; kiểm trùng khi Gửi duyệt | BE `DocImportSerialRules` | **Lệch** — #28 ③ |
| pnk:90, 194, 211; lnk:77 (V105) | Bản in PNK lấy Lệnh Đã duyệt gần nhất theo HĐ × điểm kho × hàng; hạn lệnh chỉ tính Chờ duyệt / Đã duyệt | DB `NH_PNK_LNK_TEXT`, `ORDER_DEADLINE_DATE` | **Lệch** — #31 ①② |
| klcvht; bbgn:66, 113, 115 (V106) | BBXNKL có Phê duyệt / Từ chối khi ký trong hệ thống; BBGN không có Thêm, câu báo bảng rỗng, danh sách cố định | DB `approvalMethods`, rule 11823 | Thêm: Khớp · cố định: Khớp · câu báo: **Lệch** · BBXNKL: không xác định (DEV chỉ EXTERNAL) — #34 ②④ |
| nhvk:22, 116 (V108 R02) | Serial bị khoá sau Kết thúc | BE serial | **Chưa có** — #26 ③ |
| the-kiem-ke:49, 56 (V108 R01) | Thẻ KK Dự thảo: Sửa · Xóa chỉ người tạo | BE `StockCardServiceImpl`; FE | **Chưa có** — #29 ① |
| the-kiem-ke:71; pnk:87; bkch:72 (V108 T01) | Mã QHNS ≤ 20 ký tự, không bắt buộc | Thẻ: Khớp. PNK / BKCH: thiếu MAX_LEN | **Lệch** (PNK, BKCH) — #34 ① |
| qlvb:41, 43 (V109) | Cột Thao tác dòng nguồn ke-hoach là ngoại lệ riêng | Docs thuần | Không có việc |
| quy-uoc:132, 155, 267, 277, 306 (V110) | Thêm trạng thái serial "Không áp dụng"; tách lịch sử | Đã có `data-261216-b7-serial-progress-khong-ap-dung.sql` từ 16/12 | [Inference] Khớp, không có việc |
| the-kho, the-kiem-ke (V112 R01, V113 T02) | Lưu kho có Tải file + Quản trị kho Đổi người ký | BE/FE inventory | **Khớp** |
| quy-uoc:120; pnk:211; lnk:178 (V112 R02) | PNK lưu số / ngày Lệnh lúc Đã duyệt; chặn Hủy Lệnh | DB ô ẩn + `IMPORT_CANCEL_SOURCE_REF`; BE | **Chưa có** — #31 ③ |
| quy-uoc:41 (V112 R03) | Chốt tháng theo ngày nghiệp vụ, áp cả Lưu kho | DB `LATCH_DATA_DOC_TYPE`; BE inventory | **Lệch / chưa có** — #30 |
| quy-uoc:93, 205 (V112 T01) | Đổi người ký ở 7 màn | BE chung cho chiều nhập; BCKQ ẩn ở menu ⋮ (rule 12241) | **Lệch** (BCKQ) — #34 ③ |
| tong-quan:360; quy-uoc:308 (V113 R01) | Lưu kho vào Việc của tôi + chuông | BE `MyWorkServiceImpl`; DB `NTF_TEMPLATE`; FE | **Chưa có** — #29 ② |
| bkpn, bbdc, bbgn, lnk (V115) | Ràng buộc Ngày lập / Ngày kết thúc / Đến ngày | DB `DOC_FIELD_RULE` COMPARE | **Chưa có** — #32 |
| quy-uoc:32, 34, 37 và 4 md (V116) | kg ≤ 3 chữ số thập phân, ĐVT khác chỉ số nguyên; BBGN ≥ 0 + cảnh báo lệch | BE / DB / FE | R01: **Lệch / chưa có** — #33 · T01: **Khớp** (rule 10364, 10867 WARN) |
| bbkk:105, bckk-dx:101, bckk-kcl:99, bkpn:70 (V117) | Dòng địa danh / ngày trên bản in giữ nguyên | Không | Không có việc |
| (danh-muc, TuLV13 `29820796f`, `e1bcb50b6`) | Thuộc tính áp dụng theo loại hàng / tên hàng / quy cách; bỏ cột Bắt buộc; mã hàng cho phép dấu chấm | category | Ngoài phạm vi QLNH (hanx4 đã làm phần lọc thuộc tính ở `fb99cf507`) |

## 3g. Kết luận rà vòng 97–117 (23/12/2026)

Đếm theo 28 ý ở Bảng 3, không tính dòng danh mục (dòng V106 và V116 tách thành nhiều ý):

| Nhóm | Số ý | Các ý |
|---|---|---|
| **Khớp** | 4 | V99/100/113 R02 Lưu kho nhìn thấy; V112 R01 Lưu kho Tải file / Đổi người ký; V116 T01; V106 T02 (Thêm, cố định) |
| **Lệch / chưa có** | 20 | Tách thành **#26–#34**, cộng phần mở rộng của **#25** |
| **Docs thuần / không có việc** | 3 | V109, V110, V117 |
| **Không xác định** | 1 | V106 T01 BBXNKL — DEV chỉ EXTERNAL, đúng md |

**Dev tự chốt (không hỏi BA):**
- **"Quản trị kho" trong `pendingSupervisors`:** tạm dùng "có Xem ở nút Chi cục". Khi SA trả lời Q88 thì siết lại theo chức năng *Đổi người ký* (dùng chung #15).
- **Ngày in trên bản in PNK (V105 R01):** dùng *Ngày ký lệnh*, vì md chọn lệnh theo ngày ký.
- **Tấn (`UNIT_QTY_SCALE` mã 11 = 3):** sửa về 0 theo V116 R01 ("chỉ kg có thập phân").
- **Câu báo bảng rỗng BBGN:** sửa theo md `bbgn:113`, không hỏi BA chọn câu.
- **Câu báo chặn chốt tháng:** dev đề xuất. md ghi *[Unverified] SA/Dev đề xuất khi làm* (`quy-uoc:41`).
- **TBNH:** bản đã gửi vẫn mang trạng thái Dự thảo. Áp "chỉ người soạn thấy" cho bản **chưa gửi**, vì md `tbnh:15` nói về bản nháp. [Inference] cần đọc lại `tbnh:104` khi làm.

## 4. Đối chiếu, gộp trùng

- **#25 ↔ #28:** cả hai cùng dựa trên khái niệm "Dự thảo của người khác". Bật ẩn (#25) mà chưa làm #28 thì user bị chặn trùng / trần / serial bởi bản mình không thấy. **Hai việc lên DEV cùng lúc.**
- **#26 ↔ #25 ③ ↔ #28 ③:** cùng đụng serial NHVK (`DocImportSerialRules`, `DocImportSerialVoucherService`). Gộp 1 người làm.
- **#27 ③ ↔ #25:** cây lọc nhìn thấy trước khi tính điều kiện kiểm kê. Sửa #27 phải đọc danh sách BB **chưa lọc**.
- **#29 ② ↔ PM-2612 (chuông Đã hủy):** cùng hạ tầng notifier. Kiểm template `NTF_TEMPLATE` theo module `DOC` có dùng lại cho `STOCK_CARD` được không.
- **#30 ↔ #29:** cùng inventory-service; guard chốt tháng phải gọi cả ở Đổi người ký Lưu kho (`the-kiem-ke:174`).
- **#31 ③ ↔ #26:** chặn Hủy Lệnh dùng `DocCancelSourceGuard`, độc lập với Kết thúc. Không gộp.
- **#34 ③ ↔ #15:** Đổi người ký BCKQ dùng cùng `DocSignerAdminService`. Bản 23/12 chỉ sửa cờ ẩn ở DB, không đụng định nghĩa Quản trị kho.
- **VIS-1, VIS-2:** đóng (V97 R02, V99 R01). Đề xuất của dev ngày 18/12 về VIS-1 (b), "không ẩn Chờ duyệt trên cây", **không được BA chọn**. BA chốt cây ẩn theo cùng luật Danh sách.

## 5. Kết luận và kế hoạch

**Số liệu:**
- Mốc docs: `fdfd50375`. 90 commit, 23 commit QLNH (vòng 97–117).
- Rà 23/12: Khớp 4 · Lệch / chưa có 20 · Docs thuần 3 · Không xác định 1.
- Việc mới: 9 (#26–#34). Việc mở rộng: #25.
- Code xong từ 18/12 chiều đến 22/12: 11 việc TTD (A0) + 10 issue Jira / việc lẻ (Bảng 1). **Chưa việc nào có tệp kết quả E2E mới.**
- Script chưa chạy DEV: 5 (TTD E9–E13).
- Câu hỏi còn mở: BA 1 (LK-1) · SA 1 (Q88) · PM 0.

**Kế hoạch hôm nay 23/12 (thứ tự ưu tiên):**
1. **E2E A0 nhóm Cao** (local FE :4400 + BE local, Playwright + MCP DB, chặn request ghi khi chỉ xem):
   - D59-b, D59-a (rủi ro sai tồn);
   - VIS-1812 code (4 tài khoản);
   - Lưu kho V99/V100.
   - Ghi `plans/<mã>-261223/ket-qua.md`. Đạt thì chuyển sang mục *Đã xoá*.
2. **#26 KT-97** (DB tắt 2 cờ + BE ②③ + FE câu báo serial), làm 1 lượt có test. Script để dry-run, chưa chạy DEV.
3. **#28 DT-KHAC**, rồi **#25 ②–⑤**: thêm điều kiện người lập ở 4 chỗ kiểm toàn vẹn; bổ sung TBNH / NHVK / BCKQ / node QĐ con vào VIS.
4. **#34 NHO-106-112**: 1 script DB nhỏ + ROLLBACK (QHNS 20, câu BBGN, BCKQ ⋮).
5. Nếu còn thời gian: **#27 KK-103** ①, **#33 SL-116** phần DB (`UNIT_QTY_SCALE`).
6. Để sau: #29, #30, #31, #32, các việc A2.

**Làm tiếp được ngay (trong phạm vi đã giao, không ghi DEV):**
- E2E A0 trên local.
- Code + unit test #26, #28, #34 (script chỉ dry-run).
- SELECT lô 311 trên DEV để đóng hoặc giữ D23.

**Cần anh xác nhận:**
- (a) Thứ tự trên, đặc biệt đưa #26 và #28 lên trước #27, #29–#33.
- (b) Thời điểm deploy BE lên DEV. Đây là điều kiện để chạy E9 (VIS-1812) và để web DEV có `GRID_SUM` (PM-2534).
- (c) Có chạy các script đang chờ (E10 V95, E11 D34 menu, E12 PM-2562, E13 PM-2599) trên DEV hôm nay không. Mỗi script sẽ dry-run lấy mã trước, anh duyệt đúng mã rồi mới chạy.
- (d) Gửi `cau-hoi-261223.md`: mục 1 (LK-1) cho SaCTM, mục 2 (Q88) cho SA.
