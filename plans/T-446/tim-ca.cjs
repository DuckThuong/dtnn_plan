const fs=require('fs');const path=require('path');
const o=require('C:/Users/thuongtd6/.claude/mcp/oracle-mcp/node_modules/oracledb');o.fetchAsString=[o.CLOB];
const ROOT=path.dirname(path.dirname(__dirname));
(async()=>{const e=JSON.parse(fs.readFileSync(path.join(ROOT,'.mcp.json'),'utf8')).mcpServers.oracle.env;
if(!e.ORACLE_CONNECT.includes('10.15.24.105'))throw new Error('khong phai DEV');
const c=await o.getConnection({user:e.ORACLE_USER,password:e.ORACLE_PASSWORD,connectString:e.ORACLE_CONNECT});
try{await c.execute('SET TRANSACTION READ ONLY');
const r=await c.execute(`SELECT h.DOC_HEADER_ID ID,h.DOC_TYPE_CODE T,h.DOC_NO,h.METHOD,h.BRANCH_KEY,h.CREATED_BY,h.STATUS,(SELECT MAX(TO_CHAR(a.VALUE)) FROM DOC_ATTR a WHERE a.DOC_HEADER_ID=h.DOC_HEADER_ID AND a.FIELD_KEY='DECISION_NO') D FROM DOC_HEADER h WHERE h.DOC_NO LIKE '%315/QĐ%' OR h.DOC_NO LIKE '%245/QĐ%' OR h.DOC_NO LIKE '%1947%' OR h.DOC_NO LIKE '918/QĐ%' OR h.DOC_NO LIKE '103/QĐ%' ORDER BY 1`,{}, {outFormat:o.OUT_FORMAT_OBJECT,maxRows:100});
console.log(JSON.stringify(r.rows));}finally{await c.close();}})().catch(x=>{console.error(x.message);process.exit(1)});
