-- Du lieu nhanh 37570:90055 (QD 390/QD-CDTNN, Chi cuc KV3) dung de verify PM-2063/2064/2066 ngay 14/12 (chi SELECT)
select doc_header_id, doc_no, doc_type_code, approval_status, status, branch_key
  from doc_header where branch_key='37570:90055' or doc_header_id in (37570,37726,37785) order by doc_header_id;
-- Ket qua: 37784 NHVK/0146 -> PNK/0008 (37726, DaDuyet); 37786 NHVK/0147 -> PNK/0014 (37785, DaDuyet); 37741 NHVK/0136 status=0
-- NHVK co PNK Du thao (dung kiem PM-2066 nhanh PNK Du thao, tai khoan quan tri): 34062 NHVK/0043/2026/CCKVI -> PNK/2322 (34061, DuThao), nhanh 31865:6
