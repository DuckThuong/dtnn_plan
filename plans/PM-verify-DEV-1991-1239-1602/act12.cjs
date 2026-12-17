module.exports = async (page) => {
  console.log('LABELS', JSON.stringify(await page.evaluate(()=>[...document.querySelectorAll('.cmm-form-group')].map(g=>(g.querySelector('label')?.innerText||'').trim()+'='+((g.querySelector('p-select')?.innerText||g.querySelector('input')?.value||'')).trim().slice(0,30)))));
};
