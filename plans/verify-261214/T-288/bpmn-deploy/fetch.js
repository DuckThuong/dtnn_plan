const { call } = require('C:/Users/thuongtd6/Desktop/FPT/DTNN/tools/dev-sql-runner/dev-api.js');
const fs = require('fs');
const DIR = process.argv[2];
const KEYS = ['NHAP_LTM_KHAC','NHAP_LTM_CLKK_DK','NHAP_LTM_DTHAU','NHAP_LTM_TTIEP','NHAP_LTM_CLKK_CUC'];
(async () => {
  for (const k of KEYS) {
    const r = await call('GET', '/category/api/wf-draft/by-process-key?processKey=' + k);
    if (r.status !== 200) { console.log(k, 'HTTP', r.status, r.text.slice(0, 200)); continue; }
    const d = JSON.parse(r.text).data;
    fs.writeFileSync(`${DIR}/${k}.dev-truoc.json`, JSON.stringify(d, null, 1));
    const xml = d.bpmnXml || '';
    const i = xml.indexOf('BBGN_k2');
    console.log(k, 'keys:', Object.keys(d).join(','), '| len', xml.length, '| BBGN_k2 at', i);
    // in khoi quanh BBGN_k2
    const m = xml.match(/<[^<>]*id="[^"]*BBGN_k2[^"]*"[\s\S]{0,1500}?<\/bpmn:(userTask|subProcess|task)>/);
    if (m) console.log(m[0].replace(/\s+/g, ' ').slice(0, 900));
  }
})().catch(e => { console.error('LOI', e.message); process.exit(1); });
