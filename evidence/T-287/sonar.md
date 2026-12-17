# T-287 (D1) — Sonar tĩnh trên dòng sửa — 15/12/2026

- HEAD backend: `bdc50ba67` (cây làm việc sạch). Commit D1: `3390d66c1` + `d4b2ad50e`; 9 tệp main của 2 commit này
  không bị commit nào sau `d4b2ad50e` sửa (`git log d4b2ad50e..HEAD -- <tệp>` rỗng cho cả 9 tệp).
- Phạm vi: `scope.txt` = tệp `src/main` trong `git show --name-only 3390d66c1 d4b2ad50e` (8 tệp Java; test không quét).
- Lệnh (chạy tại `C:\Users\thuongtd6\Desktop\FPT\DTNN`):
  - `node docs/security/t-103/scan.js code/backend evidence/T-287/scope.txt evidence/T-287/scan-raw.json`
    → `files 8 findings 12` (`scan-stdout.txt`, `scan-raw.json`).
  - `node docs/security/t-103/stmt.js code/backend evidence/T-287/scope.txt` → 8 dòng S3358 (`stmt-stdout.txt`).
  - Đối chiếu từng phát hiện với `git blame HEAD` → `scan-doi-chieu-d1.txt`.

## Đối chiếu phát hiện với dòng D1

| Nguồn | Phát hiện | Dòng thuộc commit D1? |
|---|---|---|
| scan.js | 12 phát hiện (S3358 ×1, S3776 ×3, S1192 ×5, SQL-SINK ×1, S6353 ×1, S1128 ×1) | **0/12** — blame đều là commit cũ (xem `scan-doi-chieu-d1.txt`) |
| stmt.js | S3358 ×8 (DocFormRenderService 371/862/902/904/919, DocApprovedSignerAdmin 203, DocHeaderServiceImpl 674/753) | **0/8** — blame: e8ebcba6a, 8e760af4d, 4d836e4aa, 3e1383a70, e8d1fcce2, 626c6c089 |

## Kiểm tay trên dòng thêm

| Rule | Kết quả | Căn cứ |
|---|---|---|
| S3358 (ternary lồng) | Không có | Ternary mới `rejectable \|\| reassignable \|\| changeable ? periodLockedReasonOf(..) : null` và `periodLock == null \|\| docHeader == null ? null : ...` chỉ 1 tầng. |
| S1213 / FQN (`DocPeriodLockGuard`) | Đã sửa | `d4b2ad50e`: gom field lên đầu lớp, import `Autowired`. |
| S2259 (null) | Không có | `periodLockedReasonOf` chặn `periodLock == null`, `docHeader == null` trước khi gọi. |
| S112 / S1168 | Không có | Dòng thêm không `throw Exception` chung, không trả null cho collection. |
| S3776 (Cognitive Complexity) | **Không phát sinh issue mới, nhưng làm nặng issue có sẵn** | `DocFormRenderService.doRenderForm` đã có S3776 trước D1 (dòng 219, blame `63363030a`, cc hiện 26). D1 thêm 10 dòng vào hàm này (1 ternary + chuỗi `\|\|`, 3 `&&`) ⇒ [Inference] tăng khoảng +5 cc theo cách đếm Sonar. Không có hàm nào do D1 đẩy từ ≤15 lên >15: các hàm còn lại có dòng D1 không nằm trong danh sách S3776. |

Kết luận: **0 issue Sonar mới** trên dòng D1 theo scan.js + stmt.js + kiểm tay. Ghi chú còn tồn: `doRenderForm` (S3776 có sẵn)
nặng thêm do D1; tách hàm nằm ngoài phạm vi D1 — đề xuất làm riêng nếu LEAD muốn.

## FE (`699b93c7`)
- `biome lint --log-level=error` trên 4 tệp đổi (biome theo cấu hình repo chỉ kiểm 2 tệp: dto.ts, component.ts — "Checked 2 files"):
  exit 0, **0 error**, 75 warning (`fe-biome-lint.log`).
  Đối chiếu dòng (`fe-biome-lint-github.log`): **0 warning** nằm trên dòng D1 tại HEAD
  (dto 114–118; component 956–966, 2802, 2854).
- `biome check` (gồm format/organizeImports) báo 3 error format/sắp import ở cả tệp (CRLF, thứ tự import có sẵn) — `fe-biome.log`;
  [Unverified] chưa so với bản trước D1, nhưng dòng D1 không thêm import.
