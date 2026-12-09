// Records every API reply the client app gets while visiting its screens as ama (seeded development data).
// Usage: node record.js <client web export built against API> <out.json> <ui-audit json> <api log> [extra routes...]
// API defaults to http://localhost:8121; set DEMO_API to change it. The API must allow CORS from http://localhost:8141.
const { chromium } = require('playwright');
const fs = require('fs'), http = require('http'), path = require('path');
const [dist, out, auditJson, apiLog, ...extra] = process.argv.slice(2);
const API = process.env.DEMO_API || 'http://localhost:8121';
const port = 8141;
const srv = http.createServer((req, res) => { const p = decodeURIComponent(new URL(req.url, 'http://x').pathname); let f = path.join(dist, p); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(dist, 'index.html'); const t = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.ttf': 'font/ttf', '.png': 'image/png' }[path.extname(f)] || 'application/octet-stream'; res.writeHead(200, { 'Content-Type': t }); fs.createReadStream(f).pipe(res); }).listen(port);
const rec = {};
const audit = JSON.parse(fs.readFileSync(auditJson, 'utf8'));
const routes = [...new Set(audit.results.filter((x) => x.app === 'client').map((x) => x.url || x.finalUrl).filter(Boolean)), ...extra];
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  const p = await ctx.newPage();
  p.on('response', async (r) => {
    const u = r.url();
    if (!u.startsWith(API)) return;
    const req = r.request();
    if (req.method() === 'OPTIONS') return;
    const url = new URL(u);
    const key = `${req.method()} ${url.pathname}${url.search}`;
    try {
      const buf = await r.body();
      const type = r.headers()['content-type'] || '';
      const text = /json|text/.test(type);
      rec[key] = { status: r.status(), type, body: text ? buf.toString('utf8') : buf.toString('base64'), b64: !text, req: req.postData() || undefined };
    } catch { /* redirect or no body */ }
  });
  const base = `http://localhost:${port}`;
  await p.goto(base + '/sign-in'); await p.waitForTimeout(4000);
  await p.getByLabel('Email or mobile number').fill('ama@example.com');
  await p.getByLabel('Password', { exact: true }).fill('tenmina-dev-123');
  const off = fs.statSync(apiLog).size;
  await p.getByRole('button', { name: /^\W*Sign in$/ }).click(); await p.waitForTimeout(5000);
  const box = p.getByRole('textbox', { name: /^Code from/ });
  if (await box.count()) {
    let code = null;
    for (let i = 0; i < 20 && !code; i++) { const m = [...fs.readFileSync(apiLog, 'utf8').slice(off).matchAll(/\[sms\] to (\+?\d+): .*?\b(\d{6})\b/g)]; code = m.length ? m[m.length - 1][2] : null; if (!code) await p.waitForTimeout(300); }
    await box.first().fill(code); await p.getByRole('button', { name: /Confirm and sign in$/ }).click(); await p.waitForTimeout(6000);
  }
  for (let i = 0; i < 6; i++) { const n = p.getByRole('button', { name: /^(Not now|Skip|Later)/ }); if (await n.count()) await n.first().click().catch(() => {}); await p.waitForTimeout(500); }
  // Every errand, payment and bill on home that the audit did not reach, so "Approve" on any list opens its sheet.
  const home = JSON.parse(rec['GET /v1/home']?.body || '{"items":[]}');
  const more = [];
  const screens = [[/^\/errands\/([^/?]+)$/, '/errand/'], [/^\/release-instructions\/([^/?]+)$/, '/release/'], [/^\/invoices\/([^/?]+)$/, '/invoice/']];
  for (const i of home.items || []) {
    for (const [re, to] of screens) { const m = re.exec(i.link || ''); if (m) more.push(to + m[1]); }
  }
  const all = [...new Set([...routes, ...more])];
  let n = 0;
  for (const r of all) {
    await p.goto(base + r).catch(() => {});
    await p.waitForTimeout(r.startsWith('/file/') ? 4000 : 2500);
    if (++n % 10 === 0) console.log(n, '/', all.length, Object.keys(rec).length, 'replies');
  }
  // Each month's statement PDF (the tap makes it), so the demo can open them.
  await p.goto(base + '/statement').catch(() => {}); await p.waitForTimeout(3000);
  const months = p.getByRole('button', { name: /^[A-Z][a-z]+ \d{4}\./ });
  for (let i = 0; i < Math.min(await months.count(), 6); i++) {
    await p.goto(base + '/statement').catch(() => {}); await p.waitForTimeout(2500);
    await p.getByRole('button', { name: /^[A-Z][a-z]+ \d{4}\./ }).nth(i).click().catch(() => {}); await p.waitForTimeout(4000);
  }
  // A PDF in a frame downloads in headless Chromium, so its body is never seen: fetch every linked file not yet
  // recorded straight from its signed link.
  for (const [k, v] of Object.entries({ ...rec })) {
    if (!/^GET \/v1\/(evidence\/[^/]+\/link|reports\/[^/]+\/pdf)/.test(k) || v.status !== 200) continue;
    let u; try { u = new URL(JSON.parse(v.body).url, API); } catch { continue; }
    const key = `GET ${u.pathname}${u.search}`;
    if (rec[key]) continue;
    const r = await fetch(API + u.pathname + u.search).catch(() => null);
    if (!r || !r.ok) continue;
    const type = r.headers.get('content-type') || 'application/octet-stream';
    rec[key] = { status: 200, type, body: Buffer.from(await r.arrayBuffer()).toString('base64'), b64: true };
  }
  fs.writeFileSync(out, JSON.stringify(rec));
  console.log('done', all.length, 'screens', Object.keys(rec).length, 'replies');
  await b.close(); srv.close();
})().catch((e) => { console.error(e); fs.writeFileSync(out, JSON.stringify(rec)); srv.close(); process.exit(1); });
