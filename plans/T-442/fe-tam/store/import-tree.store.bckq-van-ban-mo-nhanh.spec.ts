import { IMPORT_DECISION_KIND_FIELD } from '../constants/import-tree.const';

/** Loại văn bản BE trả trong cây (DOC_EXECUTION_CONFIG import-tree.* — DEV 04/12). */
const IMPORT_ASSIGN_DECISION_KIND = 'Quyết định giao nhiệm vụ nhập hàng cho các điểm kho';
const IMPORT_STOCK_DECISION_KIND = 'Quyết định nhập kho';
import type { DecisionTree, ImportFlow, TreeAction } from '../dto/process-tree.dto';
import { ImportTreeStore } from './import-tree.store';

/**
 * R40 (0-thiet-ke-tong-quan.md:521, bao-cao-ket-qua.md:24): *Số QĐ cấp thực hiện* của Báo cáo kết quả (loại lập sau Kết thúc,
 * BE gửi `afterFinishDocTypes`) điền theo VĂN BẢN MỞ NHÁNH — kể cả khi nhánh có thêm QĐ giao NV. Chứng từ khác của nhánh giữ
 * nguyên số QĐ giao NV. Mã chứng từ chỉ là dữ liệu mẫu.
 */
const flow: ImportFlow = {
  labelByDocType: { QDNH: 'Quyết định nhập hàng' },
  branchDocType: 'QDNH',
  branchStepKey: 'grp_CHI_CUC',
  branchHeadOptional: false,
  block: [
    { type: 'doc', label: 'Phiếu nhập kho', stepKey: 'sp_PNK', docTypeCode: 'PNK', inspectionKind: null },
    { type: 'doc', label: 'Báo cáo kết quả', stepKey: 'sp_BCKQ', docTypeCode: 'BCKQ', inspectionKind: null, afterFinish: true },
  ],
};

const OPENING_NO = 'QD-DCNB-CC-01';
const ASSIGN_NO = 'QD-GNV-02';

const treeOf = (ended: boolean): DecisionTree => ({
  chain: [{ docHeaderId: 1, docNo: 'QD-CUC', docTypeCode: 'QDNH', executionStatus: 'DangThucHien', attrs: {} }],
  multiRecordDocTypes: [],
  afterFinishDocTypes: ['BCKQ'],
  assignDecisionKinds: [IMPORT_ASSIGN_DECISION_KIND],
  letterOpeningKinds: ['Công văn nhập hàng'],
  stockDecisionKinds: [IMPORT_STOCK_DECISION_KIND],
  branches: [
    {
      branchUnitId: 6,
      branchName: 'Chi cục A',
      started: true,
      ended,
      docs: [],
      decisions: [
        { docHeaderId: 2, docNo: OPENING_NO, docTypeCode: 'QDNH', executionStatus: 'DangThucHien', attrs: {}, branchOpening: true },
        {
          docHeaderId: 3,
          docNo: ASSIGN_NO,
          docTypeCode: 'QDNH',
          executionStatus: 'DangThucHien',
          attrs: { [IMPORT_DECISION_KIND_FIELD]: IMPORT_ASSIGN_DECISION_KIND },
          branchOpening: false,
        },
      ],
    },
  ],
});

/** Cây Điều chuyển nội bộ: BE gửi thêm số QĐ gốc cây và số nhánh đang giữ. */
const transferTreeOf = (ended: boolean, currentDecisionNo: string | null): DecisionTree => {
  const tree = treeOf(ended);
  return { ...tree, branches: tree.branches.map((b) => ({ ...b, rootDecisionNo: 'QD-CUC', currentDecisionNo })) };
};

const prefillOf = (action: TreeAction): Record<string, unknown> =>
  action.type === 'open' ? (action.target.prefill as Record<string, unknown>) : {};

describe('ImportTreeStore — Số QĐ điền sẵn: BCKQ theo văn bản mở nhánh (R40)', () => {
  const storeOf = (ended: boolean, tree = treeOf(ended)): ImportTreeStore => {
    const store = new ImportTreeStore();
    store.setDirection('import');
    store.init(null);
    store.setFlow(flow);
    store.applyTree(tree);
    return store;
  };
  const stepNode = (store: ImportTreeStore, stepKey: string) =>
    store.nodes().find((n) => n.id === 'chi-cuc-1')!.children.find((c) => c.stepKey === stepKey)!;

  it('Báo cáo kết quả (nhánh đã Kết thúc): DECISION_NO = số văn bản mở nhánh, không phải QĐ giao NV', () => {
    const store = storeOf(true);
    const action = store.add(stepNode(store, 'sp_BCKQ').id);
    expect(action.type).toBe('open');
    expect(prefillOf(action)['DECISION_NO']).toBe(OPENING_NO);
  });

  it('chứng từ khác của nhánh (nhánh đang thực hiện) vẫn lấy số QĐ giao NV', () => {
    const store = storeOf(false);
    const action = store.add(stepNode(store, 'sp_PNK').id);
    expect(action.type).toBe('open');
    expect(prefillOf(action)['DECISION_NO']).toBe(ASSIGN_NO);
  });

  // D56 — 0-thiet-ke-tong-quan.md §4.4.1: nhánh Điều chuyển nội bộ lấy Số QĐ theo gốc cây, không theo QĐ giao NV
  it('Điều chuyển nội bộ: chứng từ của nhánh lấy số QĐ gốc cây', () => {
    const store = storeOf(false, transferTreeOf(false, null));
    const action = store.add(stepNode(store, 'sp_PNK').id);
    expect(prefillOf(action)['DECISION_NO']).toBe('QD-CUC');
  });

  it('Điều chuyển nội bộ: nhánh đang có chứng từ gắn số QĐ của nhánh thì giữ số đó', () => {
    const store = storeOf(false, transferTreeOf(false, ASSIGN_NO));
    const action = store.add(stepNode(store, 'sp_PNK').id);
    expect(prefillOf(action)['DECISION_NO']).toBe(ASSIGN_NO);
  });

  it('Điều chuyển nội bộ: Báo cáo kết quả sau Kết thúc lấy số QĐ gốc cây, không lấy văn bản mở nhánh', () => {
    const store = storeOf(true, transferTreeOf(true, null));
    const action = store.add(stepNode(store, 'sp_BCKQ').id);
    expect(prefillOf(action)['DECISION_NO']).toBe('QD-CUC');
  });

  // md QLCL Tổng quan §5: hồ sơ QLCL theo QĐ nhập kho mới nhất, nhánh chưa có thì văn bản mở nhánh — không đổi theo gốc cây
  it('Điều chuyển nội bộ: hồ sơ QLCL vẫn lấy số văn bản mở nhánh', () => {
    const store = storeOf(false, transferTreeOf(false, null));
    store.setDocTypes([{ code: 'PNK', name: 'Phiếu', docGroup: 'QUALITY' } as never]);
    const action = store.add(stepNode(store, 'sp_PNK').id);
    expect(Object.values(prefillOf(action))).toContain(OPENING_NO);
    expect(Object.values(prefillOf(action))).not.toContain('QD-CUC');
  });
});