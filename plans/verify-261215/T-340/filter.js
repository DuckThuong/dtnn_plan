// Lọc finding scan.js/stmt.js theo DÒNG THÊM của commit lô 2 (git blame --line-porcelain trên HEAD).
// Dùng: node filter.js <repo> <scan-raw.json> <stmt.log> <outDir>
'use strict';
const fs = require('fs'), path = require('path');
const { execFileSync } = require('child_process');
const [, , repo, scanJson, stmtLog, outDir] = process.argv;
const MAP = {
  cd800c83f: 'D2', '9da8c717f': 'D26', '43c4f8682': 'D36', '2cc81307c': 'D39', b297930d7: 'D37 (CHƯA DUYỆT)',
};
const j = JSON.parse(fs.readFileSync(scanJson, 'utf8').replace(/^﻿/, ''));
const stmt = fs.readFileSync(stmtLog, 'utf8').replace(/^﻿/, '').split(/\r?\n/).filter(Boolean).map(l => {
  const [loc, rule, ...d] = l.split('\t'); const [f, n] = loc.split(':'); return { base: f, line: +n, rule, detail: d.join(' ') };
});
const out = { perFile: [], findings: [] };
for (const f of j.files) {
  const raw = execFileSync('git', ['-C', repo, 'blame', '--line-porcelain', 'HEAD', '--', f.file], { maxBuffer: 1 << 28 }).toString('utf8').split('\n');
  const lineCommit = {}; let cur = null, ln = 0;
  for (const l of raw) {
    const m = l.match(/^([0-9a-f]{40}) \d+ (\d+)/);
    if (m) { cur = m[1].slice(0, 9); ln = +m[2]; lineCommit[ln] = cur; }
  }
  const added = {}; for (const [n, c] of Object.entries(lineCommit)) if (MAP[c]) added[c] = (added[c] || 0) + 1;
  out.perFile.push({ file: f.file, base: path.basename(f.file), kind: f.file.includes('/src/test/') ? 'test' : 'main', total: f.lines, added });
  const hits = [...f.findings.map(x => ({ line: x.line, rule: x.rule, detail: x.detail })),
    ...stmt.filter(s => s.base === path.basename(f.file)).map(s => ({ line: s.line, rule: s.rule + ' (stmt.js)', detail: s.detail }))];
  for (const h of hits) out.findings.push({ ...h, file: path.basename(f.file), commit: lineCommit[h.line] || null, task: MAP[lineCommit[h.line]] || null, onAdded: !!MAP[lineCommit[h.line]] });
}
fs.writeFileSync(path.join(outDir, 'filtered.json'), JSON.stringify(out, null, 1));
const raw = out.findings.length, on = out.findings.filter(x => x.onAdded);
console.log('thô', raw, 'trên dòng thêm lô2', on.length);
for (const x of on) console.log([x.task, x.commit, x.file + ':' + x.line, x.rule, x.detail].join('\t'));
console.log('--- ngoài dòng thêm (bỏ):', out.findings.filter(x => !x.onAdded).length);
