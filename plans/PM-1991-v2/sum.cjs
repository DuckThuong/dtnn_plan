const fs = require('fs');
const out = [];
for (const g of ['LT', 'MUOI', 'VT']) {
  const d = JSON.parse(fs.readFileSync(`scan-${g}.json`, 'utf8'));
  for (const e of d) {
    out.push(`## ${g} ${e.method} chip="${e.chip}" active=${JSON.stringify(e.activeChips)} types=${JSON.stringify(e.types)}`);
    out.push(`   TK: ${e.tongKet.img} active=${JSON.stringify(e.tongKet.active)} tabs=${JSON.stringify([...new Set(e.tongKet.tabs || [])])} ${e.tongKet.err || ''}`);
    for (const r of e.records) {
      if (r.err) { out.push(`   ! ${r.soVB} ${r.loai} ERR ${r.err}`); continue; }
      const t = r.tree.join(' > ');
      const names = r.tree.filter((x) => !/^(Đang thực hiện|Hoàn thành|Chưa thực hiện|\d+)$/.test(x));
      const i1 = names.findIndex((x) => /KNCL sau khi nhập kho/.test(x));
      out.push(`   ${r.png} | ${r.soVB} | ${r.loai} | ${r.status} | chip=${JSON.stringify(r.chipActive)} | BBGN=${r.hasBBGN} | nodes=${names.join(' / ')}`);
    }
  }
}
fs.writeFileSync('sum.txt', out.join('\n'), 'utf8');
console.log(out.length);
