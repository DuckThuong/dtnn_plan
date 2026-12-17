'use strict';
/* CHỈ ĐỌC: GET render bản Dự thảo BBKK (nhánh sinh lại từ mẫu) bằng tài khoản quản trị. Không ghi. */
const path = require('path');
const { open } = require('./pw');
const OUT = path.resolve(__dirname, '..');
const IDS = (process.argv[2] || '37593').split(',');
(async () => {
  const s = await open({ outDir: null });
  const res = [];
  try {
    for (const id of IDS) {
      for (const p of [`/config-engine/api/business-minutes/${id}/render?attachment=false&view=true`, `/config-engine/api/business-minutes/${id}/render-current-template`]) {
        const r = await s.apiGet(p);
        res.push({ url: p, status: r.status, ct: r.contentType, len: r.text.length, body: /pdf/.test(r.contentType || '') ? '[binary]' : r.text.slice(0, 800) });
      }
    }
  } catch (e) { res.push({ loi: e.message.split('\n')[0] }); }
  require('fs').writeFileSync(path.join(OUT, 'api-admin-render-du-thao.json'), JSON.stringify(res, null, 2), 'utf8');
  console.log(JSON.stringify(res));
  await s.browser.close();
})();
