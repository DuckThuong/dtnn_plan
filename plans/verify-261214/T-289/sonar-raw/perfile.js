'use strict';
const fs = require('fs'); const path = require('path');
const { execFileSync } = require('child_process');
const [, , repoRoot, tdir] = process.argv;
const shas = fs.readFileSync(path.join(tdir, 'shas.txt'), 'utf8').split(/\r?\n/).map(s => s.trim().slice(0, 9)).filter(Boolean);
const scope = fs.readFileSync(path.join(tdir, 'scope.txt'), 'utf8').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
const subj = {};
for (const s of shas) subj[s] = execFileSync('git', ['-C', repoRoot, 'log', '-1', '--format=%s', s], { encoding: 'utf8' }).trim();
const task = s => { const m = /\[([^\]]+)\](?:\[([^\]]+)\])?/.exec(subj[s]); return m ? (m[2] ? m[1] + '+' + m[2] : m[1]) : '?'; };
const taskGroup = t => (t === 'V83-R03a' || t === 'D22' || t === 'V83-R03a+D22') ? 'V83-R03a+D22' : t;
const sev = { 'java:S1192': 'Critical', 'java:S6353': 'Minor', 'SQL-SINK': 'Major', 'java:S3358': 'Critical', 'java:S3776': 'Critical' };
const rows = JSON.parse(fs.readFileSync(path.join(tdir, 'filtered.json'), 'utf8')).filter(r => r.lo1);
const kind = f => /\/src\/test\//.test(f) ? 'test' : 'main';
const lines = [];
const perTask = {};
lines.push('| Tệp | main/test | Dòng thêm (còn ở HEAD) | Mã task | Issue trên dòng thêm | Kết luận |', '|---|---|---|---|---|---|');
for (const rel of scope) {
  const out = execFileSync('git', ['-C', repoRoot, 'blame', '--line-porcelain', 'HEAD', '--', rel], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
  const cnt = {};
  for (const l of out.split('\n')) { const m = /^([0-9a-f]{40}) \d+ \d+/.exec(l); if (m && shas.includes(m[1].slice(0, 9))) { const k = m[1].slice(0, 9); cnt[k] = (cnt[k] || 0) + 1; } }
  const total = Object.values(cnt).reduce((a, b) => a + b, 0);
  const tasks = [...new Set(Object.keys(cnt).map(k => taskGroup(task(k))))].join(', ');
  const fr = rows.filter(r => r.file === rel);
  fr.forEach(r => { const t = taskGroup(task(r.sha)); perTask[t] = perTask[t] || { Blocker: 0, Critical: 0, Major: 0, Minor: 0, raw: 0, ruleOut: 0 }; perTask[t].raw++; });
  const iss = fr.length ? fr.map(r => `${r.rule.replace('java:', '')}@${r.line} (${r.sha}, ${sev[r.rule] || '?'})`).join('; ') : '—';
  const kl = !fr.length ? 'Sạch' : fr.every(r => r.rule === 'SQL-SINK') ? 'Đã rà tay: hằng + bind, không vi phạm' : fr.some(r => r.rule === 'java:S1192') ? 'S1192 (test) — chờ quyết' : 'Xem ghi chú';
  lines.push(`| ${path.basename(rel)} | ${kind(rel)} | ${total} | ${tasks} | ${iss} | ${kl} |`);
}
console.log(lines.join('\n'));
fs.writeFileSync(path.join(tdir, 'perfile.md'), lines.join('\n'));
// tổng theo mã task: Critical = S1192; Minor = S6353; SQL-SINK Major ứng viên → sau rà tay loại
const sum = {};
for (const r of rows) {
  const t = taskGroup(task(r.sha)); sum[t] = sum[t] || { crit: 0, major_candidate: 0, minor_candidate: 0 };
  if (r.rule === 'java:S1192') sum[t].crit++; else if (r.rule === 'SQL-SINK') sum[t].major_candidate++; else if (r.rule === 'java:S6353') sum[t].minor_candidate++;
}
console.log(JSON.stringify(sum));
