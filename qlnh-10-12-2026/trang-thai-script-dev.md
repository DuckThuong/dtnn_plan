# Theo dõi script / BPMN lên DEV (lô 10/12/2026)

Chạy bằng `tools/dev-sql-runner/` (run-dev-sql.js, deploy-dev-bpmn.js) sau khi @thuongtd6 đồng ý từng đợt. Nhật ký chi tiết + bản WF_DRAFT trước khi deploy: `tools/dev-sql-runner/logs/`.

| Đợt | Tệp | Mã | Việc | DEV | SIT |
|---|---|---|---|---|---|
| 1 | `update-nhap-hang-261210-bkch-nhan-nguoi-giao.sql` | `f7737a63bb5d` | T-143 | 10/12 ~14:45 COMMIT; kiểm DB đúng | Chưa |
| 1 | `update-nhap-hang-261210-pnk-dcnb-don-gia.sql` | `95adba7fd166` | T-135 | 10/12 ~14:45 COMMIT; kiểm DB đúng | Chưa |
| 2 | BPMN `NHAP_LTM_DTHAU` (plans/T-131-bpmn-gop) | `9a445361fb31` | T-128/T-164 | v55 → v56 (10/12 ~15:55) | Chưa |
| 2 | BPMN `NHAP_LTM_TTIEP` | `bfe5be60159f` | T-128/T-164 | v40 → v41 | Chưa |
| 2 | BPMN `NHAP_LTM_KHAC` | `61697cff56e5` | T-128/T-164 | v39 → v40 | Chưa |
| 2 | BPMN `NHAP_LTM_DCGCC` | `92dedd447a4e` | T-128/T-165 | v24 → v25 | Chưa |
| 2 | BPMN `NHAP_LTM_CLKK_DK` | `af6761a948d8` | T-128/T-165 | v47 → v48 | Chưa |
| 2 | BPMN `NHAP_LTM_CLKK_CUC` (chỉ BBGN) | `40f4ef4ccc08` | T-128/T-165 | v27 → v28 | Chưa |
| 2 | `update-nhap-hang-261210-bbgn-moi-luong.sql` | `f3c585d54d09` | T-129 | COMMIT; MOI_DOMAIN=7, MOI_VW=2, BAG/TITLE/QD/HD/NHAN=1 | Chưa |
| 3 | `update-nhap-hang-261210-clkk-mo-nhap-hang.sql` | `a1444dc40adb` | T-151 | COMMIT (IMPORT_GOODS_OPENING_KIND CLKK) | Chưa |
| 3 | `update-nhap-hang-261210-clkk-qd-kiem-ke-theo-bbkk.sql` | `71290882c3e0` | T-151 | COMMIT (IMPORT_BRANCH_RULE STARTED_BY_DOC_TYPE=BBKK) | Chưa |
| 3 | `update-nhap-hang-261210-clkk-qd-xu-ly.sql` (VIEW, `--allow-ddl`) | `6d542f0fedae` | T-153 | COMMIT; N_XLCL=45; 8 chứng từ DECISION_NO bản mới; nhãn/ngày ký 8 luật; PLAN_YEAR 4; CONTRACT_NO 7 | Chưa |
| 4 | `update-tra-cuu-bbgn-truoc-do-kin-261210.sql` | `1f260923a9e0` | T-154 | COMMIT 10/12 ~16:13; BBGN/BBGN_X FOOD_IMPORT:13, BBKTDK FOOD_IMPORT:14 | Chưa |
| — | refresh-cache | — | — | HTTP 200 (15:57) | — |
| 5 | Upload `BBGN-261210.docx` → `ims:category/doc-templates/mauin-bbgn-261210/bbgn-261210.docx` (dev-upload.js) | `17b3b2754e22` | T-173 | HTTP 200 (17:10), etag = MD5 tệp | Chưa |
| 5 | `update-nhap-hang-261210-bbgn-mau-in-261210.sql` (ROLLBACK `224b99d13491`) | `da8dffd53253` | T-173 | COMMIT; BBGN TEMPLATE_PATH = mauin-bbgn-261210, BAG_QTY_PH=1; refresh-cache 200 | Chưa |
| 5 | BPMN `NHAP_LTM_CLKK_DK` (plans/T-bpmn-treewhen-bbgn) | `ca43319cad60` | T-174 | v48 → v49 (~17:11), byte khớp 156015 | Chưa |
| 5 | BPMN `NHAP_LTM_CLKK_CUC` (BBGN + T-151 + treeWhen BBGN) | `2e320b082e22` | T-151/T-166/T-174 | v28 → v29 (~17:11), byte khớp 153809 | Chưa |

E2E local sau đợt 5 (17:13–17:20, chỉ đọc): `plan and other/qlnh-10-12-2026/e2e-mau-in-treewhen/BAO-CAO.md`.
- Nhánh kiểm kê chưa bắt đầu (mô phỏng): không còn BB giao nhận ⊕ / nhóm độ kín ⊕. Đã bắt đầu (thật): BB giao nhận nằm sau KNCL sau nhập, trước BB đối chiếu; độ kín chỉ có ở Gạo.
- Mẫu in: BE nạp `mauin-bbgn-261210/bbgn-261210.docx` (40010 byte). Điều chuyển nội bộ in Bên bàn giao = điểm kho, có Số bao. Vật tư in nhà cung cấp hoặc điểm kho theo luồng, cột Tên VTHH, không có Số bao. Lương thực đấu thầu: không có BBGN chưa ký để thử.
- Lệch docs còn lại: bảng LT·Muối in tiêu đề "Tên hàng", docs (`bien-ban-giao-nhan.md:120,176`) ghi "Tên hàng hóa". **Đã sửa ở đợt 6.**

| Đợt | Tệp | Mã | Việc | DEV | SIT |
|---|---|---|---|---|---|
| 6 | Upload `BBGN-261210b.docx` → `ims:category/doc-templates/mauin-bbgn-261210b/bbgn-261210b.docx` | `77d502ddf6bc` | tiêu đề "Tên hàng hóa" | HTTP 200 (17:28), etag = MD5 tệp | Chưa |
| 6 | `update-nhap-hang-261210-bbgn-mau-in-261210b.sql` (ROLLBACK `47dcb2066142`) | `71fcafbd56ce` | như trên | COMMIT; TEMPLATE_PATH = mauin-bbgn-261210b; refresh-cache 200. Bản in BBGN 13123 (LT): "Tên hàng hóa" + Số bao; 13095 (VT): "Tên VTHH" — ảnh `e2e-mau-in-treewhen/261210b/` | Chưa |

Còn lại:
- Code BE T-151 / FE T-152 chưa commit, chưa lên DEV ⇒ trên DEV: cờ ⊕ ở node QĐ xử lý, badge theo BBKK, ô Số QĐ theo METHOD chưa có hiệu lực (FE chưa gửi METHOD ⇒ ô Số QĐ giữ danh sách cũ).
- CUC thiếu BKPN; BKCH/BBDC không có chuỗi ký — chờ @thuongtd6 quyết.
