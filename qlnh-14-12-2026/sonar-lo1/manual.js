'use strict';
const fs = require('fs'); const path = require('path');
const { execFileSync } = require('child_process');
const [, , repoRoot, tdir] = process.argv;
const shas = new Set(fs.readFileSync(path.join(tdir, 'shas.txt'), 'utf8').split(/\r?\n/).map(s => s.trim().slice(0, 9)).filter(Boolean));
const scope = fs.readFileSync(path.join(tdir, 'scope.txt'), 'utf8').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
const pats = {
  S112: /throw\s+new\s+(RuntimeException|Exception|Error|Throwable|NullPointerException)\s*\(/,
  S1168: /return\s+null\s*;/,
  SYSOUT: /System\.(out|err)\.|printStackTrace\(/,
  S8688: /\.now\(\s*\)/,
  S8989: /@Transactional/,
  S2077: /(jdbc|namedJdbc|jdbcTemplate|em)\.\w*(query|update|execute|createNativeQuery)\w*\(|createNativeQuery\(/,
  S2259: /\.get\(\)\.|\.orElseThrow\(\)/,
  STRCAT: /"\s*\+\s*\w+.*(SELECT|FROM|WHERE)|(SELECT|FROM|WHERE).*"\s*\+/i,
};
let total = 0;
for (const rel of scope) {
  const out = execFileSync('git', ['-C', repoRoot, 'blame', '--line-porcelain', 'HEAD', '--', rel], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
  let cur = null, commit = null;
  for (const l of out.split('\n')) {
    let mm;
    if ((mm = /^([0-9a-f]{40}) \d+ (\d+)/.exec(l))) { commit = mm[1].slice(0, 9); cur = +mm[2]; }
    else if (l.startsWith('\t') && shas.has(commit)) {
      total++;
      const text = l.slice(1);
      if (/^\s*(\/\/|\*|\/\*)/.test(text)) continue;
      for (const k in pats) if (pats[k].test(text)) console.log([k, commit, path.basename(rel), cur, text.trim().slice(0, 160)].join(' | '));
    }
  }
}
console.log('tong dong lo1', total);
