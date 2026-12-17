// Chỉ đọc: GET signer-plan của BBXNKL có sẵn ở các hình thức khác để biết quy trình nào có bước ký.
module.exports = async ({ api, log }) => {
  for (const id of [38217, 36534, 36435, 36049, 38248]) {
    const r = await api('GET', `/config-engine/api/business-minutes/${id}/signer-plan`);
    const d = r.body && r.body.data;
    log(id, 'HTTP', r.status, 'steps', d && d.steps ? JSON.stringify(d.steps).slice(0, 300) : JSON.stringify(r.body).slice(0, 200), 'editors', d && d.editors ? d.editors.length : '-');
  }
};
