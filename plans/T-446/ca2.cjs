const fs=require('fs');const path=require('path');
const o=require('C:/Users/thuongtd6/.claude/mcp/oracle-mcp/node_modules/oracledb');o.fetchAsString=[o.CLOB];
const {old,NEW}=require('./cau-moi.cjs');
const ROOT=path.dirname(path.dirname(__dirname));
(async()=>{const e=JSON.parse(fs.readFileSync(path.join(ROOT,'.mcp.json'),'utf8')).mcpServers.oracle.env;
if(!e.ORACLE_CONNECT.includes('10.15.24.105'))throw new Error('khong phai DEV');
const c=await o.getConnection({user:e.ORACLE_USER,password:e.ORACLE_PASSWORD,connectString:e.ORACLE_CONNECT});c.callTimeout=60000;
const run=async(sql,p)=>{const names=[...new Set([...sql.replace(/'(?:[^']|'')*'/g,"''").matchAll(/:([A-Z_][A-Z0-9_]*)/g)].map(m=>m[1]))];
const t=Date.now();const rows=(await c.execute(sql,Object.fromEntries(names.map(n=>[n,p[n]??null])),{outFormat:o.OUT_FORMAT_OBJECT,maxRows:0})).rows;
return `(${rows.length} dong, ${Date.now()-t}ms) `+rows.slice(0,25).map(r=>Object.values(r).join('~')).join(' | ').slice(0,700)};
try{await c.execute('SET TRANSACTION READ ONLY');
const gq=async(id)=>(await c.execute(`SELECT DISTINCT GRID_KEY,FIELD_KEY,TO_CHAR(VALUE) V FROM DOC_GRID_ATTR WHERE DOC_HEADER_ID=:i AND FIELD_KEY IN ('GOODS_ID','WAREHOUSE_ID','DOC_QTY','IMPORT_UNIT_PRICE') ORDER BY 1,2,3`,{i:id},{outFormat:o.OUT_FORMAT_OBJECT})).rows.map(r=>r.GRID_KEY+'.'+r.FIELD_KEY+'='+r.V).join(' ; ');
console.log('QD 315 grid:',await gq(37142));console.log('QD 245 grid:',await gq(12830));console.log('QD 1947 grid:',await gq(11243));
const cases=[];
for(const g of ['1515','1503','1502']){
cases.push(['PNK 34136 luong 315 g'+g+' kho 100016',34136,{DECISION_NO:'315/QĐ-DTNN',WAREHOUSE_ID:'100016',NH_SELECTED_LOCATION:'100016',CURRENT_USERNAME:'giamsat_luong',GOODS_ID:g,METHOD:'NHAP_DCNB'}]);
for(const id of [32260,32330,34132,34133,34139]) cases.push(['gia '+id+' 245->1947 g'+g,id,{DECISION_NO:'QDNH/1947/2026/KV1',CURRENT_USERNAME:'admin_dtnn',GOODS_ID:g,WAREHOUSE_ID:'16',NH_SELECTED_LOCATION:'16',METHOD:'NHAP_DCNB'}]);}for(const [n,id,p] of cases){const O=old(id),M=NEW[id]();console.log('## '+n);
try{console.log('  CU  ',await run(O,p));}catch(x){console.log('  CU  loi',x.message)}
try{console.log('  MOI ',await run(M,p));}catch(x){console.log('  MOI loi',x.message)}}
}finally{await c.close();}})().catch(x=>{console.error(x.message);process.exit(1)});

