// 3D texnika dvigateli. Asosiy qoida: kadr faqat t ga bog'liq, shu sabab istalgan kadrni istalgan tartibda chizish mumkin.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';

export const W = 1080, H = 1920;
// Kadr zonalari (1080x1920). Subtitr alohida qatlam, lekin uning joyi shu yerda band qilinadi.
export const ZONA = { chap: 60, ong: 940, tepa: 150, past: 1560, subtitr: [1360, 1500] };
export const qis = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const yumshoq = x => { x = qis(x); return x * x * (3 - 2 * x); };
export const ora = (a, b, k) => a + (b - a) * k;
// a..b oralig'ida 0 dan 1 ga yumshoq o'sadi
export const osish = (t, a, b) => yumshoq((t - a) / (b - a || 1e-6));
// a da paydo bo'lib, b da so'nadi
export const oyna = (t, a, b, f = 0.25) => Math.min(osish(t, a, a + f), 1 - osish(t, b - f, b));

const tekis = s => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
export class Vaqt {
  constructor(v) { Object.assign(this, v); this.xar = Object.fromEntries(v.sahnalar.map(s => [s.id, s])); }
  s(id) { const s = this.xar[id]; if (!s) throw new Error(`vaqt.json da "${id}" sahnasi yo'q`); return s; }
  // sahna ichidagi ulush -> soniya
  da(id, u) { const s = this.s(id); return ora(s.b, s.o, u); }
  // so'z aytilgan payt: yorliq va harakat shu daqiqaga bog'lanadi
  soz(id, soz, n = 0) {
    const m = this.s(id).sozlar.filter(w => tekis(w.s).startsWith(tekis(soz)));
    if (!m[n]) throw new Error(`"${id}" sahnasida "${soz}" so'zi yo'q`);
    return m[n].b;
  }
}

// Kamera yo'li: [{t, joy:[x,y,z], nishon:[x,y,z], fov, kes}]. Hermit egri chizig'i, kalitlarda to'xtab qolmaydi.
// kes: true bo'lgan kalitdan yangi kadr boshlanadi (qattiq kesim): oldingi yo'l shu lahzada uziladi.
export function kameraYoli(kalit) {
  const bolak = []; for (const k of kalit) { if (k.kes || !bolak.length) bolak.push([]); bolak.at(-1).push(k); }
  if (bolak.length > 1) { const y = bolak.map(b => ({ b: b[0].t, f: kameraYoli(b.map(k => ({ ...k, kes: false }))) })); for (let i = 1; i < y.length; i++) if (y[i].b <= y[i - 1].b) throw new Error(`Kesim vaqti o'smayapti: ${y[i].b}`); return t => (y.findLast(k => t >= k.b - 1e-6) ?? y[0]).f(t); }
  if (kalit.length === 1) kalit = [kalit[0], { ...kalit[0], t: kalit[0].t + 1 }];
  const K = kalit.map(k => ({ t: k.t, v: [...k.joy, ...k.nishon, k.fov ?? 32] }));
  for (let i = 1; i < K.length; i++) if (K[i].t <= K[i - 1].t) throw new Error(`Kamera kalitlari vaqti o'smayapti: ${K[i - 1].t} -> ${K[i].t}`);
  const M = K.map((k, i) => k.v.map((_, j) => {
    if (i === 0 || i === K.length - 1) return 0;
    const a = (k.v[j] - K[i - 1].v[j]) / (k.t - K[i - 1].t), b = (K[i + 1].v[j] - k.v[j]) / (K[i + 1].t - k.t);
    return a * b <= 0 ? 0 : 2 * a * b / (a + b); // garmonik o'rtacha: kalitdan oshib ketmaydi
  }));
  return t => {
    t = qis(t, K[0].t, K.at(-1).t);
    let i = 0; while (i < K.length - 2 && t > K[i + 1].t) i++;
    const h = K[i + 1].t - K[i].t, u = (t - K[i].t) / h, u2 = u * u, u3 = u2 * u;
    const v = K[i].v.map((p, j) => (2 * u3 - 3 * u2 + 1) * p + (u3 - 2 * u2 + u) * h * M[i][j] + (3 * u2 - 2 * u3) * K[i + 1].v[j] + (u3 - u2) * h * M[i + 1][j]);
    return { joy: v.slice(0, 3), nishon: v.slice(3, 6), fov: v[6] };
  };
}

// Rentgen: qobiq o'q bo'ylab skan chizig'i bilan shaffoflashadi. qaytgan funksiya(k): 0 butun, 1 to'liq shaffof.
// Butun qism va "shisha" qism alohida mesh: shunda chuqurlik xatosi chiqmaydi va ichki detallar to'g'ri ko'rinadi.
export function rentgen(guruh, { oq = 'x', rang = '#ffb020', shisha = 0.07, chet = 0.55 } = {}) {
  guruh.updateWorldMatrix(true, true);
  const quti = new THREE.Box3().setFromObject(guruh), kom = 'xyz'.indexOf(oq);
  const u = { uK: { value: 0 }, uA: { value: quti.min.getComponent(kom) - 0.02 }, uB: { value: quti.max.getComponent(kom) + 0.02 }, uR: { value: new THREE.Color(rang) }, uEn: { value: (quti.max.getComponent(kom) - quti.min.getComponent(kom)) * 0.05 } };
  const yama = (m, ruh) => {
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, u);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vDun;').replace('#include <project_vertex>', '#include <project_vertex>\nvDun=(modelMatrix*vec4(transformed,1.)).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vDun;uniform float uK,uA,uB,uEn;uniform vec3 uR;')
        .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\nfloat chiz=mix(uA-uEn,uB+uEn,uK),farq=vDun.${oq}-chiz;${ruh ? 'if(farq>0.)discard;' : 'if(farq<=0.)discard;'}`)
        .replace('#include <opaque_fragment>', ruh
          ? `float rim=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.5);diffuseColor.a=${shisha.toFixed(3)}+${chet.toFixed(3)}*rim;outgoingLight=mix(outgoingLight,vec3(.85,.95,1.),.5);\n#include <opaque_fragment>`
          : `outgoingLight+=uR*3.*exp(-farq/uEn)*step(.001,uK)*step(uK,.999);\n#include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => `rentgen-${oq}-${ruh}-${shisha}-${chet}`;
    return m;
  };
  const butun = [], ruhlar = [];
  guruh.traverse(o => { if (o.isMesh) butun.push(o); });
  for (const o of butun) {
    const g = new THREE.Mesh(o.geometry, yama(o.material.clone(), true));
    Object.assign(g.material, { transparent: true, depthWrite: false, side: THREE.DoubleSide });
    g.userData.ruh = true; g.renderOrder = 5; o.material = yama(o.material.clone(), false); o.add(g); ruhlar.push(g);
  }
  return k => { u.uK.value = qis(k); for (const g of ruhlar) g.visible = k > 0.001; for (const o of butun) o.castShadow = k < 0.5; };
}

// Detalning o'zini urg'u rangida yondirish. Har mesh o'z materialiga ega bo'lishi kerak.
export function yondir(obj, k, rang = '#ffb020') {
  obj.traverse(o => { if (o.isMesh && o.material.emissive && !o.userData.ruh) { o.material.emissive.set(rang); o.material.emissiveIntensity = 0.75 * qis(k); } });
}

export function studiya(renderer, { osmon = '#9fb9c4', yer = '#c9b48f', tuman = [30, 90], yerY = 0 } = {}) {
  const sc = new THREE.Scene(); sc.background = new THREE.Color(osmon); sc.fog = new THREE.Fog(osmon, ...tuman);
  const pm = new THREE.PMREMGenerator(renderer); sc.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; sc.environmentIntensity = 0.55;
  const q = new THREE.DirectionalLight('#fff1dc', 3.2); q.position.set(-7, 12, 8); q.castShadow = true; q.shadow.mapSize.set(2048, 2048); q.shadow.bias = -0.0004; q.shadow.normalBias = 0.02;
  Object.assign(q.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 }); sc.add(q);
  const p = new THREE.Mesh(new THREE.CircleGeometry(200, 64), new THREE.MeshStandardMaterial({ color: yer, roughness: 0.95 })); p.rotation.x = -Math.PI / 2; p.position.y = yerY; p.receiveShadow = true; p.name = 'yer'; sc.add(p);
  return sc;
}
export const soya = o => { o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; };

const SHRIFT = 'Inter, "Segoe UI", Arial, sans-serif', URGU = '#ffb020';
// Yozuv ostidagi qoramtir taxta: detal ustida ham o'qiladi
function taxta(c, x0, y0, x1, y1, o) { c.globalAlpha = o * 0.62; c.fillStyle = '#0c161b'; c.beginPath(); c.roundRect(x0, y0, x1 - x0, y1 - y0, 14); c.fill(); }
function matn(c, s, x, y, o, { olcham = 40, ogirlik = 800, rang = '#fff', tekislash = 'left' } = {}) {
  c.font = `${ogirlik} ${olcham}px ${SHRIFT}`; c.textAlign = tekislash; c.textBaseline = 'alphabetic'; c.globalAlpha = o;
  c.lineJoin = 'round'; c.lineWidth = olcham * 0.16; c.strokeStyle = 'rgba(8,14,18,.55)'; c.strokeText(s, x, y); c.fillStyle = rang; c.fillText(s, x, y);
  const m = c.measureText(s).width, x0 = tekislash === 'center' ? x - m / 2 : tekislash === 'right' ? x - m : x;
  return [x0, y - olcham * 0.8, x0 + m, y + olcham * 0.22];
}

export function ishga(qur, vaqtJson) {
  const V = new Vaqt(vaqtJson), q = new URLSearchParams(location.search), render = q.has('render');
  const kn = document.getElementById('kadr'), sc = +(q.get('k') || (render ? 1 : 0.5));
  kn.width = Math.round(W * sc / 2) * 2; kn.height = Math.round(H * sc / 2) * 2;
  const c = kn.getContext('2d', { alpha: false, willReadFrequently: render });
  const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  r.setPixelRatio(1); r.setSize(kn.width, kn.height, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.0;
  const kam = new THREE.PerspectiveCamera(32, W / H, 0.05, 400), film = qur({ THREE, V, renderer: r });
  let erkin = { a: 0, b: 0, z: 1 };

  const kamera = h => {
    const n = new THREE.Vector3(...h.kamera.nishon), j = new THREE.Vector3(...h.kamera.joy).sub(n), sf = new THREE.Spherical().setFromVector3(j);
    sf.theta += erkin.a; sf.phi = qis(sf.phi + erkin.b, 0.05, 3.09); sf.radius *= erkin.z;
    kam.position.setFromSpherical(sf).add(n); kam.up.set(0, 1, 0); kam.fov = h.kamera.fov; kam.lookAt(n);
    // nishon kadr markazida emas, 43% balandlikda turadi: pastda subtitrga joy qoladi
    kam.setViewOffset(W, H, 0, H * (0.5 - (h.kamera.balandlik ?? 0.43)), W, H); kam.updateProjectionMatrix(); kam.updateMatrixWorld();
  };
  const ekran = p => { const v = (p.isObject3D ? p.getWorldPosition(new THREE.Vector3()) : new THREE.Vector3(...(p.toArray?.() ?? p))).project(kam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H, v.z < 1]; };
  // Ikki yaqin lahza orasida nishon atrofi necha piksel siljishini o'lchaydi: shunga qarab harakat xiraligi avtomatik
  // Kesim bo'lsa 0 qaytadi: aks holda ikki xil kadr bir-biriga aralashib ketadi.
  const siljish = t => {
    const h0 = film.kadr(t); kamera(h0); const n = h0.kamera.nishon, j = h0.kamera.joy, m = Math.hypot(...j.map((v, i) => v - n[i])), d = m * 0.15;
    const nuq = [[0, 0, 0], [d, 0, 0], [0, d, 0], [0, 0, d]].map(q => q.map((v, i) => v + n[i])), a = nuq.map(ekran), s0 = h0.sahna;
    const h1 = film.kadr(t + 0.5 / V.fps); if (h1.sahna !== s0 || Math.hypot(...h1.kamera.joy.map((v, i) => v - j[i])) > m * 0.25) return 0;
    kamera(h1); return Math.max(...nuq.map((q, i) => { const e = ekran(q); return Math.hypot(e[0] - a[i][0], e[1] - a[i][1]); }));
  };

  function hud(h, o = 1) {
    const qutilar = []; c.save(); c.scale(kn.width / W, kn.height / H);
    for (const y of h.yorliqlar ?? []) {
      if (y.k <= 0.01) continue;
      const [ax, ay, old] = ekran(y.nuqta), k = qis(y.k) * o; if (!old) continue;
      const bx = y.joy[0], by = y.joy[1], u = yumshoq(k * 1.3), ch = y.tomon === 'ong', rg = y.rang ?? URGU;
      c.globalAlpha = k; c.strokeStyle = rg; c.fillStyle = rg; c.lineWidth = 4;
      c.beginPath(); c.arc(ax, ay, 9, 0, 7); c.fill(); c.beginPath(); c.arc(ax, ay, 20, 0, 7); c.stroke();
      c.font = `800 44px ${SHRIFT}`; const en = Math.max(c.measureText(y.matn).width, y.izoh ? (c.font = `600 32px ${SHRIFT}`, c.measureText(y.izoh).width) : 0);
      const ux = ch ? bx - en : bx + en;
      c.beginPath(); c.moveTo(ax, ay); c.lineTo(ora(ax, bx, u), ora(ay, by, u)); c.stroke();
      const mk = qis((k - 0.5) * 2), al = ch ? 'right' : 'left';
      taxta(c, Math.min(bx, ux) - 18, by - 66, Math.max(bx, ux) + 18, by + (y.izoh ? 58 : 6), mk);
      c.globalAlpha = k; if (u > 0.98) { c.beginPath(); c.moveTo(bx, by); c.lineTo(ux, by); c.stroke(); }
      const b = matn(c, y.matn, bx, by - 16, mk, { olcham: 44, tekislash: al });
      if (y.izoh) { const z = matn(c, y.izoh, bx, by + 42, mk, { olcham: 32, ogirlik: 600, tekislash: al, rang: '#e8eef0' }); b[0] = Math.min(b[0], z[0]); b[2] = Math.max(b[2], z[2]); b[3] = z[3]; }
      qutilar.push({ nom: y.matn, b, nuqta: [ax, ay], xira: k < 0.9 });
    }
    for (const s of h.sanoqlar ?? []) {
      if (s.k <= 0.01) continue;
      const x = s.x ?? 100, k = qis(s.k) * o, ol = s.olcham ?? 84; c.font = `700 32px ${SHRIFT}`; const nen = c.measureText(s.nom).width; c.font = `800 ${ol}px ${SHRIFT}`;
      const en = s.en ?? Math.max(nen, c.measureText(s.qiymat).width); taxta(c, x - 22, s.y - ol * 0.9, x + en + 22, s.y + 94, k);
      const b = matn(c, s.qiymat, x, s.y, k, { olcham: ol, rang: s.rang ?? '#fff' }); matn(c, s.nom, x, s.y + 74, k, { olcham: 32, ogirlik: 700, rang: '#e8eef0' });
      if (s.ulush != null) { c.globalAlpha = k * 0.35; c.fillStyle = '#0b1216'; c.fillRect(x, s.y + 20, en, 10); c.globalAlpha = k; c.fillStyle = URGU; c.fillRect(x, s.y + 20, en * qis(s.ulush), 10); }
      qutilar.push({ nom: s.nom, b: [x, b[1], Math.max(b[2], s.ulush != null ? x + en : 0), s.y + 84], xira: k < 0.9 });
    }
    if (h.sarlavha?.k > 0.01) { const b = matn(c, h.sarlavha.matn, W / 2, h.sarlavha.y ?? 300, h.sarlavha.k * o, { olcham: 76, tekislash: 'center' }); qutilar.push({ nom: h.sarlavha.matn, b, xira: h.sarlavha.k < 0.9 }); }
    if (h.eslatma) matn(c, h.eslatma, 60, 118, 0.8 * o, { olcham: 28, ogirlik: 600 });
    c.restore(); c.globalAlpha = 1; return qutilar;
  }
  const sahna3d = (t, alfa) => { const h = film.kadr(t); kamera(h); r.render(h.sahna ?? film.sahna, kam); c.globalAlpha = alfa; c.drawImage(r.domElement, 0, 0, kn.width, kn.height); return h; };

  function chiz(t, { xira = true } = {}) {
    t = qis(t, 0, V.davomiylik); const n = xira ? qis(Math.ceil(siljish(t) / 7), 1, 8) : 1, dt = 0.5 / V.fps;
    for (let i = 0; i < n; i++) sahna3d(t + dt * i / n, 1 / (i + 1));
    const h = film.kadr(t); kamera(h);
    // Erish: {aralash:{t,k}} qaytsa, t vaqtidagi kadr hozirgisiga eriydi (k 0->1)
    if (h.aralash?.k > 0 && h.aralash.k < 1) { const g = film.kadr(h.aralash.t); kamera(g); r.render(g.sahna ?? film.sahna, kam); c.globalAlpha = 1 - h.aralash.k; c.drawImage(r.domElement, 0, 0, kn.width, kn.height); const h2 = film.kadr(t); kamera(h2); }
    c.globalAlpha = 1; const v = c.createRadialGradient(kn.width / 2, kn.height * 0.45, kn.height * 0.3, kn.width / 2, kn.height * 0.5, kn.height * 0.72); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.38)'); c.fillStyle = v; c.fillRect(0, 0, kn.width, kn.height);
    return { h, qutilar: hud(h), n };
  }

  // Avtomatik nazorat: kadrdagi joylashuv xatolarini matn qilib qaytaradi
  function tekshir(t) {
    const { h, qutilar } = chiz(t, { xira: false }), x = [], kes = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3], sub = [0, ZONA.subtitr[0], W, ZONA.subtitr[1]];
    const aniq = qutilar.filter(k => !k.xira);
    aniq.forEach((k, i) => {
      if (k.b[0] < ZONA.chap - 1 || k.b[2] > ZONA.ong + 1 || k.b[1] < ZONA.tepa || k.b[3] > ZONA.past) x.push(`"${k.nom}" xavfsiz zonadan chiqdi (${k.b.map(Math.round)})`);
      if (kes(k.b, sub)) x.push(`"${k.nom}" subtitr joyiga tushdi`);
      if (k.nuqta && (k.nuqta[0] < 0 || k.nuqta[0] > W || k.nuqta[1] < 0 || k.nuqta[1] > H)) x.push(`"${k.nom}" ko'rsatgan detal kadrdan tashqarida`);
      for (const m of aniq.slice(i + 1)) if (kes(k.b, m.b)) x.push(`"${k.nom}" va "${m.nom}" ustma-ust`);
    });
    if (h.butun) { // to'liq ko'rinishi shart bo'lgan obyekt
      const p = new THREE.Vector3(), B = [1e9, 1e9, -1e9, -1e9]; h.butun.updateWorldMatrix(true, true);
      // Quti burchagi emas, haqiqiy nuqtalar: egri kamerada quti xato ogohlantirish beradi
      h.butun.traverse(o => { const g = o.isMesh && !o.userData.ruh && o.geometry.attributes.position; if (!g) return; const q = Math.max(1, Math.floor(g.count / 300)); for (let i = 0; i < g.count; i += q) { const [a, b] = ekran(p.fromBufferAttribute(g, i).applyMatrix4(o.matrixWorld)); B[0] = Math.min(B[0], a); B[1] = Math.min(B[1], b); B[2] = Math.max(B[2], a); B[3] = Math.max(B[3], b); } });
      if (B[0] < 0 || B[1] < 0 || B[2] > W || B[3] > H) x.push(`asosiy obyekt kadrda kesilgan (${B.map(Math.round)})`);
      if (B[3] > sub[1]) x.push(`asosiy obyekt subtitr joyiga tushgan (past cheti ${Math.round(B[3])})`);
      if ((B[2] - B[0]) < W * 0.35 && (B[3] - B[1]) < H * 0.2) x.push('asosiy obyekt juda kichik');
    }
    return x;
  }
  async function glb(t = 0) {
    film.kadr(t); film.model.updateMatrixWorld(true); const m = film.model.clone(true), ruh = []; m.traverse(o => { if (o.userData.ruh) ruh.push(o); }); ruh.forEach(o => o.removeFromParent());
    const b = await new GLTFExporter().parseAsync(m, { binary: true, onlyVisible: false }); let s = ''; const a = new Uint8Array(b); for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode(...a.subarray(i, i + 32768)); return btoa(s);
  }
  window.film = { V, chiz, tekshir, glb, davomiylik: V.davomiylik, fps: V.fps, rasm: (t, tur = 'image/jpeg', s = 0.95) => { chiz(t); return kn.toDataURL(tur, s).split(',')[1]; } };
  if (render) { document.body.classList.add('render'); document.fonts.ready.then(() => { window.tayyor = true; }); return; }

  // Interaktiv ko'rish: ijro, vaqt surgichi, sudrab aylantirish, g'ildirak bilan yaqinlashtirish
  const $ = i => document.getElementById(i); let t = 0, yur = !matchMedia('(prefers-reduced-motion: reduce)').matches, old = 0, bos = null, ozgar = true;
  const holat = () => { $('oyna').textContent = yur ? 'Pauza' : 'Ijro'; }; holat();
  $('oyna').onclick = () => { yur = !yur; holat(); }; $('vaqt').oninput = e => { t = e.target.value * V.davomiylik; yur = false; ozgar = true; holat(); };
  $('asl').onclick = () => { erkin = { a: 0, b: 0, z: 1 }; ozgar = true; };
  kn.onpointerdown = e => { bos = [e.clientX, e.clientY]; kn.setPointerCapture(e.pointerId); }; kn.onpointerup = kn.onpointercancel = () => { bos = null; };
  kn.onpointermove = e => { if (!bos) return; erkin.a -= (e.clientX - bos[0]) * 0.008; erkin.b -= (e.clientY - bos[1]) * 0.006; bos = [e.clientX, e.clientY]; ozgar = true; };
  kn.addEventListener('wheel', e => { e.preventDefault(); erkin.z = qis(erkin.z * (1 + e.deltaY * 0.001), 0.4, 2.5); ozgar = true; }, { passive: false });
  (function halqa(n) { const d = Math.min(0.1, (n - old) / 1000 || 0); old = n; if (yur) { t = (t + d) % V.davomiylik; $('vaqt').value = t / V.davomiylik; } if (yur || ozgar) { chiz(t, { xira: false }); ozgar = false; } requestAnimationFrame(halqa); })(0);
}
