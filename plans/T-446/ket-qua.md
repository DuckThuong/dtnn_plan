# T-446 — Kết quả (18/12/2026)

## Vòng 1: sửa hồi quy ô kho rỗng (từ T-454)
T-454 đo câu mới: 6 chứng từ / 5 ô kho (34103, 32688, 34469, 24067, 5484) của QĐ `E2E261013-DCNBLT-DCNB/QĐ-CCHN` cũ có kho, mới **0 dòng**.

Sửa `cau-moi.cjs`:
- `NO_NEW` = nhánh không ra điểm kho nào (`S7 ⋈ U7` rỗng) **và** QĐ có ≤ 1 Chi cục Đến ⇒ lùi về cách lấy cũ thay vì rỗng.
- QĐ nhiều Chi cục Đến mà không xác định được Chi cục nhánh ⇒ vẫn rỗng (giữ ràng buộc "không hiện kho của mọi Chi cục").
- Áp cho `kho()` (32242, 32688, 34103, 27675, 34469, 5484), `bckq()` (24067), `tbnh()` (31596).

## So cũ/mới sau sửa (DEV chỉ đọc, `ss-vong1b.txt`)
| Ô | Bộ | ĐỔI | TB cũ → mới (ms) | max mới |
|---|---|---|---|---|
| 5484 | 48 | 0 | 58 → 109 | 1529 |
| 24067 | 60 | 0 | 14 → 54 | 1129 |
| 27675 | 49 | 0 | 83 → 167 | 1197 |
| 31596 | 41 | 0 | 11 → 109 | 1122 |
| 32242 | 84 | 0 | 40 → 89 | 1305 |
| 32688 | 50 | 0 | 119 → 179 | 1439 |
| 34103 | 74 | 0 | 115 → 159 | 1685 |
| 34469 | 50 | 0 | 45 → 82 | 148 |

Các ô còn lại (lượng, giá, hàng, bên giao) không đổi mã ở vòng này; T-454 đã đo ĐỔI = 0.

Ca gốc rỗng cũ: 32242 ct 1554, 1633 và 32688 ct 1087, 5484 ct 1103 nay trả lại danh sách cũ-gốc (không còn 0 dòng).
Ct 1555/1634/1635 (gốc `T100-01/QĐ-CDTKV1`, 19 kho nhiều Chi cục): mới-gốc = cũ-gốc từ trước vòng sửa (R7 rỗng ⇒ đi đường cũ), **không do vòng này gây ra** — cần LEAD xem.

## Ca tái hiện (T-454)
315/kho 100016 = 300 · 245→1947 giá = 3000 · 918→103 đủ 19 người giao: ĐẠT. "Kho chưa giao": chưa có dữ liệu để chứng minh.

## Script + test (AC-4) — chưa commit, chưa chạy DEV
- Sinh bằng `gen-script.cjs`: `code/backend/config-engine-service/src/main/resources/db/update-nhap-hang-261218-d56-15-o-dcnb.sql` + `-ROLLBACK.sql`.
  19 ô, đổi CẢ nguồn: nguồn hiện tại = cũ ⇒ đổi; = mới ⇒ bỏ qua; khác ⇒ ORA-20001 + ROLLBACK. `c_dry := 1` mặc định. ROLLBACK trả UPDATED_BY cũ từng ô.
- Đối chiếu DEV chỉ đọc 18/12 (`kiem-nguon.cjs`): 19/19 ô nguồn DEV **khớp đúng** nguồn cũ trong script.
- Test `DcnbBranchCellsScriptTest` (4 ca) + `RootDecisionNoScriptTest` (4 ca, T-442): đọc xml `build/test-results` — tests=4 fail=0 err=0 skip=0 mỗi lớp. Log `be-test.log`.
- Không đụng 34462 / 32601 / 34138 / 32699 (test khoá).
- Còn: commit, chạy dry-run DEV, E2E local — chờ LEAD cho phép theo ràng buộc đề bài.

## Vòng 2 (18/12, theo LEAD chọn phương án 1)
- Chạy lại test 08:49: `DcnbBranchCellsScriptTest` tests=4 fail=0 err=0 skip=0; `RootDecisionNoScriptTest` tests=4 fail=0 err=0 skip=0 (đọc xml `build/test-results/test`).
- Đối chiếu lại DEV chỉ đọc (`kiem-nguon.cjs`) 08:4x: 19/19 ô `KHỚP-CŨ` — 5484, 24067, 27656, 27675, 31596, 32242, 32254, 32260, 32330, 32688, 32693, 34103, 34132, 34133, 34136, 34139, 34454, 34469, 34477.
- Mã chạy thử (`tools/dev-sql-runner/run-dev-sql.js`, KHÔNG `--execute`, tệp đang `c_dry := 1`):
  - `update-nhap-hang-261218-d56-15-o-dcnb.sql` → `2451cdc7badd` (2 câu: khối PL/SQL + SELECT kiểm)
  - `update-nhap-hang-261218-d56-15-o-dcnb-ROLLBACK.sql` → `58d6874a636c`
  - Bản chạy thật đổi `c_dry := 0` ⇒ mã sẽ khác, LEAD lấy lại mã trên bản `-exec`.
- SELECT kiểm sau khi chạy (cuối mỗi tệp): mong đợi 19 dòng, `UPDATED_BY = 'update-nhap-hang-261218-d56-15-o-dcnb'`, `CO_R7 = 1` (sau ROLLBACK: UPDATED_BY cũ, `CO_R7 = 0`).
```sql
SELECT d.DOC_TYPE_CODE, f.DOC_TYPE_FIELD_ID, f.FIELD_KEY, f.UPDATED_BY, CASE WHEN INSTR(f.SOURCE_REF, 'R7 AS (') > 0 THEN 1 ELSE 0 END CO_R7
  FROM DOC_TYPE_FIELD f JOIN DOC_TYPE d ON d.DOC_TYPE_ID = f.DOC_TYPE_ID
 WHERE f.DOC_TYPE_FIELD_ID IN (34136, 32242, 32688, 27675, 34469, 34103, 24067, 5484, 31596, 32254, 34454, 32260, 32330, 34132, 34133, 34139, 27656, 34477, 32693)
 ORDER BY f.DOC_TYPE_FIELD_ID;
```

## Tồn đọng (LEAD tách task riêng — KHÔNG siết trong T-446)
- Ca: ct 1555 / 1634 / 1635, QĐ nhánh `T100-24/QĐ-CCNB`, `T100-51/QĐ-CCYY`, `T100-58/QĐ-CCHCM` → gốc `T100-01/QĐ-CDTKV1` (19 kho nhiều Chi cục). Ô kho trả 19 kho của mọi Chi cục thay vì 4–10 kho của nhánh. Có từ trước (cũ-gốc = mới-gốc), bằng chứng `ss-vong1b.txt`.
- Nguyên nhân [Inference]: `R7` rỗng với cây này nên nhánh không xác định được, `NO_NEW` (cho QĐ ≤ 1 Chi cục Đến) không chặn được vì `T7` dựa trên `R7` ⇒ đếm 0 ⇒ lùi đường cũ.
  - `plans/T-446/cau-moi.cjs:15` (định nghĩa `R7`: chỉ nhận QĐ `DECISION_KIND LIKE 'QĐ điều chuyển%'`, `METHOD IN DC`)
  - `plans/T-446/cau-moi.cjs:17` (`T7`/`U7` lấy từ `R7`), `:27` (`NO_NEW`)
  - Ô kho trong script: `update-nhap-hang-261218-d56-15-o-dcnb.sql:15` (32242), `:17` (32688), `:23` (34103); cùng mẫu cho 27675/34469/5484/24067/31596.
- Hướng sửa [Inference, cần kiểm trên DEV]: (1) tra vì sao `R7` không nhận `T100-01/QĐ-CDTKV1` (loại QĐ / `METHOD`) và mở điều kiện nếu đúng là QĐ điều chuyển; hoặc (2) khi `R7` rỗng mà QĐ gốc có > 1 Chi cục Đến thì lọc kho theo Chi cục của QĐ nhánh (`BRANCH_UNIT_ID` của QĐ ĐCNB Chi cục) thay vì lùi đường cũ.

## Commit
- Chỉ 3 tệp của T-446 (script, ROLLBACK, `DcnbBranchCellsScriptTest`). KHÔNG gộp thay đổi đang dở `DocExecutionStatusService.java` + `DocExecutionStatusTransferBranchTest.java` (khử trùng popup Kết thúc, không thuộc T-446).
- SỰ CỐ: ghế T-442 commit cùng lúc ⇒ 3 tệp T-446 vào commit `c4b513b68` mang thông điệp T-442 (popup Kết thúc), còn 2 tệp của T-442 vẫn ở trạng thái staged chưa commit. Nội dung 3 tệp T-446 trong `c4b513b68` khớp bản làm việc (git status sạch với 3 tệp). Tôi KHÔNG amend/reset để tránh đụng ghế T-442 — LEAD quyết cách sửa lịch sử (vd ghế T-442 commit 2 tệp của mình, ghi chú lại `c4b513b68` = T-446).

Phụ: `so-sanh.cjs` sửa `ROOT` (`path.resolve(__dirname,'../../..')`) để chạy được từ thư mục này.
