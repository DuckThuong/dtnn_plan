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
const cases=[
['PNK 34136 luong 315 kho 100016 (nguoi giamsat_luong)',34136,{DECISION_NO:'315/QĐ-DTNN',WAREHOUSE_ID:'100016',NH_SELECTED_LOCATION:'100016',CURRENT_USERNAME:'giamsat_luong',GOODS_ID:null,METHOD:'NHAP_DCNB'}],
['PNK 34136 luong 315 (khong loc kho)',34136,{DECISION_NO:'315/QĐ-DTNN',CURRENT_USERNAME:'giamsat_luong',METHOD:'NHAP_DCNB'}],
['LNK 32260 gia 245->1947',32260,{DECISION_NO:'QDNH/1947/2026/KV1',CURRENT_USERNAME:'admin_dtnn',METHOD:'NHAP_DCNB'}],
['LNK 32330 gia 245->1947',32330,{DECISION_NO:'QDNH/1947/2026/KV1',CURRENT_USERNAME:'admin_dtnn',METHOD:'NHAP_DCNB'}],
['PNK 34132 gia 245->1947',34132,{DECISION_NO:'QDNH/1947/2026/KV1',CURRENT_USERNAME:'admin_dtnn',METHOD:'NHAP_DCNB'}],
['PNK 34133 gia 245->1947',34133,{DECISION_NO:'QDNH/1947/2026/KV1',CURRENT_USERNAME:'admin_dtnn',METHOD:'NHAP_DCNB'}],
['PNK 34139 gia 245->1947',34139,{DECISION_NO:'QDNH/1947/2026/KV1',CURRENT_USERNAME:'admin_dtnn',METHOD:'NHAP_DCNB'}],
['BKCH 32693 918->103 goc',32693,{DECISION_NO:'103/QĐ-CUC-TEST',CURRENT_USERNAME:'thuong_test',METHOD:'NHAP_DCNB'}],
['BKCH 32693 918->103 so nhanh',32693,{DECISION_NO:'918/QĐ-CC-HN',CURRENT_USERNAME:'thuong_test',METHOD:'NHAP_DCNB'}],
['LNK 32242 kho theo 918/103 (thuong_test)',32242,{DECISION_NO:'103/QĐ-CUC-TEST',CURRENT_USERNAME:'thuong_test',METHOD:'NHAP_DCNB',GOODS_ID:'1515'}],
['LNK 32242 kho theo 918 nhanh',32242,{DECISION_NO:'918/QĐ-CC-HN',CURRENT_USERNAME:'thuong_test',METHOD:'NHAP_DCNB',GOODS_ID:'1515'}],
['LNK 32242 kho 315/QĐ-DTNN giamsat_luong',32242,{DECISION_NO:'315/QĐ-DTNN',CURRENT_USERNAME:'giamsat_luong',METHOD:'NHAP_DCNB'}],
];
for(const [n,id,p] of cases){const O=old(id),M=NEW[id]();console.log('## '+n);
try{console.log('  CU  ',await run(O,p));}catch(x){console.log('  CU  loi',x.message)}
try{console.log('  MOI ',await run(M,p));}catch(x){console.log('  MOI loi',x.message)}}
}finally{await c.close();}})().catch(x=>{console.error(x.message);process.exit(1)});
