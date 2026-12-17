# T-168 — Diff theo id: NHAP_LTM_CLKK_CUC DEV v28 → v29

- v28 (DEV, plans/T-131-bpmn-gop/NHAP_LTM_CLKK_CUC.bpmn): SHA256[:12] = **40f4ef4ccc08**. Đã đối chiếu DEV (oracle 10.15.24.105): ACT_RE_PROCDEF max version = 28, ACT_GE_BYTEARRAY NHAP_LTM_CLKK_CUC.bpmn20.xml (DEPLOYMENT_ID_ b181911c-f477-11f1-991c-0242ac140006) 151843 byte, SHA256[:12] = 40f4ef4ccc08 → khớp.
- v29 (plans/T-151-bpmn-cuc/NHAP_LTM_CLKK_CUC.bpmn): SHA256[:12] = **5dca297d92a7**
- Tệp repo (category-service/.../workflows/NHAP_LTM_CLKK_CUC.bpmn) sau khi ghi đè: SHA256[:12] = **5dca297d92a7** (byte-identical với v29: True). Trước khi ghi đè: 6535ff8e9d2d.
- Số id: v28 = 826, v29 = 826 (không thêm/bớt phần tử).

## Bảng diff theo id (chỉ phần khác v28)
| id | thuộc tính | v28 | v29 |
|---|---|---|---|
| grp_KHU_VUC | finishWhen | (không có) | STOCKTAKE_HAS_DIFFERENCE='false' OR (STOCKTAKE_HAS_DIFFERENCE='true' AND STOCKTAKE_HAS_SHORTAGE='false') OR (STOCKTAKE_HAS_DIFFERENCE='true' AND STOCKTAKE_RESOLUTION_APPROVED='true') |
| sp_BCKK_KCL | treeWhen | (không có) | STOCKTAKE_STOREHOUSE_NO_DIFFERENCE='true' OR STOCKTAKE_HAS_DIFFERENCE='false' |
| sp_BCKK_DXXL | treeWhen | (không có) | STOCKTAKE_STOREHOUSE_DIFFERENCE='true' OR STOCKTAKE_HAS_DIFFERENCE='true' |
| sp_LNK | treeWhen | (không có) | STOCKTAKE_HAS_DIFFERENCE='true' AND STOCKTAKE_RESOLUTION_APPROVED='true' |
| grp_KTCL_TRUOC | treeWhen | (không có) | STOCKTAKE_HAS_DIFFERENCE='true' AND STOCKTAKE_RESOLUTION_APPROVED='true' |
| sp_BKCH | treeWhen | (không có) | STOCKTAKE_HAS_DIFFERENCE='true' AND STOCKTAKE_RESOLUTION_APPROVED='true' |
| sp_PNK | treeWhen | (không có) | STOCKTAKE_HAS_DIFFERENCE='true' AND STOCKTAKE_RESOLUTION_APPROVED='true' |
| sp_BBNDK_CL | treeWhen | (không có) | STOCKTAKE_HAS_DIFFERENCE='true' AND STOCKTAKE_RESOLUTION_APPROVED='true' |
| sp_BBKTNK_CL | treeWhen | (không có) | STOCKTAKE_HAS_DIFFERENCE='true' AND STOCKTAKE_RESOLUTION_APPROVED='true' |
| grp_KTCL_SAU | treeWhen | (không có) | STOCKTAKE_HAS_DIFFERENCE='true' AND STOCKTAKE_RESOLUTION_APPROVED='true' |
| sp_BBDC | treeWhen | (không có) | STOCKTAKE_HAS_DIFFERENCE='true' AND STOCKTAKE_RESOLUTION_APPROVED='true' |
| sp_BBXNKL | treeWhen | (không có) | STOCKTAKE_HAS_DIFFERENCE='true' AND STOCKTAKE_RESOLUTION_APPROVED='true' |

## Kiểm tự động
So từng phần tử (bỏ phần tử con có id): 12 id khác v28 (grp_KHU_VUC, sp_BCKK_KCL, sp_BCKK_DXXL, sp_LNK, grp_KTCL_TRUOC, sp_BKCH, sp_PNK, sp_BBNDK_CL, sp_BBKTNK_CL, grp_KTCL_SAU, sp_BBDC, sp_BBXNKL); ở mỗi id, tập thuộc tính v28 ⊂ v29 và phần thêm chỉ là finishWhen/treeWhen (bad=0). Giá trị khớp repo 13/13 (sp_BCKQ treeWhen đã có sẵn ở v28, không đổi). Không id nào của repo có treeWhen mà thiếu ở v28. DI/BBGN giữ nguyên bản DEV; định dạng DEV (nháy ') giữ nguyên.