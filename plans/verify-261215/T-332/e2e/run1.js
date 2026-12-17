const fs=require('fs');const L=require('../../T-308/e2e/lib.js');
const out='C:/Users/thuongtd6/Desktop/FPT/DTNN/plans/verify-261215/T-332/e2e/';
(async()=>{
 const t=await L.getToken('DTNN_ADMIN');console.log(L.who(t));
 const base='http://localhost:8103/api';
 for(const id of [222,232]){
  const r=await L.call(t,'GET','/bin-card/'+id,undefined,base);
  fs.writeFileSync(out+'bincard-'+id+'-detail.json',`HTTP ${r.status}\n`+r.text.slice(0,60000));
  console.log(id,r.status,r.text.length);
 }
 const r2=await fetch(base+'/bin-card/222/render',{headers:{Authorization:'Bearer '+t}});
 const b=Buffer.from(await r2.arrayBuffer());
 fs.writeFileSync(out+'bincard-222-render.bin',b);console.log('render',r2.status,r2.headers.get('content-type'),b.length);
})().catch(e=>{console.error(e.message);process.exit(1)});
