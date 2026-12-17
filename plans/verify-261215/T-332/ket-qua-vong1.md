# T-332 — kết quả vòng 1 (D37)

## Đã làm (BE, chưa commit — bị chặn, xem cuối)
- Gộp BinCardPrintRegressionD37bTest vào StocktakeDocsRegressionTest (giữ ca có kiểm SQL `latestApprovedCountQty` + mock StockCardDocumentService; thêm 2 ca: `K4_khongCoTheKiemKeThiKiemKeCuoiKyDeTrong`, `K4_thieuKhoaKhoNullThiKhongTruyVan`). Xoá file D37b. File UTF-8 không BOM, không còn ký tự lỗi mã hoá.
- Chạy `:inventory-service:test --tests *StocktakeDocsRegressionTest`: 11 test, 0 fail, 0 error (build/test-results xml 16:48).

## Mục 2 — BBGN gốc Công văn cấp Cục, cột "Thời hạn NH" (SQL DEV, chỉ đọc)
- DOC_HEADER theo DOC_TYPE_CODE: `BBGN` 232 bản, DEADLINE_DATE có giá trị = 0; `BBGN_X` (xuất) 862, có giá trị 849 (không thuộc phạm vi D37).
- BBGN ↔ gốc qua DOC_CROSS_REF: toàn bộ 222 BBGN có gốc `QDNH`, DEADLINE_DATE đều NULL.
- DOC_TYPE_CODE của DOC_HEADER không có loại "Công văn nhập hàng cấp Cục" riêng (chỉ QDNH 3986, QDNH_TTG 3, QDNH_BTC 1). **Chưa xác định được** BBGN nào gốc Công văn Cục → ca này CHƯA kết luận Khớp/Lệch.
- Cột FE `deadlineDate` đọc thẳng DOC_HEADER.DEADLINE_DATE (wf-column-set-seed.sql:152,222); BE không có chỗ code tính Thời hạn NH cho BBGN từ văn bản gốc (grep config-engine: chỉ lưu `DocHeaderServiceImpl:1155`) → chưa có điểm khoá bằng test BE/FE spec; cần E2E.
- Nghi lệch cần BA/SA xác nhận: 222/222 BBGN gốc QDNH đều trống, trong khi docs nói gốc QĐ giao chỉ tiêu phải lấy *Thời gian hoàn thành nhập kho*.

## Chưa làm
- AC-2 E2E (a)–(e): chưa chạy FE :4400 + BE local; chưa có bằng chứng ảnh/response.
