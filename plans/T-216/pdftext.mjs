import fs from 'node:fs';
(async()=>{
  const pdfjs = await import('file:///C:/Users/thuongtd6/Desktop/FPT/DTNN/code/fe-angular/node_modules/pdfjs-dist/legacy/build/pdf.mjs');
  const data = new Uint8Array(fs.readFileSync(process.argv[2]));
  const doc = await pdfjs.getDocument({data}).promise;
  let out='';
  for(let i=1;i<=doc.numPages;i++){ const p=await doc.getPage(i); const t=await p.getTextContent(); out+= '--- trang '+i+'\n'+t.items.map(x=>x.str+(x.hasEOL?'\n':' ')).join('')+'\n'; }
  console.log(out);
})().catch(e=>console.error('LOI',e.message));

