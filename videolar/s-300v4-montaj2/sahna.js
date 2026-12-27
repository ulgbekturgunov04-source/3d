// 2-MONTAJ: har gapga yangi burchak, qattiq kesimlar. Kadrlar ro'yxati KADRLAR massivida.
// S-300V4: raketa konteynerdan dvigateli o'chiq holda chiqadi. 1 birlik = 1 metr (uzoqdagi sahnalarda masshtab shartli).
// Model illyustratsiya: siluet va umumiy ishlash tartibi, aniq chizma emas.
import { rentgen, yondir, studiya, soya, osish, oyna, ora, qis, yumshoq } from './dvigatel.js';

export default function qur({ THREE, V, renderer }) {
  const v3 = (x, y, z) => new THREE.Vector3(x, y, z), kasr = x => x - Math.floor(x), tas = (i, k = 0) => kasr(Math.sin(i * 127.1 + k * 311.7) * 43758.5453);
  const mat = (color, metalness = 0.2, roughness = 0.65, q = {}) => new THREE.MeshStandardMaterial({ color, metalness, roughness, ...q });
  const mesh = (g, m, ota, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); ota.add(o); return o; };
  const quti = (a, b, c, m, ota, x, y, z) => mesh(new THREE.BoxGeometry(a, b, c), m, ota, x, y, z);
  const sil = (r1, r2, h, m, ota, x, y, z, n = 32) => mesh(new THREE.CylinderGeometry(r1, r2, h, n), m, ota, x, y, z);
  const rasm = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

  // ---------- Muhit ----------
  const gumbaz = (sc, ust, ora_, past, r = 340) => {
    const g = new THREE.SphereGeometry(r, 48, 32), p = g.attributes.position, c = new Float32Array(p.count * 3), A = new THREE.Color(ust), B = new THREE.Color(ora_), C = new THREE.Color(past), k = new THREE.Color();
    for (let i = 0; i < p.count; i++) { const u = p.getY(i) / r; u > 0 ? k.lerpColors(B, A, Math.pow(u, 0.5)) : k.lerpColors(B, C, Math.min(1, -u * 3)); k.toArray(c, i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })); m.renderOrder = -10; sc.add(m); return m;
  };
  const yoritgich = (sc, o, kuch, joy) => sc.traverse(l => { if (!l.isDirectionalLight) return; l.intensity = kuch; l.position.set(...joy); Object.assign(l.shadow.camera, { left: -o, right: o, top: o, bottom: -o, near: 1, far: 140 }); l.shadow.camera.updateProjectionMatrix(); l.shadow.mapSize.set(4096, 4096); });
  const A = studiya(renderer, { osmon: '#a5c0cd', yer: '#ffffff', tuman: [90, 330] }); yoritgich(A, 24, 3.4, [-22, 40, 34]); gumbaz(A, '#1f5a94', '#a5c2d2', '#a8a888');
  const yerRasm = rasm(1024, 1024, (c, w) => { c.fillStyle = '#87875c'; c.fillRect(0, 0, w, w); for (let i = 0; i < 9000; i++) { const r = 1 + tas(i, 3) * 7; c.globalAlpha = 0.05 + tas(i, 4) * 0.2; c.fillStyle = ['#6b7245', '#a19a6c', '#5c623d', '#b3a87a'][i % 4]; c.beginPath(); c.ellipse(tas(i, 1) * w, tas(i, 2) * w, r * 2, r, 0, 0, 7); c.fill(); } });
  yerRasm.wrapS = yerRasm.wrapT = THREE.RepeatWrapping; yerRasm.repeat.set(22, 22); yerRasm.anisotropy = 8; const yerA = A.getObjectByName('yer'); yerA.geometry = new THREE.CircleGeometry(420, 64); yerA.material.map = yerRasm;
  const ot = new THREE.InstancedMesh(new THREE.ConeGeometry(0.09, 0.42, 4), mat('#6d7a42', 0, 0.95), 2600), M4 = new THREE.Matrix4(), Q0 = new THREE.Quaternion();
  for (let i = 0; i < 2600; i++) { const f = tas(i, 5) * 6.283, r = 9 + Math.pow(tas(i, 6), 1.6) * 75, s = 0.6 + tas(i, 7) * 1.3; M4.compose(v3(Math.cos(f) * r + (i % 3 ? 0 : 200), 0.15 * s, Math.sin(f) * r), Q0, v3(s, s, s)); ot.setMatrixAt(i, M4); } A.add(ot);
  const daraxt = new THREE.InstancedMesh(new THREE.ConeGeometry(2.6, 9, 7), mat('#3e5236', 0, 0.95), 420);
  for (let i = 0; i < 420; i++) { const s = 0.6 + tas(i, 9) * 0.9; M4.compose(v3(-200 + i * 1.25 + tas(i, 8) * 9, 4 * s, -120 - tas(i, 10) * 34), Q0, v3(s, s, s)); daraxt.setMatrixAt(i, M4); } A.add(daraxt);
  for (let i = 0; i < 9; i++) { const t = mesh(new THREE.SphereGeometry(1, 32, 16), mat('#8d9270', 0, 1), A, -230 + i * 62, -6, -215 - tas(i, 11) * 50); t.scale.set(70, 22 + tas(i, 12) * 16, 40); }

  // Yumshoq dog': tutun, bulut va porlash uchun
  const dog = rasm(128, 128, (c, w) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.62)'); g.addColorStop(0.7, 'rgba(255,255,255,.16)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); });
  class Dog { // sprite to'plami; har kadrda boshidan yoziladi
    constructor(sc, n, nur) { this.s = Array.from({ length: n }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dog, transparent: true, depthWrite: false, blending: nur ? THREE.AdditiveBlending : THREE.NormalBlending, fog: !nur })); s.visible = false; s.userData.ruh = true; sc.add(s); return s; }); this.i = 0; }
    bosh() { this.s.forEach(s => { s.visible = false; }); this.i = 0; }
    yoz(p, o, k, rang) { if (k <= 0.004 || this.i >= this.s.length) return; const s = this.s[this.i++]; s.visible = true; s.position.copy(p); s.scale.set(o, o, 1); s.material.opacity = Math.min(1, k); s.material.color.set(rang); s.material.rotation = this.i * 1.7; }
  }
  const tutun = new Dog(A, 260, false), nur = new Dog(A, 60, true);
  const bulut = new Dog(A, 70, false); for (let i = 0; i < 70; i++) { const g = Math.floor(i / 10); bulut.yoz(v3(-150 + g * 52 + tas(i, 20) * 34, 72 + g % 3 * 17 + tas(i, 21) * 8, -190), 22 + tas(i, 22) * 22, 0.5, '#ffffff'); }

  // ---------- Zirhli shassi (uchirgich va radar uchun umumiy) ----------
  const YASHIL = '#565e45', TOQ = '#373e2f', QORA = '#1d211d';
  const shassi = ota => {
    const kor = mat(YASHIL, 0.15, 0.7), tq = mat(TOQ, 0.2, 0.7), rez = mat('#23262a', 0.3, 0.8), pol = mat('#6d7168', 0.7, 0.4);
    const s = new THREE.Shape([[-6.6, 1.55], [-5.9, 0.75], [5.7, 0.75], [6.3, 1.3], [6.3, 2.15], [-3.1, 2.15], [-3.4, 3.15], [-5.6, 3.15], [-6.6, 2.1]].map(p => new THREE.Vector2(...p)));
    const g = new THREE.ExtrudeGeometry(s, { depth: 2.2, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 2 }); g.translate(0, 0, -1.1); mesh(g, kor, ota);
    quti(9.2, 0.16, 3.4, kor, ota, 1.6, 2.1, 0); quti(3.2, 0.14, 3.3, kor, ota, -4.7, 2.02, 0);
    for (const z of [-1, 1]) {
      const tr = new THREE.Shape(), a = 5.5; tr.moveTo(-a, 1.62); tr.lineTo(a, 1.62); tr.absarc(a, 0.98, 0.64, Math.PI / 2, -Math.PI / 3.2, true); tr.lineTo(4.5, 0.03); tr.lineTo(-4.5, 0.03); tr.lineTo(-a - 0.35, 0.44); tr.absarc(-a, 0.98, 0.64, Math.PI * 1.25, Math.PI / 2, true);
      const ich = new THREE.Path(); ich.moveTo(-a, 1.5); ich.lineTo(a, 1.5); ich.absarc(a, 0.98, 0.52, Math.PI / 2, -Math.PI / 3.2, true); ich.lineTo(4.45, 0.15); ich.lineTo(-4.45, 0.15); ich.absarc(-a, 0.98, 0.52, Math.PI * 1.25, Math.PI / 2, true); tr.holes.push(ich);
      const tg = new THREE.ExtrudeGeometry(tr, { depth: 0.52, bevelEnabled: false }); tg.translate(0, 0, z * 1.42 - 0.26); mesh(tg, rez, ota);
      for (let i = 0; i < 40; i++) { quti(0.13, 0.07, 0.56, rez, ota, -4.4 + i * 0.226, 0.03, z * 1.42); }
      for (let i = 0; i < 7; i++) { const x = -4.35 + i * 1.45, w = sil(0.46, 0.46, 0.4, tq, ota, x, 0.6, z * 1.42, 28); w.rotation.x = Math.PI / 2; const h = sil(0.17, 0.2, 0.48, pol, ota, x, 0.6, z * 1.42, 16); h.rotation.x = Math.PI / 2; const r = mesh(new THREE.TorusGeometry(0.42, 0.07, 8, 28), rez, ota, x, 0.6, z * 1.62); }
      for (const x of [-5.5, 5.5]) { const w = sil(0.48, 0.48, 0.42, tq, ota, x, 0.98, z * 1.42, 20); w.rotation.x = Math.PI / 2; }
      for (let i = 0; i < 4; i++) { quti(1.5, 0.52, 0.34, i % 2 ? tq : kor, ota, -1.8 + i * 1.75, 2.44, z * 1.5); quti(0.12, 0.1, 0.05, pol, ota, -1.8 + i * 1.75, 2.44, z * 1.69); }
      quti(0.28, 0.24, 0.2, mat('#dfe6e4', 0.2, 0.2), ota, -6.5, 1.98, z * 1.1); const e = sil(0.36, 0.36, 0.07, tq, ota, -4.5, 3.24, z * 0.6, 24);
      quti(0.06, 0.42, 0.72, mat('#16222a', 0.6, 0.15), ota, -6.18, 2.68, z * 0.55).rotation.z = -0.76;
    }
    for (let i = 0; i < 6; i++) quti(0.1, 0.06, 1.8, tq, ota, 4.9 + i * 0.2, 2.22, 0);
  };

  // ---------- Uchirgich ----------
  const model = new THREE.Group(), mashina = new THREE.Group(); A.add(model); model.add(mashina); shassi(mashina);
  const PX = 7.15, PY = 2.75, KZ = 0.86, KASOS = 1.7, KUZ = 11; // burilish o'qi, konteyner o'qi, uzunlik
  const kont = new THREE.Group(); kont.position.set(PX, PY, 0); mashina.add(kont);
  const konteyner = (z, rang) => {
    const g = new THREE.Group(); g.position.set(0, -KASOS, z); kont.add(g); const kr = mat(rang, 0.2, 0.55), hl = mat(TOQ, 0.35, 0.5);
    const devor = new THREE.LatheGeometry([[0, 0], [0.7, 0], [0.74, 0.1], [0.74, KUZ], [0.68, KUZ], [0.68, 0.16], [0, 0.16]].map(p => new THREE.Vector2(...p)), 56).toNonIndexed(); devor.computeVertexNormals(); mesh(devor, kr, g);
    for (let i = 0; i < 9; i++) sil(0.785, 0.785, 0.12, hl, g, 0, 0.35 + i * 1.29, 0, 48); quti(0.16, 9.8, 0.1, hl, g, 0, 5.4, Math.sign(z) * 0.77); quti(0.5, 0.7, 0.16, hl, g, 0, 2.6, Math.sign(z) * 0.8); return g;
  };
  const kont1 = konteyner(KZ, YASHIL); konteyner(-KZ, YASHIL);
  const qopqoq = z => { const q = new THREE.Group(); mesh(new THREE.SphereGeometry(0.76, 40, 12, 0, 6.2832, 0, 1.05), mat('#8a8f80', 0.3, 0.5), q, 0, -0.42, 0); sil(0.78, 0.78, 0.1, mat(TOQ, 0.3, 0.5), q, 0, -0.04, 0, 40); return q; };
  const qop2 = qopqoq(); qop2.position.set(0, KUZ - KASOS + 0.06, -KZ); kont.add(qop2); const qop1 = qopqoq(); mashina.add(qop1);
  let oldKr; for (const z of [-1.74, 0, 1.74]) { oldKr = quti(1.9, 0.42, 0.12, mat(YASHIL, 0.2, 0.6), mashina, PX - 0.75, PY - 0.12, z); } for (const [z, h] of [[-1.71, 0.18], [0, 0.16], [1.71, 0.18]]) { const o = sil(0.13, 0.13, h, mat('#8b9086', 0.7, 0.35), mashina, PX, PY, z, 16); o.rotation.x = Math.PI / 2; } // tirgaklar tashqarida: konteyner ichi bo'sh, raketa yo'li ochiq
  const beshik = quti(0.34, 6.4, 0.5, mat(TOQ, 0.3, 0.6), kont, -0.55, 2.6, 0); // yotgan holatda pastda
  const gidro = [-0.35, 0.35].map(z => { const a = sil(0.13, 0.13, 1, mat(TOQ, 0.4, 0.5), mashina, 0, 0, 0, 16), b = sil(0.08, 0.08, 1, mat('#d5dbde', 0.95, 0.15), mashina, 0, 0, 0, 16); return { a, b, z }; });
  const oraga = (o, p, q) => { const d = q.clone().sub(p); o.position.copy(p).addScaledVector(d, 0.5); o.scale.y = d.length(); o.quaternion.setFromUnitVectors(v3(0, 1, 0), d.normalize()); };
  // Uchirgichning o'z radari: kabina ustida
  const radar = new THREE.Group(); mashina.add(radar); const rAyl = new THREE.Group(); radar.position.set(-4.5, 3.2, 0); radar.add(rAyl); sil(0.3, 0.42, 0.5, mat(TOQ), radar, 0, 0.2, 0); quti(0.3, 0.9, 0.3, mat(YASHIL), rAyl, 0, 0.75, 0);
  const lik = new THREE.Group(); lik.position.y = 1.35; rAyl.add(lik); const likG = new THREE.LatheGeometry(Array.from({ length: 12 }, (_, i) => new THREE.Vector2(i / 11 * 0.95, Math.pow(i / 11, 2) * 0.32)), 40); mesh(likG, mat('#7d8768', 0.2, 0.5, { side: THREE.DoubleSide }), lik); sil(0.03, 0.03, 0.75, mat(QORA), lik, 0, 0.38, 0, 8); sil(0.1, 0.14, 0.2, mat('#c9cdbf'), lik, 0, 0.75, 0, 16); sil(0.3, 0.3, 0.3, mat(TOQ), lik, 0, -0.14, 0, 20);

  // ---------- Raketa: ikki bosqich. Boshlanish nuqtasi soplo ----------
  const raketaYasa = () => {
    const r = new THREE.Group(), b1 = new THREE.Group(), b2 = new THREE.Group(); r.add(b1, b2); const oq = () => mat('#dfe2dc', 0.15, 0.4), kul = () => mat('#8f968f', 0.4, 0.4), qr = () => mat('#2a2d2c', 0.5, 0.5);
    const lat = (p, m, ota) => mesh(new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), 48), m, ota);
    lat([[0.36, 0.42], [0.6, 0.45], [0.6, 0.7], [0.575, 0.75], [0.575, 4.2], [0.5, 4.6], [0, 4.6]], oq(), b1); lat([[0.12, 0.45], [0.2, 0.3], [0.4, 0]], mat('#34302c', 0.6, 0.45, { side: THREE.DoubleSide }), b1); for (const y of [0.95, 2.6, 4.05]) sil(0.585, 0.585, 0.07, kul(), b1, 0, y, 0, 48);
    lat([[0, 4.66], [0.17, 4.62], [0.24, 4.66]], qr(), b2); lat([[0.24, 4.66], [0.47, 4.7], [0.47, 5.0], [0.44, 5.3], [0.33, 7.4], [0.17, 9.3], [0, 9.9]], oq(), b2); sil(0.452, 0.462, 0.08, kul(), b2, 0, 5.2, 0, 48); sil(0.36, 0.366, 0.06, kul(), b2, 0, 6.8, 0, 48); lat([[0.175, 9.25], [0.1, 9.6], [0, 9.92]], mat('#6d6f62', 0.3, 0.4), b2);
    const qanot = (ota, y, h, r0, r1) => { for (let i = 0; i < 4; i++) { const s = new THREE.Shape([[r0, 0], [r1, 0.05], [r1, h * 0.45], [r0, h]].map(p => new THREE.Vector2(...p))), g = new THREE.ExtrudeGeometry(s, { depth: 0.035, bevelEnabled: false }); g.translate(0, 0, -0.018); const f = mesh(g, kul(), ota, 0, y, 0); f.rotation.y = i * Math.PI / 2 + Math.PI / 4; } };
    qanot(b1, 0.5, 0.8, 0.55, 0.665); qanot(b2, 4.75, 0.9, 0.42, 0.65);
    const olov = new THREE.Group(); r.add(olov); const om = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide }), kon = (R, L, c, o) => { const g = new THREE.ConeGeometry(R, L, 28, 1, true); g.rotateX(Math.PI); g.translate(0, -L / 2, 0); const q = mesh(g, om(c, o), olov); q.userData.ruh = true; };
    kon(0.62, 7, '#ff7a22', 0.4); kon(0.45, 4.6, '#ffc766', 0.65); kon(0.28, 2.4, '#ffffff', 0.95); olov.traverse(o => { o.userData.ruh = true; });
    r.userData = { b1, b2, olov }; return r;
  };
  const raketa = raketaYasa(); model.add(raketa); const gazgen = new THREE.Group(); model.add(gazgen); gazgen.position.set(PX, PY - KASOS, KZ);
  sil(0.34, 0.42, 0.42, mat('#8f5a34', 0.6, 0.4), gazgen, 0, 0.4, 0, 28); for (let i = 0; i < 6; i++) sil(0.05, 0.05, 0.16, mat('#8f5a34', 0.7, 0.35), gazgen, Math.cos(i * 1.047) * 0.22, 0.68, Math.sin(i * 1.047) * 0.22, 10);
  soya(model); const shaffof = rentgen(kont1, { oq: 'y', shisha: 0.1 });
  const chiroq = new THREE.PointLight('#ffb060', 0, 60, 1.6); A.add(chiroq);

  // ---------- Kuzatuv radari (yonida, x = 200) ----------
  const kuzat = new THREE.Group(); kuzat.position.set(200, 0, 0); A.add(kuzat); shassi(kuzat); const kAyl = new THREE.Group(); kAyl.position.set(2.2, 2.2, 0); kuzat.add(kAyl); sil(0.7, 0.9, 1.3, mat(TOQ), kAyl, 0, 0.6, 0); quti(1.2, 2.2, 1.2, mat(YASHIL), kAyl, 0, 2.2, 0);
  const pan = new THREE.Group(); pan.position.set(0.75, 5.2, 0); pan.rotation.z = -0.16; kAyl.add(pan); quti(0.35, 5.2, 7.2, mat('#6d7a55', 0.2, 0.55), pan, 0, 0, 0); for (let i = 0; i < 17; i++) quti(0.12, 0.13, 6.9, mat('#a9b08f', 0.4, 0.4), pan, 0.22, -2.35 + i * 0.294, 0); for (const z of [-2.2, 0, 2.2]) quti(0.3, 5.0, 0.16, mat(TOQ), pan, -0.28, 0, z); soya(kuzat);
  const supur = new THREE.Mesh(new THREE.CircleGeometry(60, 40, -0.32, 0.64), new THREE.MeshBasicMaterial({ color: '#ffb020', transparent: true, opacity: 0.34, depthWrite: false, side: THREE.DoubleSide, fog: false })); supur.rotation.x = -Math.PI / 2; const supG = new THREE.Group(); supG.add(supur); supG.position.set(202.2, 5.4, 0); A.add(supG);

  // ---------- Yuqori osmon ----------
  const B = studiya(renderer, { osmon: '#0b1c33', yer: '#ffffff', tuman: [400, 900] }); yoritgich(B, 20, 3.8, [-20, 30, 26]); B.getObjectByName('yer').visible = false; gumbaz(B, '#040a18', '#7fb0d6', '#5f8fb8');
  const sayRasm = rasm(1024, 512, (c, w, h) => { c.fillStyle = '#3f6f94'; c.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { c.globalAlpha = 0.05 + tas(i, 33) * 0.16; c.fillStyle = i % 5 ? '#f3f8fb' : '#56705a'; const x = tas(i, 31) * w, y = tas(i, 32) * h, r = 5 + tas(i, 34) * 30; for (const d of [-w, 0, w]) { c.beginPath(); c.ellipse(x + d, y, r * 2.2, r * 0.7, tas(i, 35) - 0.5, 0, 7); c.fill(); } } });
  sayRasm.wrapS = THREE.RepeatWrapping; sayRasm.repeat.set(6, 3); sayRasm.wrapT = THREE.RepeatWrapping; const say = mesh(new THREE.SphereGeometry(260, 96, 64), new THREE.MeshStandardMaterial({ map: sayRasm, roughness: 1, fog: false }), B, 0, -292, -60); say.geometry.rotateZ(Math.PI / 2);
  const nishonYasa = () => { const g = new THREE.Group(); mesh(new THREE.LatheGeometry([[0, 0], [0.62, 0], [0.7, 0.12], [0.62, 0.5], [0.12, 3.4], [0, 3.55]].map(p => new THREE.Vector2(...p)), 40), mat('#3c3a38', 0.5, 0.45), g); sil(0.655, 0.665, 0.08, mat('#77726a', 0.6, 0.4), g, 0, 0.36, 0, 40); mesh(new THREE.LatheGeometry([[0.2, 2.95], [0.12, 3.42], [0, 3.58]].map(p => new THREE.Vector2(...p)), 28), new THREE.MeshBasicMaterial({ color: '#ff9a4a' }), g); return g; };
  const nishonB = nishonYasa(); B.add(nishonB); const raketaB = raketaYasa(); B.add(raketaB); soya(raketaB); const nurB = new Dog(B, 90, true), tutB = new Dog(B, 60, false);
  const chiziq = new THREE.InstancedMesh(new THREE.BoxGeometry(0.025, 5, 0.025), new THREE.MeshBasicMaterial({ color: '#dcecff', transparent: true, opacity: 0.4, fog: false }), 90); B.add(chiziq);
  const yolChiz = (d, tez, t) => { const q = new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), d); for (let i = 0; i < 90; i++) { const s = (kasr(tas(i, 41) - t * tez) - 0.5) * 70, a = tas(i, 42) * 6.283, r = 3.5 + tas(i, 43) * 13, p = v3(Math.cos(a) * r, 0, Math.sin(a) * r).applyQuaternion(q).addScaledVector(d, s); if (p.z > 9) p.z = -p.z; M4.compose(p, q, v3(1, 1, 1)); chiziq.setMatrixAt(i, M4); } chiziq.instanceMatrix.needsUpdate = true; };

  // ---------- Yoritish sxemasi (A ichida) ----------
  const nishonA = nishonYasa(); A.add(nishonA); nishonA.scale.setScalar(2.1); const nurM = new THREE.MeshBasicMaterial({ color: '#ffb020', transparent: true, opacity: 0.4, depthWrite: false, side: THREE.DoubleSide, fog: false }), nurlar = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 0.25, 1, 28, 1, true), nurM); A.add(nurlar);

  // ---------- Xarita: masofa ----------
  const D = studiya(renderer, { osmon: '#0d2029', yer: '#1d3f48', tuman: [60, 160] }); yoritgich(D, 14, 2.6, [-10, 22, 10]); const KM = 8 / 400;
  const xarRasm = rasm(1024, 1024, (c, w) => { c.fillStyle = '#28505a'; c.fillRect(0, 0, w, w); for (let i = 0; i < 700; i++) { c.globalAlpha = 0.05 + tas(i, 53) * 0.12; c.fillStyle = i % 3 ? '#3c6a66' : '#1b3b46'; c.beginPath(); c.ellipse(tas(i, 51) * w, tas(i, 52) * w, 14 + tas(i, 54) * 60, 8 + tas(i, 55) * 34, tas(i, 56) * 3, 0, 7); c.fill(); } }); D.getObjectByName('yer').geometry = new THREE.CircleGeometry(40, 64); D.getObjectByName('yer').material.map = xarRasm; D.getObjectByName('yer').material.color.set('#ffffff');
  const halqalar = [100, 200, 300, 400].map(k => { const h = new THREE.Mesh(new THREE.RingGeometry(k * KM - 0.035, k * KM + 0.035, 128), new THREE.MeshBasicMaterial({ color: k === 400 ? '#ffb020' : '#cfe3e4', transparent: true, fog: false })); h.rotation.x = -Math.PI / 2; h.position.y = 0.03; D.add(h); return { h, k }; });
  const doira = new THREE.Mesh(new THREE.CircleGeometry(1, 128), new THREE.MeshBasicMaterial({ color: '#ffb020', transparent: true, opacity: 0.17, depthWrite: false, fog: false })); doira.rotation.x = -Math.PI / 2; doira.position.y = 0.02; D.add(doira); const belgi = new THREE.Group(); D.add(belgi);
  const sam = new THREE.Group(); D.add(sam); { const s = new THREE.Shape([[0, 1.5], [0.16, 0.9], [0.18, 0.35], [1.25, -0.35], [1.25, -0.6], [0.2, -0.3], [0.16, -0.95], [0.55, -1.3], [0.55, -1.48], [0, -1.32], [-0.55, -1.48], [-0.55, -1.3], [-0.16, -0.95], [-0.2, -0.3], [-1.25, -0.6], [-1.25, -0.35], [-0.18, 0.35], [-0.16, 0.9]].map(p => new THREE.Vector2(...p))), g = new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.05, bevelSegments: 2 }); g.rotateX(-Math.PI / 2); mesh(g, mat('#e6ecec', 0.3, 0.4), sam); soya(sam); }

  // ---------- Vaqtlar ----------
  const T = V.davomiylik, S = Object.fromEntries(V.sahnalar.map(s => [s.id, s])), sz = V.soz.bind(V);
  const tYen = sz('ochish', 'ikkinchi') - 0.35, tKuch = sz('ochish', 'birinchi') - 0.45, tGaz = sz('ochish', 'gaz') - 0.1, tUni = sz('itarish', 'uni'), tYon = sz('yoqish', 'yonadi'), tTash = sz('radar', 'tashlab'), tRak = sz('radar', 'Raketa') - 0.1, tOz = sz('yoritish', 'oʻz'), tQay = sz('yoritish', 'Raketa');
  // Uchirish fizikasi, u - haqiqiy soniya. 26 m/s bilan otiladi, 2,4 s da dvigatel yonadi (taxminiy qiymatlar)
  const U1 = 2.4, bal = u => 26 * u - 4.9 * u * u, egil = u => 0.5 * osish(u, 1.35, U1) + 0.12 * osish(u, U1, 4.6), JOY = v3(PX, PY - KASOS + 0.98, KZ);
  const raketaJoy = u => { const f = egil(u), d = v3(-Math.sin(f), Math.cos(f), 0), du = Math.max(0, u - U1), m = JOY.clone().add(v3(0, 5 + bal(Math.min(u, U1)) + 2.5 * du, 0)).addScaledVector(d, 17 * du * du); return { p: m.clone().addScaledVector(d, -5), m, d, f }; };
  const tDv = sz('yoqish', 'dvigatel') - 0.12, K1 = 1.3, tOch = sz('yakun', 'oʻchiq') - 0.1, N1 = S.namoyish.b + 1.55;
  const U0 = 0.2, uVaqt = t => {
    if (t < K1) return ora(U0, 0.72, t / K1); if (t < S.ilgak.o) return ora(0.62, 1.0, (t - K1) / (S.ilgak.o - K1));
    if (t < tUni) return 0; if (t < S.itarish.o) return 0.075 * Math.pow((t - tUni) / (S.itarish.o - tUni), 1.6);
    if (t < N1) return ora(0.075, 1.05, Math.pow((t - S.namoyish.b) / 1.55, 1.25)); if (t < S.namoyish.o) return ora(0.95, 1.6, (t - N1) / (S.namoyish.o - N1));
    if (t < tDv) return ora(1.6, 2.2, (t - S.yoqish.b) / (tDv - S.yoqish.b)); if (t < tYon) return ora(2.2, U1, (t - tDv) / (tYon - tDv)); if (t < S.yoqish.o) return U1 + (t - tYon) * 0.95;
    if (t < S.nega.o) return ora(U1 + 0.02, U1 + 0.4, (t - S.nega.b) / (S.nega.o - S.nega.b));
    if (t >= S.yakun.b) return t < tOch ? 0 : U0 * Math.pow((t - tOch) / (T - tOch), 1.5); return 0;
  };
  // ---------- Kameralar ----------
  // Har kadr: [boshlanish vaqti, k => kamera]. k kadr ichida 0 dan 1 gacha: kamera sekin suriladi.
  const L3 = (p, q, k) => p.map((v, i) => ora(v, q[i], k)), sur = (j0, j1, n0, n1, fov = 31, f1 = fov) => k => ({ joy: L3(j0, j1, k), nishon: L3(n0, n1, k), fov: ora(fov, f1, k) });
  const izla = (nq, j0, j1, fov = 31) => (k, t) => { const R = raketaJoy(uVaqt(t)), n = R.p.clone().addScaledVector(R.d, nq).toArray(), o = L3(j0, j1, k); return { joy: n.map((v, i) => v + o[i]), nishon: n, fov }; };
  const nK = v3(0.62, -0.72, 0.1).normalize(), past1 = [[0.6, 1.3, 12.5], [6.9, 13.6, KZ]];
  const KADRLAR = [
    [0, sur(past1[0], [0.9, 1.3, 13], past1[1], [6.9, 16.5, KZ], 52)], [K1, izla(1.2, [-7, -3.4, 11], [-3, -4.4, 11.5], 38)],
    [S.savol.b, sur([-25, 1.6, 27], [-23, 2.2, 31], [0, 5, 0], [0.4, 5.2, 0], 34)], [sz('savol', 'Toʻrt') - 0.06, sur([19, 5, 24], [17, 9, 27], [5.4, 6.2, 0], [5.6, 7, 0], 33)], [sz('savol', 'unda') - 0.06, sur([14.5, 25, 17], [12, 21, 14.5], [6.4, 6.4, 0.4], [6.6, 7.4, 0.5], 32)],
    [S.ochish.b, sur([0.5, 7.4, 39], [2.4, 7.2, 35], [5.6, 6.2, KZ], [5.9, 6.2, KZ], 29)], [tYen, sur([14.4, 12.4, 12], [12.6, 11.6, 11.4], [6.9, 9.3, KZ], [6.9, 9.1, KZ], 34)], [tKuch, sur([1.2, 2.6, 13], [2.6, 3.4, 13.4], [6.9, 4.9, KZ], [6.9, 5.1, KZ], 36)],
    [tGaz, sur([12.2, 1.0, 7.4], [10.6, 1.3, 7], [7.1, 1.7, KZ], [7.1, 1.85, KZ], 32)], [tUni - 0.06, sur([3.6, 2.2, 18], [1.8, 4.6, 26], [6.8, 3, KZ], [6.6, 6.6, KZ], 32)],
    [S.namoyish.b, sur([-3.2, 50, 11], [-1.8, 53, 9], [6.6, 6, KZ], [6.8, 14, KZ], 28)], [N1, (k, t) => { const m = raketaJoy(uVaqt(t)).m; return { joy: [-4, 20 + 4 * k, 45], nishon: [m.x - 1, m.y - 2.4, KZ], fov: 31 }; }],
    [S.yoqish.b, izla(4.6, [17, 3, 25], [-3, 6, 31], 33)], [tDv, izla(0.6, [6.5, -5, 11], [5, -6, 13], 40)], [tYon + 0.55, (k, t) => { const m = raketaJoy(uVaqt(t)).m, q = ora(0.55, 0.96, yumshoq(k)); return { joy: [16, 9, 42], nishon: [ora(4, m.x, q), ora(26, m.y, q), KZ], fov: 40 }; }],
    [S.nega.b, sur([34, 6, 138], [22, 7, 142], [2, 20, 0], [2, 21, 0], 32)], [sz('nega', 'mashina') - 0.06, sur([-17, 2.4, 20], [-15, 3.4, 23], [0.6, 4.4, 0], [0.8, 4.6, 0], 36)],
    [S.nishon.b, sur(nK.clone().multiplyScalar(17).add(v3(3.4, 1.4, 3)).toArray(), nK.clone().multiplyScalar(10.5).add(v3(2.6, 1, 2.4)).toArray(), [0, 0.2, 0], [0, 0.2, 0], 34)], [sz('nishon', 'toʻrt') - 0.06, sur([-10, 4, 14], [-6, 3.4, 15.5], [0, 0.4, 0], [0, 0.2, 0], 34)], [sz('nishon', 'ballistik') - 0.06, sur([7, 5, 8.5], [8.5, 4, 9.5], [-0.3, 0.6, 0], [-0.3, 0.4, 0], 38)],
    [S.radar.b, sur([211, 1.7, 13], [209.5, 2.1, 14.5], [202, 5.2, 0], [202, 5.4, 0], 42)], [sz('radar', 'koʻradigan') - 0.06, sur([172, 26, 52], [178, 24, 50], [203, 4.6, 0], [203, 4.6, 0], 32)],
    [tRak, sur([-13, -1, 21], [-11, 1, 22], [0, 0.4, 0], [0, 0.4, 0], 34)], [sz('radar', 'bosqichini') - 0.06, sur([-9, 12, 13.5], [-6, 10.5, 17], [0.4, -0.8, 0], [0.9, -1.4, 0], 40)],
    [S.yoritish.b, sur([-12.5, 3.4, 6.6], [-11.6, 3, 8], [-4.5, 4.7, 0], [-4.7, 5, 0], 36)], [sz('yoritish', 'nishonni') - 0.06, sur([-26, 7, 134], [-18, 8, 138], [-5, 19.5, 0], [-5, 20, 0], 32)],
    [tQay, (k, t) => { const q = yorHolat(t), y = q.R.clone().addScaledVector(q.d, -13 + 1.5 * k).add(v3(5 - k, 1.5, 9.5)), n = q.R.clone().lerp(q.N, 0.42); return { joy: y.toArray(), nishon: n.toArray(), fov: 44 }; }],
    [S.masofa.b, sur([-0.5, 17, 5], [3, 31, 32], [0, 0, 0], [0, 0, 0.5], 34)],
    [S.yakun.b, sur([24, 3.4, 33], [21, 3.2, 31], [3.6, 5.4, 0], [3.8, 5.6, 0], 33)], [tOch, k => ({ joy: L3([0.2, 1.3, 11.8], past1[0], k), nishon: L3([6.9, 10.4, KZ], past1[1], k), fov: 52 })]
  ];
  for (let i = 1; i < KADRLAR.length; i++) if (KADRLAR[i][0] <= KADRLAR[i - 1][0]) throw new Error(`Kadrlar tartibi buzilgan: ${i}`);
  const kameraT = t => { let i = KADRLAR.length - 1; while (i && t < KADRLAR[i][0]) i--; const b = KADRLAR[i][0], o = KADRLAR[i + 1]?.[0] ?? T; return KADRLAR[i][1](qis((t - b) / (o - b)), t); };
  // Nishon va raketaning yoritish sahnasidagi joyi: kamera ham, sahna ham shundan oladi
  const yorHolat = t => { const k = qis((t - S.yoritish.b) / (S.yoritish.o - S.yoritish.b)), e = yumshoq(k) * 0.93 + 0.07 * k, N = v3(ora(-20, -13.5, k), ora(46, 37, k), 0), R = v3(ora(1, -11.2, e), ora(14, 31, e), 0); return { N, R, d: N.clone().sub(R).normalize() }; };

  { const k = mashina.clone(true); const yo = []; k.traverse(o => { if (o.userData.ruh) yo.push(o); if (o.isMesh) { const eski = o.material; o.material = mat(eski.color.clone().multiplyScalar(1.5), 0.2, 0.55); } }); yo.forEach(o => o.removeFromParent()); k.scale.setScalar(0.19); k.position.set(-0.1, 0, 0); belgi.add(k); }

  const soplo = v3(0, 0, 0);
  function holat(t) {
    const s = V.sahnalar.find(q => t < q.o) ?? S.yakun, id = s.id, u = uVaqt(t), R = raketaJoy(u); tutun.bosh(); nur.bosh(); nurB.bosh(); tutB.bosh();
    const yakinA = !['nishon', 'masofa'].includes(id), yorS = id === 'yoritish';
    // Konteynerlar: yotgan holatdan tik holatga
    const tik = id === 'savol' ? osish(t, S.savol.b + 0.35, sz('savol', 'unda') - 0.1) : 1; kont.rotation.z = (1 - tik) * Math.PI / 2 * 0.985;
    for (const g of gidro) { const p = v3(3.4, 2.35, g.z), q = kont.position.clone().add(v3(-0.62, 2.6, g.z).applyAxisAngle(v3(0, 0, 1), kont.rotation.z)), o = p.clone().lerp(q, 0.55); oraga(g.a, p, o); oraga(g.b, o, q); }
    // Qopqoq: yopiq, yoki gaz bosimi bilan uchib ketgan
    const qu = u - 0.03, ochiq = qu > 0 || yorS || id === 'nega'; if (!ochiq) { qop1.position.copy(kont.position).add(v3(0, KUZ - KASOS + 0.06, KZ).applyAxisAngle(v3(0, 0, 1), kont.rotation.z)); qop1.rotation.set(0, 0, kont.rotation.z); }
    else { const w = Math.min(qu, 2.05), y = PY - KASOS + KUZ + 9 * w - 4.9 * w * w * 1.55; qop1.position.set(PX + 4.6 * w, Math.max(0.35, y), KZ + 1.2 * w); qop1.rotation.set(w * 2, 0, -w * 4.2); } qop1.visible = !yorS;
    // Rentgen
    const x = id === 'ochish' || id === 'itarish' || id === 'namoyish' ? osish(t, S.ochish.b + 0.15, S.ochish.b + 1.5) * (1 - osish(t, S.namoyish.b + 0.5, S.namoyish.b + 1.5)) : 0; shaffof(x);
    gazgen.visible = x > 0.001; oldKr.visible = x < 0.5; raketa.visible = ((x > 0.001 || u > 0.03) || id === 'yakun') && !yorS && !(id === 'savol') && id !== 'radar';
    raketa.position.copy(R.p); raketa.rotation.set(0, 0, R.f); raketa.scale.setScalar(1); const { b1, b2, olov } = raketa.userData; b1.visible = true;
    yondir(b2, oyna(t, tYen, tKuch)); yondir(b1, oyna(t, tKuch, tGaz)); yondir(gazgen, oyna(t, tGaz, S.itarish.b + 1.2)); mashina.traverse(o => { if (o.isMesh && o.material.emissive && !o.userData.ruh && o.parent !== kont1) { o.material.emissive.set('#ffb020'); o.material.emissiveIntensity = 0; } });
    radar.traverse(o => { if (o.isMesh) o.material.emissiveIntensity = 0.7 * oyna(t, tOz, tQay + 0.3); }); if (id === 'nega') { const k = oyna(t, sz('nega', 'mashina'), S.nega.o); mashina.traverse(o => { if (o.isMesh && o.material.emissive && !o.userData.ruh) o.material.emissiveIntensity = 0.09 * k; }); }
    // Gaz: konteyner ichida va og'zida
    if (x > 0.5) { const k = osish(t, tGaz, S.itarish.b + 1.3), tub = PY - KASOS + 0.75, ust = R.p.y + 0.15; for (let i = 0; i < 60; i++) { const q = kasr(tas(i, 60) + t * (0.35 + tas(i, 61) * 0.4)), y = ora(tub, Math.max(tub + 0.25, ust), q); tutun.yoz(v3(PX + (tas(i, 62) - 0.5) * 0.75, y, KZ + (tas(i, 63) - 0.5) * 0.75), 0.55 + tas(i, 64) * 0.35, 0.7 * k * (1 - osish(t, S.namoyish.b, S.namoyish.b + 1.2)), i % 3 ? '#ffc98a' : '#ffffff'); } nur.yoz(v3(PX, tub + 0.2, KZ + 0.2), 2.4, 0.5 * k * (1 - osish(t, S.namoyish.b, S.namoyish.b + 1.2)), '#ff9a4a'); }
    if (u > 0.03 && u < 4) for (let i = 0; i < 90; i++) { const tug = 0.03 + i * 0.0075, a = u - tug; if (a <= 0 || a > 2.6) continue; const f = tas(i, 70) * 6.283, r = 0.35 + a * (1.4 + tas(i, 71) * 2.2), o = 0.7 + a * 2.6; tutun.yoz(v3(PX + Math.cos(f) * r + a * 1.4, PY - KASOS + KUZ + 0.2 + a * (1.2 + tas(i, 72) * 2.4), KZ + Math.sin(f) * r - 0.6), o, 0.34 * Math.min(1, a * 9) * Math.pow(1 - a / 2.6, 1.5), '#eceae2'); }
    // Dvigatel olovi va izi
    const yonik = yakinA && raketa.visible ? osish(u, U1, U1 + 0.05) : 0; olov.visible = yonik > 0.01; olov.scale.set(1, yonik * (1 + 0.09 * Math.sin(t * 71) + 0.05 * Math.sin(t * 113)), 1); chiroq.intensity = yonik * 900; chiroq.position.copy(R.p).addScaledVector(R.d, -3);
    if (yonik) { nur.yoz(R.p.clone().addScaledVector(R.d, -0.6), 5.2, 0.85 * yonik, '#ffb45a'); nur.yoz(R.p.clone().addScaledVector(R.d, -2.6), 8, 0.35 * yonik, '#ff8a3a'); for (let i = 0; i < 90; i++) { const tug = U1 + i * 0.02, a = u - tug; if (a <= 0) break; const q = raketaJoy(tug); tutun.yoz(q.p.addScaledVector(q.d, -5 - a * 16).add(v3((tas(i, 80) - 0.5) * (1 + a * 3), 0, (tas(i, 81) - 0.5) * (1 + a * 3))), 2.6 + a * 6, 0.55 * Math.min(1, a * 6) * Math.max(0, 1 - a / 2.4), '#ddd8cc'); } }
    // Kuzatuv radari
    kAyl.rotation.y = supG.rotation.y = -t * 1.15 + 1.2; supG.visible = id === 'radar';
    // Nishonni yoritish sxemasi
    nishonA.visible = nurlar.visible = yorS; let yorR = null, nA = null;
    if (yorS || id === 'yoritish') { const k = (t - S.yoritish.b) / (S.yoritish.o - S.yoritish.b); nA = yorHolat(t).N; const nd = v3(0.6, -0.8, 0).normalize(); nishonA.quaternion.setFromUnitVectors(v3(0, 1, 0), nd); nishonA.position.copy(nA).addScaledVector(nd, -3); for (let i = 0; i < 26; i++) nur.yoz(nA.clone().addScaledVector(nd, -2 - i * 0.75), 3.4 - i * 0.09, 0.42 * (1 - i / 26), i < 4 ? '#ffe0b0' : '#ff8a4a');
      yorR = yorHolat(t).R; const rd = nA.clone().sub(yorR).normalize(); raketa.visible = true; b1.visible = false; raketa.scale.setScalar(1.6); raketa.quaternion.setFromUnitVectors(v3(0, 1, 0), rd); raketa.position.copy(yorR).addScaledVector(rd, -7.4 * 1.6);
      for (let i = 0; i < 40; i++) tutun.yoz(yorR.clone().addScaledVector(rd, -5 - i * 0.8).add(v3(0, -0.004 * i * i, 0)), 1 + i * 0.05, 0.4 * (1 - i / 40), '#eeeae0'); nur.yoz(yorR.clone().addScaledVector(rd, -4.6), 3.6, 0.8, '#ffb45a');
      const m = v3(-4.5, 4.6, 0), yo = osish(t, tOz - 0.1, tOz + 0.6); lik.quaternion.setFromUnitVectors(v3(0, 1, 0), nA.clone().sub(m).normalize()); oraga(nurlar, m, m.clone().lerp(nA, Math.max(0.01, yo))); nurlar.visible = yo > 0.01; nurM.opacity = 0.42 * yo;
      const qa = osish(t, tQay + 0.2, tQay + 0.7); if (qa) for (let i = 0; i < 9; i++) { const q = kasr(i / 9 + t * 0.7); nur.yoz(nA.clone().lerp(yorR, q), 1.5, qa * 0.95 * Math.sin(Math.PI * qis(q * 1.05)), '#bfe9ff'); nur.yoz(nA.clone().lerp(yorR, q), 0.75, qa, '#ffffff'); } }
    else lik.rotation.set(0, 0, 1.15);
    // Yuqori osmon: nishon va bosqich ajralishi
    nishonB.visible = id === 'nishon'; raketaB.visible = id === 'radar'; say.rotation.x = t * 0.006;
    const nd = v3(0.62, -0.72, 0.1).normalize(); if (id === 'nishon') { yolChiz(nd, 1.5, t); nishonB.quaternion.setFromUnitVectors(v3(0, 1, 0), nd); nishonB.position.copy(nd).multiplyScalar(-1.7); for (let i = 0; i < 46; i++) { const j = tas(i, 90) - 0.5 + 0.35 * Math.sin(t * 40 + i * 3); nurB.yoz(nd.clone().multiplyScalar(1.95 - i * 0.4).add(v3(j * 0.2, j * 0.15, 0)), 0.9 + i * 0.05, 0.2 * Math.pow(1 - i / 46, 1.2), i < 4 ? '#ffc890' : '#ff6a2a'); } }
    const rd = v3(-0.56, 0.82, 0).normalize(), aj = Math.max(0, t - tTash); if (id === 'radar') { yolChiz(rd.clone().negate(), 1.1, t); const e = raketaB.userData; raketaB.quaternion.setFromUnitVectors(v3(0, 1, 0), rd); raketaB.position.copy(rd).multiplyScalar(-5 + aj * 0.5); e.b1.position.set(0.1 * aj * aj, -1.7 * aj - 0.45 * aj * aj, 0.15 * aj); e.b1.rotation.z = -0.13 * aj * aj; const bir = 1 - osish(t, tTash - 0.35, tTash - 0.1), ikki = osish(t, tTash + 0.35, tTash + 0.6), k = Math.max(bir, ikki); e.olov.visible = k > 0.01; e.olov.position.y = ikki > 0 ? 4.6 : 0; e.olov.scale.set(ikki ? 0.6 : 1, k * (ikki ? 0.7 : 1) * (1 + 0.08 * Math.sin(t * 71)), ikki ? 0.6 : 1); const n = raketaB.localToWorld(v3(0, e.olov.position.y - 0.6, 0)); nurB.yoz(n, ikki ? 3.4 : 5, 0.8 * k, '#ffb45a'); if (aj && aj < 0.9) for (let i = 0; i < 14; i++) tutB.yoz(raketaB.localToWorld(v3(Math.cos(i * 0.9) * (0.4 + aj * 2), 4.5 - aj * 1.5, Math.sin(i * 0.9) * (0.4 + aj * 2))), 0.7 + aj * 2.4, 0.4 * (1 - aj / 0.9), '#ffffff'); }
    // Xarita
    const km = 400 * osish(t, S.masofa.b + 0.6, sz('masofa', 'kilometr') + 0.2); doira.scale.setScalar(Math.max(0.01, km * KM)); halqalar.forEach(h => { h.h.material.opacity = 0.9 * qis((km - h.k + 14) / 14); }); { const k = (t - S.masofa.b) / (S.masofa.o - S.masofa.b), f = 0.95 + k * 0.1, r = ora(11.5, 8.6, k); sam.position.set(Math.cos(f) * r, 1.5, -Math.sin(f) * r * 0.9); sam.rotation.y = f + Math.PI / 2; }

    // ---------- Kadr ----------
    const ajr = id === 'radar' && t >= tRak, sahna = id === 'nishon' || ajr ? B : id === 'masofa' ? D : A;
    const kamera = kameraT(t);
    const dona = (p, x) => p.localToWorld(x), ekD = u >= U1 && id !== 'nega', L = (matn, nuqta, joy, k, q = {}) => ({ matn, nuqta, joy, k, ...q });
    return {
      sahna, kamera, butun: null,
      eslatma: ['nega', 'yoritish', 'masofa', 'nishon', 'radar'].includes(id) ? 'Illyustratsiya, masshtab shartli' : 'Illyustratsiya',
      sarlavha: { matn: 'S-300V4', k: oyna(t, sz('savol', 'S-300V4'), sz('savol', 'Toʻrt') + 0.2), y: 300 },
      yorliqlar: [
        L('Dvigatel oʻchiq', dona(raketa, v3(0, 0.15, 0.3)), [80, 420], oyna(t, K1 + 0.15, S.ilgak.o + 0.2) * (id === 'ilgak')),
        L('Raketa', dona(kont1, v3(0, 6.5, 0.8)), [80, 330], oyna(t, sz('savol', 'Toʻrt') + 0.05, sz('savol', 'unda') - 0.06, 0.2), { izoh: '≈4,6 t, ≈10 m' }),
        L('2-bosqich', dona(raketa, v3(0, 6.6, 0.3)), [80, 420], oyna(t, tYen, tKuch), { izoh: 'yengil, nishonga boradi' }), L('1-bosqich', dona(raketa, v3(0, 2.8, 0.55)), [80, 420], oyna(t, tKuch, tGaz), { izoh: 'kuchli, tezlashtiradi' }), L('Gaz generatori', dona(gazgen, v3(0, 0.4, 0.3)), [80, 420], oyna(t, tGaz, S.itarish.b + 1.2)),
        L('Gaz bosimi', v3(PX, Math.max(1.9, R.p.y - 0.15), KZ + 0.3), [80, 420], oyna(t, S.itarish.b + 1.3, S.itarish.o - 0.6)),
        L('Olov yuqorida', R.p.clone().addScaledVector(R.d, -2), [80, 480], id === 'nega' ? oyna(t, sz('nega', 'olov'), sz('nega', 'mashina') + 0.2) : 0, { izoh: 'taxminan 20–50 m' }), L('Mashina joyida', v3(-2, 3, 1.5), [80, 900], id === 'nega' ? oyna(t, sz('nega', 'mashina'), S.nega.o) : 0),
        L('Ballistik nishon', v3(0, 0, 0.4), [80, 420], id === 'nishon' ? oyna(t, sz('nishon', 'ballistik'), S.nishon.o, 0.2) : 0), L('Kuzatuv radari', dona(pan, v3(0.3, 1, 1)), [80, 400], id === 'radar' && !ajr ? oyna(t, sz('radar', 'koʻradigan'), tRak, 0.2) : 0), L('1-bosqich ajraldi', raketaB.userData.b1.localToWorld(v3(0, 2.4, 0.5)), [80, 1180], ajr ? oyna(t, tTash + 0.1, tTash + 1.45) : 0),
        L('Uchirgich radari', v3(-4.5, 4.7, 0.5), [80, 420], yorS ? oyna(t, tOz - 0.1, sz('yoritish', 'nishonni') - 0.06, 0.18) : 0), L('Qaytgan signal', nA && yorR ? nA.clone().lerp(yorR, 0.5) : soplo, [930, 560], yorS ? oyna(t, tQay + 0.5, S.yoritish.o - 0.1) : 0, { tomon: 'ong' })
      ],
      sanoqlar: [
        { nom: 'BALANDLIK, taxminan', qiymat: `${Math.max(0, bal(Math.min(u, U1))).toFixed(0)} m`, x: 100, y: 290, k: oyna(t, N1, tYon + 0.1, 0.15) }, { nom: 'DVIGATEL', qiymat: ekD ? 'YONIQ' : 'OʻCHIQ', x: 560, y: 290, rang: ekD ? '#ffb020' : '#fff', k: oyna(t, N1, S.yoqish.o - 0.1, 0.15) },
        { nom: 'NISHON TEZLIGI, eng koʻpi', qiymat: `${(4.5 * osish(t, sz('nishon', 'sekundiga'), sz('nishon', 'kilometrgacha') + 0.3)).toFixed(1).replace('.', ',')} km/s`, x: 100, y: 1190, ulush: osish(t, sz('nishon', 'sekundiga'), sz('nishon', 'kilometrgacha') + 0.3), k: oyna(t, sz('nishon', 'sekundiga') - 0.1, S.nishon.o) },
        { nom: 'EʼLON QILINGAN MASOFA', qiymat: `${km.toFixed(0)} km`, x: 100, y: 300, ulush: km / 400, k: oyna(t, S.masofa.b + 0.4, S.masofa.o) }
      ]
    };
  }
  return { sahna: A, model, kadr: holat };
}
