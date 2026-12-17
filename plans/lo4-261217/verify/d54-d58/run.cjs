// Nạp bi-mat.env vào process env (không in giá trị) rồi chạy harness dev.cjs.  node run.cjs <PREFIX_ENV_USER> <scenario.cjs>
const fs = require('fs'), cp = require('child_process');
const env = fs.readFileSync(String.raw`C:\Users\thuongtd6\AppData\Roaming\aat-runner\rooms\sq_zp4d4gppz48\phong\bi-mat.env`, 'utf8');
const m = {}; for (const l of env.split(/\r?\n/)) { const i = l.indexOf('='); if (i > 0 && !l.startsWith('#')) m[l.slice(0, i).trim()] = l.slice(i + 1).trim().replace(/^["']|["']$/g, ''); }
const [pfx, scen] = process.argv.slice(2);
const u = m[pfx + '_USER'], p = m[pfx + '_PASSWORD'] || m[pfx + '_PASS'];
if (!u || !p) { console.error('thiếu biến', pfx); process.exit(2); }
const r = cp.spawnSync('node', [String.raw`C:\Users\thuongtd6\AppData\Local\Temp\dtnn-jira\dev.cjs`, u, p, require('path').resolve(scen)], { stdio: 'inherit', env: process.env });
process.exit(r.status || 0);
