module.exports = async (page) => {
  const r = await page.evaluate(() => { const out=[]; document.querySelectorAll('*').forEach(x=>{ if(x.children.length==0 && /Thông báo giao hàng/.test(x.textContent)){ const b=x.getBoundingClientRect(); out.push([x.tagName,x.className,Math.round(b.x),Math.round(b.y),Math.round(b.width), x.parentElement.parentElement.outerHTML.slice(0,600)]); }}); return out; });
  console.log(JSON.stringify(r,null,1));
};
