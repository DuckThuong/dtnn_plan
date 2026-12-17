'use strict';
/* Tải (GET, chỉ đọc) ảnh đính kèm Jira. Không in mật khẩu. node jira-att.js <url> <out> */
const fs = require('fs');
function envUser(name) {
  let v = process.env[name];
  if (!v) v = require('child_process').execFileSync('powershell.exe', ['-NoProfile', '-Command', `[Environment]::GetEnvironmentVariable('${name}','User')`], { encoding: 'utf8' }).trim();
  return v;
}
(async () => {
  const auth = Buffer.from(envUser('JIRA_USER') + ':' + envUser('JIRA_PASS')).toString('base64');
  const r = await fetch(process.argv[2], { headers: { Authorization: 'Basic ' + auth } });
  fs.writeFileSync(process.argv[3], Buffer.from(await r.arrayBuffer()));
  console.log(r.status, r.headers.get('content-type'));
})();
