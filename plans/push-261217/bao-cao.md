# Báo cáo push nhánh `thuongtd6/feat/update-qlnh` (BE + FE) — T-414, 17/12/2026

Nhánh đẩy lên GitLab để anh merge. Làm trong worktree riêng `wt-push-261217/` (không đụng `code/backend`, `code/fe-angular`).

## 1. Hash push

| Repo | Mốc xuất phát | Commit merge `origin/main` | Commit sửa Sonar | Hash đẩy lên GitLab (HEAD nhánh) |
|---|---|---|---|---|
| BE `code/backend` | `d2ae8c735` | `43a37ca50` | `5d7be2789` | **`5d3927f98`** (merge `f52b174c5`, xem dưới) |
| FE `code/fe-angular` | `640818ce` | `804f5296` | không có (FE không đổi sau merge) | **`804f5296`** |

- FE: nhánh `origin/thuongtd6/feat/update-qlnh` chưa tồn tại ⇒ push tạo nhánh mới, không `--force`.
- BE: lần push đầu bị từ chối (fetch first) vì trong lúc làm, nhóm khác đã push nhánh từ `code/backend` lên remote tại `f52b174c5` (5 commit sau mốc: `8fd4a380c`, `a249d91cb`, `fb5866644` [T-411/T-412 D16], `487a66c15` [D20/D7], `f52b174c5` [mẫu in QDNH/QDXH/TTNH/QDKKC]). Đã `git merge` (không rebase, không force) `f52b174c5` vào nhánh worktree → `5d3927f98`, 0 conflict (`DocHeaderServiceImpl.java` tự merge), chạy lại build + test (mục 3) rồi push fast-forward.
- Trước merge: BE trước `main` 7 commit, FE trước 4. Sau merge: `origin/main...HEAD` = 0 / 8 (BE), 0 / 5 (FE) — tức đã chứa trọn `main`.

## 2. Merge `origin/main` (AC-1)

- Cách làm: `git merge origin/main --no-ff` trong worktree.
- **0 tệp conflict** ở cả BE và FE ⇒ không có tệp nào phải giải, không có gì phải "giữ cả hai phía".

## 3. Kết quả kiểm (AC-2) — trên bản đã merge

| Hạng mục | Lệnh | Kết quả |
|---|---|---|
| BE biên dịch mọi module | `gradlew compileJava compileTestJava --continue` | BUILD SUCCESSFUL (101 task) |
| BE test sau khi sửa Sonar | `gradlew compileJava compileTestJava :config-engine-service:test` | BUILD SUCCESSFUL; **3.440 test, 0 fail, 0 error, 69 skipped** (451 suite); `DocGridUnitTotalsTest` 4/4 |
| BE sau merge `f52b174c5` (HEAD push `5d3927f98`) | `gradlew compileJava compileTestJava` + `:config-engine-service:test` | BUILD SUCCESSFUL; **3.479 test, 0 fail, 0 error, 69 skipped** (trưởng team chạy lại) |
| FE tsc | `tsc -p projects/dtnn/tsconfig.app.json --noEmit` và `tsconfig.spec.json` | 0 lỗi (cả 2) |
| FE Karma các spec vùng lô 3 | `ng test dtnn --karma-config=projects/dtnn/karma.ci.conf.js --include=` 4 spec: `document-list-change-signer-action`, `dynamic-document-workspace-pm2543-line-note`, `document-list-actions.service.change-approved-signer`, `submit-approval-dialog.component` | **34/34 SUCCESS** |
| FE Karma toàn bộ | cùng cấu hình, không `--include` | 7.375 spec: 7.373 đạt, **2 FAILED** (xem dưới) |
| FE Biome lint (5 tệp .ts của diff) | `biome lint --log-level=error` | 0 lỗi (chỉ cảnh báo có sẵn) |

**2 spec FE fail — không thuộc phần của nhánh này:** `ProcessContextFacade — ngữ cảnh theo mã menu (AP_DOMAIN)`, 2 ca: "cặp chưa map quy trình ⇒ cảnh báo tên mục menu" (`process-context.facade.spec.ts:176`, mong `G2 × M_A` nhưng code trả "Loại hàng G2 chưa khai hình thức…") và "chú giải hover = DESCRIPTION của chính hình thức…". `git diff origin/main HEAD -- process-context*` rỗng (hai tệp giống hệt `main`), commit gốc `24887a2a` của TruongVT3 đã nằm trên `origin/main`. [Suy luận] lỗi có sẵn trên `main` (spec lệch code ở commit đó); tôi chưa chạy riêng trên checkout `origin/main` thuần để xác nhận. Lần chạy trước merge (log `plans/push-261216-karma.log`) có 5 fail, nay còn 2.

Log: `plans/push-261217/be-compile.log`, `be-test.log`, `fe-karma.log`, `fe-karma-lo3.log`.

## 4. Sonar local 47 rule (AC-3)

Phạm vi: 21 tệp Java trong `git diff origin/main...HEAD` (BE; FE không thuộc bộ rule Java), `scan.js` + `stmt.js`, lọc theo dòng thêm; kiểm tay S112/S8989/S8688/S1168/`System.out`/SQL-SINK trên dòng thêm của code `src/main`.

Phát hiện ban đầu trên dòng mình thêm (code `src/main`): **3**
| Tệp | Rule | Cách sửa |
|---|---|---|
| `DocGridUnitTotals.java:73,81` | S1168 (trả `null` thay mảng/collection rỗng) | `printSpec` trả `Optional<String[]>` |
| `DocTemplateRenderServiceImpl.java:1467` | S107 (`putUnitTotals` 9 tham số) | tách `unitTotalsSpec(...)` (đọc luật, trả `Optional`) + `putUnitTotals` còn 7 tham số |

Sửa trong 3 tệp (kèm test `DocGridUnitTotalsTest` đổi theo kiểu trả về mới). Quét lại sau sửa: **0 phát hiện mới** trên dòng thêm của code chính; `stmt.js` (S3358/S1602): 0 trên dòng thêm; kiểm tay: 0.

Ngoài phạm vi, không sửa: 10 phát hiện heuristic nằm ở **tệp test** (`src/test`: S2143 do API Flowable trả `Date`, S8688 `LocalDate.now()` cùng kiểu 12 dòng sẵn có, S112, S1192) — bộ baseline `scope-core.txt` của bộ quét không gồm tệp test. Phát hiện cũ của người khác trên dòng không đổi (S1192, S3776, S6353…) giữ nguyên.
Quality Gate server: CHƯA KIỂM ĐƯỢC (không có quyền server Sonar).
5 commit của nhóm khác merge vào sau (`8fd4a380c`…`f52b174c5`, gồm `DocValidationWarnings.java`, `DocHeaderServiceImpl.java`, `DocFieldValidationService.java`): **CHƯA quét Sonar local** trong lần này.

## 5. Phần đã E2E đạt (đã gồm trong nhánh)

Theo chốt của anh 17/12 (brief T-414); mỗi mục kèm commit tương ứng. Bằng chứng E2E nằm ở các thư mục `plans/` của từng việc (chưa đối chiếu lại từng ảnh trong lần này).

| Mã | Nội dung | BE | FE |
|---|---|---|---|
| D19 / V84-Q02 | LNK ký ngoại cho Ngày phê duyệt sau hôm nay (`externalApprovalOptions.allowFutureDate`) | `eedee6336` | `607ffaba` |
| D3 / D38 | Tách chặn ký theo đơn vị đi/đến; mục Đổi người ký ở danh sách bản Đã duyệt | `ca1ab67b5` | `d2817190` |
| B6 / V84-B6 | Ngày của việc chờ duyệt = Ngày gửi duyệt | `a2a6ba515` | — |
| D6 / V84-Q05 | Câu báo hết người ký: "Chưa có người có vai trò ký cấp {0}" | `ea0026f32` | `640818ce` |
| PM-2543 | Giữ Ghi chú dòng hàng LNK khi đổi Số HĐ/Kho | — | `df2741fb` |
| D12 / V84-Q08 | PNK bỏ ô Nợ/Có kể cả phiếu cũ (script + ROLLBACK) | `d2ae8c735` | — |

## 6. Phần CHƯA kiểm xong (ghi rõ trong mô tả MR)

| Phần | Commit | Tình trạng |
|---|---|---|
| T-387: 5 script cấu hình (D10 QĐ điều chuyển giữa Chi cục, D15 BBDC đơn giá giá quyền, B7 seed Không áp dụng, B4 câu báo Tổ kiểm kê, A70 TBNH số hợp đồng) + ROLLBACK | BE `84f48626b` | **Chưa kiểm xong** — đang chạy T-404 |
| D16 BBGN tổng theo ĐVT: luật `gridTotalsByUnit` + BE in N dòng theo ĐVT | BE `678e60461` | Code + unit test đạt; **bản in chưa kiểm xong** — chờ T-411/T-412 (mẫu `BBGN-261216.docx` + script đổi TEMPLATE_PATH đã có trên nhánh: `a249d91cb`, `8fd4a380c`, `fb5866644`) |

## 7. Việc còn lại sau báo cáo này

- Đã làm (trưởng team): commit Sonar `5d7be2789`; push BE `5d3927f98`, FE `804f5296`; `code/backend` `merge --ff-only` `f52b174c5 → 5d3927f98` (7 tệp LotCard đang sửa dở của T-423 không trùng, còn nguyên).
- **`code/fe-angular` CHƯA cập nhật**: có commit cục bộ `42ae2ef9` ([D20][V84-Q15] toast WARN) chưa có trên remote ⇒ không ff được; thêm vào đó `en.json`/`vi.json` đang sửa dở trùng tệp với phần cần merge. Người giữ phần đang sửa: commit xong thì `git fetch` + `git merge origin/thuongtd6/feat/update-qlnh` (không rebase) rồi push.
- Cần theo dõi: 2 spec `ProcessContextFacade` đang đỏ trên `main` (không thuộc nhánh này).
