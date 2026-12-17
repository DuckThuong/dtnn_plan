'use strict';
const fs = require('fs'); const path = require('path');
const { execFileSync } = require('child_process');
const [, , repoRoot, tdir] = process.argv;
const shas = fs.readFileSync(path.join(tdir, 'shas.txt'), 'utf8').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
const scope = fs.readFileSync(path.join(tdir, 'scope.txt'), 'utf8').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
const subj = {};
for (const s of shas) subj[s.slice(0, 9)] = execFileSync('git', ['-C', repoRoot, 'log', '-1', '--format=%s', s], { encoding: 'utf8' }).trim();
// dòng thêm (theo diff gốc của commit, Java) và dòng còn sống ở HEAD
const added = {}, alive = {}, filesBy = {};
for (const s of shas) {
  const k = s.slice(0, 9); added[k] = 0; alive[k] = 0; filesBy[k] = new Set();
  const d = execFileSync('git', ['-C', repoRoot, 'show', '--numstat', '--format=', s], { encoding: 'utf8' }).split('\n');
  for (const l of d) { const m = /^(\d+)\t(\d+)\t(.*\.java)$/.exec(l.trim()); if (m) { added[k] += +m[1]; filesBy[k].add(path.basename(m[3])); } }
}
for (const rel of scope) {
  const out = execFileSync('git', ['-C', repoRoot, 'blame', '--line-porcelain', 'HEAD', '--', rel], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
  for (const l of out.split('\n')) { const m = /^([0-9a-f]{40}) \d+ \d+/.exec(l); if (m && alive[m[1].slice(0, 9)] !== undefined) alive[m[1].slice(0, 9)]++; }
}
const rows = JSON.parse(fs.readFileSync(path.join(tdir, 'filtered.json'), 'utf8')).filter(r => r.lo1);
const task = s => { const m = /\[([^\]]+)\](?:\[([^\]]+)\])?/.exec(subj[s]); return m ? (m[2] ? m[1] + '+' + m[2] : m[1]) : '?'; };
for (const s of shas) {
  const k = s.slice(0, 9);
  const fr = rows.filter(r => r.sha === k);
  console.log([k, task(k), 'them=' + added[k], 'songHEAD=' + alive[k], 'files=' + filesBy[k].size, 'findings=' + fr.length, subj[k].slice(0, 70)].join(' | '));
}
