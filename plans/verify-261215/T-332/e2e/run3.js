const fs=require('fs');const L=require('../../T-308/e2e/lib.js');
(async()=>{
 const t=await L.getToken('DTNN_ADMIN');const base='http://localhost:8103/api';
 const p=await L.call(t,'GET','/bin-card/book-prices?warehouseId=250',undefined,base);
 fs.writeFileSync(__dirname+'/book-prices-250.json',`HTTP ${p.status}\n`+p.text);console.log(p.status,p.text.slice(0,400));
 const b=await L.call(t,'GET','/bin-card/book?warehouseId=250&unitPrice=8700&fromDate=2026-09-01&toDate=2026-12-15',undefined,base);
 fs.writeFileSync(__dirname+'/book-250-8700.json',`HTTP ${b.status}\n`+b.text);console.log(b.status,b.text.slice(0,1500));
})().catch(e=>{console.error(e.message);process.exit(1)});
