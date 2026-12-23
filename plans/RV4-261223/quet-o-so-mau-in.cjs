const fs=require('fs');const zlib=require('zlib');const path=require('path');
function readZip(buf){const eocd=buf.lastIndexOf(Buffer.from([0x50,0x4b,0x05,0x06]));const count=buf.readUInt16LE(eocd+10);let p=buf.readUInt32LE(eocd+16);const out={};
 for(let i=0;i<count;i++){const method=buf.readUInt16LE(p+10);const csize=buf.readUInt32LE(p+20);const nlen=buf.readUInt16LE(p+28),xlen=buf.readUInt16LE(p+30),clen=buf.readUInt16LE(p+32);const off=buf.readUInt32LE(p+42);
 const name=buf.slice(p+46,p+46+nlen).toString('utf8');const lnl=buf.readUInt16LE(off+26),lxl=buf.readUInt16LE(off+28);const raw=buf.slice(off+30+lnl+lxl,off+30+lnl+lxl+csize);
 out[name]=method===0?raw:zlib.inflateRawSync(raw);p+=46+nlen+xlen+clen;}return out;}
const NUM=/(AMOUNT|PRICE|QTY|QUANTITY|TOTAL|SUM|WEIGHT|_TON|TON_|SL_|DON_GIA|CONG_|KIEM_KE|MONEY|VALUE)/;
const SKIP=/(WORDS|TEXT|_NAME|NOTE|_NO$|DATE|UOM|CODE|PKG|UNIT$|_ID$|SHORT|HEAD)/;
function maxDigits(usable,pt){let n=0;for(let k=1;k<=20;k++){const w=k*pt*10+Math.floor((k-1)/3)*pt*5;if(w<=usable)n=k;else break;}return n;}
// tách bảng: thay bảng lồng bằng mốc để xử lý riêng
function tablesOf(d){const res=[];const stack=[];const re=/<w:tbl>|<\/w:tbl>/g;let m;while((m=re.exec(d))){if(m[0]==='<w:tbl>')stack.push(m.index);else{const s=stack.pop();res.push(d.slice(s,m.index+8));}}
 return res.map(t=>{let depth=0,out='',i=0;const r=/<w:tbl>|<\/w:tbl>/g;let x,last=0;while((x=r.exec(t))){if(x[0]==='<w:tbl>'){if(depth===1)out+=t.slice(last,x.index);depth++;if(depth===1)last=x.index;}else{depth--;if(depth===1)last=x.index+8;}if(depth===1&&x[0]==='<w:tbl>'&&x.index===0)last=0;}
 // đơn giản: gỡ nội dung bảng con
 let s=t.slice(7);let o='<w:tbl>';let dd=0;const r2=/<w:tbl>|<\/w:tbl>/g;let y,l=0;while((y=r2.exec(s))){if(y[0]==='<w:tbl>'){if(dd===0)o+=s.slice(l,y.index);dd++;}else{if(dd===0){o+=s.slice(l,y.index+8);l=y.index+8;break;}dd--;if(dd===0)l=y.index+8;}}
 return o;});}
for(const f of process.argv.slice(2)){
 const z=readZip(fs.readFileSync(f));const d=z['word/document.xml'].toString('utf8');const st=(z['word/styles.xml']||Buffer.from('')).toString('utf8');
 const defSz=+((st.match(/<w:docDefaults>[\s\S]*?<w:sz w:val="(\d+)"/)||[])[1]||24);
 const seen=new Set();
 for(const t of tablesOf(d)){
  const tp=(t.match(/<w:tblPr>[\s\S]*?<\/w:tblPr>/)||[''])[0];
  const layout=/<w:tblLayout w:type="fixed"/.test(tp)?'fixed':'auto';
  const tl=+((tp.match(/<w:tblCellMar>[\s\S]*?<w:(?:left|start) w:w="(\d+)"/)||[])[1]??108), tr=+((tp.match(/<w:tblCellMar>[\s\S]*?<w:(?:right|end) w:w="(\d+)"/)||[])[1]??108);
  const grid=[...((t.match(/<w:tblGrid>[\s\S]*?<\/w:tblGrid>/)||[''])[0]).matchAll(/<w:gridCol w:w="(\d+)"/g)].map(x=>+x[1]);
  for(const row of t.split(/(?=<w:tr[ >])/).slice(1)){
   let col=+((row.match(/<w:gridBefore w:val="(\d+)"/)||[])[1]||0);
   for(const c0 of row.split(/(?=<w:tc>)/).slice(1)){const c=c0.split('</w:tc>')[0];
    const span=+((c.match(/<w:gridSpan w:val="(\d+)"/)||[])[1]||1);
    const tcw=c.match(/<w:tcW w:w="(\d+)" w:type="dxa"/);
    const w=tcw?+tcw[1]:grid.slice(col,col+span).reduce((a,b)=>a+b,0);col+=span;
    const txt=c.replace(/<[^>]+>/g,'').trim();const ph=txt.match(/^\$\{([A-Z0-9_]+)\}$/);if(!ph)continue;const key=ph[1];
    if(!NUM.test(key)||SKIP.test(key))continue;
    const ml=+((c.match(/<w:tcMar>[\s\S]*?<w:(?:left|start) w:w="(\d+)"/)||[])[1]??tl), mr=+((c.match(/<w:tcMar>[\s\S]*?<w:(?:right|end) w:w="(\d+)"/)||[])[1]??tr);
    const sz=+((c.match(/<w:sz w:val="(\d+)"/)||[])[1]||defSz);const pt=sz/2;
    const id=key+w;if(seen.has(id))continue;seen.add(id);
    console.log([path.basename(f,'.docx'),key,w,ml+mr,pt,layout,maxDigits(w-ml-mr,pt)].join('\t'));
 }}}}
