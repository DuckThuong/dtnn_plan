const p=require(process.env.LOCALAPPDATA+'/Temp/pdfx/node_modules/pdf-parse');const fs=require('fs');
(async()=>{for(const id of [38118,37877]){const f='plans/T-388/ac2-pdf/pnk-'+id;const r=await p(fs.readFileSync(f+'.pdf'));fs.writeFileSync(f+'.txt',r.text,'utf8');console.log('==',id,'pages',r.numpages);}})();
