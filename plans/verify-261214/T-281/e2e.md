# T-281 (V83-R01) — E2E local AC-1 — 15/12/2026 08:35–08:36

## Môi trường
- BE local `config-engine-service` tại HEAD `77dedb325` (gồm `0621ae6b3`), cổng **8124**
  (`gradlew :config-engine-service:bootRun --args=--server.port=8124`, log `bootrun-8124-r2.log`), DB DEV.
- Gọi bằng `plans/verify-261214/T-282/scripts/local-api.js` (`BE_PORT=8124`, tài khoản `DTNN_ADMIN`; không ghi token/mật khẩu).
- Không ghi DB (chỉ GET kiểm Kết thúc) → không có dữ liệu cần dọn, không cần `tao-moi.tsv`.

## Ca: chỉ tiêu theo WH_ASSIGN KHÁC dòng Đến của văn bản gốc (tra DB DEV)
| Chứng từ | Dữ liệu |
|---|---|
| Văn bản gốc `F1-261116-muoi-dcnb-CUC/QĐ-CDTKV1` (DOC_HEADER **18673**, QDNH, NHAP_DCNB, DaDuyet) | `TRANSFER_ALLOCATION` dòng 1: Chi cục 6, hàng 52 (Muối Iốt), UOM 5, **Đến = 100000** |
| QĐ giao NV `841/QĐ-CC-HN` (**20431**, QDNH, NHAP_DCNB, DaDuyet, căn cứ 18673) | `WH_ASSIGN` dòng 1: điểm kho 9 (thuộc Chi cục 6), hàng 52, `DECISION_QTY` 100000, **`DOC_QTY` = 100** |

## Kết quả sau sửa
| Lời gọi | Tệp | quota | imported | missing |
|---|---|---|---|---|
| `GET /business-minutes/20431/finish-execution/check` | `e2e-ac1-20431-sau.json` | **100** | 0 | 100 |
| `GET /business-minutes/18673/finish-execution/check?branchUnitId=6` | `e2e-ac1-18673-b6-sau.json` | **100** | 0 | 100 |

Cả hai đường (`shortfalls` của QĐ giao NV và `branchShortfalls` của nhánh trên văn bản gốc) trả chỉ tiêu = tổng `DOC_QTY` lưới
WH_ASSIGN của QĐ giao NV hiện hành (100), không phải dòng Đến của văn bản gốc (100000).

## So với trước sửa
Không dựng được BE bản trước sửa (hệ thống không cho tạo worktree; không đổi cây làm việc dùng chung). Giá trị đường cũ suy từ mã
`ea6cdb5e7` (cha của `0621ae6b3`): `shortfalls` = `quotaOf(parentDecisions(20431), 6)` → dòng Đến Chi cục 6 của 18673;
`branchShortfalls` = `quotaOf(newestVersionWithBranch(18673, 6))` → cùng dòng đó ⇒ **quota = 100000, missing = 100000**
(số liệu dòng Đến lấy từ truy vấn DB ở bảng trên). Sau sửa: **100**.
Ca cũ 29635/29732 (`e2e-ac1-29*.json`, 14/12) giữ lại làm ca đối chứng nhưng ở đó WH_ASSIGN = Đến = 5000 nên không phân biệt được nguồn.

## Ghi chú ngoài phạm vi
`18673?branchUnitId=6` còn trả `blockedReason` trỏ `727/QĐ-CC-HN` (18724, **DuThao**) — luật chặn Kết thúc trên văn bản mở nhánh
có sẵn, không thuộc T-281, không sửa.
