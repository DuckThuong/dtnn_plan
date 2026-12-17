# T-313 [D39] + [D40] — Tổng hợp bằng chứng (15/12/2026, vòng 1)

Code: BE `2cc81307c` [D39]; FE `3a40ade5` [D39], `792d652e` [D40]. Chưa push/merge.
Môi trường E2E: BE config-engine local :8104 (HEAD `6c51d02bb`, có `2cc81307c`), FE local :4400 (`ng serve dtnn` + `e2e/proxy.e2e.json`), DB DEV, SSO Keycloak thật với tài khoản biến `DTNN_ADMIN_USER`. Không ghi mật khẩu/token ra tệp.

## A. E2E — chi tiết: `e2e/e2e-ket-qua.md`

| # | Yêu cầu | Kết quả | Ảnh | Đánh giá |
|---|---|---|---|---|
| 1 | Lọc Loại văn bản rồi lọc thêm Trạng thái thực hiện | Chưa lọc: 5755 → Loại văn bản = "Quyết định giao chỉ tiêu kế hoạch nhập hàng": **166** → + Trạng thái = Chưa thực hiện: **61** | `e2e/anh/b1a-*.png`, `b1b-*.png`, `b1c-*.png` | ĐẠT |
| 1' | Đối chiếu SELECT | ① chưa áp quyền: 172 (50 chưa ban hành, 3 nguồn KE_HOACH) — trưởng nhóm tự chạy lại, khớp; ② áp luật phân quyền 107 `NH_READ_DOC_HEADER` (ownUnit) = **166 = UI**. 6 dòng chênh do phân quyền dữ liệu. 1c: 49 chưa ban hành khớp SQL; 12 dòng Đã duyệt có trạng thái tính từ cây tiến trình, không đối chiếu được bằng SQL | — | ĐẠT (1c đối chiếu một phần) |
| 2 | Đặt lại xoá cả 2 bộ lọc | Gọi search với `{"filter":{}}` → 5755; cả 2 ô về "Tất cả" | `e2e/anh/b2-dat-lai.png` | ĐẠT |
| 3 | Dòng ke-hoach có Tải file, tải thật | Dòng `TEST-NHKH-LT-01/QĐ-CDTNN`: nút Xem + Tải file hiện trực tiếp; tải được `TEST-NHKH-LT-01_QĐ-CDTNN.pdf` 57.770 byte, đầu `%PDF-` | `e2e/anh/b3-*.png`, `e2e/download/` | ĐẠT |
| 4 | Cột Thao tác ghim phải | `p-datatable-frozen-column cdtnn-frozen-right`, `position: sticky; right: 52px` (52px là cột bật/tắt cột ghim `right: 0`); cuộn ngang 0→1067→2134, mép phải giữ 1332/1332/1331 px | `e2e/anh/b4a/b4b/b4c-thao-tac-*.png` | ĐẠT |

## B. Kiểm tra — log trong `checks/`

| Mục | Lệnh | Kết quả | Log | Đánh giá |
|---|---|---|---|---|
| BE full test | `gradlew :config-engine-service:test` (không `--tests`), xong 15:24 | XML: 436 tệp, **3319 test, 0 failure, 0 error, 69 skipped**; DocumentManagement*: 59 test, 0 lỗi (ServiceImplTest 16, SpecificationIT 14, AccessTest 11, MapperTest 14, SourcePolicyTest 3, ExcelWriterTest 1) | `gradle-test.log`, `gradle-test-xml-summary.txt` | ĐẠT |
| FE tsc | `tsc --noEmit` app + spec | EXIT=0 cả 2 | `fe-tsc.log` | ĐẠT |
| Karma document-management | `ng test dtnn --include …document-management…` | **75/75 SUCCESS** | `fe-karma-dm.log` | ĐẠT |
| Karma full | `ng test dtnn --watch=false --browsers=ChromeHeadless` | **7225 SUCCESS, 3 FAILED** / 7228 | `fe-karma-full.log` | 3 lỗi NGOÀI phạm vi D39/D40 (xem dưới) |
| biome | `biome lint --log-level=error` (cổng `lint` của repo) trên 5 tệp .ts đổi | EXIT=0, 0 lỗi. `biome check` (format) báo lỗi như nhau ở bản cha `792d652e^` và HEAD → lệch định dạng có sẵn (CRLF), không do commit sinh ra. `.html` bị biome.json bỏ qua | `fe-biome.log`, `fe-biome-diff.log` | ĐẠT (0 lỗi mới) |
| Sonar tĩnh `2cc81307c` (Java, dòng thêm) | rà thủ công theo rule Sonar Way (không có server Sonar) | 5 tệp, +137 dòng: **Blocker 0, Critical 0, Major 0, Minor 0**; lọc mới dùng Criteria API (bind), giữ `scope`/`ownUnitScoped` | `sonar-static-2cc81307c.md` | ĐẠT |

### 3 lỗi Karma full (ngoài phạm vi)
- `ProcessContextFacade — ngữ cảnh theo mã menu (AP_DOMAIN)` × 2 (`features/document-dynamic/process-context.facade.spec.ts:176`)
- `DynamicParamFieldComponent — dropdown dạng lưới … cây kho … WH_LEVEL` (`features/report/report-viewer/...`)
- Hai commit D39/D40 không đụng tệp nào trong `document-dynamic` / `report-viewer` (`git show --name-only`). Lần sửa gần nhất của `process-context.facade.ts` là `24887a2a` (14/12, commit của người khác, có trước D40).
- [Inference] Có thể lỗi đã có từ trước D39/D40. CHƯA CHẠY lại 2 spec này trên commit cha để xác nhận.

## Rủi ro ghi nhận (không chặn)
- Lọc Trạng thái thực hiện: `findAll(candidatesSpec)` không phân trang rồi `idIn` (chia IN 900) — với tập ứng viên lớn có thể tốn bộ nhớ hoặc chạm giới hạn số tham số bind. [Unverified] chưa đo.
- UI không lọc 5755, SQL ② không lọc 5824 (chênh 69) — [Inference] do phạm vi chiều Xuất trong `DocumentManagementAccess#visibleSpecification`, chưa dựng lại bằng SQL; không ảnh hưởng ca 1b (chỉ toàn văn bản Nhập).
