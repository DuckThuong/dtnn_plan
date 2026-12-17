const fs=require('fs');const L=require('../../T-308/e2e/lib.js');
const out=__dirname+'/';
(async()=>{
 const t=await L.getToken('DTNN_ADMIN');const base='http://localhost:8103/api';
 for(const w of [37,1003,40,1358]){
  const p=await L.call(t,'GET','/bin-card/book-prices?warehouseId='+w,undefined,base);
  fs.writeFileSync(out+'book-prices-'+w+'.json',`HTTP ${p.status}\n`+p.text);
  console.log(w,p.status,p.text.slice(0,300));
 }
})().catch(e=>{console.error(e.message);process.exit(1)});
