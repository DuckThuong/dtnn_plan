const fs=require('fs');
module.exports.mk = ({ ctx, auth }) => async (method, path, body) => {
  const r = await ctx.request.fetch('http://localhost:8104' + path.replace('/config-engine',''), { method, headers: { authorization: auth, 'content-type': 'application/json', 'X-Doc-Screen': 'DOCUMENT_MANAGEMENT' }, data: body });
  let j; try { j = JSON.parse((await r.body()).toString('utf8')); } catch { j = null; } return { status: r.status(), body: j };
};
