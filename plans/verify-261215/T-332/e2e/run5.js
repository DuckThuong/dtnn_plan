const fs=require('fs');const L=require('../../T-308/e2e/lib.js');
const out=__dirname+'/';
(async()=>{
 const t=await L.getToken('DTNN_ADMIN');const base='http://localhost:8103/api';
 const raw=fs.readFileSync(out+'stockcard-2919-detail.json','utf8').replace(/^HTTP \d+\s*/,'');
 const dto=JSON.parse(raw).data;
 dto.signSubmitMode='INTERNAL';
 const r=await fetch(base+'/stock-card/preview',{method:'POST',headers:{Authorization:'Bearer '+t,'Content-Type':'application/json'},body:JSON.stringify(dto)});
 const b=Buffer.from(await r.arrayBuffer());
 fs.writeFileSync(out+'stockcard-2919-preview.pdf',b);console.log(r.status,r.headers.get('content-type'),b.length);
 if(r.status!=200)console.log(b.toString('utf8').slice(0,500));
})().catch(e=>{console.error(e.message);process.exit(1)});
