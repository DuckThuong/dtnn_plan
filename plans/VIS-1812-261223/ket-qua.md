# VIS-1812 — E2E LOCAL (chỉ đọc) — nhìn thấy chứng từ nhập theo trạng thái

Ngày chạy: 23/12/2026. FE local http://localhost:4400 · BE config-engine local :8104 (tiến trình khởi động 09:23 23/12, nhánh `thuongtd6/feat/update-qlnh` HEAD `d5691260b`, có `9ca6b58d9` + `0cf0405fe`) · DB DEV.
Harness `e2e1223.cjs`, KHÔNG đặt ALLOW_WRITE. `api()` gọi thẳng BE local; request của trang đi qua route CE_LOCAL.
Mọi lượt chạy: **BLOCKED []**. CE_LOCAL hits: 21–27 mỗi lượt có UI, 16 mỗi lượt màn Tra cứu, 2 mỗi lượt chỉ API. INV_LOCAL hits 0.
Log và kịch bản: `log/` · ảnh: `anh/`.

## Kết quả

| Ca | Kết quả |
|---|---|
| 1. Dự thảo chỉ người lập thấy | **ĐẠT** |
| 2. Chờ duyệt theo chuỗi ký + giám sát | **ĐẠT** (người lập, chân ký đang chờ, Cục, Chi cục, người cùng kho ngoài chuỗi) · chân ký cấp sau: **KHÔNG CHẠY ĐƯỢC** |
| 3. Đã duyệt theo phạm vi kho (đối chứng) | **ĐẠT** |
| 4. Cây tiến trình ẩn node + số N.x | **ĐẠT** |
| 5. QLVB Dự thảo chỉ người soạn thấy | **ĐẠT** |

Không thấy bug mới. Các điểm "đã biết chưa làm" có gặp: xem mục cuối.

## Dữ liệu và vai (SELECT DEV)

Luật DEV: `DOC_FIELD_RULE` ACTION_POLICY `APPLY_WHEN DIRECTION = 'IMPORT'`, các id 14447–14458: LNK, BKCH, PNK, BKPN, BBDC, BBGN, BBXNKL, BCKQ, BBKK, BCKK_DXXL, BCKK_KCL = `{"draftOnlyCreator":true,"hideUntilTurn":true,"pendingSupervisors":true}`. QDNH có 2 dòng `{"draftOnlyCreator":true}`: 14456 (mới) và 14402 (có từ trước).

Quyền kho (`WAREHOUSE_PERMISSION` JOIN `SYNC_USER` JOIN `WAREHOUSE`, STATUS=1, CAN_VIEW=1):

| Tài khoản | Nút kho | Vai trong ca |
|---|---|---|
| luong_chicuc3 | BRANCH CC-KV3 (90055) | người lập mọi chứng từ KV3 bên dưới; cũng là Quản trị kho Chi cục |
| thuong_test | SITE DK-KV3-VT (90056, con của CC-KV3) | cùng phạm vi kho, KHÔNG thuộc chuỗi ký, KHÔNG có Xem ở nút Chi cục/Cục |
| thukho_kv3 | SITE DK-KV3-VT (90056) | chân ký đang chờ (BKCH_k2) của BKCH 38298/38249 |
| admin_dtnn | DEPT CUC-TEST (5, cha của CC-KV3/CC-KV2) + BRANCH CC-HN + SITE DK-HN-01 | user cấp Cục |
| luong_totruong | BRANCH CC-KV2 (90070) + 3 SITE KV2 | Quản trị kho Chi cục KV2, không phải người lập |
| luong_chicuc2 | BRANCH CC-KV2 + SITE DK6.KV2 | người lập chứng từ KV2 |

Chứng từ dùng (`DOC_HEADER`, STATUS=1, DIRECTION=IMPORT):

| id | Loại | Số | Trạng thái | Người lập | BRANCH_KEY |
|---|---|---|---|---|---|
| 35579 / 36093 | LNK | LNK/0001, 0002/2026/CC-KV3 | DuThao | luong_chicuc3 | 35571:90055 |
| 38385 | PNK | PNK/0018/2026/CC-KV3 | DuThao | luong_chicuc3 | 35571:90055 |
| 38463 | PNK | PNK/0020/2026/CC-KV3 | DuThao | luong_chicuc3 | 38434:90055 |
| 36126 | LNK | LNK/0003/2026/CC-KV3 | DaDuyet | luong_chicuc3 | 35571:90055 (đối chứng) |
| 38298 / 38249 | BKCH | BKCH/0009, 0008/2026/CC-KV3 | ChoDuyet | luong_chicuc3 | 37875:90055 |
| 38199, 37885 | BKCH, PNK | — | DaDuyet | luong_chicuc3 | 37875:90055 (đối chứng) |
| 38035 | BCKQ | BCKQ/0003/2026/CC-KV3 | ChoDuyet | luong_chicuc3 | 38006:90055 |
| 37255, 37125 / 37139 | BKCH / BCKQ | CC-KV2 | ChoDuyet | luong_chicuc2 | 37142:90070, 35486:90070 / 30810:90070 |
| 37985 | BCKQ | BCKQ/0006/2026/CC-KV2 | DuThao | luong_chicuc2 | 37980:90070 |
| 37200, 37013 | LNK, BKCH | CC-KV2 | DaDuyet | luong_chicuc2 | đối chứng KV2 |

Chuỗi ký (`WF_APPROVER_ASSIGNMENT` STATUS=1, `DOC_SIGNATURE`, task mở `DTNN_BUSINESS.ACT_RU_TASK` JOIN `ACT_RU_EXECUTION` theo BUSINESS_KEY):
- 38298, 38249: chỉ giao `BKCH_k2=thukho_kv3`; task mở `BKCH_k2=thukho_kv3`; chưa có chữ ký.
- 38035: giao `BCKQ_k1=luonght3_tckt`, task mở `BCKQ_k1=luonght3_tckt`.
- 37255: giao `BKCH_k2=thukho_luong`, task mở `BKCH_k0=truongdonvi`. 37139: task mở `BCKQ_k1=luonght3_tckt`. luong_totruong không có trong chuỗi ký.

## Ca 1 — Dự thảo (ĐẠT)

Dùng LNK 36093, 35579, PNK 38385, 38463. Người lập: luong_chicuc3.

| Tài khoản | search theo loại | search mọi loại | GET chi tiết | Cây (API) | UI chi tiết |
|---|---|---|---|---|---|
| luong_chicuc3 (người lập) | THẤY cả 4 | THẤY | 200 | có node 35579, 36093, 38385, 38463 | mở được, thấy LNK/0002 (`anh/luong_chicuc3-chitiet-36093.png`) |
| thuong_test (cùng phạm vi kho) | KHÔNG | KHÔNG | 400 | không có node | "Không tìm thấy chứng từ. Có thể chứng từ đã bị xóa hoặc bạn không có quyền xem." (`anh/thuong_test-chitiet-36093.png`) |
| thukho_kv3 (cùng phạm vi kho) | KHÔNG | KHÔNG | 400 | không có node | như trên (`anh/thukho_kv3-chitiet-36093.png`) |
| admin_dtnn (Xem ở nút Cục) | KHÔNG | KHÔNG | 400 | không có node | như trên (`anh/admin_dtnn-chitiet-36093.png`) |
| luong_totruong (Quản trị kho KV2) với BCKQ 37985 Dự thảo của luong_chicuc2 | KHÔNG | KHÔNG | 400 | — | — |
| luong_chicuc2 (người lập 37985) | THẤY | THẤY | 200 | — | — |

Đối chứng: cả 3 người không thấy bản Dự thảo đều THẤY LNK 36126 Đã duyệt cùng nhánh 35571:90055 (search + GET 200). Nghĩa là họ có phạm vi kho; bản Dự thảo bị ẩn do luật, không phải do phạm vi kho.

Màn Tra cứu nhập hàng (UI, `vis1812list.cjs`, bắt response `business-minutes/search` của chính màn): luong_chicuc3 tab LNK Nhập theo kế hoạch LT tổng 5, thấy 35579, 36093, 36126. thuong_test tổng 13, thấy 36126, không thấy 35579/36093. Tab PNK: luong_chicuc3 tổng 3, thấy 38385/38463; thuong_test tổng 5, không thấy. Ảnh: `anh/*-tracuu-sp_LNK.png`, `anh/*-tracuu-sp_PNK.png`.
Giới hạn: tab LNK của thuong_test có 13 bản ghi mà trang 1 chỉ có 10 dòng, nên kết luận "không thấy" dựa vào API search lọc `docHeaderIds` (cùng endpoint, cùng `DocHeaderListFilter`).

## Ca 2 — Chờ duyệt (ĐẠT · chân ký cấp sau KHÔNG CHẠY ĐƯỢC)

BKCH 38298 (và 38249 cho kết quả giống hệt):

| Tài khoản | Vai | search | GET | Cây 37875 (API + UI) |
|---|---|---|---|---|
| luong_chicuc3 | người lập | THẤY | 200 | có 6.3 BKCH/0008 · 6.4 BKCH/0009 Chờ duyệt |
| thukho_kv3 | chân ký đang chờ (k2) | THẤY | 200 | có 6.3 · 6.4 (`anh/thukho_kv3-cay-37875.png`) |
| admin_dtnn | Xem ở nút Cục | THẤY | 200 | có 6.3 · 6.4 |
| thuong_test | cùng điểm kho, ngoài chuỗi, không Xem ở Chi cục/Cục | KHÔNG | 400 | không có node; UI chi tiết báo "Không tìm thấy chứng từ…" (`anh/thuong_test-chitiet-38298.png`) |

Đối chứng thuong_test: BKCH 38199 và PNK 37885 Đã duyệt cùng nhánh đều THẤY.
BCKQ 38035 (task mở thuộc luonght3_tckt): luong_chicuc3 THẤY, admin_dtnn THẤY, thuong_test và thukho_kv3 KHÔNG (400). Người cùng kho ngoài chuỗi ký không thấy.

Quản trị kho Chi cục, không phải người lập và không có trong chuỗi ký: luong_totruong (Xem ở nút BRANCH CC-KV2) THẤY BKCH 37255, 37125 và BCKQ 37139 (search + GET 200). Cây 37142 có node 37255 Chờ duyệt, cây 30810 có node 37139.
Phạm vi kho vẫn lọc: luong_totruong và luong_chicuc2 (đều Xem ở nút Chi cục KV2) KHÔNG thấy BKCH 38298/38249 của KV3, kể cả bản Đã duyệt 36126. Nghĩa là cờ `pendingSupervisors` không mở rộng ra ngoài phạm vi kho.

**Chân ký cấp sau — KHÔNG CHẠY ĐƯỢC.** SELECT đã thử: `WF_APPROVER_ASSIGNMENT a JOIN DOC_HEADER h` với `h.APPROVAL_STATUS='ChoDuyet'`, `LOWER(a.ASSIGNEE) IN (6 tài khoản test)`, kèm task mở. Kết quả:
- BKCH KV3 chỉ có 1 chân giao (k2), đang mở ⇒ không có cấp sau.
- Tài khoản test được giao chân cấp sau chưa tới lượt có ở các bản sau. LNK 12839, 12835, 13655: thuong_test giữ `LNK_k5`, task mở là k2/k3 của người khác. LNK 12772: task mở `LNK_k4=thuong_testky`. Các bản này thuộc CC-HN (BRANCH_KEY 12486:6, 11648:6), ngoài phạm vi kho của thuong_test. Đối chứng: thuong_test cũng KHÔNG thấy LNK 12837/12494 Đã duyệt cùng nhánh. Vì vậy "không thấy 12839" không chứng minh được luật hideUntilTurn.
- admin_dtnn giữ chân cấp sau ở vài bản (vd BBKK 1570 `BBKK_k4`), nhưng là user cấp Cục nên luôn thấy ⇒ cũng không dùng được.

## Ca 3 — Đã duyệt / Đã hủy theo phạm vi kho (ĐẠT)

LNK 36126, BKCH 38199, PNK 37885, BBKK 38007 Đã duyệt và LNK 38438 Đã hủy (KV3): luong_chicuc3, thuong_test, thukho_kv3, admin_dtnn đều THẤY (search + GET 200).
luong_totruong và luong_chicuc2 (KV2) KHÔNG thấy, vì nằm ngoài phạm vi kho. Bản Đã duyệt KV2 37200, 37013: luong_totruong, luong_chicuc2, admin_dtnn THẤY.
CC-HN 12837/12494 Đã duyệt: chỉ admin_dtnn thấy.

## Ca 4 — Cây tiến trình (ĐẠT)

QĐ 35571 (nhánh Chi cục KV3), UI đã mở rộng hết node:
- luong_chicuc3: 2.1 LNK/0001 Dự thảo · 2.2 LNK/0002 Dự thảo · 2.3 LNK/0003 Đã duyệt · 6.1 PNK/0018 Dự thảo (`anh/luong_chicuc3-cay-35571.png`).
- thuong_test, thukho_kv3, admin_dtnn: chỉ còn **2.1 LNK/0003 Đã duyệt**. Node PNK/0018 bị ẩn, số chạy liên tục trên bản thấy (`anh/thuong_test-cay-35571.png`, `anh/thukho_kv3-cay-35571.png`, `anh/admin_dtnn-cay-35571.png`).

QĐ 37875: luong_chicuc3, thukho_kv3, admin_dtnn thấy 6.1 → 6.4 (2 bản Chờ duyệt ở 6.3, 6.4). thuong_test chỉ thấy 6.1 BKCH/0002 · 6.2 BKCH/0003; 2 bản Chờ duyệt bị ẩn, số liền nhau (`anh/thuong_test-cay-37875.png`).
QĐ 38434 (API): luong_chicuc3 có PNK 38463 Dự thảo; 3 người còn lại chỉ có LNK 38438 Đã hủy.

## Ca 5 — QLVB Căn cứ quản lý hàng (ĐẠT)

`POST /document-management/search` theo keyword số văn bản và `GET /document-management/{id}`:

| Văn bản (QDNH nhập) | luong_chicuc3 | thuong_test | thukho_kv3 | admin_dtnn |
|---|---|---|---|---|
| 31/QĐ-CC-KV3 (38384, Dự thảo, luong_chicuc3 soạn) | THẤY / 200 | KHÔNG / 400 | KHÔNG / 400 | KHÔNG / 400 |
| 39/QĐ-CC-KV3 (38456, Dự thảo, luong_chicuc3) | THẤY / 200 | KHÔNG / 400 | KHÔNG / 400 | KHÔNG / 400 |
| 38/QĐ-CC-KV3 (38440, Dự thảo, luong_chicuc3) | THẤY / 200 | KHÔNG / 400 | KHÔNG / 400 | KHÔNG / 400 |
| 40/QĐ-CC-KV3 (38458, Dự thảo, **luong_qlh_cc3** soạn) | **KHÔNG / 400** | KHÔNG / 400 | KHÔNG / 400 | KHÔNG / 400 |
| 35/QĐ-CC-KV3 (38435, Đã duyệt, đối chứng) | THẤY / 200 | THẤY / 200 | THẤY / 200 | THẤY / 200 |

luong_chicuc3 không thấy Dự thảo do người khác cùng Chi cục soạn (38458). Như vậy QLVB lọc theo người soạn, không theo đơn vị.

## Ghi nhận "đã biết chưa làm" (không tính lỗi)

- **Node QĐ con trên cây chưa lọc.** API decision-tree của thuong_test, thukho_kv3, admin_dtnn vẫn trả `decisions` có QĐ Dự thảo của luong_chicuc3: 38384, 38456 (cây 35571) và 38440, 38458 (cây 38434). luong_chicuc3 cũng nhận 38458 (Dự thảo của luong_qlh_cc3). Trên UI cây 35571 không thấy dòng 31/QĐ, 39/QĐ. Tôi chưa kiểm FE có tự ẩn hay không vẽ node này.
- **TBNH chưa có luật.** TBNH 37882 (DB `APPROVAL_STATUS=DuThao`, luong_chicuc3 lập) vẫn có trên cây 37875 với mọi tài khoản, UI hiện "4.1 Thông báo giao hàng (TB-01) Đã gửi". Cây KV2 có nhiều TBNH Dự thảo (37213, 37214, 37299, 36227…) hiện với luong_totruong.
- **NHVK.** Không gặp trong phạm vi các tài khoản test. Chỉ admin_dtnn thấy NHVK Dự thảo trong cây 12486 (CC-HN).
- **BCKQ.** Ngoài dòng IMPORT 14455 không có bản riêng. Dòng IMPORT vẫn áp đúng (38035, 37139 như trên).
