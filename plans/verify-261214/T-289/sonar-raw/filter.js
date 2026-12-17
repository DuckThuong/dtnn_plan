'use strict';
// Lọc kết quả scan.js/stmt.js theo dòng THÊM của các commit lô 1 (git blame tại HEAD). Chỉ đọc.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const [, , repoRoot, tdir] = process.argv;
const shas = new Set(fs.readFileSync(path.join(tdir, 'shas.txt'), 'utf8').split(/\r?\n/).map(s => s.trim().slice(0, 9)).filter(Boolean));
const scan = JSON.parse(fs.readFileSync(path.join(tdir, 'scan-raw.json'), 'utf8').replace(/^﻿/, ''));
const scope = fs.readFileSync(path.join(tdir, 'scope.txt'), 'utf8').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
const byBase = {}; scope.forEach(f => { (byBase[path.basename(f)] = byBase[path.basename(f)] || []).push(f); });
const bmCache = {};
function blame(rel) {
  if (bmCache[rel]) return bmCache[rel];
  const out = execFileSync('git', ['-C', repoRoot, 'blame', '--line-porcelain', 'HEAD', '--', rel], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
  const map = {}; let cur = null, commit = null;
  for (const l of out.split('\n')) {
    let mm;
    if ((mm = /^([0-9a-f]{40}) \d+ (\d+)/.exec(l))) { commit = mm[1]; cur = +mm[2]; }
    else if (l.startsWith('\t')) map[cur] = commit;
  }
  return (bmCache[rel] = map);
}
const inLo1 = (rel, line) => { const c = blame(rel)[line]; return c && shas.has(c.slice(0, 9)) ? c.slice(0, 9) : null; };
const rows = [];
for (const f of scan.files) for (const fi of f.findings) {
  const c = inLo1(fi.file, fi.line);
  rows.push({ src: 'scan', file: fi.file, line: fi.line, rule: fi.rule, detail: fi.detail, conf: fi.confidence, sha: c, lo1: !!c });
}
for (const l of fs.readFileSync(path.join(tdir, 'stmt-raw.txt'), 'utf8').split(/\r?\n/).filter(Boolean)) {
  const m = /^(\S+?):(\d+)\t(\S+)\t(.*)$/.exec(l); if (!m) continue;
  const cand = byBase[m[1]] || [];
  for (const rel of cand) { const c = inLo1(rel, +m[2]); rows.push({ src: 'stmt', file: rel, line: +m[2], rule: m[3], detail: m[4], conf: 'heuristic', sha: c, lo1: !!c }); }
}
fs.writeFileSync(path.join(tdir, 'filtered.json'), JSON.stringify(rows, null, 1));
const agg = (arr) => { const o = {}; arr.forEach(r => { o[r.rule] = (o[r.rule] || 0) + 1; }); return o; };
console.log('tong', rows.length, JSON.stringify(agg(rows)));
const mine = rows.filter(r => r.lo1);
console.log('tren dong them lo1', mine.length, JSON.stringify(agg(mine)));
let n = 0; const tot = {};
for (const f of scan.files) { const m = blame(f.file); let a = 0; for (const k in m) if (shas.has(m[k].slice(0, 9))) a++; tot[f.file] = a; n += a; }
console.log('dong lo1 con song tai HEAD', n);
fs.writeFileSync(path.join(tdir, 'added-lines.json'), JSON.stringify(tot, null, 1));
for (const r of mine) console.log([r.sha, path.basename(r.file), r.line, r.rule, r.detail].join(' | '));
