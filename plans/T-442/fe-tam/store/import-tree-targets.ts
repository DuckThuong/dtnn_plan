import { IMPORT_DECISION_FIELD, IMPORT_DECISION_KIND_FIELD } from '../constants/import-tree.const';
import type { TreeOpenTarget } from '../dto/process-tree.dto';
import { normalizeDocStatus } from '../process-tree.util';
import type { ImportNodeMeta } from './import-tree.types';
import { ImportTreeCore } from './import-tree-core';

/** Đích mở màn (`TreeOpenTarget`) của một node: ô điền sẵn, ô khoá, Số QĐ / Số HĐ của biên bản QLCL. */
export abstract class ImportTreeTargets extends ImportTreeCore {
  protected targetOf(nodeId: string, mode: 'view' | 'add'): TreeOpenTarget {
    const meta = this.model().meta.get(nodeId);
    const kind = mode === 'add' ? (meta?.inspectionKind ?? null) : null;
    // Số QĐ của nhánh điền sẵn, người dùng vẫn đổi được (0-thiet-ke-tong-quan.md §4.4.1); QĐ Chi cục khác BE chặn khi lưu.
    // Hồ sơ QLCL: QĐ nhập kho mới nhất, không có thì số văn bản mở nhánh (liên kết nhánh ↔ QLCL nay là mã nhánh B17). Báo cáo kết quả (loại lập sau Kết thúc,
    // BE gửi `afterFinishDocTypes`): *Số QĐ cấp thực hiện* theo văn bản mở nhánh, không theo QĐ giao NV (R40, vòng 18).
    // Nhập Điều chuyển nội bộ: mọi chứng từ trừ hồ sơ QLCL theo số QĐ gốc cây (§4.4.1 — BA chốt vòng 28, 79 R13, 89 R01).
    const decisionNo = mode === 'add' ? this.branchDecisionNo(meta) : null;
    const refs = this.qualityRefs(meta, mode, decisionNo);
    const beBranchKey = this.beBranchKeyOf(meta, mode);
    return {
      nodeId,
      stepKey: meta?.stepKey ?? '',
      label: meta?.label ?? '',
      recordId: mode === 'view' ? (meta?.recordId ?? null) : null,
      mode,
      docTypeCode: meta?.docTypeCode ?? null,
      prefill:
        mode === 'add'
          ? {
              ...meta?.prefill,
              ...(decisionNo ? { [refs.decisionField]: decisionNo } : {}),
              ...(refs.contractNo ? { [IMPORT_DECISION_FIELD.contractNo]: refs.contractNo } : {}),
              ...(kind !== null ? { [IMPORT_DECISION_FIELD.inspectionKind]: kind } : {}),
            }
          : {},
      lockedFields: this.lockedFieldsOf(meta, mode, kind !== null, decisionNo, refs),
      ...this.decisionFieldOf(meta, mode, decisionNo, refs.decisionField),
      ...this.contractWhitelistOf(meta, mode),
      ...(meta?.noSignChain ? { noSignChain: true } : {}),
      ...(beBranchKey ? { branchKey: beBranchKey } : {}),
      // Loại lập sau Kết thúc (Báo cáo kết quả): cả nhập lẫn xuất chỉ lập được khi nhánh đã Kết thúc (BA đã confirm cho chiều xuất)
      locked: !!meta?.viewOnly || this.isOverdue(meta?.branchKey) || (meta?.afterFinish
        ? !(meta.branchKey && this.state().ended[meta.branchKey])
        : !!(meta?.branchKey && this.state().ended[meta.branchKey])),
    };
  }

  /** Số QĐ điền sẵn khi lập mới từ node (giải thích ở {@link targetOf}). */
  protected branchDecisionNo(meta: ImportNodeMeta | undefined): string | null {
    const quality = this.isQualityDoc(meta?.docTypeCode);
    // Biên bản QLCL: QĐ nhập kho mới nhất của nhánh, nhánh chưa có thì văn bản mở nhánh (md QLCL Tổng quan §5 dòng 186, vòng 30 — PM-1833)
    const stockNo = quality ? this.latestStockDecisionNo(meta?.branchKey) : null;
    if (stockNo) {
      return stockNo;
    }
    if (!quality && meta?.transferNo) {
      return meta.transferNo;
    }
    const byOpening = quality || !!meta?.afterFinish;
    return (byOpening ? (meta?.openingNo ?? meta?.giaoNvSo) : meta?.giaoNvSo) ?? null;
  }

  /**
   * Số QĐ nhập kho Đã duyệt MỚI NHẤT của nhánh (loại `stockDecisionKinds` BE trả trong cây, còn hiệu lực) — trong QĐ của nhánh lẫn văn bản phụ
   * đầu nhánh; không có ⇒ null (dùng văn bản mở nhánh).
   */
  protected latestStockDecisionNo(branchKey: string | null | undefined): string | null {
    const branch = this.branchByKey(branchKey);
    if (!branch) {
      return null;
    }
    const stockKinds = this.tree()?.stockDecisionKinds ?? [];
    const stock = [...branch.decisions, ...(branch.supplementaryDecisions ?? [])]
      .filter((d) => !d.expired && stockKinds.includes(d.attrs?.[IMPORT_DECISION_KIND_FIELD] ?? ''))
      .filter((d) => normalizeDocStatus(d.approvalStatus) === 'DaDuyet' && !!d.docNo?.trim())
      .sort((a, b) => (a.docHeaderId ?? 0) - (b.docHeaderId ?? 0));
    return stock.at(-1)?.docNo?.trim() ?? null;
  }

  /** Lập mới (chiều nhập): mã nhánh BE của nhánh chứa node — trang chứa gửi kèm khi tạo (B17). */
  protected beBranchKeyOf(meta: ImportNodeMeta | undefined, mode: 'view' | 'add'): string | null {
    if (mode !== 'add' || this.direction() !== 'import') {
      return null;
    }
    return this.branchByKey(meta?.branchKey)?.branchKey?.trim() || null;
  }

  /**
   * Ô khoá khi mở từ cây: Loại kiểm tra của nhóm, Số HĐ / Số QĐ của biên bản QLCL, và Số QĐ của nhánh có mã nhánh lưu riêng
   * (BA chốt vòng 8 Q3 — lập mới khi có số; xem bản đã lưu luôn khoá, ô lưu rỗng thì workspace mở lại).
   */
  protected lockedFieldsOf(
    meta: ImportNodeMeta | undefined,
    mode: 'view' | 'add',
    withKind: boolean,
    decisionNo: string | null,
    quality: { locked: string[]; decisionField: string },
  ): string[] {
    const lockDecision = !!meta?.decisionLocked && (mode === 'view' || !!decisionNo);
    return [
      ...new Set([
        ...(withKind ? [IMPORT_DECISION_FIELD.inspectionKind] : []),
        ...quality.locked,
        ...(lockDecision ? [quality.decisionField] : []),
      ]),
    ];
  }

  /**
   * Biên bản / phiếu QLCL lập từ cây: Số HĐ + Số QĐ theo nhánh và KHOÁ (không chọn, không tìm). Chỉ khoá ô đã có số để điền
   * (không để ô khoá mà trống); xem bản đã lưu thì khoá cả hai, giữ số đã lưu (workspace mở khoá lại ô lưu rỗng).
   */
  protected qualityRefs(
    meta: ImportNodeMeta | undefined,
    mode: 'view' | 'add',
    decisionNo: string | null,
  ): { contractNo: string | null; locked: string[]; decisionField: string } {
    const { parentDecisionNo, contractNo: contractKey } = IMPORT_DECISION_FIELD;
    if (!this.isQualityDoc(meta?.docTypeCode)) {
      return { contractNo: null, locked: [], decisionField: parentDecisionNo };
    }
    // Cây điền Số QĐ vào ô mặc định; chứng từ có cờ QUALITY_POLICY.decisionField khác ô đó thì trang chứa đổi sang ô cấu hình
    // (`remapTreeDecisionField`) — cây không có cấu hình của chứng từ nên không khai ô riêng theo mã ở đây.
    const decisionField = parentDecisionNo;
    if (mode === 'view') {
      return { contractNo: null, locked: [decisionField, contractKey], decisionField };
    }
    const contractNo = this.branchContractNo(meta?.branchKey);
    return {
      contractNo,
      locked: [...(decisionNo ? [decisionField] : []), ...(contractNo ? [contractKey] : [])],
      decisionField,
    };
  }

  /**
   * Biên bản QLCL lập mới ở nhánh có từ 2 hợp đồng: Số HĐ không khoá, trống, chỉ chọn trong hợp đồng của nhánh (md QLCL Tổng quan §5,
   * PM-1830). Nhánh 1 hợp đồng đã tự điền + khoá ({@link qualityRefs}); 0 hợp đồng ⇒ giữ danh sách đầy đủ.
   */
  protected contractWhitelistOf(
    meta: ImportNodeMeta | undefined,
    mode: 'view' | 'add',
  ): { optionWhitelist?: Record<string, string[]> } {
    if (mode !== 'add' || !this.isQualityDoc(meta?.docTypeCode)) {
      return {};
    }
    const numbers = this.branchContractNos(meta?.branchKey);
    return numbers.length >= 2 ? { optionWhitelist: { [IMPORT_DECISION_FIELD.contractNo]: numbers } } : {};
  }

  /**
   * Biên bản QLCL: báo trang chứa ô mặc định cây đã điền (lập mới có Số QĐ) / khoá (xem) — trang chứa đổi sang ô của cờ
   * `QUALITY_POLICY.decisionField` khi đã nạp cấu hình. Chứng từ khác / lập mới không có số ⇒ không báo.
   */
  protected decisionFieldOf(
    meta: ImportNodeMeta | undefined,
    mode: 'view' | 'add',
    decisionNo: string | null,
    decisionField: string,
  ): { decisionField?: string } {
    return this.isQualityDoc(meta?.docTypeCode) && (mode === 'view' || !!decisionNo) ? { decisionField } : {};
  }
}
