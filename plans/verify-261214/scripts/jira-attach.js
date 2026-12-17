'use strict';
/* Tải đính kèm Jira (GET, chỉ đọc). node jira-attach.js <url> <tệp ra>. Không in mật khẩu. */
const fs = require('fs');
function envUser(name) {
  let v = process.env[name];
  if (!v) v = require('child_process').execFileSync('powershell.exe', ['-NoProfile', '-Command', `[Environment]::GetEnvironmentVariable('${name}','User')`], { encoding: 'utf8' }).trim();
  if (!v) throw new Error('thiếu ' + name);
  return v;
}
(async () => {
  const [url, out] = process.argv.slice(2);
  const auth = Buffer.from(envUser('JIRA_USER') + ':' + envUser('JIRA_PASS')).toString('base64');
  const r = await fetch(url, { headers: { Authorization: 'Basic ' + auth } });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  fs.writeFileSync(out, Buffer.from(await r.arrayBuffer()));
  console.log('OK', out, fs.statSync(out).size);
})().catch((e) => { console.error('LỖI', e.message); process.exit(1); });
