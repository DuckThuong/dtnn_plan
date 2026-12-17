# T-365 / PM-2550 — Đưa hàng tiêu đề + nút của form động lên trên thanh 4 ô (QLVB)

## Thay đổi (FE, repo code/fe-angular)
- `dynamic-document-workspace.component.html`: khối header form (tiêu đề + badge + hàng nút) chuyển vào `<ng-template #formHeaderTemplate let-outside="outside">`.
  Trong thẻ form vẫn dựng bằng `ngTemplateOutlet` (context `outside:false`, giữ nguyên lớp sticky cũ) trừ khi `headerOutside=true`.
  Khi host dựng với `outside:true`: khung `bg-white border-b px-[25px] py-3`, chỉ hiện khi form đã tải xong; nhóm nút `ml-auto` (căn phải).
- `dynamic-document-workspace.component.ts`: thêm `@Input() headerOutside = false` và `@ViewChild('formHeaderTemplate', {static:true})`.
- `document-management-detail.component.{html,ts}`: dựng `ws.formHeaderTemplate` (context `{outside:true}`) ngay TRÊN thanh 4 ô; truyền `[headerOutside]="true"`; `workspace` đổi `private`→`protected`.
- Các màn khác dùng form động (không `headerOutside`) giữ nguyên bố cục.
- Không đổi handler/điều kiện hiển thị của từng nút — chỉ đổi chỗ dựng.

## Kiểm
- `tsc -p projects/dtnn/tsconfig.spec.json --noEmit`: exit 0. `biome lint` (thư mục document-management + workspace.ts): 0 lỗi (chỉ warning có sẵn).
- Karma `document-management-detail.component.spec.ts`: 30/30 (thêm 3 test: AC-1 thứ tự DOM, AC-1 boundingBox, AC-2 nút gọi đúng handler).
- Karma workspace + document-management: 1500/1500.
- Karma toàn bộ dtnn: 7239 test, 7239−3 = 7236 pass, **3 FAILED** ở `ProcessContextFacade` (2 test hover/cảnh báo menu) và `DynamicParamFieldComponent` (cây kho WH_LEVEL) — các spec này không đụng tệp của T-365; [Inference] do thay đổi đang dở của việc khác (vi.json / process-context), chưa xác minh bằng chạy trên bản gốc.

## AC-1 — E2E local (FE :4400, tài khoản DTNN_ADMIN, SSO đã sống lại) — ĐẠT
Script `e2e-ui.cjs` (Playwright, Chrome headless 1600×1000), log `log-ui-*.json`, ảnh `ui-1-*.png`, `ui-2-*-after-click.png`, `ui-3-non-embedded.png`. Không có mật khẩu/token trong bằng chứng.

| Màn | header (x,y,w,h) | thanh 4 ô `__bar` y | nhóm nút: right so với header.right−25 | header trong workspace |
|---|---|---|---|---|
| Thêm mới `/document-management/create` | 320,132,1260,61 | 193 | nút Lưu right=1555 = 1580−25 ✔ | 0 |
| Xem bản ghi 38178 | cùng cấu trúc | header.bottom ≤ bar.y ✔ | ✔ | 0 |
| `/37395/edit` (mở ở chế độ khóa: Gửi trình · Xem văn bản · Xóa · Chỉnh sửa) | ✔ | ✔ | ✔ | 0 |

Chi tiết Thêm mới: tiêu đề x=345,y=148 (trái); nhóm nút x=955→1555 (Hủy · Đặt lại · Xem văn bản · Lưu và gửi trình · Lưu), y=144,h=36; thanh 4 ô y=193,h=163; form động bắt đầu y=356. Hàng tiêu đề nằm trên cả Loại hàng/Hình thức (y=193+).

## AC-2 — nút chạy như cũ (E2E)
- Thêm mới: bấm Lưu form trống ⇒ toast «Vui lòng nhập đầy đủ các trường bắt buộc.», không lưu; bấm Đặt lại chạy được.
- Xem 38178 và 37395: bấm Xem văn bản ⇒ mở hộp thoại xem văn bản (1 `.p-dialog`).
- Không bấm Lưu trên bản ghi có sẵn để khỏi ghi đè dữ liệu DEV.
- Màn không nhúng `/document-dynamic/menu/NHAP_HANG_QT/37395?docCode=QDNH&mode=view`: không có header ngoài (0), `h1` nằm trong workspace, nút «Xem văn bản» vẫn trong khối sticky ⇒ không đổi.

## Lưu ý
- Khoảng trắng ~100px giữa thanh 4 ô và mục «Đơn vị thực hiện» ở Thêm mới: do p-6 + gap-6 của thẻ form với các phần tử rỗng (sign-chain, cancel-user-history…) — có sẵn từ trước, trước đây nằm dưới header. Không sửa vì ngoài phạm vi; có thể giảm nếu lead muốn.
- Header ở vị trí mới không còn sticky khi cuộn (trước đây dính trong thẻ form); chưa kiểm khi cuộn dài.