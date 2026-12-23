// #8 D63-T03 (chỉ đọc): ô Điểm kho bên giao (DELIVERER_WAREHOUSE_ID) của BBGN / BBDC theo QĐ điều chuyển giữa các Chi cục — dòng
// Đi chỉ có Chi cục ⇒ ô chọn = mọi điểm kho của Chi cục đó. CASES=code|DECISION_NO;...
module.exports = async ({ api, log }) => {
  for (const c of (process.env.CASES || '').split(';').filter(Boolean)) {
    const [code, no] = c.split('|');
    const q = new URLSearchParams({ code, fieldKey: 'DELIVERER_WAREHOUSE_ID', 'p.DECISION_NO': no, 'p.DTNN_SEL_0': '' });
    const r = await api('GET', `/config-engine/api/business-minutes/field-options?${q}`);
    const list = r.body?.data ?? r.body; const rows = Array.isArray(list) ? list : (list?.options || list?.content || []);
    log(`OPT|${code}|${no}|status=${r.status}|n=${rows.length}|${rows.map((o) => `${o.value ?? o.VALUE}:${o.label ?? o.LABEL}`).join(' ; ')}${r.status === 200 ? '' : '|' + JSON.stringify(r.body).slice(0, 200)}`);
  }
};
