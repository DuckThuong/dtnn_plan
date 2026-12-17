const fs=require('fs');
const sec=process.env.APPDATA+'/aat-runner/rooms/sq_zp4d4gppz48/phong/bi-mat.env';
const L=fs.readFileSync(sec,'utf8').split(/\r?\n/);const g=n=>{const p=n+'=';return L.find(l=>l.startsWith(p)).slice(p.length).trim();};
(async()=>{const r=await fetch('https://jira.fis.com.vn/secure/attachment/1226927/K+xem+dc+vb.png',{headers:{Authorization:'Basic '+Buffer.from(g('JIRA_USER')+':'+g('JIRA_PASS')).toString('base64')}});
console.log(r.status);fs.writeFileSync(process.argv[2],Buffer.from(await r.arrayBuffer()));})();
