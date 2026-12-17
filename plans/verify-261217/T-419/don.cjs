module.exports = async ({ api, log }) => {
  const a = await api('DELETE', '/config-engine/api/business-minutes/delete/38234'); log('DEL 38234', a.status, JSON.stringify(a.body).slice(0, 200));
  const b = await api('DELETE', '/config-engine/api/documents/33707'); log('DEL doc 33707', b.status, JSON.stringify(b.body).slice(0, 200));
};
