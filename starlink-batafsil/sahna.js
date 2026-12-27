// STARLINK, BATAFSIL. V2 Mini (soddalashtirilgan). Yer va balandlik nisbati rost (R 100 : h 9 ≈ 6371 : 573 km), yoʻldosh esa kattalashtirilgan.
// Oʻqlar: x uchish yoʻnalishi, y tepaga, z qanotlar boʻylab. Yoʻldosh joyida turadi, ostidan Yer aylanib oʻtadi.
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { kameraYoli, rentgen, yondir, osish, oyna, ora, qis } from './dvigatel.js';

const R = 100, B = 9, GR = Math.PI / 180, URGU = '#ffb020';

export default function qur({ THREE, V, renderer }) {
  const v3 = (...a) => new THREE.Vector3(...a);
  const tasodif = i => { const u = Math.sin(i * 127.1 + 311.7) * 43758.5453; return u - Math.floor(u); };
  const muhit = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  const QUYOSH = v3(-0.55, 0.62, 0.56).normalize();
  const mat = (color, metalness = 0.6, roughness = 0.4, q = {}) => new THREE.MeshStandardMaterial({ color, metalness, roughness, ...q });
  const mesh = (g, m, ota, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); ota.add(o); return o; };
  const quti = (x, y, z, r = 0.03) => new RoundedBoxGeometry(x, y, z, 2, r);
  const tekstura = (w, h, f, sx = 1, sy = 1) => { const k = document.createElement('canvas'); k.width = w; k.height = h; f(k.getContext('2d'), w, h); const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(sx, sy); t.anisotropy = 8; return t; };

  // Koinot: yulduzlar, quyosh nuri, Yerdan qaytgan yorugʻlik
  const koinot = (rang, yulduz) => {
    const s = new THREE.Scene(); s.background = new THREE.Color(rang); s.environment = muhit; s.environmentIntensity = 0.32;
    const q = new THREE.DirectionalLight('#fff3e2', 3.6); q.position.copy(QUYOSH).multiplyScalar(14); q.castShadow = true; q.shadow.mapSize.set(2048, 2048); q.shadow.bias = -0.0004; q.shadow.normalBias = 0.01;
    Object.assign(q.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 30 }); s.add(q, new THREE.HemisphereLight('#22304a', '#5f8fc4', 1.1));
    const n = 1800, p = new Float32Array(n * 3), c = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const y = tasodif(i) * 2 - 1, f = tasodif(i + 5000) * Math.PI * 2, r = Math.sqrt(1 - y * y), k = yulduz * (0.15 + 0.85 * tasodif(i + 9000) ** 4); p.set([Math.cos(f) * r * 300, y * 300, Math.sin(f) * r * 300], i * 3); c.set([k, k, k * 1.1], i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    const y = new THREE.Points(g, new THREE.PointsMaterial({ size: 2.4, sizeAttenuation: false, vertexColors: true, toneMapped: false })); y.material.onBeforeCompile = z => { z.vertexShader = z.vertexShader.replace('gl_PointSize = size;', `gl_PointSize = size * ${(renderer.domElement.height / 1920).toFixed(3)};`); };
    s.add(y); s.userData.quyosh = q; return s;
  };
  const sahna = koinot('#03060c', 1), sxema = koinot('#070d16', 0.35);

  // ---------- Yer ----------
  const yt = new THREE.Texture(globalThis.yerRasm); yt.colorSpace = THREE.SRGBColorSpace; yt.anisotropy = 8; yt.needsUpdate = true;
  const yerU = { uR: { value: yt }, uQ: { value: QUYOSH }, uL: { value: 1 } };
  const yer = new THREE.Mesh(new THREE.SphereGeometry(R, 256, 160), new THREE.ShaderMaterial({
    uniforms: yerU,
    vertexShader: 'varying vec3 vO,vN,vP;void main(){vO=normalize(position);vN=normalize(mat3(modelMatrix)*vO);vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `uniform sampler2D uR;uniform vec3 uQ;uniform float uL;varying vec3 vO,vN,vP;
      float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
      float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
      float fb(vec3 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.13+7.1;a*=.5;}return s;}
      void main(){vec3 d=normalize(vO);float a=acos(clamp(d.y,-1.,1.)),s=sqrt(a/1.0471976);vec2 q=d.xz/max(length(d.xz),1e-5);
        vec3 c=texture2D(uR,vec2(.5+.5*s*q.x,.5-.5*s*q.y)).rgb;c*=.72+.56*fb(d*420.);
        vec3 w=d*vec3(9.,9.,16.)+fb(d*22.)*1.3;float b=smoothstep(.56,.80,fb(w*2.6+3.))*.62;
        c=mix(c,vec3(.50,.56,.64),b);
        vec3 N=normalize(vN),E=normalize(cameraPosition-vP);float l=max(dot(N,uQ),0.);l*=uL;c*=.22+1.05*l;
        float f=pow(1.-max(dot(N,E),0.),3.2);c=mix(c,vec3(.16,.40,.86)*(.35+.9*l),clamp(f*.95,0.,1.));
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })); yer.position.y = -(R + B); sahna.add(yer);
  const havo = new THREE.Mesh(new THREE.SphereGeometry(R * 1.12, 96, 64), new THREE.ShaderMaterial({
    side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uM: { value: v3(0, -(R + B), 0) } },
    vertexShader: 'varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `uniform vec3 uM;varying vec3 vP;void main(){vec3 d=normalize(vP-cameraPosition),m=uM-cameraPosition;float b=length(m-d*dot(m,d))-${R}.;float k=exp(-max(b,0.)/1.1)*.75+exp(-max(b,0.)/.28)*.5;k*=smoothstep(0.,12.,dot(m,d));gl_FragColor=vec4(vec3(.22,.50,1.)*k,1.);}`
  })); havo.position.copy(yer.position); sahna.add(havo);
  const nishonA = new THREE.Object3D(); nishonA.position.set(0, R, 0); yer.add(nishonA);
  const halqa = [0, 1].map(() => { const o = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 72), new THREE.MeshBasicMaterial({ color: URGU, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); o.rotation.x = -Math.PI / 2; o.position.y = 0.06; nishonA.add(o); return o; });

  // ---------- Yoʻldosh, oʻlchov metrda ----------
  const hujayra = tekstura(512, 256, (c, w, h) => { c.fillStyle = '#0a1226'; c.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) for (let j = 0; j < 6; j++) { const k = tasodif(i * 31 + j); c.fillStyle = `rgb(${16 + k * 10 | 0},${28 + k * 16 | 0},${66 + k * 26 | 0})`; c.fillRect(i * 32 + 2, j * 42.6 + 2, 28, 38); c.fillStyle = 'rgba(170,190,220,.35)'; c.fillRect(i * 32 + 15, j * 42.6 + 2, 1.5, 38); } });
  const nuqtalar = tekstura(256, 256, (c, w) => { c.fillStyle = '#c9ced3'; c.fillRect(0, 0, w, w); c.fillStyle = '#8d969e'; for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) { c.beginPath(); c.arc((i + 0.5) * w / 12, (j + 0.5) * w / 12, 6, 0, 7); c.fill(); } });
  const yoldosh = () => {
    const g = new THREE.Group(), qanot = new THREE.Group(), dvig = new THREE.Group(), ant = new THREE.Group(), tana = new THREE.Group(); g.add(tana, qanot, dvig, ant);
    const yulduz = new THREE.Group(), bolak = [];
    const folga = mat('#8f979f', 0.85, 0.34), qora = mat('#1b2025', 0.5, 0.55), oq = mat('#d5d9dc', 0.25, 0.5);
    const qobiq = new THREE.Group(), ichki = new THREE.Group(); tana.add(qobiq, ichki);
    mesh(quti(4.1, 0.34, 2.7, 0.06), folga, qobiq); mesh(quti(3.7, 0.08, 2.3), oq, qobiq, 0, 0.2, 0);
    // Ichki qism: joylashuvi shartli. Batareya bloklari, 2 ta argon baki, 4 ta gʻildirak, elektronika
    const bat = new THREE.Group(), bak = new THREE.Group(), gil = new THREE.Group(), ele = new THREE.Group(); ichki.add(bat, bak, gil, ele);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) mesh(quti(0.34, 0.2, 0.46, 0.03), mat('#3f7f63', 0.3, 0.5), bat, 0.5 + i * 0.4, 0, 0.45 + j * 0.52);
    for (const z of [-0.95, -0.5]) { const b = mesh(new THREE.CapsuleGeometry(0.15, 1.2, 10, 28), mat('#b9c3cb', 0.9, 0.25), bak, 0.9, 0, z); b.rotation.z = Math.PI / 2; }
    const gildirak = [[-1.45, 0.8], [-0.7, 0.8], [-1.45, 0.08], [-0.7, 0.08]].map(([x, z]) => { const w = new THREE.Group(); gil.add(w); w.position.set(x, 0, z); mesh(new THREE.TorusGeometry(0.26, 0.055, 14, 48).rotateX(Math.PI / 2), mat('#c8a06a', 0.9, 0.25), w); mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.2, 24), mat('#8d979f', 0.9, 0.3), w); for (let k = 0; k < 3; k++) { const q = mesh(quti(0.48, 0.05, 0.05, 0.01), mat('#dfe4e8', 0.8, 0.3), w); q.rotation.y = k * Math.PI / 3; } return w; });
    for (const [x, z, a, b] of [[-1.2, -0.75, 1.1, 0.7], [-0.15, -0.75, 0.6, 0.7]]) { mesh(quti(a, 0.05, b, 0.01), mat('#1d5a52', 0.3, 0.6), ele, x, -0.05, z); for (let k = 0; k < 5; k++) mesh(quti(0.13, 0.07, 0.13, 0.01), mat('#14181c', 0.4, 0.4), ele, x - a / 2 + a * (k + 0.5) / 5, 0.01, z + (k % 2 ? 0.17 : -0.17)); }
    for (const [x, z, a, b] of [[-1.2, 0.55, 0.9, 0.8], [0.1, 0.5, 1.2, 0.9], [1.3, -0.5, 0.7, 0.9], [-0.6, -0.6, 1.5, 0.6]]) mesh(quti(a, 0.1, b), tasodif(x * 9) > 0.5 ? qora : folga, qobiq, x, 0.27, z);
    for (const z of [-0.95, 0.95]) { const s = mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.34, 20), mat('#1b2025', 0.5, 0.55), yulduz, 1.75, 0.38, z); s.rotation.z = -0.5; }
    tana.add(yulduz);
    // 3 ta lazer aloqa boshchasi
    const lazer = [[2.2, 0, 0.9], [2.2, 0, -0.9], [-2.2, 0, 1.0]].map(([x, y, z]) => { const l = new THREE.Group(); tana.add(l); l.position.set(x, y, z); mesh(new THREE.SphereGeometry(0.2, 24, 16), qora, l); const k = mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.2, 20), oq, l, Math.sign(x) * 0.14); k.rotation.z = Math.PI / 2; return l; });
    for (const s of [-1, 1]) {
      for (const x of [-1.3, 1.3]) mesh(quti(0.09, 0.09, 0.5), folga.clone(), qanot, x, 0, s * 1.6);
      const pm = mat('#ffffff', 0.35, 0.3, { map: hujayra, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -12 }), orqa = mat('#6d757d', 0.3, 0.6), ram = mat('#aab1b7', 0.8, 0.35);
      for (let i = 0; i < 8; i++) { // buklanadigan 8 boʻlak
        const b = new THREE.Group(); qanot.add(b); bolak.push({ b, i, s });
        mesh(quti(4.1, 0.05, 1.56, 0.015), orqa, b); const p = mesh(new THREE.PlaneGeometry(3.98, 1.46), pm, b, 0, 0.05, 0); p.rotation.x = -Math.PI / 2; mesh(quti(4.1, 0.07, 0.05, 0.015), ram, b, 0, 0, 0.78);
      }
    }
    // Argon dvigateli (Holl turi): halqasimon kanal, markazda katod
    const dm = mat('#5d666e', 0.85, 0.3), dq = mat('#2a2f36', 0.6, 0.5); dvig.position.set(-2.05, 0, -0.35);
    mesh(quti(0.12, 0.3, 0.62), dq, dvig, -0.04);
    const ay = (gm, m, x) => { const o = mesh(gm, m, dvig, x); o.rotation.z = Math.PI / 2; return o; };
    ay(new THREE.CylinderGeometry(0.19, 0.19, 0.2, 40), dm, -0.18); const kan = mesh(new THREE.TorusGeometry(0.125, 0.034, 14, 48), mat('#c2b49a', 0.1, 0.7), dvig, -0.285); kan.rotation.y = Math.PI / 2; ay(new THREE.CylinderGeometry(0.035, 0.035, 0.1, 20), mat('#e6e2da', 0.3, 0.4), -0.3);
    // Pastki yuza: 5 ta yassi foydalanuvchi antennasi va 3 ta aloqa antennasi (joylashuvi shartli)
    for (const [x, z] of [[-1.32, 0.66], [0, 0.66], [1.32, 0.66], [-1.32, -0.66], [0, -0.66]]) { mesh(quti(1.22, 0.1, 1.2, 0.04), mat('#aeb5bb', 0.3, 0.5), ant, x, -0.2, z); const p = mesh(new THREE.PlaneGeometry(1.12, 1.1), mat('#ffffff', 0.15, 0.55, { map: nuqtalar }), ant, x, -0.252, z); p.rotation.x = Math.PI / 2; }
    for (const [x, z] of [[1.05, -0.4], [1.6, -0.4], [1.32, -0.95]]) { const l = mesh(new THREE.SphereGeometry(0.22, 28, 12, 0, 7, 0, Math.PI / 2.4), oq, tana, x, -0.05, z); l.rotation.x = Math.PI; mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.12, 28), qora, tana, x, -0.18, z); }
    // Garmon: k 0 yigʻilgan, 1 toʻliq yoyilgan. Boʻlak burchagi 84° dan 2,2° gacha tushadi
    const yoy = k => { const a = ora(84, 2.2, k) * GR; for (const { b, i, s } of bolak) { b.position.set(0, 0.8 * Math.sin(a), s * (1.8 + (i + 0.5) * 1.6 * Math.cos(a) + 0.03 * (1 - k))); b.rotation.x = (i % 2 ? 1 : -1) * s * a; } };
    yoy(1); g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
    return { g, tana, qobiq, qanot, dvig, ant, lazer, yulduz, bat, bak, gil, ele, gildirak, yoy };
  };
  const model = new THREE.Group(); sahna.add(model); const Y = yoldosh(); Y.g.scale.setScalar(0.3); model.add(Y.g);
  const alanga = mesh(new THREE.CylinderGeometry(0.62, 0.12, 2.6, 40, 1, true).translate(0, 1.3, 0), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uK: { value: 0 } },
    vertexShader: 'varying float vY;varying vec3 vN,vV;void main(){vY=position.y/2.6;vN=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);vV=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',
    fragmentShader: 'uniform float uK;varying float vY;varying vec3 vN,vV;void main(){float f=pow(abs(dot(vN,vV)),1.4)*pow(1.-vY,1.8);gl_FragColor=vec4(vec3(.52,.50,1.)*f*uK*1.5,1.);}'
  }), Y.dvig, -0.29); alanga.rotation.z = Math.PI / 2; alanga.userData.ruh = true;

  // ---------- Nur: antennadan nishongacha konus ----------
  const nur = () => {
    const u = { uK: { value: 0 }, uT: { value: 0 } }, o = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 1, 1, 56, 1, true).translate(0, -0.5, 0), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: u,
      vertexShader: 'varying float vY;varying vec3 vN,vV;void main(){vY=-position.y;vN=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);vV=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',
      fragmentShader: 'uniform float uK,uT;varying float vY;varying vec3 vN,vV;void main(){float f=pow(abs(dot(vN,vV)),1.3);float s=.5+.5*cos(6.2832*(vY*9.-uT*2.2));f*=(.34+.66*s*s)*mix(1.,.5,vY);gl_FragColor=vec4(mix(vec3(1.,.50,.06),vec3(1.,.74,.30),s*s),clamp(f*uK*.62,0.,1.));}'
    })); o.frustumCulled = false; sahna.add(o);
    return (a, b, k, t, en = 0.95) => { o.visible = k > 0.003; if (!o.visible) return; const d = b.clone().sub(a), L = d.length(); o.position.copy(a); o.quaternion.setFromUnitVectors(v3(0, -1, 0), d.divideScalar(L)); o.scale.set(en, L, en); u.uK.value = k; u.uT.value = t; };
  };
  const nur1 = nur(), nur2 = nur();
  // Burchak yoyi: tikka chiziqdan nurgacha
  const yoyU = { uA: { value: 0 }, uK: { value: 0 } };
  const yoy = mesh(new THREE.PlaneGeometry(9, 9), new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, uniforms: yoyU,
    vertexShader: 'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform float uA,uK;varying vec2 p;void main(){float r=length(p),a=atan(p.x,-p.y);float m=step(min(0.,uA),a)*step(a,max(0.,uA));
      float k=m*(smoothstep(.05,.03,abs(r-2.9))+.16*step(r,2.9));float c=smoothstep(.035,.02,abs(p.x))*step(p.y,-.35)*step(-4.2,p.y)*step(.42,fract(p.y*2.2))*.75;
      gl_FragColor=vec4(mix(vec3(1.),vec3(1.,.69,.125),step(c,k)),max(k,c)*uK);}`
  }), model); yoy.renderOrder = 8; yoy.userData.ruh = true;

  // ---------- Kichik yoʻldoshlar toʻri ----------
  const tor = new THREE.Group(); tor.position.copy(yer.position); sahna.add(tor);
  const QATOR = [-5, 0, 5, 10], USTUN = [-3, -2, -1, 0, 1, 2, 3], asl = yoldosh().g, kichik = [];
  QATOR.forEach((b, j) => USTUN.forEach(i => { const p = new THREE.Object3D(); tor.add(p); const y = asl.clone(); p.add(y); y.position.y = R + B; y.scale.setScalar(0.18); y.traverse(o => { o.castShadow = o.receiveShadow = false; }); kichik.push({ p, y, i, j, b }); }));
  const top = (i, j) => kichik.find(k => k.i === i && k.j === j), bog = [];
  QATOR.forEach((_, j) => USTUN.forEach(i => { if (top(i + 1, j)) bog.push([top(i, j), top(i + 1, j)]); if (j < 3 && (i + j) % 2 === 0) bog.push([top(i, j), top(i, j + 1)]); }));
  const ip = new THREE.CylinderGeometry(0.045, 0.045, 1, 8, 1, true).translate(0, 0.5, 0), ipm = new THREE.MeshBasicMaterial({ color: '#ff9a18', transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }), zm = new THREE.MeshBasicMaterial({ color: '#fff0cf', toneMapped: false }), zg = new THREE.SphereGeometry(0.15, 12, 8);
  const iplar = bog.map(([a, b]) => ({ a, b, o: mesh(ip, ipm, sahna), z: mesh(zg, zm, sahna) }));

  // ---------- Sxema: antenna panjarasi va toʻlqin ----------
  // Qadam d = λ/2, har element fazasi k·d·sin(burchak). Toʻlqin shaderda har elementdan rost qoʻshib hisoblanadi.
  const N = 10, D = 0.45, LAM = 2 * D, C = 2.2, qatorZ = [0, 1, 2, 3, 4, 5], EN = N * D + 0.3;
  const panel = new THREE.Group(); sxema.add(panel); const ZF = 1.2;
  mesh(quti(EN, 0.16, 6 * D + 0.3, 0.05), mat('#1f3a34', 0.3, 0.6), panel, 0, 0.14, 0); mesh(quti(EN + 0.12, 0.14, 6 * D + 0.42, 0.05), mat('#8f979f', 0.85, 0.35), panel, 0, 0.42, 0);
  const elem = []; const xE = i => (i - (N - 1) / 2) * D;
  for (let i = 0; i < N; i++) for (const j of qatorZ) {
    const z = ZF - j * D, m = mat('#c98a5a', 0.85, 0.3), o = mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.03, 32), m, panel, xE(i), 0.045, z); elem.push({ i, j, o, m });
    const h = mesh(new THREE.TorusGeometry(0.185, 0.012, 8, 36), mat('#d9dee2', 0.9, 0.25), panel, xE(i), 0.055, z); h.rotation.x = Math.PI / 2; mesh(quti(0.18, 0.06, 0.18, 0.015), mat('#0e1114', 0.4, 0.4), panel, xE(i), 0.25, z);
  }
  const qopqoq = new THREE.Group(); panel.add(qopqoq); mesh(quti(EN + 0.12, 0.1, 6 * D + 0.42, 0.045), mat('#c4cacf', 0.2, 0.5), qopqoq, 0, -0.06, 0);
  panel.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); const ochil = rentgen(qopqoq, { oq: 'x', shisha: 0.03, chet: 0.25 });
  const tolU = { uT: { value: 0 }, uS: { value: 0 }, uB: { value: 0 }, uK: { value: 0 } };
  const tol = mesh(new THREE.PlaneGeometry(13, 11).translate(0, -5.5, 0), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: tolU,
    vertexShader: 'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform float uT,uS,uB,uK;varying vec2 p;void main(){float re=0.,im=0.,s=sin(uS),K=${(2 * Math.PI / LAM).toFixed(5)},y1=0.;
      for(int i=0;i<${N};i++){float x=(float(i)-${((N - 1) / 2).toFixed(1)})*${D},r=length(p-vec2(x,0.)),kech=(float(i))*${D}*s/${C};if(s<0.)kech=(float(i)-${(N - 1).toFixed(1)})*${D}*s/${C};
        float yo=uT-uB-kech-r/${C};float a=smoothstep(0.,.12,yo)/sqrt(r+.35);float f=K*${C}*(uT-kech-r/${C});re+=a*cos(f);im+=a*sin(f);}
      float am=length(vec2(re,im))/${(N * 0.42).toFixed(2)},q=max(re,0.)/${(N * 0.42).toFixed(2)};float chet=smoothstep(-8.6,-5.4,p.y)*smoothstep(6.,3.6,abs(p.x));
      float g=(.34*am*am+1.25*pow(q,1.5)*min(1.,am+.2))*chet*uK;gl_FragColor=vec4(vec3(1.,.58,.12)*g,1.);}`
  }), sxema, 0, -0.12, ZF); tol.renderOrder = 6;


  // ---------- Qoʻshimcha sahnalar ----------
  const rt = THREE.MathUtils.degToRad;
  // Rentgen dunyo oʻqi boʻyicha ishlaydi: burilganda ham sigʻishi uchun chegara vaqtincha kengaytiriladi
  const chet = [-3.2, 3.2].map(x => mesh(new THREE.BoxGeometry(0.01, 0.01, 0.01), mat('#000'), Y.qobiq, x)); model.updateWorldMatrix(true, true);
  const ochiqQobiq = rentgen(Y.qobiq, { oq: 'x', shisha: 0.04, chet: 0.3 }); chet.forEach(c => c.removeFromParent());

  // Taxlam: 29 ta yassi yoʻldosh va raketaning ikkinchi bosqichi
  const dasta = new THREE.Group(); sahna.add(dasta); const SONI = 29, QAD = 0.108, ASOS = -1.55;
  const dt = [], dm = [mat('#99a1a9', 0.85, 0.32), mat('#1a2950', 0.4, 0.35), mat('#d5d9dc', 0.25, 0.5)];
  for (let i = 0; i < SONI; i++) { const g = new THREE.Group(); dasta.add(g); mesh(quti(1.23, 0.055, 0.81, 0.012), dm[0], g); mesh(quti(1.18, 0.035, 0.78, 0.01), dm[1], g, 0, 0.045, 0); for (const x of [-0.5, 0.5]) mesh(quti(0.07, 0.1, 0.84, 0.01), dm[2], g, x, 0.015, 0); dt.push(g); }
  mesh(new THREE.CylinderGeometry(0.5, 0.62, 0.35, 64), mat('#3a4047', 0.6, 0.5), dasta, 0, ASOS - 0.24, 0); const bosqich = mesh(new THREE.CylinderGeometry(0.72, 0.72, 5, 72), mat('#e6e8ea', 0.15, 0.45), dasta, 0, ASOS - 2.9, 0);
  for (const [y, h] of [[-0.75, 0.5], [-1.9, 0.12]]) mesh(new THREE.CylinderGeometry(0.726, 0.726, h, 72), mat('#23282d', 0.4, 0.55), dasta, 0, ASOS + y, 0);
  dasta.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });

  // Yulduz kamerasi nurlari va burilish yoʻnalishi strelkalari
  const kuz = [-0.95, 0.95].flatMap(z => [-0.25, 0, 0.25].map(a => { const o = mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 8, 1, true).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color: URGU, transparent: true, opacity: 0.6, depthWrite: false, toneMapped: false }), Y.g, 1.84, 0.5, z); o.rotation.set(a * 0.8 + z * 0.12, 0, -0.5 + a); return o; }));
  const strelka = (r, rang, yon, ota, y, q = 0.03) => { const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: rang, transparent: true, depthTest: false, toneMapped: false }); ota.add(g); g.position.y = y; const a = mesh(new THREE.TorusGeometry(r, q, 10, 60, Math.PI * 1.35), m, g); a.rotation.x = Math.PI / 2; const k = mesh(new THREE.ConeGeometry(q * 3.4, q * 9, 20), m, g), f = yon > 0 ? 0 : Math.PI * 1.35; k.position.set(Math.cos(f) * r, 0, Math.sin(f) * r); k.quaternion.setFromUnitVectors(v3(0, 1, 0), v3(Math.sin(f) * yon, 0, -Math.cos(f) * yon)); g.traverse(o => { o.renderOrder = 9; }); return k2 => { g.visible = k2 > 0.01; m.opacity = k2; }; };
  const o1 = strelka(0.42, URGU, 1, Y.gildirak[1], 0.16), o2 = strelka(1.75, '#ffffff', -1, Y.tana, 0.5, 0.045);

  // Holl dvigateli kesimi: oʻq y boʻylab, gaz tepadan kirib pastdan otiladi
  const holl = koinot('#070d16', 0.35), hg = new THREE.Group(); holl.add(hg); const KES = 1.45;
  const kesim = (nuq, m) => { const p = nuq.map(q => new THREE.Vector2(...q)), y = [...p, p[0]]; m.side = THREE.DoubleSide; mesh(new THREE.LatheGeometry(y, 120, KES, Math.PI * 2 - 2 * KES), m, hg); const sh = new THREE.ShapeGeometry(new THREE.Shape(p)); for (const f of [KES, -KES]) { const c = mesh(sh, m, hg); c.rotation.y = f - Math.PI / 2; } };
  const tb = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]], temir = () => mat('#6c757d', 0.8, 0.38), galtak = () => mat('#b8673a', 0.75, 0.35);
  kesim(tb(0.3, 3.1, 2.5, 2.8), temir()); kesim(tb(0.3, 0.52, 0.2, 2.5), temir()); kesim(tb(0.3, 1.1, -0.05, 0.2), temir()); kesim(tb(2.42, 3.1, -0.05, 0.2), temir()); kesim(tb(2.95, 3.1, 0.2, 2.5), temir());
  const sopol = mat('#d8d2c4', 0.05, 0.75); kesim([[1.14, 0], [1.28, 0], [1.28, 2.22], [2.22, 2.22], [2.22, 0], [2.36, 0], [2.36, 2.4], [1.14, 2.4]], sopol);
  const g1 = galtak(), g2 = galtak(); kesim(tb(0.58, 1.06, 0.45, 2.2), g1); kesim(tb(2.45, 2.88, 0.45, 2.2), g2); const anod = mat('#9fb0bd', 0.9, 0.25); kesim(tb(1.42, 2.08, 1.98, 2.14), anod);
  mesh(new THREE.CylinderGeometry(0.12, 0.12, 2.9, 28), mat('#e0ddd6', 0.4, 0.4), hg, 0, 1.15, 0);
  Object.assign(holl.userData.quyosh.position, { x: -5, y: 7, z: 12 });
  const chiziqM = new THREE.MeshBasicMaterial({ color: '#4f8fd0', transparent: true, depthWrite: false, toneMapped: false }), maydon = [];
  for (let i = 0; i < 40; i++) { const f = i / 40 * Math.PI * 2; for (const y of [0.18, 0.46]) { const o = mesh(new THREE.CylinderGeometry(0.009, 0.009, 1.12, 6), chiziqM, hg, Math.sin(f) * 1.75, y, Math.cos(f) * 1.75); o.quaternion.setFromUnitVectors(v3(0, 1, 0), v3(Math.sin(f), 0, Math.cos(f))); maydon.push(o); } }
  const nuqtaM = (n, r) => { const o = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 12, 8), new THREE.MeshBasicMaterial({ toneMapped: false }), n); o.frustumCulled = false; holl.add(o); for (let i = 0; i < n; i++) o.setColorAt(i, new THREE.Color('#fff')); return o; };
  const NE = 110, NI = 230, elek = nuqtaM(NE, 0.045), ion = nuqtaM(NI, 0.062), M4 = new THREE.Matrix4(), kul = new THREE.Color('#b9c4cc'), sar = new THREE.Color('#ffa21f'), oqr = new THREE.Color('#fff3d6'), kok = new THREE.Color('#6fd0ff'), CC = new THREE.Color();
  const shula = mesh(new THREE.CylinderGeometry(1.75, 2.7, 7.4, 64, 1, true).translate(0, -3.7, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uK: { value: 0 } },
    vertexShader: 'varying float vY;varying vec3 vN,vV;void main(){vY=-position.y/7.4;vN=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);vV=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',
    fragmentShader: 'uniform float uK;varying float vY;varying vec3 vN,vV;void main(){gl_FragColor=vec4(vec3(.36,.40,.95)*pow(abs(dot(vN,vV)),1.2)*pow(1.-vY,1.4)*uK*.2,1.);}' }), holl);

  // Masofa: Yer va ikki orbita, haqiqiy nisbatda. Yer radiusi 1,25 birlik = 6371 km
  const fazo = koinot('#03060c', 0.7), RM = 1.25, KM = RM / 6371, YM = v3(0, -4.6, 0), kr = mesh(new THREE.SphereGeometry(RM, 96, 64), yer.material, fazo, 0, YM.y, 0); kr.rotation.set(1.05, 0, 0);
  const havoM = havo.material.clone(); havoM.uniforms = { uM: { value: YM } }; havoM.fragmentShader = havoM.fragmentShader.replace(`-${R}.;`, `-${RM};`).replace('/1.1)', '/.03)').replace('/.28)', '/.008)').replace('smoothstep(0.,12.', 'smoothstep(0.,.1'); mesh(new THREE.SphereGeometry(RM * 1.2, 64, 48), havoM, fazo, 0, YM.y, 0);
  const halqaO = (h, rang, q) => { const o = mesh(new THREE.TorusGeometry(RM + h * KM, q, 8, 220), new THREE.MeshBasicMaterial({ color: rang, transparent: true, opacity: 0.55, toneMapped: false }), fazo, 0, YM.y, 0); return o; };
  const geoO = halqaO(35786, '#8fa6bd', 0.012), leoO = halqaO(550, URGU, 0.008), GEO = v3(0, YM.y + RM + 35786 * KM, 0), LEO = v3(0, YM.y + RM + 550 * KM, 0), YUZ = v3(0, YM.y + RM, 0);
  const eski = new THREE.Group(); fazo.add(eski); eski.position.copy(GEO); mesh(quti(0.34, 0.42, 0.34, 0.03), mat('#c9a24a', 0.7, 0.4), eski); for (const x of [-1, 1]) mesh(quti(0.95, 0.3, 0.02, 0.005), mat('#24407c', 0.4, 0.35), eski, x * 0.72, 0, 0); const lik = mesh(new THREE.SphereGeometry(0.2, 28, 12, 0, 7, 0, 1.1), mat('#e3e6e8', 0.2, 0.5, { side: THREE.DoubleSide }), eski, 0, -0.12, 0.06); lik.rotation.x = 0.1;
  const zarra = (r, rang, ota) => mesh(new THREE.SphereGeometry(r, 16, 12), new THREE.MeshBasicMaterial({ color: rang, toneMapped: false }), ota), geoZ = zarra(0.1, URGU, fazo), leoZ = zarra(0.05, URGU, fazo);
  const izM = new THREE.MeshBasicMaterial({ color: URGU, transparent: true, opacity: 0.8, toneMapped: false }), geoI = mesh(new THREE.CylinderGeometry(0.022, 0.022, 1, 8).translate(0, 0.5, 0), izM, fazo), geoL = mesh(new THREE.CylinderGeometry(0.008, 0.008, GEO.y - YUZ.y, 6).translate(0, (GEO.y - YUZ.y) / 2, 0), new THREE.MeshBasicMaterial({ color: '#8fa6bd', transparent: true, opacity: 0.35, toneMapped: false }), fazo, 0, YUZ.y, 0);
  // 10 000 ta yoʻldosh: qiyaligi va fazasi raqamidan hisoblanadi
  const NS = 10000, sp = new Float32Array(NS * 3), sq = new Float32Array(NS); for (let i = 0; i < NS; i++) { const k = tasodif(i + 77), inc = k < 0.62 ? 53 : k < 0.82 ? 43 : k < 0.93 ? 70 : 97.6; sp.set([tasodif(i + 21000) * Math.PI * 2, inc * GR, tasodif(i + 43000) * Math.PI * 2], i * 3); sq[i] = 480 + 80 * tasodif(i + 61000); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('bal', new THREE.BufferAttribute(sq, 1));
  const toda = new THREE.Points(sg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: { value: 0 }, uK: { value: 0 }, uP: { value: renderer.domElement.height / 1920 } },
    vertexShader: `attribute float bal;uniform float uT,uK,uP;varying float vK;void main(){float u=position.z+uT*.16,o=position.x,c=cos(position.y),s=sin(position.y);vec3 p=vec3(cos(u)*cos(o)-sin(u)*c*sin(o),sin(u)*s,cos(u)*sin(o)+sin(u)*c*cos(o))*(${RM}+bal*${KM.toFixed(9)});vK=step(fract(position.x*91.7),uK);vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=5.2*uP*(6./-m.z);}`,
    fragmentShader: 'varying float vK;void main(){float d=length(gl_PointCoord-.5);if(d>.5||vK<.5)discard;gl_FragColor=vec4(1.,.80,.42,smoothstep(.5,.2,d));}' })); toda.position.copy(YM); toda.rotation.z = 0.3; toda.frustumCulled = false; fazo.add(toda);

  // Yerdagi likopcha va stansiya (kattalashtirilgan)
  const likopcha = new THREE.Group(); nishonA.add(likopcha); { const p = mesh(quti(1.0, 0.07, 0.62, 0.03), mat('#eef1f3', 0.1, 0.5), likopcha, 0, 0.62, 0); p.rotation.z = 0.35; mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.6, 16), mat('#d5dade', 0.3, 0.5), likopcha, 0, 0.3, 0); mesh(new THREE.CylinderGeometry(0.3, 0.34, 0.05, 28), mat('#d5dade', 0.3, 0.5), likopcha, 0, 0.03, 0); }
  const nishonG = new THREE.Object3D(); { const d = v3(-0.078, 1, 0.024).normalize(); nishonG.position.copy(d).multiplyScalar(R); nishonG.quaternion.setFromUnitVectors(v3(0, 1, 0), d); yer.add(nishonG); }
  const stansiya = new THREE.Group(); nishonG.add(stansiya); for (const [x, z, q] of [[0, 0, 0.42], [0.95, 0.25, 0.32], [-0.85, 0.35, 0.32], [0.15, 0.95, 0.32]]) { mesh(new THREE.SphereGeometry(q, 32, 20), mat('#f0f3f5', 0.05, 0.45), stansiya, x, q * 0.85, z); mesh(new THREE.CylinderGeometry(q * 0.85, q * 0.95, 0.16, 28), mat('#8b949c', 0.4, 0.5), stansiya, x, 0.08, z); }
  const paket = Array.from({ length: 7 }, () => zarra(0.15, '#fff0cf', sahna));

  // Alohida nusxa: chetlashish va atmosferada yonish uchun
  const Y2 = yoldosh(), nusxa = Y2.g; nusxa.scale.setScalar(0.3); sahna.add(nusxa); const al2 = mesh(alanga.geometry, alanga.material.clone(), Y2.dvig, -0.29); al2.rotation.z = Math.PI / 2;
  const parcha = mesh(new THREE.DodecahedronGeometry(0.2, 0), mat('#8a8078', 0.5, 0.7), sahna); parcha.scale.set(1.5, 0.7, 1);
  const yolP = mesh(new THREE.CylinderGeometry(0.022, 0.022, 26, 8).rotateZ(Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uK: { value: 0 } }, vertexShader: 'varying float x;void main(){x=position.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float uK;varying float x;void main(){if(fract(x*1.6)<.45)discard;gl_FragColor=vec4(1.,.69,.125,uK);}' }), sahna);
  const olov = mesh(new THREE.LatheGeometry(Array.from({ length: 41 }, (_, i) => { const y = i / 40; return new THREE.Vector2(Math.max(0.002, Math.sqrt(Math.min(1, y / 0.16)) * (1 - 0.55 * y)), y); }), 56), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uK: { value: 0 }, uT: { value: 0 } },
    vertexShader: 'varying float vY;varying vec3 vN,vV,vP;void main(){vY=position.y;vP=position;vN=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);vV=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',
    fragmentShader: 'uniform float uK,uT;varying float vY;varying vec3 vN,vV,vP;void main(){float n=.72+.28*sin(vP.x*13.+vY*22.-uT*31.)*sin(vP.z*17.-vY*15.+uT*23.);float f=pow(abs(dot(vN,vV)),1.5)*pow(1.-vY,1.7)*n;gl_FragColor=vec4(mix(vec3(1.,.42,.10),vec3(1.,.90,.66),f)*f*uK*1.25,1.);}' }), sahna); olov.frustumCulled = false;
  const uchqun = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffd79a', toneMapped: false }), 90); uchqun.frustumCulled = false; sahna.add(uchqun);
  const nurlar = Array.from({ length: 6 }, nur), kopN = [[0.055, 0.02], [-0.05, 0.03], [0.02, 0.06], [-0.02, -0.045], [0.06, -0.03], [-0.065, -0.02]].map(([x, z]) => { const o = new THREE.Object3D(); o.position.copy(v3(x, 1, z).normalize().multiplyScalar(R)); yer.add(o); return o; });

  // ---------- Vaqtlar ----------
  const T = V.davomiylik, F = 0.4, S = Object.fromEntries(V.sahnalar.map(s => [s.id, s])), z = (a, b, n = 0) => V.soz(a, b, n);
  const tV = z('ilgak', 'yetti'), tAn = z('ilgak', 'antennasi'), tY9 = z('taxlam', 'Yigirma'), tOch = z('qanot', 'qanotlari'), t30 = z('qanot', 'oʻttiz'), tYer = z('batareya', 'Yer'), tBat = z('batareya', 'batareya'), tIb = z('ichi', 'batareya'), tIa = z('ichi', 'argon'), tIg = z('ichi', 'burilish'), tIe = z('ichi', 'elektronika'), tD = z('argon', 'argon'), tOl = z('argon', 'olov'), tAr = z('argon', 'arzon');
  const tMg = z('holl', 'Magnit'), tEl = z('holl', 'elektronlarni'), tAt = z('holl', 'argon'), tIon = z('holl', 'ionga'), tEm = z('otilish', 'maydon'), t25 = z('otilish', 'yigirma'), tOt = z('otilish', 'otib'), t17 = z('kuch', 'oʻn');
  const tYu = z('yulduz', 'yulduzlardan'), tGi = z('gildirak', 'gʻildirakni'), tG2 = z('gildirak', 'gʻildirak', 1), tTes = z('gildirak', 'teskari'), tP = z('yassi', 'yassi');
  const tM = z('panjara', 'mitti'), tTo = z('panjara', 'toʻlqinni'), tK = z('panjara', 'sal'), tN = z('jarayon', 'nur'), tB = z('jarayon', 'buriladi') + 0.9;
  const tY1 = z('yol', 'likopchadan'), tY2 = z('yol', 'yoʻldoshga'), tY3 = z('yol', 'stansiyaga'), tMa = z('masofa', 'oʻttiz'), tSi = z('masofa', 'Signal'), tKe = z('masofa', 'keladi') + 0.4, tSt = z('masofa', 'Starlinkka');
  const tSw = z('almashish', 'qayta'), tL = z('lazer', 'lazer'), tVk = z('lazer', 'Vakuumda'), t90 = z('sigim', 'toʻqson'), tKo = z('sigim', 'koʻplab'), tYa = z('sigim', 'Yangi'), t10 = z('soni', 'oʻn'), t200 = z('chetlash', 'ikki'), tOx = z('umr', 'Oxirida'), tAtm = z('umr', 'atmosferada'), yB = S.yakun.b;
  const PSI0 = 2.7, OM = 0.38, jd = S.jarayon.o - tB;
  const psi = t => t < S.taxlam.b + F ? PSI0 - OM * t : t < tB ? -2 - 0.12 * (t - S.taxlam.b) : t < S.yol.b ? 0.6 + 3.3 * Math.cos(Math.PI * (t - tB) / jd) : t < S.masofa.b ? 2.5 : t < S.chetlash.b ? 0 : t < yB ? -1.5 - 0.35 * (t - S.chetlash.b) : PSI0 - OM * (t - T);
  const bosh = { joy: [-20.1, 5.0, 25.7], nishon: [0, -3.6, 0], fov: 32 }, k = (t, joy, nishon, fov = 32) => ({ t, joy, nishon, fov });
  const kamera1 = kameraYoli([{ t: 0, ...bosh }, k(S.savol.b, [-18.2, 4.2, 23], [0, -3.2, 0]), k(S.savol.o + F, [-12, 3.4, 15], [0, -1.6, 0])]);
  const kTax = kameraYoli([k(S.taxlam.b, [-3.2, 0.5, 4.6], [0, -1.45, 0]), k(tY9 - 0.3, [-3.4, 0.7, 5.2], [0, -1.4, 0]), k(tY9 + 1.6, [-6.9, 2.4, 10.4], [-0.55, -0.2, 0]), k(S.taxlam.o + F, [-8.6, 3.2, 11], [-0.4, -0.2, 0])]);
  const kTan = kameraYoli([k(S.qanot.b, [-7, 4.0, 7.5], [0, 0, 0]), k(tOch + 2.2, [-16, 7.4, 17], [0, -0.6, 0]), k(S.batareya.b, [-15.5, 8, 16], [0, -0.6, 0]), k(tBat + 0.2, [-4.6, 5.8, 4.8], [0, 0.1, 0]), k(S.ichi.b + 0.6, [-2.2, 4.6, 2.9], [0, 0.05, 0.02]), k(S.ichi.o - 0.3, [-1.2, 4.7, 2.7], [0, 0.05, 0.02]), k(tD + 0.7, [-4.8, 1.5, 2.2], [-0.6, 0, 0], 28), k(S.argon.o + F, [-4.0, 0.5, 1.2], [-0.6, 0, -0.05], 24)]);
  const kHol = kameraYoli([k(S.holl.b, [6, 6.5, 21], [0, 0.95, 0]), k(tEl + 0.4, [2.6, 4.2, 17.5], [0, 1.15, 0]), k(S.holl.o, [-2.4, 3.4, 17.5], [0, 1.05, 0]), k(tOt, [-3.4, 2.6, 21], [0, 0.6, 0]), k(S.kuch.o + F, [2.6, 2.2, 21.5], [0, 0.6, 0])]);
  const kGil = kameraYoli([k(S.yulduz.b, [5.0, 2.6, 4.6], [0.4, 0.25, 0]), k(S.yulduz.o, [4.4, 3.6, 4.4], [0.2, 0.2, 0]), k(tGi + 0.4, [2.0, 5.0, 3.6], [-0.05, 0, 0.05]), k(S.gildirak.o - 0.4, [1.4, 5.8, 4.2], [0, 0, 0]), k(S.gildirak.o + 0.35, [5.6, 0.2, 5.0], [0, 0, 0]), k(tP + 0.4, [3.0, -4.8, 3.0], [0, -0.05, 0], 30), k(S.panjara.b + F, [1.5, -3.5, 1.6], [0, -0.06, 0.05], 27)]);
  const kamS = kameraYoli([k(S.panjara.b, [-3.0, -6.6, 6.6], [0, 0.35, 0.1]), k(tTo - 0.7, [-2.2, -6.2, 10], [0, 0.35, 0.1], 34), k(tTo + 0.7, [-1.4, -3.2, 23], [0, -1.85, 0]), k(tB + F, [1.4, -3.0, 24], [0, -1.85, 0])]);
  const kamJ = kameraYoli([k(tB - 0.1, [-13, 4.8, 30.5], [0, -3.5, 0]), k(S.jarayon.o, [-12.5, 5.0, 29], [0, -3.3, 0]), k(S.sir.o + F, [-14, 4.4, 28], [0, -3.3, 0])]);
  const kYol = kameraYoli([k(S.yol.b, [-6, 8.5, 32], [-0.2, -3.9, 0]), k(S.yol.o + F, [6, 8.0, 32], [-0.4, -3.9, 0])]);
  const kMas = kameraYoli([k(S.masofa.b, [0.6, -2.6, 9], [0, -3.4, 0]), k(tMa + 0.2, [2.6, 1.6, 36], [0, 0.1, 0]), k(S.masofa.o + F, [-2.2, 1.4, 36], [0, 0.1, 0])]);
  const kamT = kameraYoli([k(S.almashish.b, [-9, 6.4, 35], [0, -3.4, 0]), k(S.almashish.o, [-13, 8.5, 36], [0, -3.6, 0]), k(tL + 0.4, [-29, 25, 46], [0, -5, 0]), k(tVk, [-36, 24, 44], [0, -5, 0]), k(S.sigim.b + F, [-42, 20, 38], [0, -4.6, 0])]);
  const kSig = kameraYoli([k(S.sigim.b, [-17, 5.6, 27], [0, -3.5, 0]), k(tYa, [-10, 9, 32], [0, -1.8, 0]), k(S.sigim.o + F, [-6, 10, 33], [0, -1.8, 0])]);
  const kSon = kameraYoli([k(S.soni.b, [1.8, -2.9, 7.6], [0, -4.35, 0]), k(S.soni.o + F, [-0.6, -2.6, 9.4], [0, -4.35, 0])]);
  const kChe = kameraYoli([k(S.chetlash.b, [-8, 2.4, 15.5], [0, -0.6, 0]), k(S.chetlash.o + F, [-5, 3.0, 16.5], [0, -0.2, 0])]);
  const oxY = t => { const u = osish(t, tOx + 0.2, S.umr.o + 0.2); return v3(9 * u, -7.5 * Math.pow(u, 1.25), 0); };
  const kUmr = t => { const p = oxY(t), u = osish(t, tOx, tAtm + 0.4); return { joy: [p.x - ora(9, 7, u), p.y + ora(4.0, 3.2, u), p.z + ora(17, 14, u)], nishon: [p.x + 0.4 * u, p.y - ora(0.8, 0.3, u), 0], fov: 32 }; };
  const kamY = kameraYoli([k(yB, [-24, 7.0, 27], [0, -3.8, 0]), { t: T, ...bosh }]);
  // Bloklar: har biri oʻz kamerasi va koʻrinadigan guruhi bilan. Chegarada 0,4 s erish
  const BL = [[0, kamera1, 'm'], [S.taxlam.b, kTax, 'd'], [S.qanot.b, kTan, 'm'], [S.holl.b, kHol, 'h', holl], [S.yulduz.b, kGil, 'm'], [S.panjara.b, kamS, 's', sxema], [tB, kamJ, 'm'], [S.yol.b, kYol, 'm'], [S.masofa.b, kMas, 'f', fazo], [S.almashish.b, kamT, 't'], [S.sigim.b, kSig, 'm'], [S.soni.b, kSon, 'f', fazo], [S.chetlash.b, kChe, 'n'], [S.umr.b, kUmr, 'n'], [yB, kamY, 'm']].map(([b, kam, kor, sc]) => ({ b, kam, kor, sc: sc ?? sahna }));
  const minus = x => (x < -0.5 ? '−' : '') + Math.abs(Math.round(x)) + '°', ming = x => String(Math.round(x)).replace(/\B(?=(\d{3})+$)/g, ' '), oraliq = (t, id) => t >= S[id].b && t < S[id].o;

  return {
    sahna, model,
    kadr(t) {
      const bl = BL.findLast(x => t >= x.b) ?? BL[0], kr2 = bl.kor, ps = psi(t), erishB = bl.b > 0 && t < bl.b + F;
      model.visible = kr2 === 'm'; dasta.visible = kr2 === 'd'; tor.visible = kr2 === 't'; nusxa.visible = kr2 === 'n';
      yer.rotation.z = -ps * GR; yer.updateMatrixWorld(true); const J = nishonA.getWorldPosition(v3()), G = nishonG.getWorldPosition(v3()), burchak = Math.atan2(J.x, -J.y);
      const nishonK = (t < S.taxlam.b || (t >= tB && t < S.masofa.b) || kr2 === 't' || t >= yB || oraliq(t, 'sigim')) ? 1 : 0;
      halqa.forEach((h, i) => { const u = ((t * 0.7 + i * 0.5) % 1 + 1) % 1; h.scale.setScalar(0.35 + 1.15 * u); h.material.opacity = (1 - u) * 0.95 * nishonK; h.visible = nishonK > 0; });
      // Quyosh va soya
      const soyaK = oyna(t, tYer - 0.2, S.ichi.b + 0.5, 0.6); sahna.userData.quyosh.intensity = 3.6 * (1 - 0.86 * soyaK); yerU.uL.value = 1 - 0.8 * soyaK;

      // --- Asosiy yoʻldosh ---
      const nk = t < S.taxlam.b ? 1 - osish(t, S.savol.o - 0.9, S.savol.o - 0.2) : t < tB ? 0 : t < S.yol.b ? osish(t, tB, tB + 0.2) : t < S.masofa.b ? osish(t, tY1 - 0.1, tY1 + 0.4) : 1;
      const AN = v3(0, -0.08, 0); nur1(AN, J, model.visible ? nk : 0, t); yoyU.uA.value = burchak;
      yoyU.uK.value = (t >= tB && t < S.yol.b ? 1 - osish(t, S.sir.o - 0.3, S.sir.o) : 0) + (t >= yB ? osish(t, yB + 0.3, yB + 0.8) * (1 - osish(t, T - 0.9, T - 0.3)) : 0);
      Y.yoy(kr2 === 'm' && t >= S.qanot.b && t < S.holl.b ? osish(t, tOch - 0.1, tOch + 2.2) : 1);
      ochiqQobiq(osish(t, S.batareya.b + 0.5, S.batareya.b + 1.7) * (1 - osish(t, S.argon.b - 0.1, S.argon.b + 0.7)) + osish(t, S.gildirak.b, S.gildirak.b + 0.9) * (1 - osish(t, S.gildirak.o - 0.3, S.gildirak.o + 0.3)));
      yondir(Y.qanot, 0.26 * oyna(t, t30, tYer, 0.4), '#ff9a18'); yondir(Y.bat, 0.55 * oyna(t, tBat, S.ichi.b) + 0.6 * oyna(t, tIb, tIa)); yondir(Y.bak, 0.5 * oyna(t, tIa, tIg)); yondir(Y.ele, 0.5 * oyna(t, tIe, S.argon.b + 0.2));
      yondir(Y.dvig, 0.5 * oyna(t, tD, S.holl.b + F)); yondir(Y.ant, 0.6 * oyna(t, tP - 0.1, S.panjara.b + F + 0.3) + 0.4 * oyna(t, tAn, S.savol.b)); yondir(Y.yulduz, 0.6 * oyna(t, tYu - 0.1, S.gildirak.b));
      const gb = oyna(t, tIg, tIe); Y.gildirak.forEach((w, i) => { yondir(w, 0.35 * gb + (i === 1 ? 0.45 * oyna(t, tGi, S.yassi.b) : 0)); w.rotation.y = 0.6 * i + 2 * t * (i === 1 ? 0 : 0.4); });
      // Saqlanish qonuni: gʻildirak +, quti −. Quti ogʻirroq, shuning uchun sekin
      const bur = osish(t, tG2 - 0.1, S.gildirak.o - 0.3), qayt = osish(t, S.gildirak.o - 0.25, S.yassi.b + 0.75); Y.gildirak[1].rotation.y = 24 * bur * (1 - qayt); model.rotation.y = -0.62 * bur * (1 - qayt);
      o1(oyna(t, tG2, S.gildirak.o)); o2(oyna(t, tTes, S.gildirak.o)); kuz.forEach((o, i) => { const u = osish(t, tYu - 0.3 + i * 0.04, tYu + 0.4 + i * 0.04) * (1 - osish(t, S.gildirak.b, S.gildirak.b + 0.4)); o.visible = u > 0.01; o.scale.y = 26 * u + 0.01; });
      alanga.material.uniforms.uK.value = oyna(t, tD - 0.3, S.holl.b + F + 0.2) * (0.9 + 0.1 * Math.sin(t * 41));

      // --- Taxlam ---
      const tarq = osish(t, S.taxlam.o - 1.0, S.taxlam.o + F + 0.3); dt.forEach((g, i) => { const u = i ? osish(t, tY9 - 0.25 + i * 0.05, tY9 + 0.2 + i * 0.05) : 1, d = i - 14; g.visible = u > 0.01; g.position.set(d * 0.11 * tarq, ASOS + i * QAD + 2.2 * (1 - u) + 0.05 * i * tarq, d * 0.03 * tarq); g.rotation.y = d * 0.006 * tarq; });
      bosqich.parent.position.y = 0; const sanoqT = dt.filter(g => g.visible && g.position.y < ASOS + 4).length;

      // --- Soʻrov yoʻli ---
      const yl = oraliq(t, 'yol') ? 1 : 0; likopcha.visible = stansiya.visible = t >= S.yol.b && t < S.masofa.b; let n2 = 0;
      if (yl) { n2 = osish(t, tY3 - 0.7, tY3); paket.forEach((p, i) => { const u = (t - tY1 - i * 0.42) / 2.1, w = ((u % 1.4) + 1.4) % 1.4, on = u > 0 && w < 1 && (w < 0.5 || t > tY3 - 1.0); p.visible = on; if (on) p.position.copy(w < 0.5 ? J.clone().lerp(AN, w * 2) : AN.clone().lerp(G, w * 2 - 1)); }); } else paket.forEach(p => { p.visible = false; });

      // --- Toʻr: qayta taqsimlash va lazer ---
      const tr = kr2 === 't', lz = t - S.lazer.b, sur = 0.42 * (t - tSw) * (t < S.lazer.b ? 1 : 1);
      if (tr) { const sv = t < tSw ? sur : 0.42 * Math.min(t - tSw, 3) + 0.12 * Math.max(0, t - tSw - 3); for (const q of kichik) { q.p.rotation.set(q.b * GR, 0, -(q.i * 4.3 + 2.1 + sv) * GR); const m = q.j === 1 && q.i >= -1 && q.i <= 1 ? 1 : osish(lz, 0.1 + 0.05 * (Math.abs(q.i) + q.j), 0.6 + 0.05 * (Math.abs(q.i) + q.j)); q.y.scale.setScalar(0.18 * Math.max(m, 1e-3)); q.p.visible = m > 0.01; } tor.updateMatrixWorld(true); }
      const P = q => q.y.getWorldPosition(v3()), past = 1 - 0.75 * osish(t, tL - 0.4, tL + 0.2);
      if (tr) nur2(P(top(t < tSw ? 0 : -1, 1)), J, past * (t < tSw ? 1 - osish(t, tSw - 0.15, tSw) : osish(t, tSw, tSw + 0.22)), t); else nur2(AN, G, n2, t);
      iplar.forEach((q, n) => { const u = tr ? osish(t, tL - 0.1 + (n % 7) * 0.05, tL + 0.45 + (n % 7) * 0.05) : 0; q.o.visible = u > 0.01; q.z.visible = u > 0.99; if (!q.o.visible) return; const a = P(q.a), b = P(q.b), d = b.clone().sub(a), L = d.length(); q.o.position.copy(a); q.o.quaternion.setFromUnitVectors(v3(0, 1, 0), d.clone().normalize()); q.o.scale.set(1, L * u, 1); const w = (t * 0.9 + n * 0.37) % 1; q.z.position.copy(a).addScaledVector(d, n % 2 ? w : 1 - w); });
      const sg1 = oraliq(t, 'sigim') ? 1 : 0; nurlar.forEach((f, i) => { const u = sg1 ? osish(t, tKo - 0.3 + i * 0.09, tKo + 0.1 + i * 0.09) : 0; f(AN, kopN[i].getWorldPosition(v3()), 0.85 * u, t + i * 0.31, 0.8); });

      // --- Sxema: toʻlqin ---
      const th = 24 * GR * Math.cos(Math.PI * osish(t, tN, tN + 1.5)), kd = i => (th >= 0 ? i : i - (N - 1)) * D * Math.sin(th) / C;
      ochil(osish(t, S.panjara.b + 0.35, S.panjara.b + 1.4)); tolU.uT.value = t - S.panjara.b; tolU.uS.value = th; tolU.uB.value = tTo - S.panjara.b; tolU.uK.value = osish(t, tTo - 0.05, tTo + 0.1);
      for (const e of elem) { const yo = t - tTo - kd(e.i), w = yo > 0 ? qis(yo / 0.12) * Math.max(0, Math.cos(2 * Math.PI * C / LAM * (t - S.panjara.b - kd(e.i)))) : 0; e.m.emissive.set('#ff9a18'); e.m.emissiveIntensity = 1.15 * w * w + 0.5 * oyna(t, tM, tTo - 0.2); }

      // --- Holl dvigateli ---
      if (kr2 === 'h') {
        const h = t - S.holl.b, kE = osish(t, tEl - 0.3, tEl + 0.3), kA = osish(t, tAt - 0.6, tAt), kI = osish(t, tIon - 0.2, tIon + 0.3), kO = osish(t, tEm, tOt);
        yondir(hg, 0); g1.emissive.set('#ff9a18'); g2.emissive.set('#ff9a18'); g1.emissiveIntensity = g2.emissiveIntensity = 0.55 * oyna(t, tMg - 0.1, tEl + 0.3); chiziqM.opacity = 0.75 * osish(t, tMg, tMg + 0.5) * (1 - 0.5 * osish(t, tAt, tAt + 0.5));
        for (let i = 0; i < NE; i++) { const f = tasodif(i) * 6.2832 + h * (2.3 + 0.5 * tasodif(i + 300)), q = 1.42 + 0.66 * tasodif(i + 100), y = 0.1 + 0.5 * tasodif(i + 200) + 0.04 * Math.sin(h * 9 + i); M4.makeScale(kE, kE, kE).setPosition(Math.sin(f) * q, y, Math.cos(f) * q); elek.setMatrixAt(i, M4); elek.setColorAt(i, kok); }
        for (let i = 0; i < NI; i++) { // atom sekin tushadi, zona ichida ionga aylanadi, soʻng tezlanadi
          const u = ((h / 3.2 + tasodif(i + 400)) % 1 + 1) % 1, q = 1.45 + 0.6 * tasodif(i + 500), f = Math.PI * (0.52 + 0.96 * tasodif(i + 600)), U0 = 0.62; let y, rr = q; const ch = u < U0 ? 0 : (u - U0) / (1 - U0);
          if (u < U0) y = ora(1.95, 0.38, u / U0); else { y = 0.38 - ora(0.5, 8.6, kO) * ch * ch - 0.35 * ch; rr = q * (1 + 0.45 * ch * ch * kO); }
          const m = kA * (u < U0 ? 1 : kI) * qis(u * 12) * (1 - qis((ch - 0.88) / 0.12)); M4.makeScale(m, m, m).setPosition(Math.sin(f) * rr, y, Math.cos(f) * rr); ion.setMatrixAt(i, M4); ion.setColorAt(i, u < U0 ? kul : CC.copy(oqr).lerp(sar, qis(ch * 5)));
        }
        for (const o of [elek, ion]) { o.instanceMatrix.needsUpdate = true; o.instanceColor.needsUpdate = true; } shula.material.uniforms.uK.value = kO;
      }

      // --- Masofa va toʻda ---
      const son = t >= S.soni.b, ms = 238.7 * qis((t - tSi) / (tKe - tSi)); geoO.visible = leoO.visible = eski.visible = geoL.visible = !son; toda.visible = son; toda.material.uniforms.uT.value = t - S.soni.b; toda.material.uniforms.uK.value = osish(t, S.soni.b - 0.2, t10 + 0.6);
      { const u = ms / 238.7, w = u < 0.5 ? u * 2 : 2 - u * 2; geoZ.visible = geoI.visible = !son && u > 0 && u < 1; geoZ.position.lerpVectors(YUZ, GEO, w); geoI.position.copy(YUZ); geoI.scale.y = Math.max(0.001, (GEO.y - YUZ.y) * w); const l = (t - tSt) / 0.25; leoZ.visible = !son; leoZ.position.copy(LEO); leoZ.scale.setScalar(1 + (l > 0 ? 0.9 * Math.exp(-l * 0.6) * (1 + Math.cos(l * 6)) : 0)); }

      // --- Chetlashish va yonish ---
      const che = oraliq(t, 'chetlash'), um = t >= S.umr.b && t < yB, tc = S.chetlash.b + 3.0; parcha.visible = yolP.visible = che; al2.material.uniforms.uK.value = 0; olov.visible = uchqun.visible = false; let yn = 0;
      Y2.qanot.scale.z = 1; if (che) { const u = osish(t, S.chetlash.b + 0.7, tc - 0.5); nusxa.position.set(0, 1.25 * u, 0); nusxa.rotation.set(0, 0, 0.10 * Math.sin(Math.PI * u)); nusxa.scale.setScalar(0.3); parcha.position.set(5.2 * (tc - t), -0.05, 0.1); parcha.rotation.set(t * 2.1, t * 1.3, 0); yolP.position.set(0, -0.05, 0.1); yolP.material.uniforms.uK.value = 0.8 * oyna(t, S.chetlash.b + 0.2, S.chetlash.o); al2.material.uniforms.uK.value = oyna(t, S.chetlash.b + 0.5, tc); }
      if (um) {
        const p = oxY(t), p2 = oxY(t + 0.05), d = p2.clone().sub(p); yn = osish(t, tAtm - 0.5, tAtm + 0.7); const yoq = osish(t, tAtm + 1.0, S.umr.o + 0.2); nusxa.position.copy(p); if (d.length() < 1e-5) d.set(1, 0, 0); d.normalize(); nusxa.rotation.set(0.5 * yn * Math.sin(t * 3), 0, Math.atan2(d.y, d.x) * 0.8 * osish(t, tOx + 0.4, tAtm) + 0.35 * yn * Math.sin(t * 2.3)); nusxa.scale.setScalar(0.3 * (1 - 0.9 * yoq)); al2.material.uniforms.uK.value = oyna(t, tOx, tAtm);
        olov.visible = yn > 0.01; olov.position.copy(p).addScaledVector(d, 0.75); olov.quaternion.setFromUnitVectors(v3(0, 1, 0), d.clone().negate()); olov.scale.set(1.0 * yn, 8 * yn + 0.01, 1.0 * yn); Y2.qanot.scale.z = 1 - 0.8 * osish(t, tAtm + 0.1, tAtm + 1.2); olov.material.uniforms.uK.value = yn * (1 - 0.35 * yoq); olov.material.uniforms.uT.value = t - S.umr.b;
        uchqun.visible = yn > 0.3; for (let i = 0; i < 90; i++) { const u = ((t * (0.7 + 0.5 * tasodif(i + 800)) + tasodif(i + 900)) % 1 + 1) % 1, a = tasodif(i + 1000) * 6.2832, q = (0.2 + 0.9 * tasodif(i + 1100)) * (0.3 + u), m = yn * (1 - u) * (0.5 + tasodif(i + 1200)); M4.makeScale(m, m, m).setPosition(p.x - d.x * u * 7 - d.y * Math.cos(a) * q * 0.7, p.y - d.y * u * 7 + d.x * Math.cos(a) * q * 0.7, Math.sin(a) * q * 0.7); uchqun.setMatrixAt(i, M4); } uchqun.instanceMatrix.needsUpdate = true;
      }
      yondir(Y2.tana, 0.9 * yn, '#ff6a1a'); yondir(Y2.qanot, 0.9 * yn, '#ff6a1a'); yondir(Y2.ant, 0.9 * yn, '#ff6a1a'); model.updateMatrixWorld(true);

      const hisob = (t >= tB && t < S.yol.b ? oyna(t, tB + 0.1, S.yol.b) : 0) + (t >= yB ? oyna(t, yB + 0.4, T - 0.3) : 0), qol = t < tSw ? 15 * (1 - qis((t - S.almashish.b - 0.25) / (tSw - S.almashish.b - 0.25))) : Math.max(0, 15 - (t - tSw)), L = (o, x, y, zz) => o.localToWorld(v3(x, y, zz)), J0 = [90, 330];
      const yr = (id, matn, izoh, nuqta, a, b, q = {}) => (oraliq(t, id) ? { matn, izoh, nuqta, joy: J0, k: oyna(t, a, Math.min(b, S[id].o)), ...q } : { matn, nuqta: J, joy: J0, k: 0 });
      return {
        sahna: bl.sc, kamera: bl.kam(t), aralash: erishB ? { t: bl.b - 0.001, k: osish(t, bl.b, bl.b + F) } : null,
        butun: (t < S.savol.b || t >= yB + F || (t >= tB + F && t < S.yol.b)) ? model : null, eslatma: kr2 === 'f' && !son ? 'Masofalar nisbati haqiqiy' : 'Illyustratsiya, masshtab shartli',
        yorliqlar: [
          { matn: 'Siz', nuqta: J, joy: [700, 1130], k: oyna(t, tAn, S.savol.b + 1.1) },
          yr('batareya', 'Batareya', 'Yer soyasida ishlaydi', L(Y.bat, 0.9, 0.1, 0.7), tBat, 1e9), yr('ichi', 'Batareya bloklari', 'tokni saqlaydi', L(Y.bat, 0.9, 0.1, 0.7), tIb, tIa), yr('ichi', 'Argon baklari', 'dvigatel gazi', L(Y.bak, 0.9, 0.12, -0.72), tIa, tIg), yr('ichi', 'Gʻildiraklar', 'burilish uchun', L(Y.gildirak[1], 0, 0.1, 0), tIg, tIe), yr('ichi', 'Elektronika', null, L(Y.ele, -1.2, 0, -0.75), tIe, 1e9),
          yr('argon', 'Argon dvigateli', 'elektr bilan ishlaydi', L(Y.dvig, -0.3, 0.12, 0), tD, 1e9),
          yr('holl', 'Magnit gʻaltak', 'maydon hosil qiladi', v3(-0.82, 1.6, 0.12), tMg, tEl), yr('holl', 'Elektronlar', 'halqada aylanadi', v3(-1.7, 0.35, 0.2), tEl, tAt), yr('holl', 'Argon atomi', 'urilgach ionga aylanadi', v3(-1.75, 1.2, 0), tAt, 1e9),
          yr('yulduz', 'Yulduz kamerasi', 'yoʻnalishni aniqlaydi', L(Y.yulduz, 1.8, 0.5, 0.95), tYu, 1e9), yr('gildirak', 'Gʻildirak', 'bir tomonga aylanadi', L(Y.gildirak[1], 0, 0.1, 0), tGi, tTes), yr('gildirak', 'Quti', 'teskari tomonga', L(Y.tana, 1.2, 0.3, 1.2), tTes, 1e9),
          yr('yassi', 'Yassi antennalar', 'internet shu yerdan', L(Y.ant, -1.32, -0.25, 0.66), tP, 1e9),
          yr('panjara', 'Mitti antennalar', 'motor yoʻq, qimirlamaydi', v3(xE(3), 0, ZF - D), tM, tTo - 0.35), yr('panjara', 'Kechikish', 'har biri sal keyinroq', v3(xE(7), 0, ZF), tK, 1e9),
          yr('yol', 'Siz', 'likopcha', J.clone().add(v3(0, 0.7, 0)), tY1, 1e9, { joy: [905, 1010], tomon: 'ong' }), yr('yol', 'Yer stansiyasi', 'internetga ulangan', G.clone().add(v3(0, 0.6, 0)), tY3, 1e9, { joy: [90, 960] }), yr('yol', 'Yoʻldosh', null, v3(0, 0.05, 0), tY2, 1e9),
          yr('masofa', 'Eski yoʻldosh', '35 786 km balandda', GEO, tMa, 1e9, { joy: [905, 660], tomon: 'ong' }), yr('masofa', 'Starlink', '≈550 km', LEO, S.masofa.b + 0.4, 1e9, { joy: [905, 1130], tomon: 'ong' }),
          yr('lazer', '3 ta lazer', 'har biri 200 Gbit/s gacha', tr ? P(top(-1, 1)) : v3(), tL, tVk), yr('lazer', 'Yorugʻlik vakuumda', 'tolaga nisbatan ≈1,5 barobar tez', tr ? P(top(-1, 1)) : v3(), tVk, 1e9),
          yr('chetlash', 'Kosmik chiqindi', null, parcha.position, S.chetlash.b + 2.2, tc + 0.4, { joy: [905, 1010], tomon: 'ong' }), yr('umr', 'Atmosfera', 'havoga urilib qiziydi', nusxa.position, tAtm, 1e9)
        ],
        sanoqlar: [
          { nom: 'TEZLIK', qiymat: '7,6 km/s', y: 290, k: oyna(t, tV, S.savol.b + 0.6) }, { nom: 'ANTENNA BURILISHI', qiymat: '0°', x: 560, y: 290, k: oyna(t, tAn, S.savol.b + 0.6) },
          { nom: 'BITTA UCHIRISHDA', qiymat: sanoqT + ' ta', y: 290, en: 330, k: oyna(t, tY9 - 0.2, S.qanot.b) }, { nom: 'QANOTLAR YOYILMASI', qiymat: '≈30 m', y: 290, k: oyna(t, t30, S.batareya.b + 0.5) },
          { nom: 'ION TEZLIGI', qiymat: '≈25 km/s', y: 290, k: oyna(t, t25, S.kuch.b), rang: URGU }, { nom: 'ITARISH KUCHI', qiymat: '0,17 N', y: 290, k: oyna(t, S.kuch.b + 0.1, S.yulduz.b), rang: URGU }, { nom: 'YUK OGʻIRLIGI', qiymat: '≈17 g', x: 560, y: 290, k: oyna(t, t17, S.yulduz.b) },
          { nom: 'NUR BURCHAGI', qiymat: minus(burchak / GR), y: 290, k: hisob, rang: URGU, en: 270 }, { nom: 'ANTENNA BURILISHI', qiymat: '0°', x: 560, y: 290, k: hisob },
          { nom: 'ESKI YOʻLDOSH', qiymat: Math.round(ms) + ' ms', y: 290, en: 330, k: oyna(t, tSi, S.almashish.b) }, { nom: 'STARLINK', qiymat: '≈4 ms', x: 560, y: 290, k: oyna(t, tSt, S.almashish.b), rang: URGU },
          { nom: 'QAYTA TANLASHGACHA', qiymat: Math.max(0, Math.ceil(qol)) + ' s', y: 290, k: oyna(t, S.almashish.b + 0.05, S.lazer.b), ulush: qol / 15 },
          { nom: 'HOZIRGI AVLOD, V2 MINI', qiymat: '≈90 Gbit/s', y: 290, en: 720, k: oyna(t, t90, S.soni.b), ulush: 0.09 * osish(t, t90, t90 + 0.6) }, { nom: 'YANGI AVLOD, V3 (REJA)', qiymat: '1000 Gbit/s', y: 460, en: 720, k: oyna(t, tYa, S.soni.b), ulush: osish(t, tYa + 0.3, tYa + 1.6) },
          { nom: 'ORBITADA', qiymat: '10 000+', y: 290, k: oyna(t, t10, S.chetlash.b) }, { nom: 'YARIM YILDA CHETLASHISH', qiymat: ming(207152 * osish(t, S.chetlash.b + 0.4, t200 + 0.8)), y: 290, en: 460, k: oyna(t, S.chetlash.b + 0.2, S.umr.b) }, { nom: 'XIZMAT MUDDATI', qiymat: '≈5 yil', y: 290, k: oyna(t, S.umr.b + 0.4, tAtm - 0.1) }
        ]
      };
    }
  };
}
