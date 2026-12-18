const o=require('C:/Users/thuongtd6/.claude/mcp/oracle-mcp/node_modules/oracledb');o.fetchAsString=[o.CLOB];
const fs=require('fs'),path=require('path');const {old,NEW}=require('./cau-moi.cjs');
(async()=>{const e=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../../../.mcp.json'),'utf8')).mcpServers.oracle.env;
if(!e.ORACLE_CONNECT.includes('10.15.24.105'))throw new Error('không phải DEV');
const c=await o.getConnection({user:e.ORACLE_USER,password:e.ORACLE_PASSWORD,connectString:e.ORACLE_CONNECT});
try{await c.execute('SET TRANSACTION READ ONLY');for(const id of Object.keys(NEW)){const r=(await c.execute('SELECT SOURCE_REF S FROM DOC_TYPE_FIELD WHERE DOC_TYPE_FIELD_ID=:i',{i:+id})).rows[0][0];console.log(id,r.trim()===old(id)?'KHỚP-CŨ':r.trim()===NEW[id]()?'ĐÃ-MỚI':'KHÁC');}}finally{await c.close();}})().catch(x=>{console.error(x.message);process.exit(1)});
