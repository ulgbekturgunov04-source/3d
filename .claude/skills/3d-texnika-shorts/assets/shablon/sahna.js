// NAMUNA SAHNA: planetar reduktor. Yangi mavzuda shu faylni qayta yozing, dvigatel.js ga tegmang.
import { kameraYoli, rentgen, yondir, studiya, soya, osish, oyna, ora, yumshoq } from './dvigatel.js';

export default function qur({ THREE, V, renderer }) {
  const sahna = studiya(renderer, { osmon: '#a9c0c8', yer: '#b9a582' }), model = new THREE.Group(); sahna.add(model); model.position.y = 3.6;
  const mat = (color, metalness = 0.75, roughness = 0.35) => new THREE.MeshStandardMaterial({ color, metalness, roughness });
  const mesh = (g, m, ota = model) => { const o = new THREE.Mesh(g, m); ota.add(o); return o; };
  const sil = (r, h, x, m, ota, n = 64) => { const o = mesh(new THREE.CylinderGeometry(r, r, h, n), m, ota); o.rotation.z = Math.PI / 2; o.position.x = x; return o; };

  // Tishli gʻildirak: oʻqi X boʻylab. Tish soni haqiqiy, shu sabab nisbat ham koʻzga toʻgʻri koʻrinadi.
  const M = 0.1, Zq = 18, Zs = 18, Zh = 54;
  const tish = (z, ichki) => { const p = [], r = z * M / 2, a = ichki ? r + 0.12 : r - 0.12, b = ichki ? r - 0.09 : r + 0.09; for (let i = 0; i < z; i++) for (const [u, R] of [[-0.33, a], [-0.14, b], [0.14, b], [0.33, a]]) { const f = (i + u) / z * Math.PI * 2; p.push(new THREE.Vector2(Math.cos(f) * R, Math.sin(f) * R)); } return p; };
  const gildirak = (z, qalin, teshik) => { const s = new THREE.Shape(tish(z)); if (teshik) s.holes.push(new THREE.Path().absarc(0, 0, teshik, 0, 7, true)); const g = new THREE.ExtrudeGeometry(s, { depth: qalin, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 1, curveSegments: 32 }); g.translate(0, 0, -qalin / 2); g.rotateY(Math.PI / 2); return g; };

  const quyosh = new THREE.Group(), vodilo = new THREE.Group(); model.add(quyosh, vodilo);
  mesh(gildirak(Zq, 0.8), mat('#d8a23a', 0.8, 0.3), quyosh); sil(0.34, 3.2, -1.9, mat('#8d979c'), quyosh);
  const korsatkich = (x, uz, rang, ota) => { const g = new THREE.Group(); ota.add(g); sil(0.62, 0.3, x, mat('#30383c', 0.6, 0.5), g); const d = mesh(new THREE.BoxGeometry(0.22, uz, 0.34), mat(rang, 0.1, 0.45), g); d.position.set(x, uz / 2 + 0.3, 0); return g; };
  korsatkich(-3.4, 1.5, '#ffb020', quyosh); korsatkich(3.5, 1.5, '#ffb020', vodilo);
  const sayyora = [0, 1, 2].map(i => { const f = i * Math.PI * 2 / 3, g = new THREE.Group(), y = Math.cos(f) * 1.8, z = Math.sin(f) * 1.8; vodilo.add(g); g.position.set(0, y, z); mesh(gildirak(Zs, 0.74, 0.3), mat('#7fa3b5', 0.75, 0.32), g); const o = sil(0.28, 1.5, 0.35, mat('#c7ced1', 0.9, 0.25), vodilo); o.position.y = y; o.position.z = z; return g; });
  sil(2.35, 0.24, 0.95, mat('#58646a', 0.7, 0.45), vodilo); sil(0.5, 2.8, 2.3, mat('#8d979c'), vodilo);

  // Halqa: ichki tishli, qobiqqa mahkam
  const hs = new THREE.Shape().absarc(0, 0, 3.12, 0, Math.PI * 2, false); hs.holes.push(new THREE.Path(tish(Zh, true).reverse()));
  const hg = new THREE.ExtrudeGeometry(hs, { depth: 0.8, bevelEnabled: false, curveSegments: 96 }); hg.translate(0, 0, -0.4); hg.rotateY(Math.PI / 2); const halqa = mesh(hg, mat('#a8503c', 0.6, 0.42));

  const qobiq = new THREE.Group(); model.add(qobiq); const qm = () => mat('#3f6470', 0.45, 0.42);
  const profil = [[0.42, -1.3], [0.95, -1.3], [0.95, -1.05], [2.7, -1.0], [3.2, -0.75], [3.2, 1.2], [2.8, 1.45], [1, 1.5], [1, 1.8], [0.58, 1.8], [0.58, 1.3], [2.7, 1.25], [3.13, 1.1], [3.13, -0.7], [2.65, -0.88], [0.42, -1.1], [0.42, -1.3]].map(p => new THREE.Vector2(...p));
  const qg = new THREE.LatheGeometry(profil, 180); qg.rotateZ(-Math.PI / 2); mesh(qg.toNonIndexed(), qm(), qobiq).geometry.computeVertexNormals();
  for (let i = 0; i < 8; i++) { const f = (i + 0.5) * Math.PI / 4, b = sil(0.16, 0.2, -1.0, qm(), qobiq, 6); b.position.y = Math.cos(f) * 2.45; b.position.z = Math.sin(f) * 2.45; }
  const oyoq = mesh(new THREE.BoxGeometry(1.7, 0.5, 5.4), mat('#2d3c42', 0.4, 0.6)); oyoq.position.set(0.2, -3.35, 0);
  soya(model); const shaffof = rentgen(qobiq, { oq: 'x' });

  // Vaqtlar: hammasi ssenariydagi sahna va soʻzlardan olinadi, qoʻlda soniya yozilmaydi
  const T = V.davomiylik, o = V.s('ochish'), j = V.s('jarayon'), h = V.s('hisob'), y = V.s('yakun');
  const tM = V.soz('ochish', 'markaziy'), tS = V.soz('ochish', 'uchta'), tH = V.soz('ochish', 'qoʻzgʻalmas'), t54 = V.soz('hisob', 'ellik'), t18 = V.soz('hisob', 'oʻn'), tN = V.soz('hisob', 'toʻrtga');
  // Ilgak oxirida val roppa-rosa bir marta aylanadi; butun son bo'lgani uchun oxirgi kadr birinchisiga ulanadi
  const val = Math.max(1, Math.round(T / V.s('ilgak').o)), burch = t => t / T * val, nis = 1 + Zh / Zq;
  const umumiy = { joy: [-17, 10, 25], nishon: [0, 3.5, 0], fov: 32 };
  const kamera = kameraYoli([
    { t: 0, ...umumiy }, { t: V.s('savol').b, joy: [-15, 9.4, 26], nishon: [0, 3.5, 0], fov: 32 }, { t: o.b, joy: [-17, 8.6, 22.5], nishon: [0, 3.5, 0], fov: 32 },
    { t: tM, joy: [-20, 7, 12], nishon: [-0.2, 3.7, 0], fov: 29 }, { t: tH, joy: [-21, 6, 8.6], nishon: [0, 3.7, 0], fov: 28 },
    { t: j.b, joy: [-20.5, 5.6, 7], nishon: [0, 3.7, 0], fov: 26 }, { t: j.o, joy: [-19.5, 5.2, 7.6], nishon: [0, 3.7, 0], fov: 23.5 },
    { t: h.o, joy: [-21, 6, 8.4], nishon: [0, 3.7, 0], fov: 28 }, { t: ora(y.b, y.o, 0.4), joy: [-15.5, 9, 24.5], nishon: [0, 3.5, 0], fov: 32 }, { t: T, ...umumiy }
  ]);
  return {
    sahna, model,
    kadr(t) {
      const f = burch(t) * Math.PI * 2; // val burchagi, radian
      vodilo.rotation.x = f; quyosh.rotation.x = f * nis; sayyora.forEach((g, i) => { g.rotation.x = -f * (Zh / Zs) + Math.PI / Zs + Math.PI + i * Math.PI * 2 / 3; });
      const ochiq = osish(t, o.b + 0.1, o.b + 1.3) * (1 - osish(t, y.b, ora(y.b, y.o, 0.4))); shaffof(ochiq);
      yondir(quyosh, oyna(t, tM, tS) + oyna(t, t18, tN)); sayyora.forEach(g => yondir(g, oyna(t, tS, tH))); yondir(halqa, oyna(t, tH, o.o) + oyna(t, t54, t18), '#ff7a3c');
      const a0 = burch(t) * nis, s = Math.max(1 - osish(t, o.b - 0.3, o.b), oyna(t, j.b + 0.3, j.o, 0.3)), t0 = t < o.b ? 0 : j.b, vb = burch(t) - burch(t0);
      return {
        kamera: kamera(t), butun: t < o.b || t > ora(y.b, y.o, 0.5) ? model : null, eslatma: 'Illyustratsiya, masshtab shartli',
        yorliqlar: [
          { matn: 'Markaziy shesternya', nuqta: quyosh.localToWorld(new THREE.Vector3(-0.45, 0, 0)), joy: [90, 300], k: oyna(t, tM, tS) },
          { matn: 'Sayyora', izoh: '3 dona', nuqta: sayyora.reduce((a, b) => b.getWorldPosition(new THREE.Vector3()).y > a.getWorldPosition(new THREE.Vector3()).y ? b : a), joy: [90, 300], k: oyna(t, tS, tH) },
          { matn: 'Halqa', izoh: 'qoʻzgʻalmas', nuqta: model.localToWorld(new THREE.Vector3(-0.4, 2.85, 0.4)), joy: [90, 300], k: oyna(t, tH, o.o) },
          { matn: '54 tish', nuqta: model.localToWorld(new THREE.Vector3(-0.4, 2.85, 0.4)), joy: [90, 300], k: oyna(t, t54, h.o) },
          { matn: '18 tish', nuqta: quyosh.localToWorld(new THREE.Vector3(-0.45, 0, 0)), joy: [930, 1240], tomon: 'ong', k: oyna(t, t18, h.o) }
        ],
        sanoqlar: [
          { nom: 'MOTOR, aylanish', qiymat: (vb * nis).toFixed(1), y: 300, k: s }, { nom: 'VAL, aylanish', qiymat: vb.toFixed(1), x: 640, y: 300, k: s },
          { nom: 'NISBAT', qiymat: '4 : 1', x: 640, y: 300, k: oyna(t, tN, h.o), rang: '#ffb020' }
        ]
      };
    }
  };
}
