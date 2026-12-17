# Việc B — FE cây tiến trình: Số QĐ nhánh ĐCNB theo gốc cây (D56)

Bản nháp đã viết xong phần logic ở `plans/T-442/fe-tam/` (tsc đạt, Karma process-tree 243/243 trước khi tách hàm). Việc còn lại: chép về, hết lỗi lint, bổ sung test, kiểm lại.

## Tệp được sửa (chỉ 5 tệp, gốc `code/fe-angular/projects/dtnn/src/app/components/process-tree/`)

- `dto/process-tree.dto.ts`
- `store/import-tree-branch-nodes.ts`
- `store/import-tree-targets.ts`
- `store/import-tree.types.ts`
- `store/import-tree.store.bckq-van-ban-mo-nhanh.spec.ts`

## Quy tắc nghiệp vụ

Căn cứ: `docs/business/docs/nhap-hang/0-thiet-ke-tong-quan.md` §4.4.1 (dòng 559, 566). BE gửi thêm trên mỗi nhánh:

- `rootDecisionNo`: số QĐ gốc cây; `null` = không phải nhập ĐCNB.
- `currentDecisionNo`: số nhánh đang giữ; `null` = dùng `rootDecisionNo`. Sau Kết thúc BE luôn trả `null`.

| Chứng từ lập từ cây | Số QĐ điền sẵn |
|---|---|
| Nhập ĐCNB, ngoài nhóm QUALITY (kể cả Báo cáo kết quả) | `currentDecisionNo`, không có thì `rootDecisionNo` |
| Nhập ĐCNB, nhóm QUALITY | như cũ: QĐ nhập kho mới nhất, chưa có thì văn bản mở nhánh |
| Hình thức khác, chiều xuất | như cũ, không đổi gì |

## Cần làm

1. Trước khi chép: `git -C code/fe-angular status --short`. Nếu `process-tree` đang có sửa đổi của người khác, hoặc đang giữa lúc gộp nhánh (có dòng `UU`) thì dừng và hỏi trưởng nhóm. So bản cất với bản đang có bằng `git diff --no-index`: chỉ được khác phần D56.
2. Chép 5 tệp về. Hết lỗi `noExcessiveCognitiveComplexity` ở `import-tree-branch-nodes.ts` bằng cách **tách hàm**, không tắt luật, không thêm `biome-ignore`. Giữ nguyên hành vi.
3. Bổ sung test: (a) hình thức khác, `rootDecisionNo` vắng ⇒ số như cũ (đã có sẵn 2 ca, giữ nguyên chữ); (b) nhánh ĐCNB mà `chain` rỗng (ĐCNB trong 1 Chi cục, gốc cây là QĐ của nhánh) ⇒ lấy `rootDecisionNo`; (c) chiều xuất có gửi nhầm hai trường này cũng không đổi số.
4. Kiểm: `npx tsc -p projects/dtnn/tsconfig.app.json --noEmit`, `tsconfig.spec.json --noEmit`, `npm run lint`, và `npx ng test dtnn --watch=false --browsers=ChromeHeadless --include='**/components/process-tree/**/*.spec.ts'`.

## CẤM

- **Không commit, không `git add`, không push, không stash, không `git restore` tệp của người khác.** Chờ trưởng nhóm báo mới commit.
- Không sửa tệp ngoài 5 tệp trên. Lint báo lỗi ở tệp khác thì ghi lại, không sửa.

## Bàn giao

Nêu: kết quả 4 lệnh kiểm (số test, số lỗi), `git diff --stat` của 5 tệp, tên hàm đã tách, và lỗi lint của tệp khác nếu có.
