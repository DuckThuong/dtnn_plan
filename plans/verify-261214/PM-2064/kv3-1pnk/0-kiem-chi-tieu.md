T-252 — kiểm chỉ tiêu trước khi dựng nhánh Vật tư KV3 (SELECT DEV 14/12 ~11:25, chưa ghi gì)

- 390/QĐ-CDTNN (37570, ĐCNB, giamsat_luong): 1 dòng ĐI 90070 → ĐẾN 90055 (CC-KV3), hàng 28, 5000.
- 12/QĐ-CC-KV3 (37673, QĐ ĐCNB Chi cục): INTERNAL_TRANSFER 5000, kho 90056.
- 15/QĐ-CC-KV3 (37675, QĐ giao NV): WH_ASSIGN DOC_QTY 5000 = DECISION_QTY 5000 ⇒ đã giao HẾT chỉ tiêu của 12 / 390.
- Gốc Cục khác có dòng cho KV3 (90055): 391 NHAP_KHAC LT, 389 ĐCNB LT, 385 ĐCNB MUOI, SYNC-011226 NHAP_DTHAU LT, 226/QĐ-CUC-TEST ĐCNB LT (KV3 là bên ĐI) ⇒ KHÔNG có gốc Vật tư nào còn chỉ tiêu cho KV3.
- AP_DOMAIN IMPORT_BRANCH_OPENING_KIND: NHAP_VT_DCNB / NHAP_VT_KHAC / NHAP_VT_DTHAU đều mở nhánh bằng "Quyết định giao nhiệm vụ nhập hàng cho các điểm kho" ⇒ cần gốc cấp Cục.
- Tài khoản cấp Cục phòng có: chỉ admin_dtnn. Người lập 390/391 là giamsat_luong — phòng không có mật khẩu.
Kết luận: chạm điều kiện dừng AC-5 ⇒ báo anh.
