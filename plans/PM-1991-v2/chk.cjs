const fs=require('fs');const T={LT:'Lương thực',MUOI:'Muối',VT:'Vật tư'};let bad=0,n=0,k2=[];
for(const g of ['LT','MUOI','VT']){for(const e of JSON.parse(fs.readFileSync(`scan-${g}.json`,'utf8'))){
 const exp=[T[g],e.chip].join('|');
 const chk=(a,l)=>{n++;if(a.filter(Boolean).join('|')!==exp){bad++;console.log('LECH',l,a.filter(Boolean))}};
 chk(e.activeChips,'list '+g+e.method);chk(e.tongKet.active||[],'tk '+g+e.method);
 for(const r of e.records){if(r.err){console.log('ERR',r.soVB);continue;}chk(r.chipActive,r.png);
  const c=r.tree.filter(x=>x==='KNCL sau khi nhập kho').length; k2.push(g+e.method+':'+c);}}}
console.log('checked',n,'lech',bad);console.log([...new Set(k2)].join(' '));
