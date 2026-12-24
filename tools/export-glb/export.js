// Modelni models/ papkasiga GLB qilib chiqaradi. Ishga tushirish: node tools/export-glb/export.js (Playwright kerak)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..'), TYPE = { '.js': 'text/javascript', '.json': 'application/json', '.html': 'text/html' };
(async () => {
  const server = http.createServer((q, r) => { const f = path.join(ROOT, path.normalize(decodeURIComponent(q.url.split('?')[0]))); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(b || ''); }); });
  await new Promise(ok => server.listen(0, '127.0.0.1', ok));
  const browser = await chromium.launch(), page = await browser.newPage(); page.on('pageerror', e => console.error(e.stack));
  await page.goto(`http://127.0.0.1:${server.address().port}/tools/export-glb/export.html`);
  for (const [closed, name] of [[false, 'borei-a-kesim'], [true, 'borei-a-suv-yuzasida']]) {
    const r = await page.evaluate(c => exp(c), closed), out = process.env.OUT || path.join(ROOT, 'models');
    fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(path.join(out, name + '.glb'), Buffer.from(r.b, 'base64')); console.log(name, r.tri, 'uchburchak');
  }
  await browser.close(); server.close();
})();
