const { call } = require('C:/Users/thuongtd6/Desktop/FPT/DTNN/tools/dev-sql-runner/dev-api.js');
const fs = require('fs');
const DIR = process.argv[2];
const KEYS = ['NHAP_LTM_KHAC','NHAP_LTM_CLKK_DK','NHAP_LTM_DTHAU','NHAP_LTM_TTIEP','NHAP_LTM_CLKK_CUC'];
(async () => {
  for (const k of KEYS) {
    const d = JSON.parse(fs.readFileSync(`${DIR}/${k}.dev-truoc.json`, 'utf8'));
    const xml = d.bpmnXml;
    const re = /<userTask id="BBGN_k2"[\s\S]*?<\/userTask>/g;
    const blocks = xml.match(re) || [];
    if (blocks.length !== 1) { console.log(k, 'BO QUA: so khoi BBGN_k2 =', blocks.length); continue; }
    const b = blocks[0];
    if (!b.includes('value="PRESERV_TECH"') || !b.includes('DELIVERER_WAREHOUSE_ID')) { console.log(k, 'BO QUA: khoi khong dung mau'); continue; }
    const nb = b.replace('name="signRole" value="PRESERV_TECH"', 'name="signRole" value="DELIVERER"')
                .replace(/\s*<flowable:property name="orgField" value="DELIVERER_WAREHOUSE_ID" \/>/, '');
    const nx = xml.replace(b, nb);
    const delta = nx.length - xml.length;
    fs.writeFileSync(`${DIR}/${k}.dev-sau.bpmn`, nx);
    const up = await call('PUT', '/category/api/wf-draft/update', { processKey: k, name: d.name, description: d.description || '', bpmnXml: nx });
    if (up.status >= 300) { console.log(k, 'UPDATE loi', up.status, up.text.slice(0, 300)); continue; }
    const dep = await call('POST', '/category/api/wf-draft/deploy', { processKey: k, originalKey: k });
    console.log(k, 'delta', delta, '| update', up.status, '| deploy', dep.status, dep.text.slice(0, 200).replace(/\s+/g, ' '));
  }
})().catch(e => { console.error('LOI', e.message); process.exit(1); });
