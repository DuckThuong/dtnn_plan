# T-417 — Dọn 3 chứng từ thử T-404 trên DEV (TBNH 38230, BBKK 38231, BBKK 38232)

Chốt: @thuongtd6 17/12/2026 09:03 "B OK". Mẫu: Brain `ma-nguon/gotcha/don-du-lieu-e2e-dev.md`.
**ĐỢT 1 (mục 1–7): LEAD đã chạy thật don.sql (bb7062bb1af6) 17/12 — xoá 35/43/3/7/3, kiểm sau = 0, COMMIT (theo tin LEAD 09:46). Giữ don-ROLLBACK.sql (e109d82f25d5).**
**ĐỢT 2 (mục 8): CHỈ SOẠN + CHẠY THỬ — LEAD chạy thật.**

## 1. Tệp và mã

| Tệp | SHA12 (12 ký tự đầu SHA-256, = "Mã tệp" của runner) | Số câu runner tách |
|---|---|---|
| `plans/T-404-don/don.sql` | **bb7062bb1af6** | 8 (1 guard + 5 DELETE + 1 SELECT kiểm sau + COMMIT bỏ qua) |
| `plans/T-404-don/don-ROLLBACK.sql` | **e109d82f25d5** | 8 (1 guard + 5 khối INSERT + 1 SELECT kiểm sau + COMMIT bỏ qua) |
| `plans/T-404-don/_gen-don.js` | (bộ sinh, chỉ SELECT) | — |

Chạy thật (LEAD):
```
node tools/dev-sql-runner/run-dev-sql.js plans/T-404-don/don.sql --execute --confirm=bb7062bb1af6
# hoàn nguyên khi cần:
node tools/dev-sql-runner/run-dev-sql.js plans/T-404-don/don-ROLLBACK.sql --execute --confirm=e109d82f25d5
```
Dữ liệu chụp lúc 2026-12-17 09:43:45 (giờ DB). Dữ liệu đổi sau thời điểm này thì guard G5 RAISE → sinh lại bằng `node plans/T-404-don/_gen-don.js` (mã tệp sẽ đổi).

## 2. Chứng từ (SELECT trước)

| ID | Loại | Số | STATUS | PROCESS_INSTANCE_ID | BRANCH_KEY | Tạo |
|---|---|---|---|---|---|---|
| 38230 | TBNH | DT-708bb380a9344047990bf2b21296b281 | 1 | (không) | 36712:6 | admin_dtnn 17/12 08:48:48 |
| 38231 | BBKK | BBKK/0620/2026/CC-HN | 1 | 35a6561d-e323-11f1-9aa9-0242ac14000d | 21922:6 | admin_dtnn 17/12 08:51:45 |
| 38232 | BBKK | BBKK/0621/2026/CC-HN | 1 | 35a6561d-e323-11f1-9aa9-0242ac14000d | 21922:6 | admin_dtnn 17/12 08:51:53 |

## 3. Số dòng dự kiến từng bảng (SELECT trước) — tổng xoá 91

| Bảng | Điều kiện | Xoá | ROLLBACK INSERT |
|---|---|---|---|
| DOC_ATTR | DOC_HEADER_ID IN 3 id | 35 (867115–867149) | 35 |
| DOC_GRID_ATTR | DOC_HEADER_ID IN 3 id | 43 (2655586–2655628) | 43 |
| DOC_CROSS_REF | 2 chiều: DOC_HEADER_ID hoặc LINK_DOC_HEADER_ID IN 3 id | 3 (44078→36714, 44079→21922, 44080→21922; đều là chiều đi từ 3 chứng từ) | 3 |
| DOC_HEADER_WAREHOUSE | DOC_HEADER_ID IN 3 id | 7 (127350–127356) | 7 |
| DOC_SIGNATURE | OWNER_TABLE='DOC_HEADER' AND OWNER_ID IN 3 id | 0 (guard G5 = 0) | 0 |
| WF_APPROVER_ASSIGNMENT | BUSINESS_KEY 'DOC_HEADER:<id>' | 0 (guard G5 = 0) | 0 |
| DOCUMENT_LINK / DOCUMENT_FILE / DOCUMENT | OBJECT_TYPE='DOC_HEADER' AND OBJECT_ID IN 3 id | 0 (không link ⇒ không DOCUMENT/FILE) | 0 |
| ACT_RU_* / ACT_HI_* | theo PI | **0 — không xoá** (xem mục 4) | 0 |
| DOC_HEADER | 3 id | 3 | 3 |

Bảng không xử lý, guard G4 bắt buộc = 0 (đã SELECT = 0): DOC_CONTENT, DOC_REGISTER (SOURCE_DOC_HEADER_ID), STOCK_CARD / STOCK_MOVEMENT (VOUCHER_ID), DOC_HEADER nhánh con (BRANCH_KEY LIKE '<id>:%'), ACT_HI_PROCINST / ACT_RU_EXECUTION có BUSINESS_KEY_ 'DOC_HEADER:<id>'.
Không có khoá ngoại / trigger trên 5 bảng bị xoá (đã SELECT user_constraints, user_triggers).

## 4. Guard (AC-2)

- **G1** đủ 3 DOC_HEADER khớp (id, loại, số, CREATED_BY='admin_dtnn'), lệch → RAISE -20001.
- **G2 PI**: PI `35a6561d…` của 38231/38232 **dùng chung với QĐNH 21922 (910/QĐ-CC-HN)** — ACT_HI_PROCINST.BUSINESS_KEY_ = 'DOC_HEADER:21922', là quy trình của chứng từ thật ⇒ script **không xoá ACT_*** nào. Guard RAISE -20002 nếu có chứng từ trong danh sách mang PI RIÊNG (khi đó phải soạn thêm phần ACT_*), RAISE -20003 nếu số PI khác 1.
  - [Inference] Cách hiểu AC-2: "PI dùng chung với chứng từ ngoài danh sách" ⇒ KHÔNG xoá ACT_* của PI đó (đúng brief "= 0 mới xoá ACT_*"); script không có câu DELETE ACT_* nào nên không thể xoá nhầm quy trình của 21922.
- **G3 DOC_CROSS_REF**: có chứng từ ngoài danh sách trỏ LINK_DOC_HEADER_ID tới 3 id → RAISE -20004 (hiện 0).
- **G4** các bảng không xử lý = 0, **G5** số dòng từng bảng = số đã SELECT lúc sinh.
- Mỗi DELETE khoá đúng danh sách khoá chính đã SELECT **và** điều kiện theo 3 id; kiểm `SQL%ROWCOUNT` = số dự kiến, lệch → RAISE ⇒ runner ROLLBACK cả tệp.

## 5. ROLLBACK (AC-3)

- INSERT…VALUES sinh sẵn từ dữ liệu thật (91 câu INSERT = 91 dòng xoá), không CREATE TABLE sao lưu.
- Thứ tự: DOC_HEADER → DOC_HEADER_WAREHOUSE → DOC_CROSS_REF → DOC_GRID_ATTR → DOC_ATTR; mỗi khối đếm `SQL%ROWCOUNT`, lệch → RAISE.
- Guard đầu: khoá chính nào đã tồn tại → RAISE (chống chạy 2 lần / chạy khi chưa xoá).

## 6. Chạy thử (không --execute)

```
Tệp: ...\plans\T-404-don\don.sql          Mã tệp: bb7062bb1af6  Số câu: 8   CHẠY THỬ — chưa kết nối DB
Tệp: ...\plans\T-404-don\don-ROLLBACK.sql Mã tệp: e109d82f25d5  Số câu: 8   CHẠY THỬ — chưa kết nối DB
```
Không cảnh báo DDL, không COMMIT trong khối PL/SQL.

## 7. Giới hạn

- [Unverified] Runner chế độ thử không biên dịch PL/SQL trên DB; cú pháp chỉ kiểm bằng tách câu + đọc lại. Các điều kiện guard đã chạy dạng SELECT (qua bộ sinh) và khớp.
- Tệp MinIO / log Mongo không xoá được bằng SQL (3 chứng từ không có DOCUMENT nên không có tệp MinIO gắn qua DOCUMENT_LINK).
- DOC_NO_COUNTER không lùi số (BBKK/0620, 0621 đã cấp) — theo mẫu dọn trước, không đụng bộ đếm.

---

## 8. ĐỢT 2 — dữ liệu thử T-394: BKCH 38233, BKCH 38234, QĐNH 38235

Chốt: @thuongtd6 ~09:2x qua LEAD (mở rộng danh sách dọn). Nguồn: `plans/verify-261217/T-394/tao-moi.tsv`. Bộ sinh: `plans/T-404-don/_gen-don2.js` (chỉ SELECT). Dữ liệu chụp 2026-12-17 09:48:12 (giờ DB).

### 8.1 Tệp và mã

| Tệp | SHA12 | Số câu runner tách |
|---|---|---|
| `plans/T-404-don/don2.sql` | **59a1c771ed53** | 16 (1 guard + 13 DELETE + SELECT kiểm sau + COMMIT bỏ qua) |
| `plans/T-404-don/don2-ROLLBACK.sql` | **6e1e4f5bc27d** | 16 (1 guard + 13 khối INSERT + SELECT kiểm sau + COMMIT bỏ qua) |

```
node tools/dev-sql-runner/run-dev-sql.js plans/T-404-don/don2.sql --execute --confirm=59a1c771ed53
# hoàn nguyên khi cần:
node tools/dev-sql-runner/run-dev-sql.js plans/T-404-don/don2-ROLLBACK.sql --execute --confirm=6e1e4f5bc27d
```
Chạy thử (không --execute) cả hai tệp: in đủ 16 câu, không cảnh báo DDL / COMMIT trong PL/SQL. Mã đợt 1 kiểm lại không đổi (bb7062bb1af6 / e109d82f25d5).

### 8.2 Chứng từ (SELECT trước)

| ID | Loại | Số | STATUS | APPROVAL_STATUS | PROCESS_INSTANCE_ID | BRANCH_KEY | Tạo bởi |
|---|---|---|---|---|---|---|---|
| 38233 | BKCH | BKCH/0006/2026/CC-KV3 | 1 | DaDuyet | 8fb7f2dc-f9c0-11f1-9d40-0242ac140006 (RIÊNG) | 37875:90055 | luong_chicuc3 |
| 38234 | BKCH | BKCH/0007/2026/CC-KV3 | 0 | DuThao | 0d3b6800-f5ec-11f1-9c31-0242ac140006 (DÙNG CHUNG) | 37875:90055 | luong_chicuc3 |
| 38235 | QDNH | 1559/QĐ-CC-HN | 1 | DaDuyet | 38d12132-f9c1-11f1-9d40-0242ac140006 (RIÊNG) | 38235:6 (gốc nhánh của chính nó) | luong_chicuc1 |

### 8.3 Số dòng dự kiến từng bảng — tổng xoá 145 (ROLLBACK 145 câu INSERT)

| Bảng | Xoá | Ghi chú |
|---|---|---|
| DOC_ATTR | 74 | 867150–867223 |
| DOC_GRID_ATTR | 14 | 2655629–2655642 |
| DOC_CROSS_REF | 2 | 44081 (38233→37878), 44082 (38234→37878) — chiều đi; chiều về từ ngoài danh sách = 0 |
| DOC_HEADER_WAREHOUSE | 5 | 127357–127361 |
| DOC_SIGNATURE | 1 | 26590 (OWNER DOC_HEADER 38235, qlvb-callback) |
| WF_APPROVER_ASSIGNMENT | 0 | guard = 0 |
| DOCUMENT_FILE | 4 | 33726–33729 |
| DOCUMENT_LINK | 4 | 32800 (→38233), 32801–32803 (→38235) |
| DOCUMENT | 4 | 33708 (38233), 33709/33710/33711 (38235) |
| ACT_RU_* (VARIABLE, IDENTITYLINK, TASK, ACTINST, EXECUTION) | 0 | 2 quy trình đã kết thúc |
| ACT_HI_VARINST | 8 | PI riêng 38233 + 38235 |
| ACT_HI_IDENTITYLINK | 0 | |
| ACT_HI_TASKINST | 1 | |
| ACT_HI_ACTINST | 23 | |
| ACT_HI_PROCINST | 2 | BUSINESS_KEY_ DOC_HEADER:38233 / :38235 |
| DOC_HEADER | 3 | |

Ngoài lời LEAD (chỉ nêu DOCUMENT 33708): 38235 có thêm 3 DOCUMENT 33709–33711 (bản sinh + bản ký QLVB giả lập) gắn duy nhất vào 38235 ⇒ đưa vào xoá để không để mồ côi. Guard G3 kiểm 4 DOCUMENT không gắn đối tượng nào khác.

### 8.4 Guard đợt 2

- **G1** đủ 3 DOC_HEADER khớp (id, loại, số, người tạo).
- **G2 PI**: PI của 38233/38235 đúng như lúc sinh; chứng từ ngoài danh sách dùng chung PI này → RAISE -20004; ACT_HI_PROCINST của 2 PI có BUSINESS_KEY_ ngoài danh sách → RAISE -20005.
- **38234: KHÔNG xoá ACT_*** — PI `0d3b6800…` dùng chung với 37878 (QDNH, STATUS=1), 38200, 38201 (BKCH, STATUS=0). Chỉ xoá DOC_HEADER + bảng con của 38234.
- **G3** DOC_CROSS_REF từ ngoài danh sách trỏ tới 38233/38234/38235 = 0; BRANCH_KEY LIKE '38233:%' / '38234:%' / '38235:%' ngoài danh sách = 0; DOCUMENT 33708–33711 không gắn đối tượng khác.
- **G4** bảng không xử lý = 0: DOC_CONTENT, DOC_REGISTER, STOCK_CARD, STOCK_MOVEMENT, EQUIPMENT_MAINTENANCE, ACT_EVT_LOG, ACT_HI_COMMENT / ACT_HI_DETAIL (theo PI hoặc task), ACT_HI_ATTACHMENT, ACT_HI_TSK_LOG, ACT_HI_IDENTITYLINK theo task ngoài PI, ACT_HI/RU_ENTITYLINK, ACT_RU_EVENT_SUBSCR, ACT_RU_JOB / TIMER / SUSPENDED / DEADLETTER, biến có BYTEARRAY_ID_ (ACT_GE_BYTEARRAY không cần xử lý), sub-process.
- **G5** số dòng từng bảng = số đã SELECT; mỗi DELETE khoá đúng PK + điều kiện, kiểm `SQL%ROWCOUNT`, lệch → RAISE.

### 8.5 Object key MinIO (KHÔNG xoá bằng SQL — xoá tay nếu cần)

| DOCUMENT_ID | FILE_ID | Object key (FILE_PATH) |
|---|---|---|
| 33708 | 33726 | `import/documents/2026/12/17/e2e-t419_20261217092122163.pdf` |
| 33709 | 33727 | `import/generated-docs/2026/12/17/q_-cc-hn_20261217092553162.pdf` |
| 33710 | 33728 | `import/generated-docs/2026/12/17/q_-cc-hn_20261217092553162.pdf` (cùng object với 33727) |
| 33711 | 33729 | `import/generated-docs/2026/12/17/q_-cc-hn_20261217092553162-signed-20261217092608-ed7da67b.pdf` |

[Unverified] Tên bucket không lưu trong DOCUMENT_FILE; tôi chưa kiểm object có tồn tại trên MinIO. Nếu xoá object rồi mới chạy don2-ROLLBACK thì DOCUMENT_FILE khôi phục sẽ trỏ tới object không còn.

### 8.6 Giới hạn
- [Unverified] Runner chế độ thử không biên dịch PL/SQL trên DB.
- DOC_NO_COUNTER không lùi số (BKCH/0006, 0007; 1559/QĐ) — theo mẫu dọn trước.
- Log gửi QLVB giả lập (EXT_SEND_REF QLVB-20261217-0004) / Mongo không xoá được bằng SQL.
