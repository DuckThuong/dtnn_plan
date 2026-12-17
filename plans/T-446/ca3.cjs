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
const q=async(sql,b={})=>(await c.execute(sql,b,{outFormat:o.OUT_FORMAT_OBJECT,maxRows:0})).rows;
console.log(JSON.stringify(await q(`SELECT h.DOC_HEADER_ID ID,h.DOC_NO,h.METHOD,h.APPROVAL_STATUS S,h.BRANCH_KEY,(SELECT LISTAGG(g.GRID_KEY||':'||TO_CHAR(g.VALUE),',') WITHIN GROUP(ORDER BY g.ROW_NO) FROM DOC_GRID_ATTR g WHERE g.DOC_HEADER_ID=h.DOC_HEADER_ID AND g.FIELD_KEY='WAREHOUSE_ID') W FROM DOC_HEADER h WHERE h.DOC_TYPE_CODE='QDNH' AND (h.DOC_HEADER_ID=37142 OR h.BRANCH_KEY LIKE '37142:%' OR h.DOC_NO IN (SELECT TO_CHAR(VALUE) FROM DOC_ATTR WHERE DOC_HEADER_ID=37142 AND FIELD_KEY='DECISION_NO'))`)));
const cases=[
['Kho PNK 34103 315 giamsat_luong g1515',34103,{DECISION_NO:'315/QĐ-DTNN',CURRENT_USERNAME:'giamsat_luong',GOODS_ID:'1515',METHOD:'NHAP_DCNB'}],
['Kho LNK 32242 315 g1515',32242,{DECISION_NO:'315/QĐ-DTNN',CURRENT_USERNAME:'giamsat_luong',GOODS_ID:'1515',METHOD:'NHAP_DCNB'}],
['Kho PNK 34103 245(nhanh) admin g1515',34103,{DECISION_NO:'245/QĐ-CDTNNKV-I',CURRENT_USERNAME:'admin_dtnn',GOODS_ID:'1515',METHOD:'NHAP_DCNB'}],
['Kho PNK 34103 1947(goc) admin g1515',34103,{DECISION_NO:'QDNH/1947/2026/KV1',CURRENT_USERNAME:'admin_dtnn',GOODS_ID:'1515',METHOD:'NHAP_DCNB'}],
];for(const [n,id,p] of cases){const O=old(id),M=NEW[id]();console.log('## '+n);
try{console.log('  CU  ',await run(O,p));}catch(x){console.log('  CU  loi',x.message)}
try{console.log('  MOI ',await run(M,p));}catch(x){console.log('  MOI loi',x.message)}}
}finally{await c.close();}})().catch(x=>{console.error(x.message);process.exit(1)});

