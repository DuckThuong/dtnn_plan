# #26 KT-97 — Bước 1 (cờ còn BẬT): chuẩn bị E2E local bước 2

Ngày 23/12/2026. BE local config-engine :8104 (code `df59e6785`), DB DEV. Cờ `IMPORT_BRANCH_RULE` `FINISH_BLOCK_DRAFT`, `FINISH_BLOCK_SERIAL_IN_PROGRESS` đang STATUS 1 (đã SELECT). Không dựng dữ liệu mới ⇒ không có `tao-moi.tsv`.

## Nhánh đã chọn

| Ca | QĐ (Kết thúc trên chính QĐ, không cần branchUnitId) | Tài khoản | Dự thảo / dữ liệu kiểm | Mốc "trước" (POST finish, cờ bật) |
|---|---|---|---|---|
| ① + ② + Mở lại | **35575** `01/QĐ-CC-KV3` (NHAP_LTM_DTHAU, nhánh 90055, cha 35571 `SYNC-011226-NH-LT-KV3/QĐ-CDTNN`) | `luong_chicuc3` | LNK 35579 `LNK/0001/2026/CC-KV3`, LNK 36093 `LNK/0002/2026/CC-KV3`, PNK 38385 `PNK/0018/2026/CC-KV3` — cả 3 do luong_chicuc3 lập, render hiện `readOnlyRecord=false`, `finishedDeleteAllowed=false`. Không có PNK Đã duyệt ⇒ không vướng Bảng kê / BB đối chiếu; thiếu chỉ tiêu 1 dòng ⇒ gửi kèm lý do | **400** draftDocs (03 Dự thảo) |
| ① dự phòng | 38435 `35/QĐ-CC-KV3` | `luong_chicuc3` | PNK 38463 `PNK/0020/2026/CC-KV3` | **400** draftDocs (01 Dự thảo) |
| ③ serial | **18484** `E2E1114R2-VT-vt-khac2-GNV/QĐ-CCHN` (NHAP_VT_KHAC, CC-HN) | `admin_dtnn` | PNK 18542 `PNK/1854/2026/CC-HN` Dự thảo, vouchers hiện `serialEditable=true`; NHVK 18543 Dự thảo nhưng `SERIAL_PROGRESS=HoanThanh` | **400** draftDocs (PNK/1854) |
| BB kiểm kê Dự thảo | **9111** `T8-QDKK-MU-A` (NHAP_LTM_CLKK_DK, CC-HN) | `admin_dtnn` | BBKK 13133, 13136, 13140, 13141 Dự thảo (t7_test8_lap); không BB Đã duyệt, không PNK, không thiếu chỉ tiêu | **400** draftDocs (04 BBKK) |
| Đối chứng Chờ duyệt | 30594 `1294/QĐ-CC-HN` (NHAP_VT_DCNB) | `admin_dtnn` | LNK 30601 `LNK/2850/2026/CC-HN/QLHDT` Chờ duyệt; PNK 37986, 38000 Dự thảo (+ NHVK 37992, 38001 Đang nhập) | chỉ check: pendingDocs; popup hiện 1 Chờ duyệt + 2 Dự thảo (bước 2 kỳ vọng chỉ còn Chờ duyệt) |

Log mốc trước: `log-00-moc-truoc-kv3.txt`, `log-00-moc-truoc-admin.txt` (PASS 4/4). Sau đó SELECT lại: 5 QĐ vẫn `COMPLETED_AT` null, không có `EXEC_FINISHED_AT`, `UPDATED_AT` không đổi.

## Giới hạn

- **③ "serial Đang nhập không chặn Kết thúc"**: không có nhánh sẵn nào có NHVK `DangNhap` mà không còn Chờ duyệt. Đã thử 2421, 8698, 12487, 31867, 30594, và tất cả đều còn Chờ duyệt. Vì vậy ca ③ chỉ kiểm khoá serial PNK Dự thảo sau Kết thúc (vòng 108 R02).
- **② với 18484 / 9111**: `admin_dtnn` không xem được Dự thảo do người khác lập (render 400 "Không tìm thấy chứng từ"). Vì vậy phần ② (Sửa / Gửi duyệt bị chặn) chỉ kiểm ở ca ①.
- **Harness**: `api()` gọi qua `ctx.request`, không đi qua `ctx.route`, nên `ALLOW_WRITE` không chặn các lệnh gọi này. Các kịch bản tự chặn ghi bằng `KT97_WRITE=1`. Không đặt biến này thì kịch bản chỉ in `DRY`.

## Kịch bản bước 2 (chạy khi cờ đã TẮT)

| Tệp | Bước |
|---|---|
| `ca1-du-thao.cjs` | chờ cache 60 s → render 3 Dự thảo (false/false) → **a** finish 200 → **b** render (true/true), PUT update 400 `finishedReadOnly` rồi mới PUT submit 400 (LNK 35579, PNK 38385; chỉ gọi khi render đã báo chỉ xem) → **d** reopen + render (false) |
| `ca3-serial.cjs` | chờ cache → vouchers `serialEditable=true` → **a** finish 200 → **c** vouchers PNK 18542 `serialEditable=false` → **d** reopen + vouchers `true` |
| `ca-bbkk.cjs` | chờ cache → check không chặn → **a** finish 200 → **d** reopen |
| `doi-chung-cho-duyet.cjs` | **e** check pendingDocs, popup chỉ còn Chờ duyệt → finish 400 pendingDocs |
| `00-moc-truoc.cjs` | mốc trước (đã chạy) |

Mỗi kịch bản Kết thúc rồi Mở lại ngay. Có `finally` tự Mở lại nếu lỗi giữa chừng. Đã chạy thử `DRY` cả 4 tệp khi cờ còn bật: tệp nạp được, dừng đúng ở "cờ chưa tắt".

Lệnh (Git Bash):

```bash
cd "/c/Users/thuongtd6/Desktop/FPT/DTNN/plan and other/plans/KT97-261223/buoc2"
PW_KV3='<mật khẩu luong_chicuc3>' PW_ADMIN='<mật khẩu admin_dtnn>' bash chay-buoc2.sh        # cả 4 ca
PW_KV3=... PW_ADMIN=... bash chay-buoc2.sh ca1   # hoặc ca3 | bbkk | doichung
```

Log: `log-ca1-du-thao.txt`, `log-ca3-serial.txt`, `log-ca-bbkk.txt`, `log-doi-chung-cho-duyet.txt`.

## Khôi phục nếu Mở lại thất bại (cho LEAD, CHƯA chạy)

```sql
-- :id = 35575 / 18484 / 9111
DELETE FROM DOC_ATTR WHERE DOC_HEADER_ID = :id AND FIELD_KEY IN ('EXEC_FINISHED_AT', 'IMPORT_SHORTFALL_REASON');
UPDATE DOC_HEADER SET COMPLETED_AT = NULL WHERE DOC_HEADER_ID = :id;
```

Bật lại cờ bằng ROLLBACK `update-nhap-hang-261223-kt97-ket-thuc-chi-chan-cho-duyet-ROLLBACK.sql`. BE đọc lại AP_DOMAIN sau tối đa 60 s.
