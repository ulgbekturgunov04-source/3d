// STARLINK V2 MINI (soddalashtirilgan). Yer va balandlik nisbati rost (R 100 : h 9 ≈ 6371 : 573 km), yoʻldosh esa kattalashtirilgan.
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
    s.add(y); return s;
  };
  const sahna = koinot('#03060c', 1), sxema = koinot('#070d16', 0.35);

  // ---------- Yer ----------
  const yt = new THREE.Texture(globalThis.yerRasm); yt.colorSpace = THREE.SRGBColorSpace; yt.anisotropy = 8; yt.needsUpdate = true;
  const yerU = { uR: { value: yt }, uQ: { value: QUYOSH } };
  const yer = new THREE.Mesh(new THREE.SphereGeometry(R, 256, 160), new THREE.ShaderMaterial({
    uniforms: yerU,
    vertexShader: 'varying vec3 vO,vN,vP;void main(){vO=normalize(position);vN=normalize(mat3(modelMatrix)*vO);vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `uniform sampler2D uR;uniform vec3 uQ;varying vec3 vO,vN,vP;
      float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
      float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
      float fb(vec3 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.13+7.1;a*=.5;}return s;}
      void main(){vec3 d=normalize(vO);float a=acos(clamp(d.y,-1.,1.)),s=sqrt(a/1.0471976);vec2 q=d.xz/max(length(d.xz),1e-5);
        vec3 c=texture2D(uR,vec2(.5+.5*s*q.x,.5-.5*s*q.y)).rgb;c*=.72+.56*fb(d*420.);
        vec3 w=d*vec3(9.,9.,16.)+fb(d*22.)*1.3;float b=smoothstep(.56,.80,fb(w*2.6+3.))*.62;
        c=mix(c,vec3(.50,.56,.64),b);
        vec3 N=normalize(vN),E=normalize(cameraPosition-vP);float l=max(dot(N,uQ),0.);c*=.22+1.05*l;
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
    const folga = mat('#8f979f', 0.85, 0.34), qora = mat('#1b2025', 0.5, 0.55), oq = mat('#d5d9dc', 0.25, 0.5);
    mesh(quti(4.1, 0.34, 2.7, 0.06), folga, tana); mesh(quti(3.7, 0.08, 2.3), oq, tana, 0, 0.2, 0);
    for (const [x, z, a, b] of [[-1.2, 0.55, 0.9, 0.8], [0.1, 0.5, 1.2, 0.9], [1.3, -0.5, 0.7, 0.9], [-0.6, -0.6, 1.5, 0.6]]) mesh(quti(a, 0.1, b), tasodif(x * 9) > 0.5 ? qora : folga, tana, x, 0.27, z);
    for (const z of [-0.95, 0.95]) { const s = mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.34, 20), qora, tana, 1.75, 0.38, z); s.rotation.z = -0.5; }
    // 3 ta lazer aloqa boshchasi
    const lazer = [[2.2, 0, 0.9], [2.2, 0, -0.9], [-2.2, 0, 1.0]].map(([x, y, z]) => { const l = new THREE.Group(); tana.add(l); l.position.set(x, y, z); mesh(new THREE.SphereGeometry(0.2, 24, 16), qora, l); const k = mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.2, 20), oq, l, Math.sign(x) * 0.14); k.rotation.z = Math.PI / 2; return l; });
    for (const s of [-1, 1]) {
      for (const x of [-1.3, 1.3]) mesh(quti(0.09, 0.09, 0.5), folga.clone(), qanot, x, 0, s * 1.6);
      const pm = mat('#ffffff', 0.35, 0.3, { map: hujayra, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -12 }), orqa = mat('#6d757d', 0.3, 0.6), ram = mat('#aab1b7', 0.8, 0.35);
      for (let i = 0; i < 8; i++) { // buklanadigan 8 boʻlak
        const b = new THREE.Group(); qanot.add(b); b.position.set(0, 0, s * (1.35 + 0.45 + 0.8 + i * 1.6)); b.rotation.x = (i % 2 ? 1 : -1) * 2.2 * GR;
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
    g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
    return { g, tana, qanot, dvig, ant, lazer };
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

  // ---------- Vaqtlar ----------
  const T = V.davomiylik, S = Object.fromEntries(['ilgak', 'savol', 'ochish', 'panjara', 'jarayon', 'almashish', 'lazer', 'yakun'].map(i => [i, V.s(i)]));
  const tV = V.soz('ilgak', 'yetti'), tAn = V.soz('ilgak', 'antennasi'), tQ = V.soz('ochish', 'Qanotlari'), tD = V.soz('ochish', 'Argon'), tP = V.soz('ochish', 'yassi');
  const tM = V.soz('panjara', 'mitti'), tTo = V.soz('panjara', 'toʻlqinni'), tK = V.soz('panjara', 'sal'), tN = V.soz('jarayon', 'nur'), tB = V.soz('jarayon', 'buriladi') + 0.9;
  const tSw = V.soz('almashish', 'qayta'), tL = V.soz('lazer', 'lazer'), F = 0.4, yB = S.yakun.b;
  const PSI0 = 2.7, OM = 0.38; // yakun va ilgakda bir xil tezlik: oxirgi kadr birinchisiga uzluksiz ulanadi
  const psi = t => t < S.panjara.b + F ? PSI0 - OM * t : t < S.almashish.b ? ora(4.0, -2.7, (t - tB) / (S.almashish.b - tB)) : t < yB ? 0 : PSI0 - OM * (t - T);
  const bosh = { joy: [-20.1, 5.0, 25.7], nishon: [0, -3.6, 0], fov: 32 };
  const kamA = kameraYoli([
    { t: 0, ...bosh }, { t: S.savol.b, joy: [-18.2, 4.2, 23], nishon: [0, -3.2, 0], fov: 32 }, { t: S.ochish.b, joy: [-13, 5.2, 13.5], nishon: [0, -0.8, 0.3], fov: 32 },
    { t: tQ + 0.9, joy: [-10.5, 6.0, 8.5], nishon: [0, -0.1, 0.9], fov: 31 }, { t: tD + 0.35, joy: [-5.0, 1.3, 1.9], nishon: [-0.6, 0, 0], fov: 28 }, { t: tP - 0.5, joy: [-4.6, 0.7, 1.7], nishon: [-0.6, 0, 0], fov: 27 },
    { t: tP + 0.35, joy: [-3.0, -4.6, 2.6], nishon: [0, -0.05, 0], fov: 29 }, { t: S.panjara.b + F, joy: [-1.5, -3.4, 1.5], nishon: [0, -0.06, 0.05], fov: 27 }
  ]);
  const kamJ = kameraYoli([{ t: tB - 0.1, joy: [-13, 4.8, 30.5], nishon: [0, -3.5, 0], fov: 32 }, { t: S.almashish.b + F, joy: [-12, 5.2, 29.5], nishon: [0, -3.4, 0], fov: 32 }]);
  const kamT = kameraYoli([{ t: S.almashish.b, joy: [-9, 6.4, 35], nishon: [0, -3.4, 0], fov: 32 }, { t: S.almashish.o, joy: [-13, 8.5, 36], nishon: [0, -3.6, 0], fov: 32 }, { t: tL + 0.4, joy: [-29, 25, 46], nishon: [0, -5, 0], fov: 32 }, { t: yB + F, joy: [-34, 27, 45], nishon: [0, -5, 0], fov: 32 }]);
  const kamY = kameraYoli([{ t: yB, joy: [-24, 7.0, 27], nishon: [0, -3.8, 0], fov: 32 }, { t: T, ...bosh }]);
  const kamS = kameraYoli([{ t: S.panjara.b, joy: [-3.0, -6.6, 6.6], nishon: [0, 0.35, 0.1], fov: 32 }, { t: tTo - 0.7, joy: [-2.2, -6.2, 10], nishon: [0, 0.35, 0.1], fov: 34 }, { t: tTo + 0.7, joy: [-1.4, -3.2, 23], nishon: [0, -1.85, 0], fov: 32 }, { t: tB + F, joy: [1.4, -3.0, 24], nishon: [0, -1.85, 0], fov: 32 }]);
  const minus = x => (x < -0.5 ? '−' : '') + Math.abs(Math.round(x)) + '°';

  return {
    sahna, model,
    kadr(t) {
      const sx = t >= S.panjara.b && t < tB, tr = t >= S.almashish.b && t < yB, ps = psi(t);
      // Yer va nishon
      yer.rotation.z = -ps * GR; yer.updateMatrixWorld(true); const J = nishonA.getWorldPosition(v3()), burchak = Math.atan2(J.x, -J.y);
      halqa.forEach((h, i) => { const u = ((t * 0.7 + i * 0.5) % 1 + 1) % 1; h.scale.setScalar(0.35 + 1.15 * u); h.material.opacity = (1 - u) * 0.95; });
      // Bitta yoʻldosh koʻrinishi
      model.visible = !tr; const nk = t < S.ochish.b ? 1 - osish(t, S.ochish.b - 0.9, S.ochish.b - 0.1) : t < S.almashish.b ? osish(t, tB, tB + 0.2) : 1;
      nur1(v3(0, -0.08, 0), J, tr ? 0 : nk, t); yoyU.uA.value = burchak; yoyU.uK.value = (t >= tB && t < S.almashish.b ? 1 : 0) + (t >= yB ? osish(t, yB + 0.3, yB + 0.8) * (1 - osish(t, T - 0.9, T - 0.3)) : 0);
      yondir(Y.qanot, 0.3 * oyna(t, tQ, tD - 0.3), '#ff9a18'); yondir(Y.dvig, 0.5 * oyna(t, tD, tP - 0.25)); yondir(Y.ant, 0.6 * oyna(t, tP - 0.1, S.panjara.b + F + 0.3) + 0.4 * oyna(t, tAn, S.savol.b));
      alanga.material.uniforms.uK.value = oyna(t, tD - 0.3, tP + 0.2) * (0.9 + 0.1 * Math.sin(t * 41));
      // Toʻr: har 15 soniyada qayta tanlash, keyin lazer aloqasi
      tor.visible = tr; const lz = t - S.lazer.b, sur = 0.42 * (t - tSw);
      if (tr) { for (const k of kichik) { k.p.rotation.set(k.b * GR, 0, -(k.i * 4.3 + 2.1 + sur) * GR); const m = k.j === 1 && k.i >= -1 && k.i <= 1 ? 1 : osish(lz, 0.1 + 0.05 * (Math.abs(k.i) + k.j), 0.6 + 0.05 * (Math.abs(k.i) + k.j)); k.y.scale.setScalar(0.18 * Math.max(m, 1e-3)); k.p.visible = m > 0.01; } tor.updateMatrixWorld(true); }
      const P = k => k.y.getWorldPosition(v3());
      const past = 1 - 0.75 * osish(t, tL - 0.4, tL + 0.2);
      nur2(tr ? P(top(t < tSw ? 0 : -1, 1)) : v3(), J, tr ? past * (t < tSw ? 1 - osish(t, tSw - 0.15, tSw) : osish(t, tSw, tSw + 0.22)) : 0, t);
      iplar.forEach((q, n) => { const u = tr ? osish(t, tL - 0.1 + (n % 7) * 0.05, tL + 0.45 + (n % 7) * 0.05) : 0; q.o.visible = u > 0.01; q.z.visible = u > 0.99; if (!q.o.visible) return; const a = P(q.a), b = P(q.b), d = b.clone().sub(a), L = d.length(); q.o.position.copy(a); q.o.quaternion.setFromUnitVectors(v3(0, 1, 0), d.clone().normalize()); q.o.scale.set(1, L * u, 1); const w = (t * 0.9 + n * 0.37) % 1; q.z.position.copy(a).addScaledVector(d, n % 2 ? w : 1 - w); });
      // Sxema: burchak 24° da boshlanadi, "nur oʻzi buriladi" da −24° ga oʻtadi
      const th = 24 * GR * Math.cos(Math.PI * osish(t, tN, tN + 1.5)), kd = i => (th >= 0 ? i : i - (N - 1)) * D * Math.sin(th) / C;
      ochil(osish(t, S.panjara.b + 0.35, S.panjara.b + 1.4)); Object.assign(tolU.uT, { value: t }); tolU.uS.value = th; tolU.uB.value = tTo; tolU.uK.value = osish(t, tTo - 0.05, tTo + 0.1);
      for (const e of elem) { const yo = t - tTo - kd(e.i), w = yo > 0 ? qis(yo / 0.12) * Math.max(0, Math.cos(2 * Math.PI * C / LAM * (t - kd(e.i)))) : 0; e.m.emissive.set('#ff9a18'); e.m.emissiveIntensity = 1.15 * w * w + 0.5 * oyna(t, tM, tTo - 0.2); }

      const kamera = sx ? kamS(t) : t < S.panjara.b ? kamA(t) : tr ? kamT(t) : t >= yB ? kamY(t) : kamJ(t);
      const erish = [S.panjara.b, tB, S.almashish.b, yB].find(c => t >= c && t < c + F), joriy = sx ? sxema : sahna;
      const hisob = (t >= tB && t < S.almashish.b ? Math.max(osish(t, tB + 0.1, tB + 0.4), 0) : 0) + (t >= yB ? oyna(t, yB + 0.4, T - 0.3) : 0);
      const qol = t < tSw ? 15 * (1 - qis((t - S.almashish.b - 0.25) / (tSw - S.almashish.b - 0.25))) : 15 - (t - tSw);
      return {
        sahna: joriy, kamera, aralash: erish != null ? { t: erish - 0.001, k: osish(t, erish, erish + F) } : null,
        butun: (t < S.savol.b || t >= yB + F || (t >= tB + F && t < S.almashish.b)) ? model : null, eslatma: 'Illyustratsiya, masshtab shartli',
        yorliqlar: [
          { matn: 'Siz', nuqta: J, joy: [700, 1130], k: oyna(t, tAn, S.savol.b + 1.1) },
          { matn: 'Quyosh qanotlari', izoh: 'yoyilganda ≈30 metr', nuqta: Y.qanot.localToWorld(v3(-1, 0.05, 4.2)), joy: [90, 330], k: oyna(t, tQ, tD - 0.45) },
          { matn: 'Argon dvigateli', izoh: 'elektr bilan ishlaydi', nuqta: Y.dvig.localToWorld(v3(-0.3, 0.12, 0)), joy: [90, 330], k: oyna(t, tD, tP - 0.25) },
          { matn: 'Yassi antennalar', izoh: 'internet shu yerdan', nuqta: Y.ant.localToWorld(v3(-1.32, -0.25, 0.66)), joy: [90, 330], k: oyna(t, tP, S.panjara.b) },
          { matn: 'Mitti antennalar', izoh: 'motor yoʻq, qimirlamaydi', nuqta: v3(xE(3), 0, ZF - D), joy: [90, 330], k: sx ? oyna(t, tM, tTo - 0.35) : 0 },
          { matn: 'Kechikish', izoh: 'har biri sal keyinroq', nuqta: v3(xE(7), 0, ZF), joy: [90, 330], k: sx ? oyna(t, tK, S.panjara.o) : 0 },
          { matn: '3 ta lazer', izoh: 'har biri 200 Gbit/s gacha', nuqta: tr ? P(top(-1, 1)) : v3(), joy: [90, 330], k: tr ? oyna(t, tL, S.lazer.o) : 0 }
        ],
        sanoqlar: [
          { nom: 'TEZLIK', qiymat: '7,6 km/s', y: 290, k: oyna(t, tV, S.savol.b + 0.6) }, { nom: 'ANTENNA BURILISHI', qiymat: '0°', x: 560, y: 290, k: oyna(t, tAn, S.savol.b + 0.6) },
          { nom: 'NUR BURCHAGI', qiymat: minus(burchak / GR), y: 290, k: hisob, rang: URGU, en: 270 }, { nom: 'ANTENNA BURILISHI', qiymat: '0°', x: 560, y: 290, k: hisob },
          { nom: 'QAYTA TANLASHGACHA', qiymat: Math.max(0, Math.ceil(qol)) + ' s', y: 290, k: oyna(t, S.almashish.b + 0.05, S.lazer.b), ulush: qol / 15 }
        ]
      };
    }
  };
}
