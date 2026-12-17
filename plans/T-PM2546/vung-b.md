# PM-2546 vùng B — bảng nguồn nhãn 'Gửi duyệt' / 'Lưu và gửi duyệt' (T-367)

| Nhóm | Tệp:dòng (đại diện) | Chuỗi | Loại | Đổi? | Lý do |
|---|---|---|---|---|---|
| Nút BKCH nhập / Lệnh xuất kho / QLVB (workspace) | document-dynamic/.../dynamic-document-workspace.component.ts:2201, 2206 | 'Gửi duyệt' / 'Lưu và gửi duyệt' (fallback `docMessage`) | NHÃN NÚT | CÓ → 'Gửi trình' / 'Lưu và gửi trình' | nhãn nút hardcode |
| Popup xác nhận (nút xác nhận) | dynamic-document-workspace.component.ts:1949 `btnConfirmLabel` | 'Gửi duyệt' | NHÃN NÚT (popup) | CÓ → 'Gửi trình' | nhãn nút |
| Popup xác nhận (tiêu đề) | dynamic-document-workspace.component.ts:1946 | 'Xác nhận gửi duyệt' | confirm | KHÔNG | câu confirm |
| Báo cáo lãnh đạo | document-dynamic/components/leadership-report/leadership-report.component.html:66 | label="Gửi duyệt" | NHÃN NÚT | CÓ → 'Gửi trình' | nhãn nút |
| Thẻ kho / Thẻ kiểm kê | storage/bin-card/constants/bin-card.const.ts:191; storage/stock-card/constants/stock-card.const.ts:229 | 'Lưu và gửi duyệt' | NHÃN NÚT | CÓ → 'Lưu và gửi trình' | nhãn nút |
| Câu hỏi xác nhận (vi.json) | documentList/qualityWorkflow… confirm.submit | 'Gửi duyệt chứng từ này?', 'Gửi quyết định này đi duyệt?' | câu hỏi xác nhận | KHÔNG | không phải nhãn nút |
| Toast thành công | bin-card.const.ts:192-193; stock-card.const.ts:230-232 | 'Đã gửi duyệt…', 'Đã lưu và gửi duyệt…' | thông báo | KHÔNG | thông báo |
| Khóa translate (vi.json) | reportViewer, importGoods, exportGoods, qualityMaintenance, qualityPreservationBook, qualityWorkflow, documentPrint, documentList.rowAction, documentManagement (submit / saveAndSubmit) | 'Gửi duyệt' / 'Lưu và gửi duyệt' | NHÃN NÚT qua translate key | CÓ → 15 khóa 'Gửi trình' / 'Lưu và gửi trình' (giữ LF như HEAD) | nhãn nút; theo REJECT 11:58 sửa tại vi.json |
| Chú thích code (JSDoc, //, <!-- -->) | hàng trăm chỗ trong document-dynamic, quality, storage, process-tree… | nhắc tên nút | chú thích | KHÔNG | không hiển thị |
| Mô tả / spec | *.spec.ts (describe/it), process-tree.dto.ts, import-tree*.ts | nhắc 'Gửi duyệt' | chú thích / mô tả test | KHÔNG | không hiển thị |
| Tên hàm / mã action | submit, saveAndSubmit, `noSignChain`… | — | mã | KHÔNG | không phải nhãn |
| diagram-validator.spec.ts:40 | node('StartEvent','s','Gửi duyệt') | dữ liệu test BPMN | dữ liệu test | KHÔNG | không phải nút |
| document-management | detail component | — | có thay đổi chưa commit của việc khác | CHƯA rà | nhãn đến từ vi.json (vùng A) |
| sim-sign, process-tree | — | grep không thấy nhãn nút hardcode | — | không có gì để đổi | chỉ có chú thích |

Spec thêm: `dynamic-document-workspace-pm2546-nhan-nut.spec.ts` (AC-2 PM-2546), `storage/storage-submit-label.spec.ts`.