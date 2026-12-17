module.exports = async (page) => {
  const r = await page.evaluate(() => [...document.querySelectorAll('[aria-label*="Lập chứng từ mới"], cmm-button[arialabel*="Lập chứng từ mới"]')].map(b=>{const l=b.closest('.wf-tree-body'); const r=b.getBoundingClientRect(); return [l?l.innerText.replace(/\s+/g,' ').trim():'?', Math.round(r.x),Math.round(r.y),Math.round(r.width)]}));
  console.log('ADD', JSON.stringify(r));
};
