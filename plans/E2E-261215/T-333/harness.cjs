// Harness verify DEV: Ä‘Äƒng nháº­p, cháº·n request ghi (trá»« khi ALLOW_WRITE=1), cháº¡y file ká»‹ch báº£n. node dev.cjs <user> <pass> <scenario.cjs>
const { chromium } = require(String.raw`C:\Users\thuongtd6\AppData\Local\npm-cache\_npx\70c625cde90c18a8\node_modules\playwright-core`);
const [user, pass, scen] = process.argv.slice(2);
const BASE = process.env.BASE || 'http://10.15.24.72:8095';
(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: String.raw`C:\Program Files\Google\Chrome\Application\chrome.exe` });
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 1000 } }); const page = await ctx.newPage();
  const log = (...a) => console.log(...a);
  let auth = null; const reqs = [];
  page.on('request', (r) => { const h = r.headers().authorization; if (h && /^Bearer /.test(h)) auth = h; });
  page.on('requestfinished', (r) => { const u = r.url(); if (/\/api\//.test(u)) { const t = r.timing(); reqs.push({ m: r.method(), u: u.replace(BASE, ''), ms: Math.round(t.responseEnd) }); } });
  const readOk = (u) => /\/(search|options|field-options|batch|lookup|preview|render|print|list|query|resolve|tree|count|check|validate|labels?|signer-plan|policy|grid-rows|row-flags|ref-links)/i.test(u);
  const blocked = [];
  if (process.env.ALLOW_WRITE !== '1') await ctx.route('**/api/**', (route) => { const r = route.request(); if (r.method() !== 'GET' && !readOk(r.url())) { blocked.push(r.method() + ' ' + r.url()); return route.abort(); } return route.continue(); });
  // CE_LOCAL=http://localhost:8104 â‡’ má»i /config-engine/api/** Ä‘i BE local (váº«n cháº·n ghi nhÆ° trÃªn).
  const ceLocal = process.env.CE_LOCAL; const ceHits = [];
  if (ceLocal) await ctx.route('**/config-engine/api/**', async (route) => { const r = route.request(); if (process.env.ALLOW_WRITE !== '1' && r.method() !== 'GET' && !readOk(r.url())) { blocked.push(r.method() + ' ' + r.url()); return route.abort(); } const u = new URL(r.url()); const target = ceLocal + u.pathname.replace(/^\/config-engine/, '') + u.search; ceHits.push(r.method() + ' ' + target); try { const resp = await route.fetch({ url: target }); return route.fulfill({ response: resp }); } catch (e) { log('CE_LOCAL fail', target, e.message); return route.abort(); } });
  const invLocal = process.env.INV_LOCAL; const invHits = [];
  const invSkip = process.env.INV_SKIP ? new RegExp(process.env.INV_SKIP) : null;
  if (invLocal) await ctx.route('**/inventory/api/**', async (route) => { const r = route.request(); if (invSkip && invSkip.test(r.url())) { invHits.push('DEV(skip) ' + r.method() + ' ' + r.url()); return route.continue(); } if (process.env.ALLOW_WRITE !== '1' && r.method() !== 'GET' && !readOk(r.url())) { blocked.push(r.method() + ' ' + r.url()); return route.abort(); } const u = new URL(r.url()); const target = invLocal + u.pathname.replace(/^\/inventory/, '') + u.search; invHits.push(r.method() + ' ' + target); try { const resp = await route.fetch({ url: target }); return route.fulfill({ response: resp }); } catch (e) { log('INV_LOCAL fail', target, e.message); return route.abort(); } });
  process.on('exit', () => { if (invLocal) console.log('INV_LOCAL hits', invHits.length, invHits.slice(-5)); });
  process.on('exit', () => { if (ceLocal) console.log('CE_LOCAL hits', ceHits.length, ceHits.slice(-5)); });
  await page.goto(BASE + '/'); await page.locator('#username').first().waitFor({ timeout: 150000 });
  await page.fill('#username', user); await page.fill('#password', pass); await page.click('#kc-login');
  for (let i = 0; i < 60 && !auth; i++) await page.waitForTimeout(1000);
  global.__auth = auth; if (!auth) { log('LOGIN FAILED'); await browser.close(); return; }
  const api = async (method, path, body) => { const r = await ctx.request.fetch(BASE + path, { method, headers: { authorization: auth, 'content-type': 'application/json' }, data: body }); const buf = await r.body(); let j; try { j = JSON.parse(buf.toString('utf8')); } catch { j = null; } return { status: r.status(), body: j, buf, type: r.headers()['content-type'] }; };
  try { await require(scen)({ page, ctx, api, log, BASE, reqs, blocked }); } catch (e) { log('ERR', e.message.split('\n')[0]); await page.screenshot({ path: scen.replace(/\.cjs$/, '-err.png') }); }
  log('BLOCKED', JSON.stringify(blocked));
  await browser.close();
})().catch((e) => { console.error('FATAL', e.message); process.exit(1); });

