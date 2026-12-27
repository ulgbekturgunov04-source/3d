#!/usr/bin/env node
// node render.mjs LOYIHA [rejim]
//   --kadrlar 1.5,8,20   nazorat kadrlari -> chiqish/nazorat.png (vaqtsiz: har sahnadan 3 tadan)
//   --tekshir            joylashuv xatolarini butun video bo'ylab qidiradi
//   --eskiz              tez qoralama 360x640, 10 kadr/s -> chiqish/eskiz.mp4
//   --glb [--t 5]        model -> chiqish/model.glb
//   --html               bitta faylli interaktiv sahifa -> chiqish/interaktiv.html
//   --gpu                videokartadan foydalanadi (sukut: dasturiy render, hamma joyda bir xil natija)
//   (rejimsiz)           to'liq render 1080x1920, subtitrsiz -> chiqish/toza.mp4;  --davom: tayyor kadrlarni qayta chizmaydi
import { createRequire } from 'module'; import { execFileSync } from 'child_process'; import http from 'http'; import fs from 'fs'; import path from 'path'; import os from 'os';
const A = process.argv.slice(2), L = path.resolve(A.find(a => !a.startsWith('--')) ?? '.'), bor = f => A.includes('--' + f), qiy = f => { const i = A.indexOf('--' + f); return i >= 0 && A[i + 1] && !A[i + 1].startsWith('--') ? A[i + 1] : null; };
const CH = path.join(L, 'chiqish'); fs.mkdirSync(CH, { recursive: true });
if (!fs.existsSync(path.join(L, 'node_modules/three'))) { console.error('XATO: avval loyiha papkasida "npm install" qiling'); process.exit(1); }
if (!fs.existsSync(path.join(L, 'vaqt.json'))) { console.error('XATO: vaqt.json yo\'q, avval vaqt.py ni ishga tushiring'); process.exit(1); }

if (bor('html')) {
  const es = createRequire(path.join(L, 'package.json'))('esbuild');
  const js = es.buildSync({ entryPoints: [path.join(L, 'kirish.js')], bundle: true, minify: true, format: 'esm', write: false, loader: { '.json': 'json' }, charset: 'utf8' }).outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
  const h = fs.readFileSync(path.join(L, 'index.html'), 'utf8').replace(/<script type="importmap">.*?<\/script>\s*/s, '').replace(/<script type="module" src="\.\/kirish\.js"><\/script>/, () => `<script type="module">${js}</script>`);
  fs.writeFileSync(path.join(CH, 'interaktiv.html'), h); console.log(`chiqish/interaktiv.html ${(h.length / 1e6).toFixed(2)} MB`); process.exit(0);
}
const ildiz = execFileSync('npm', ['root', '-g'], { encoding: 'utf8' }).trim(); let pw;
for (const p of [path.join(L, 'package.json'), import.meta.url, path.join(ildiz, 'x.js')]) try { pw = createRequire(p)('playwright'); break; } catch {}
if (!pw) { console.error('XATO: Playwright topilmadi: npm i -D playwright'); process.exit(1); }
const TUR = { '.js': 'text/javascript', '.json': 'application/json', '.html': 'text/html', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary' };
const srv = http.createServer((q, r) => { const f = path.join(L, path.normalize(decodeURIComponent(q.url.split('?')[0]))); if (!f.startsWith(L)) { r.writeHead(403); return r.end(); } fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': TUR[path.extname(f)] ?? 'application/octet-stream' }); r.end(b ?? ''); }); });
await new Promise(k => srv.listen(0, '127.0.0.1', k));
const br = [], och = async k => {
  const b = await pw.chromium.launch({ args: bor('gpu') ? ['--ignore-gpu-blocklist', '--enable-gpu'] : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); br.push(b);
  const p = await b.newPage(); p.on('pageerror', e => { console.error('SAHNA XATOSI:', e.message, '\n', e.stack); process.exit(1); }); p.on('console', m => { if (m.type() === 'error') console.error('konsol:', m.text()); });
  await p.goto(`http://127.0.0.1:${srv.address().port}/index.html?render&k=${k}`); await p.waitForFunction('window.tayyor', null, { timeout: 120000 }); return p;
};
const yop = async kod => { await Promise.all(br.map(b => b.close())); srv.close(); process.exit(kod); };
const ff = a => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a], { stdio: 'inherit' });

if (bor('glb')) { const p = await och(0.25), b = Buffer.from(await p.evaluate(t => film.glb(t), +(qiy('t') ?? 0)), 'base64'); fs.writeFileSync(path.join(CH, 'model.glb'), b); console.log(`chiqish/model.glb ${(b.length / 1e6).toFixed(2)} MB`); await yop(0); }
if (bor('tekshir')) {
  const p = await och(0.25), T = await p.evaluate('film.davomiylik'), x = new Map();
  for (let t = 0; t <= T; t += 0.25) for (const s of await p.evaluate(t => film.tekshir(t), t)) { const k = s.replace(/\s*\(.*\)$/, ''); (x.get(k) ?? x.set(k, { s, v: [] }).get(k)).v.push(t); }
  for (const { s, v } of x.values()) console.log(`- ${v[0].toFixed(2)}..${v.at(-1).toFixed(2)} s: ${s}`);
  console.log(x.size ? `${x.size} ta joylashuv xatosi` : 'Joylashuv xatosi topilmadi'); await yop(x.size ? 2 : 0);
}
if (bor('kadrlar')) {
  const p = await och(1 / 3), v = JSON.parse(fs.readFileSync(path.join(L, 'vaqt.json'))), d = fs.mkdtempSync(path.join(os.tmpdir(), 'kadr-'));
  const T = qiy('kadrlar')?.split(',').map(Number) ?? [...v.sahnalar.flatMap(s => [0.03, 0.5, 0.95].map(u => s.b + (s.o - s.b) * u)), v.davomiylik];
  for (const [i, t] of T.entries()) fs.writeFileSync(path.join(d, `${String(i).padStart(3, '0')}.jpg`), Buffer.from(await p.evaluate(t => film.rasm(t), t), 'base64'));
  const u = Math.min(6, T.length); ff(['-i', path.join(d, '%03d.jpg'), '-vf', `tile=${u}x${Math.ceil(T.length / u)}:padding=6`, '-frames:v', '1', path.join(CH, 'nazorat.png')]); fs.rmSync(d, { recursive: true });
  console.log(`chiqish/nazorat.png, chapdan o'ngga: ${T.map(t => t.toFixed(2)).join(' ')}`); await yop(0);
}
const eskiz = bor('eskiz'), k = eskiz ? 1 / 3 : 1, n = Math.max(1, Math.min(+(qiy('ishchi') ?? 4), os.cpus().length)), P = await Promise.all(Array.from({ length: n }, () => och(k)));
const { T, F } = await P[0].evaluate('({T:film.davomiylik,F:film.fps})'), fps = eskiz ? 10 : F, N = Math.round(T * fps), D = path.join(CH, eskiz ? '_eskiz' : '_kadrlar'), t0 = Date.now();
if (!bor('davom')) fs.rmSync(D, { recursive: true, force: true }); fs.mkdirSync(D, { recursive: true });
let nav = 0, tay = 0;
await Promise.all(P.map(async p => { for (;;) { const i = nav++; if (i >= N) return; const f = path.join(D, `${String(i).padStart(5, '0')}.jpg`); if (!fs.existsSync(f)) { fs.writeFileSync(f + '.q', Buffer.from(await p.evaluate(t => film.rasm(t), i / fps), 'base64')); fs.renameSync(f + '.q', f); } if (++tay % Math.ceil(N / 10) === 0) console.log(`${tay}/${N} kadr, ${((Date.now() - t0) / 1000).toFixed(0)} s`); } }));
const chiq = path.join(CH, eskiz ? 'eskiz.mp4' : 'toza.mp4');
ff(['-framerate', String(fps), '-i', path.join(D, '%05d.jpg'), '-frames:v', String(N), '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-crf', eskiz ? '24' : '15', '-preset', eskiz ? 'veryfast' : 'medium', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', chiq]);
fs.rmSync(D, { recursive: true }); console.log(`${path.relative(L, chiq)}: ${N} kadr, ${((Date.now() - t0) / 1000).toFixed(0)} s`); await yop(0);
