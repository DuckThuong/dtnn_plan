const fs=require('fs');const L=require('../../T-308/e2e/lib.js');
const out=__dirname+'/';
(async()=>{
 const t=await L.getToken('DTNN_ADMIN');const base='http://localhost:8103/api';
 const d=await L.call(t,'GET','/stock-card/2919',undefined,base);
 fs.writeFileSync(out+'stockcard-2919-detail.json',`HTTP ${d.status}\n`+d.text.slice(0,60000));console.log('detail',d.status);
 const r=await fetch(base+'/stock-card/2919/render',{headers:{Authorization:'Bearer '+t}});
 const b=Buffer.from(await r.arrayBuffer());
 fs.writeFileSync(out+'stockcard-2919-render.pdf',b);console.log('render',r.status,r.headers.get('content-type'),b.length);
})().catch(e=>{console.error(e.message);process.exit(1)});
