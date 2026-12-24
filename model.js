/* Borei-A ko'rgazmali 3D modeli.
   O'lchov: 1 birlik = 1 metr. X o'qi quyruqdan (-85) burunga (+85), Y yuqoriga, Z tomoshabinga.
   Bu tashqi ko'rinish modeli: raketa, torpeda, reaktor va dvigatel oddiy yaxlit shakllar. */
window.buildBorei = function (THREE) {
  const rad = d => d * Math.PI / 180, L = 170, X = s => s - 85;
  const lin = h => new THREE.Color(h).convertSRGBToLinear();
  const mix = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  // ---------- silliq interpolyatsiya (monoton kubik) ----------
  function curve(pts) {
    const n = pts.length, x = pts.map(p => p[0]), y = pts.map(p => p[1]), d = [], m = [];
    for (let i = 0; i < n - 1; i++) d.push((y[i + 1] - y[i]) / (x[i + 1] - x[i]));
    m[0] = d[0]; m[n - 1] = d[n - 2];
    for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]);
    return v => {
      if (v <= x[0]) return y[0]; if (v >= x[n - 1]) return y[n - 1];
      let i = 0; while (v > x[i + 1]) i++;
      const h = x[i + 1] - x[i], t = (v - x[i]) / h, t2 = t * t, t3 = t2 * t;
      return (2 * t3 - 3 * t2 + 1) * y[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * y[i + 1] + (t3 - t2) * h * m[i + 1];
    };
  }

  // ---------- tashqi korpus shakli ----------
  // o'lchamlar Wikimedia Commons'dagi Borey-A yon profili (Mike1979 Russia) bo'yicha olingan
  const topC = curve([[1.2, .8], [6.6, 1.95], [8, 2.38], [10, 2.97], [12.5, 3.72], [15, 4.42], [18, 5.1], [22, 5.78], [26, 6.29], [30, 6.8], [36, 7.31], [42, 7.65], [50, 7.99], [60, 8.16], [128, 8.1], [136, 7.97], [142, 7.74], [148, 7.4], [170, 7.4]]);
  const botC = curve([[1.2, .8], [6.6, 1.87], [8, 2.38], [10, 2.95], [12.5, 3.65], [15, 4.32], [18, 5.01], [22, 5.69], [26, 6.2], [30, 6.54], [36, 6.8], [42, 6.88], [50, 6.97], [170, 6.97]]);
  const widC = curve([[1.2, .8], [6.6, 1.9], [8, 2.36], [10, 2.9], [12.5, 3.6], [15, 4.28], [18, 4.92], [22, 5.52], [26, 5.96], [30, 6.25], [36, 6.52], [42, 6.66], [50, 6.75], [170, 6.75]]);
  const expC = curve([[2, 2], [40, 2.05], [62, 2.3], [118, 2.3], [140, 2.1], [170, 2]]);
  const fT = curve([[0, 0], [.632, .207], [1.14, .4], [1.58, .545], [2, .666], [2.449, .758], [2.828, .827], [3.317, .896], [3.742, .932], [4.243, .967], [4.69, 1]]);
  const fB = curve([[0, 0], [.632, .22], [1.14, .44], [1.58, .585], [2, .707], [2.449, .816], [2.828, .89], [3.317, .951], [3.742, .985], [4.243, 1]]);
  const tip = s => Math.sqrt(Math.max(0, L - s)), bow = s => fB(tip(s)), bowT = s => fT(tip(s));
  function P(s, a, off = 0) {
    const n = expC(s), c = Math.cos(a), k = Math.sin(a), e = k >= 0 ? 2 / n : 1, h = k >= 0 ? topC(s) * bowT(s) : botC(s) * bow(s);
    const v = new THREE.Vector3(X(s), h * Math.sign(k) * Math.pow(Math.abs(k), e), widC(s) * bow(s) * Math.sign(c) * Math.pow(Math.abs(c), e));
    return off ? v.addScaledVector(N(s, a), off) : v;
  }
  function N(s, a) {
    const h = .004, s1 = Math.max(1.2, s - .05), s2 = Math.min(L - .001, s + .05), ds = P(s2, a).sub(P(s1, a)), da = P(s, a + h).sub(P(s, a - h)), n = ds.cross(da).normalize();
    if (!isFinite(n.x) || n.lengthSq() < .5) n.set(s > 100 ? 1 : -1, 0, 0); return n;
  }
  const angAt = (s, y) => { let lo = -Math.PI / 2, hi = Math.PI / 2; for (let k = 0; k < 26; k++) { const q = (lo + hi) / 2; P(s, q).y < y ? lo = q : hi = q; } return lo; }; // korpusda y balandlikdagi burchak
  const deckY = (x, z = 0) => { // korpus ustining balandligi
    const s = x + 85, n = expC(s), w = widC(s) * bow(s);
    return topC(s) * bowT(s) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(z) / w, n)), 1 / n);
  };

  // ---------- kesim: (x, burchak) tekisligidagi yumaloq to'rtburchaklar ----------
  const REG = [ // x0, x1, burchak0, burchak1
    [-63, -20.5, -34, 58], [-19, 16.2, -42, 91], [13, 50, -44, 60], [44, 66, -30, 56], [60, 79.5, -72, 54]
  ].map(r => [r[0], r[1], rad(r[2]) * 6.5, rad(r[3]) * 6.5]);
  const RR = 3;
  const box = (x, y, r) => {
    const qx = Math.abs(x - (r[0] + r[1]) / 2) - (r[1] - r[0]) / 2 + RR, qy = Math.abs(y - (r[2] + r[3]) / 2) - (r[3] - r[2]) / 2 + RR;
    return Math.min(Math.max(qx, qy), 0) + Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) - RR;
  };
  const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k / 4; };
  const U = { uCut: { value: -64 }, uCutO: { value: -64 }, uRoom: { value: 0 } };
  const cutD = (x, y, z, lim = U.uCut.value) => {
    const v = Math.atan2(y, z) * 6.5; let d = 1e3;
    REG.forEach((r, i) => { d = smin(d, box(x, v, i === 2 ? [r[0], r[1], r[2], r[3] + U.uRoom.value * 7] : r), 2.5); });
    return Math.max(d, lim - x);
  };
  const TX = i => -10.85 + i * 3.5, TZ = 1.75, HR = 1.22; // raketa shaxtalari joylashuvi
  const hole = (x, y, z) => y > 4 && x > TX(0) - 2 && x < TX(7) + 2 && Math.hypot(x - TX(Math.round((x - TX(0)) / 3.5)), Math.abs(z) - TZ) < HR;

  const f = v => v.toFixed(3);
  const GLSL = `varying vec3 vObj;uniform float uCut;uniform float uRoom;float gRough=-1.;float gBump=0.;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float bx(vec2 p,vec4 r){vec2 q=abs(p-.5*(r.xz+r.yw))-.5*(r.yw-r.xz)+${f(RR)};return min(max(q.x,q.y),0.)+length(max(q,0.))-${f(RR)};}
float sm(float a,float b){float h=max(2.5-abs(a-b),0.)/2.5;return min(a,b)-h*h*.625;}
float cutD(vec3 p){vec2 q=vec2(p.x,atan(p.y,p.z)*6.5);float d=1e3;
${REG.map((r, i) => `d=sm(d,bx(q,vec4(${r.map(f).join()})${i === 2 ? '+vec4(0.,0.,0.,uRoom*7.)' : ''}));`).join('\n')}
return max(d,uCut-p.x);}
bool holed(vec3 p){float i=floor((p.x-(${f(TX(0))}))/3.5+.5);return p.y>4.&&i>-.5&&i<7.5&&length(vec2(p.x-(${f(TX(0))})-i*3.5,abs(p.z)-${f(TZ)}))<${f(HR)};}
`;
  // inset: ichki qatlam kesimi tashqaridan torroq bo'ladi, shunda qatlamlar pog'onadek ko'rinadi
  function cutMat(mat, o) {
    const patch = (sh, color) => {
      sh.uniforms.uCut = o.core ? U.uCut : U.uCutO; sh.uniforms.uRoom = U.uRoom;
      sh.vertexShader = 'varying vec3 vObj;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvObj=position;');
      sh.fragmentShader = GLSL + sh.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
float cd=cutD(vObj)+${f(o.inset || 0)};if(cd<0.)discard;${o.holes ? 'if(holed(vObj))discard;' : ''}`);
      if (color) sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
${o.inner ? `if(!gl_FrontFacing)diffuseColor.rgb=vec3(${lin(o.inner).toArray().map(f).join()});` : ''}
${o.tiles ? `else{vec2 q0=vec2(vObj.x,atan(vObj.y,vObj.z)*6.5);float dome=smoothstep(71.05,71.1,vObj.x)*smoothstep(1.35,1.3,vObj.y)*smoothstep(-4.9,-4.85,vObj.y);
vec2 g=q0*vec2(.92,1.02);vec2 w=fwidth(g);vec2 l=abs(fract(g)-.5);float k=1.-smoothstep(.0,1.,min((.5-l.x)/max(w.x,.009),(.5-l.y)/max(w.y,.009))*.8);float far=1.-smoothstep(.1,.42,max(w.x,w.y));k*=far*(1.-dome);
float id=h21(floor(g));diffuseColor.rgb*=1.+(id-.5)*.17*(1.-dome)*(.45+.55*far);diffuseColor.rgb*=1.-.3*k;
float st=vn(vec2(vObj.x*1.7,vObj.y*.22))*.6+vn(vec2(vObj.x*5.3,vObj.y*.5))*.4;float bl=vn(q0*.16+3.)*.6+vn(q0*.55)*.4;diffuseColor.rgb*=.9+.2*bl;diffuseColor.rgb+=vec3(.011,.013,.012)*smoothstep(.55,.95,st)*smoothstep(8.,-1.,vObj.y);
float wl=smoothstep(.55,.0,abs(vObj.y-2.55-.25*(bl-.5)));diffuseColor.rgb+=vec3(.022,.028,.022)*wl*(.4+st);
float sm=1.-smoothstep(.025,.045,abs(vObj.x-71.1));sm=max(sm,vObj.x>71.1?1.-smoothstep(.025,.045,min(abs(vObj.y-1.3),abs(vObj.y+4.85))):0.);diffuseColor.rgb*=1.-.6*sm;gRough=mix(mix(.62,.5,bl),.38,dome)-.1*wl+.25*k;gBump=k*.6+(id-.5)*.0;}` : ''}
{float e=1.-smoothstep(${f(o.rim || .16)},${f((o.rim || .16) + .05)},cd);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(${lin(o.edge || '#ffd9cc').toArray().map(f).join()}),e);}`);
    };
    const patch0 = patch, full = sh => { patch0(sh, true); if (o.tiles) sh.fragmentShader = sh.fragmentShader.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nif(gRough>0.)roughnessFactor=gRough;').replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);vec3 r1=cross(dy,normal),r2=cross(normal,dx);float dt=dot(dx,r1);vec3 gr=sign(dt)*(dFdx(-gBump*.02)*r1+dFdy(-gBump*.02)*r2);if(gl_FrontFacing&&abs(dt)>0.)normal=normalize(abs(dt)*normal-gr);}`); };
    const key = JSON.stringify(o);
    mat.onBeforeCompile = full; mat.customProgramCacheKey = () => 'c' + key;
    mat.side = THREE.DoubleSide;
    const dep = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
    dep.onBeforeCompile = sh => patch(sh, false); dep.customProgramCacheKey = () => 'd' + key;
    return dep;
  }

  // ---------- geometriya yordamchilari ----------
  function tint(g, col) {
    const n = g.attributes.position.count, c = lin(col), a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) c.toArray(a, i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g;
  }
  function merge(list) {
    const gs = list.map(g => g.index ? g.toNonIndexed() : g), out = new THREE.BufferGeometry();
    for (const k of ['position', 'normal', 'color']) {
      const a = new Float32Array(gs.reduce((t, g) => t + g.attributes[k].array.length, 0)); let o = 0;
      for (const g of gs) { a.set(g.attributes[k].array, o); o += g.attributes[k].array.length; }
      out.setAttribute(k, new THREE.BufferAttribute(a, 3));
    }
    return out;
  }
  // fn(i/nu, j/nv) -> {p, n?, c?}
  function grid(nu, nv, fn, col) {
    const pos = [], nor = [], clr = [], idx = []; let has = true;
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
      const q = fn(i / nu, j / nv); pos.push(...q.p.toArray());
      if (q.n) nor.push(...q.n.toArray()); else has = false;
      clr.push(...(q.c || lin(col)).toArray());
    }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
    const g = new THREE.BufferGeometry(); g.setIndex(idx);
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(clr, 3));
    if (has) g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); else g.computeVertexNormals();
    return g;
  }
  const put = (g, col, x, y, z) => tint(g, col).translate(x, y, z);
  const boxG = (x0, x1, y0, y1, z0, z1, col) => put(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), col, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  const cylY = (r0, r1, y0, y1, x, z, col, seg = 28, open = false, t0 = 0, t1 = Math.PI * 2) => put(new THREE.CylinderGeometry(r1, r0, y1 - y0, seg, 1, open, t0, t1), col, x, (y0 + y1) / 2, z);
  const cylX = (r0, r1, x0, x1, y, z, col, seg = 24, open = false) => put(new THREE.CylinderGeometry(r0, r1, x1 - x0, seg, 1, open).rotateZ(Math.PI / 2), col, (x0 + x1) / 2, y, z);
  const capX = (r, x0, x1, y, z, col) => put(new THREE.CapsuleGeometry(r, Math.max(.01, x1 - x0 - 2 * r), 6, 16).rotateZ(Math.PI / 2), col, (x0 + x1) / 2, y, z);
  const capY = (r, y0, y1, x, z, col, seg = 22) => put(new THREE.CapsuleGeometry(r, Math.max(.01, y1 - y0 - 2 * r), 8, seg), col, x, (y0 + y1) / 2, z);
  const ringX = (R, r, x, y, z, col, seg = 64) => put(new THREE.TorusGeometry(R, r, 6, seg).rotateY(Math.PI / 2), col, x, y, z);
  const pipe = (pts, r, col) => tint(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'catmullrom', .15), pts.length * 8, r, 10), col);
  const latheX = (prof, col, seg = 72) => tint(new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(p[1], p[0])), seg).rotateZ(-Math.PI / 2), col);

  // ---------- qismlar va guruhlar ----------
  const root = new THREE.Group(); root.name = 'Borei-A';
  const G = {}, parts = {};
  for (const g of ['core', 'outer', 'top', 'pod', 'stern', 'bow']) { G[g] = new THREE.Group(); G[g].name = g; root.add(G[g]); }
  function mesh(id, group, geos, o = {}) {
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, envMapIntensity: .75, roughness: o.rough ?? .55, metalness: o.metal ?? .12, side: o.double ? THREE.DoubleSide : THREE.FrontSide });
    const me = new THREE.Mesh(Array.isArray(geos) ? merge(geos) : geos, m);
    if (o.cut) { me.customDepthMaterial = cutMat(m, o.cut); me.userData.cut = o.cut; }
    me.castShadow = me.receiveShadow = true; me.name = id; me.userData.part = id;
    (o.parent || G[group]).add(me);
    (parts[id] = parts[id] || { meshes: [], group }).meshes.push(me);
    return me;
  }
  const anchor = (id, x, y, z, up) => Object.assign(parts[id], { at: new THREE.Vector3(x, y, z), up });

  const C = { deck: '#1d1e1f', side: '#2f3132', bottom: '#6e2f2a', salmon: '#d2705f', salmonD: '#a94f45', cream: '#e9e0c4', ivory: '#d8cfae', jade: '#2f8f6a', jadeD: '#4d6f68', steel: '#9aa7ab', dark: '#15191b', brass: '#c79a4b', cyan: '#7fb9bd', olive: '#7d9a35', navy: '#24415c', orange: '#e8662f' };

  // ---- 1. yengil (tashqi) korpus
  {
    const NS = 300, NA = 128, cT = lin(C.deck), cS = lin(C.side), cB = lin(C.bottom);
    const g = grid(NS, NA, (u, v) => {
      const s = u < .8 ? mix(1.2, 146, u / .8) : 146 + 23.985 * Math.sin((u - .8) / .2 * Math.PI / 2);
      const a = -Math.PI / 2 + v * Math.PI * 2, p = P(s, a);
      const wl = -99;
      const c = p.y < wl - .2 ? cB : cS.clone().lerp(cT, clamp((p.y - .5) / 4.2, 0, 1));
      return { p, n: N(s, a), c };
    });
    mesh('hull', 'outer', g, { rough: .5, metal: .2, cut: { holes: 1, tiles: 1, inner: '#8d5a53', edge: '#ffe3d8', rim: .2 } });
    // korpusga yopishtirilgan mayda teshik va tirqishlar
    const patch = (s0, s1, a0, a1, col, round) => round
      ? grid(4, 26, (u, v) => { const t = v * Math.PI * 2, s = (s0 + s1) / 2 + u * (s1 - s0) / 2 * Math.cos(t), a = rad((a0 + a1) / 2 + u * (a1 - a0) / 2 * Math.sin(t)); return { p: P(s, a, .05), n: N(s, a) }; }, col)
      : grid(6, 6, (u, v) => { const s = mix(s0, s1, u), a = rad(mix(a0, a1, v)); return { p: P(s, a, .05), n: N(s, a) }; }, col);
    const both = (s0, s1, a0, a1, col, r) => [patch(s0, s1, a0, a1, col, r), patch(s0, s1, 180 - a1, 180 - a0, col, r)];
    // (s0..s1, y0..y1) to'rtburchak yamoq, ikkala bortda
    const rect = (s0, s1, y0, y1, col, o = .045, ns = 6, slope = 0) => [1, -1].map(m => { const g = grid(ns, 3, (u, v) => { const s = mix(s0, s1, u), a0 = angAt(s, mix(y0, y1, v) + slope * (s - s0)), a = m > 0 ? a0 : Math.PI - a0; return { p: P(s, a, o), n: N(s, a) }; }, col); return g; });
    const oval = (s, y, rs, ry, col, o = .05, rot = 0) => [1, -1].map(m => grid(3, 28, (u, v) => { const t = v * Math.PI * 2, x = u * rs * Math.cos(t), w = u * ry * Math.sin(t), ss = Math.min(169.7, s + x * Math.cos(rot) - w * Math.sin(rot)), a0 = angAt(ss, y + x * Math.sin(rot) + w * Math.cos(rot)), a = m > 0 ? a0 : Math.PI - a0; return { p: P(ss, a, o), n: N(ss, a) }; }, col));
    const frame = (s0, s1, y0, y1, w, col, o = .04) => [...rect(s0, s1, y0, y0 + w, col, o), ...rect(s0, s1, y1 - w, y1, col, o), ...rect(s0, s0 + w, y0, y1, col, o, 1), ...rect(s1 - w, s1, y0, y1, col, o, 1)];
    const vent = [], port = (s, y) => vent.push(...rect(s - .72, s + .72, y - .32, y + .32, '#262d30', .03), ...frame(s - .74, s + .74, y - .34, y + .34, .035, '#0d1113', .045), ...rect(s - .47, s + .47, y - .17, y + .17, '#030404', .05));
    for (let i = 0; i <= 8; i++) vent.push(...both(72.4 + i * 3.5 - .02, 72.4 + i * 3.5 + .02, 50, 89.5, '#0a0c0d')); vent.push(...both(72.4, 100.4, 50, 50.4, '#0a0c0d'), ...both(72.4, 100.4, 89.7, 90, '#0a0c0d')); // shaxta panellari choklari
    for (const s of [32.9, 34.7]) port(s, 5.4); for (const s of [135.6, 143.4, 150.7]) port(s, 5.36); port(160.2, 3.75);
    vent.push(...rect(48.6, 126.5, 3.68, 3.93, '#050707', .035, 60), ...frame(143.2, 145.2, .6, 3.2, .03, '#0d1113'));
    for (const [a, b] of [[56, .8], [55.4, .5], [54.7, .5], [61.3, .5], [63.2, .5], [24.6, .5]]) vent.push(...rect(a - b / 2, a + b / 2, -4.95, -4.65, '#0b0e0f'));
    for (const y of [4.3, 4.68, 5.06, 5.42]) vent.push(...rect(162, 164.6, y - .13, y - .1, '#0b0e10', .04, 8, -.17), ...rect(162, 164.6, y + .1, y + .13, '#0b0e10', .04, 8, -.17), ...rect(162, 162.05, y - .13, y + .13, '#0b0e10', .04, 1), ...rect(164.55, 164.6, y - .57, y - .31, '#0b0e10', .04, 1));
    mesh('hull', 'outer', vent, { double: 1, rough: .8, cut: { edge: '#0b0e0f' } });
    // oq yuk chizig'i va paluba relslari
    const wh = [...rect(10, 167.6, 2.72, 2.79, '#d9ddd8', .035, 150, .0058)];
    mesh('hull', 'outer', wh, { double: 1, rough: .7, cut: { edge: '#d9ddd8' } });
    // suratlardagi oq qiya chiziqli tasma
    const hc = document.createElement('canvas'); hc.width = 64; hc.height = 64; const hx = hc.getContext('2d'); hx.strokeStyle = hx.fillStyle = '#e4e6e2'; hx.lineWidth = 11; for (const o of [-64, 0, 64]) { hx.beginPath(); hx.moveTo(o + 8, 64); hx.lineTo(o + 56, 0); hx.stroke(); } hx.fillRect(0, 0, 64, 9); hx.fillRect(0, 55, 64, 9);
    const ht = new THREE.CanvasTexture(hc); ht.wrapS = THREE.RepeatWrapping; ht.encoding = THREE.sRGBEncoding; ht.anisotropy = 8;
    const strip = (s0, s1, y0, y1, map, rep) => { for (const g of rect(s0, s1, y0, y1, '#ffffff', .04, Math.ceil((s1 - s0) * 1.2))) { const n = Math.ceil((s1 - s0) * 1.2), uv = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= 3; j++) uv.push(i / n * rep, j / 3); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); const mt = new THREE.MeshStandardMaterial({ map, vertexColors: true, transparent: true, side: THREE.DoubleSide, roughness: .7, polygonOffset: true, polygonOffsetFactor: -2 }); cutMat(mt, { edge: '#e4e6e2', rim: .01 }); const q = new THREE.Mesh(g, mt); q.userData = { part: 'hull', skip: 1, cut: {} }; q.receiveShadow = true; G.outer.add(q); } };
    for (const [a, b] of [[19.9, 44.7], [50.3, 76.4], [90.3, 135], [141.3, 153.6], [155, 164.8]]) strip(a, b, 3.98, 4.28, ht, (b - a) / .42);
    mesh('tubes', 'outer', [...oval(166.9, 2.35, .62, .42, '#14191c', .035, -.5), ...oval(168.35, 2.15, .42, .4, '#14191c', .035, -.6), ...oval(167.0, 3.85, .55, .28, '#14191c', .035, -.75)], { double: 1, cut: { edge: '#14191c' } });
    const slot = []; for (const s of [32.35, 33.4, 34.4]) { slot.push(...rect(s - .06, s + .76, -3.41, -1.74, '#20272a', .035), ...rect(s, s + .7, -3.35, -1.8, '#020303', .05)); for (let k = 1; k < 6; k++) slot.push(...rect(s, s + .7, -3.35 + k * .26, -3.32 + k * .26, '#2a3236', .06, 2)); }
    mesh('exhaust', 'outer', slot, { double: 1, rough: .9, cut: { edge: '#070a0b' } });
    const inn = [...oval(41.9, -1.5, .92, .92, '#8d979a', .035), ...oval(41.9, -1.5, .83, .83, '#030404', .05)]; for (let k = -3; k <= 3; k++) { const h = Math.sqrt(.68 - (k * .22) ** 2); inn.push(...rect(41.9 - h, 41.9 + h, -1.515 + k * .22, -1.485 + k * .22, '#2f383b', .06, 3), ...rect(41.885 + k * .22, 41.915 + k * .22, -1.5 - h, -1.5 + h, '#2f383b', .06, 1)); }
    mesh('intake', 'outer', inn, { double: 1, rough: .9, cut: { edge: '#070a0b' } });
    anchor('hull', X(52), deckY(X(52)), 0, 1); anchor('exhaust', X(33.8), -2.6, 5.7, 0); anchor('intake', X(41.9), -1.5, 6.5, 0);
  }

  // ---- 2. mustahkam korpus va halqa qovurg'alar
  const rpC = curve([[24, 2.4], [40, 4.5], [56, 5.55], [120, 5.6], [140, 5.1], [148, 3.9]]);
  {
    const g = grid(150, 96, (u, v) => {
      const e = u > .93 ? (u - .93) / .07 : 0, s = u <= .93 ? mix(24, 148, u / .93) : 148 + 2.2 * Math.sin(e * Math.PI / 2);
      const r = u <= .93 ? rpC(s) : 3.9 * Math.cos(e * Math.PI / 2) + .001, a = -Math.PI / 2 + v * Math.PI * 2;
      return { p: new THREE.Vector3(X(s), r * Math.sin(a), r * Math.cos(a)) };
    }, C.salmon);
    mesh('pressure', 'core', g, { cut: { core: 1, inset: 1.3, inner: '#bd6254', edge: '#ffc3b2', rim: .22 }, rough: .6 });
    const rings = []; for (let s = 27; s < 147; s += 2.5) rings.push(ringX(rpC(s) - .1, .17, X(s), 0, 0, C.salmonD));
    mesh('pressure', 'core', rings, { cut: { core: 1, inset: 1, edge: '#ffc4b4', rim: .1 }, rough: .65 });
    const outRings = []; for (const x of [-20, 17]) for (const o of [-.55, .55]) outRings.push(ringX(5.75, .34, x + o, 0, 0, C.salmon));
    mesh('pressure', 'core', outRings, { cut: { core: 1, inset: .3, edge: '#ffc4b4', rim: .1 }, rough: .6 });
    // yarim doira to'siqlar
    const disc = x => { const r = rpC(x + 85) - .12, sh = new THREE.Shape(); sh.absarc(0, 0, r, Math.PI * .46, Math.PI * 1.54); const q = new THREE.ExtrudeGeometry(sh, { depth: .28, bevelEnabled: false, curveSegments: 40 }); return tint(q.rotateY(-Math.PI / 2), C.salmon).translate(x, 0, 0); };
    mesh('pressure', 'core', [-61.5, -42, -20, 17, 49.5, 63].map(disc), { rough: .65 });
    anchor('pressure', -20, -3.9, 4, 0);
  }

  // ---- 3. raketa bo'limi: 16 shaxta (ichida oddiy yaxlit kapsula)
  const lids = [];
  {
    const tubes = [], caps = [];
    for (let i = 0; i < 8; i++) for (const side of [-1, 1]) {
      const x = TX(i), z = TZ * side, y1 = deckY(x, TZ + 1.32) - .12, open = side === 1 && (i === 2 || i === 5);
      const t0 = open ? Math.PI * .36 : 0, t1 = open ? Math.PI * 1.28 : Math.PI * 2;
      tubes.push(cylY(1.2, 1.2, -5, y1, x, z, C.ivory, 30, true, t0, t1));
      for (let y = -4.6; y < y1 - .2; y += 1.35) {
        const g = new THREE.TorusGeometry(1.24, .1, 6, 30, t1).rotateX(Math.PI / 2);
        g.rotateY(Math.PI / 2 - t0 - t1 + Math.PI); if (open) g.rotateY(Math.PI);
        tubes.push(put(open ? new THREE.CylinderGeometry(1.31, 1.31, .18, 30, 1, true, t0, t1) : g, C.cream, x, y, z));
      }
      tubes.push(cylY(1.3, 1.3, -5.25, -5, x, z, C.cream, 30));
      caps.push(capY(.86, -4.5, y1 - 1.1, x, z, '#8d9aa0'));
      const y = deckY(x, z), piv = new THREE.Group(); piv.position.set(x, y, z + side * HR); G.top.add(piv);
      // qopqoq korpus qiyaligiga moslab egiladi va sirt bilan bir tekis yotadi
      const e = .06, nn = new THREE.Vector3(-(deckY(x + e, z) - deckY(x - e, z)) / (2 * e), 1, -(deckY(x, z + e) - deckY(x, z - e)) / (2 * e)).normalize(), qt = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), nn);
      const lid = [cylY(HR + .05, HR + .05, -.05, .035, 0, 0, '#1b1e20', 44), cylY(HR - .06, HR - .1, .035, .06, 0, 0, '#25292b', 40), cylY(HR - .14, HR - .2, -.32, -.05, 0, 0, '#4f8f86', 32), cylY(.3, .28, .06, .085, 0, 0, '#3a4143', 20), boxG(-.3, .3, -.04, .075, side > 0 ? HR - .45 : -HR - .02, side > 0 ? HR + .02 : -HR + .45, '#2a3033')].map(g => g.applyQuaternion(qt).translate(x, y, z));
      const m = mesh('missile', 'top', lid, { parent: piv, rough: .5, metal: .2, cut: { edge: '#2f3639' } });
      m.position.copy(piv.position).negate(); lids.push({ piv, side });
    }
    mesh('missile', 'core', tubes, { double: 1, rough: .5 }); mesh('missile', 'core', caps, { rough: .35, metal: .3 });
    const fl = [boxG(-19.6, 16.6, -2.1, -1.95, -4.9, -.4, C.jade), boxG(-19.6, 16.6, 1.9, 2.05, -4.9, -.4, C.jade), boxG(-19.6, 16.6, -5.45, -5.25, -1.9, 3.1, C.salmonD)];
    for (let i = 0; i <= 8; i++) fl.push(boxG(TX(0) - 1.79 + i * 3.5, TX(0) - 1.71 + i * 3.5, -5.2, 6.2, -3.4, .3, C.jadeD));
    mesh('missile', 'core', fl);
    anchor('missile', TX(5), 8.2, .4, 1);
  }

  // ---- 4. ichki xonalar (interior.js)
  buildInterior({ THREE, mesh, anchor, tint, put, boxG, cylY, cylX, capX, capY, pipe, rpC });

  // ---- 5. torpeda bo'limi (oddiy kapsulalar), apparatlar, aldovchi vositalar, burun sonari
  {
    const r = [boxG(50, 62.8, -1.75, -1.6, -4.4, 4, C.jade), boxG(50, 62.8, 1.1, 1.22, -4.2, 1.6, C.jade)], t = [];
    for (const x of [51.6, 55.6, 59.6]) r.push(boxG(x, x + .16, -1.6, 3, -3.1, -2.95, C.steel), boxG(x, x + .16, -1.6, 3, 1.5, 1.65, C.steel), boxG(x, x + .16, 0, .1, -3.1, 1.6, C.steel), boxG(x, x + .16, 1.95, 2.05, -3.1, 1.6, C.steel));
    for (const y of [-1.2, .45, 1.6, 2.45]) for (const z of [-2.4, -1.4, -.4, .6, 1.2]) if (z < 1 || y < .5) t.push(capX(.27, 51 + (z + 3) * .22, 59.4 + (z + 3) * .22, y, z, C.olive));
    mesh('torpedo', 'core', r); mesh('torpedo', 'core', t, { rough: .4 });
    const tb = [], cm = [], T = (y, z) => { tb.push(cylX(.44, .44, 63.4, 79.4, y, z, C.cyan)); for (const x of [64, 67, 70, 73, 76]) tb.push(ringX(.47, .08, x, y, z, '#5a9499', 24)); tb.push(cylX(.52, .52, 63, 63.6, y, z, '#4c7f84')); };
    [[2.1, .85], [1, 2.05], [-.15, 2.35]].forEach(([y, z]) => { T(y, z); T(y, -z); });
    for (const z of [1.5, 2.3, 3.05]) for (const m of [-1, 1]) cm.push(cylX(.24, .24, 65, 73.4, 4.35 - z * .42, z * m, '#c5d6d2', 16), cylX(.29, .29, 64.7, 65.2, 4.35 - z * .42, z * m, '#6f8f8c', 16));
    mesh('tubes', 'bow', tb, { rough: .35, metal: .3 }); mesh('counter', 'bow', cm, { rough: .4, metal: .3 });
    const so = [cylY(2.25, 2.35, -4.2, -1.5, 74, 0, '#a9b8b8', 48), cylY(1.6, 1.6, -1.5, -1.05, 74, 0, C.steel, 32)];
    for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; for (const y of [-3.75, -3.1, -2.45, -1.85]) so.push(put(new THREE.BoxGeometry(.12, .46, .28).rotateY(-a), '#5d7072', 74 + 2.34 * Math.cos(a), y, 2.34 * Math.sin(a))); }
    mesh('sonar', 'bow', so, { rough: .45, metal: .25 });
    anchor('torpedo', 55, 2.5, .8, 1); anchor('tubes', 70, 1.2, 2.5, 0); anchor('counter', 70, 3.8, 1.7, 1); anchor('sonar', 74, -2.9, 2.3, 0);
  }

  // ---- 6. reaktor va turbina bo'limlari (umumiy yaxlit shakllar)
  {
    const r = [boxG(-41.6, -20.4, -3.4, -3.2, -4.3, 4, C.jade), cylY(2.3, 2.3, -3.2, 0, -31, 0, '#c8cfca', 40), cylY(1.6, 1.6, 0, 2.3, -31, 0, '#dfe5e1', 36), put(new THREE.SphereGeometry(1.6, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2), '#dfe5e1', -31, 2.3, 0), ];
    for (const [x, z] of [[-36, 1.4], [-26, 1.4], [-36, -2], [-26, -2]]) r.push(capY(.95, -3.2, 2, x, z, C.steel), pipe([[x, 1.6, z], [x, 2.9, z * .7], [mix(x, -31, .55), 2.8, z * .4], [-31, 1.4, z * .5]], .22, C.brass), pipe([[x, -1.8, z], [mix(x, -31, .4), -2.2, z], [-31, -1.8, z * .6]], .22, C.brass));
    mesh('reactor', 'core', r, { rough: .4, metal: .25 });
    const t = [boxG(-60, -43, -2.8, -2.45, -2.9, 2.9, C.jadeD)];
    for (let x = -59; x < -43; x += 3.7) for (const z of [-2.4, 2.4]) t.push(cylY(.22, .3, -3.5, -2.8, x, z, C.orange, 12));
    for (const z of [-1.45, 1.45]) { t.push(latheX([[-50.6, .3], [-50.5, 1.05], [-48.3, .72], [-47.8, .72], [-45, 1.2], [-44.9, .3]].map(p => [-p[0] - 47.8, p[1]]), '#c9d3cf', 30).translate(-47.8, -.7, z)); t.push(cylX(.2, .2, -53, -44, -.7, z, C.steel)); for (const x of [-49.6, -46]) t.push(boxG(x, x + .7, -2.45, -1.3, z - .7, z + .7, '#879398')); }
    t.push(boxG(-56.4, -52.6, -2.45, .75, -2.3, 2.3, '#b9c5c2'), boxG(-56, -53, .75, 1.1, -1.8, 1.8, '#8f9d9b'), cylX(1.15, 1.15, -60, -57.2, -.8, 0, '#a7b4b3', 30), pipe([[-42.4, 2.6, 1], [-45, 2.7, 1.2], [-47.6, 2, 1.4], [-47.8, .2, 1.45]], .24, C.brass), pipe([[-42.4, 2.9, -1], [-45, 3, -1.2], [-47.6, 2.2, -1.4], [-47.8, .2, -1.45]], .24, C.brass), cylX(.3, .3, -83, -57, -.05, 0, C.steel, 20));
    mesh('turbine', 'core', t, { rough: .4, metal: .3 });
    anchor('reactor', -30.5, 2.8, 1.4, 1); anchor('turbine', -50, .5, 2, 1);
  }

  // ---- 7. minora (rubka), machtalar, qutqaruv sollari
  const masts = new THREE.Group(); G.top.add(masts);
  const SB = 23.7, SF = 44.4, ST = 11.9, sailT = q => 2.05 * Math.pow(Math.max(0, q), .42) * Math.pow(Math.max(0, 1 - q), .5) * 1.18, sq = x => (SF - x) / (SF - SB);
  {
    const base = 6.4, top = ST;
    const g = grid(46, 96, (u, v) => {
      const cap = u > .84 ? (u - .84) / .16 : 0, h = u <= .84 ? u / .84 : 1, a = v * Math.PI * 2;
      const y = mix(base, top - .42, h) + .42 * Math.sin(cap * Math.PI / 2), sh = cap ? Math.pow(Math.cos(cap * Math.PI / 2), .8) : 1;
      const f0 = Math.max(0, 1 - Math.max(0, (y - 7.7) / 1.95)), front = SF + 3.1 * f0 * f0, q = (1 - Math.cos(a)) / 2, xc = 34, x0 = mix(front, SB, q);
      const z = Math.sign(Math.sin(a)) * sailT(q) * (1 + .38 * f0 * f0);
      const cc = cap ? Math.cos(cap * Math.PI / 2) : 1, zz = Math.sign(z) * Math.max(0, Math.abs(z) - .4 * (1 - cc)); return { p: new THREE.Vector3(x0 + Math.sign(xc - x0) * .4 * (1 - cc), y, zz) };
    }, C.deck);
    const lidT = grid(60, 2, (u, v) => { const x = mix(SB + .4, SF - .4, u); return { p: new THREE.Vector3(x, top, (v * 2 - 1) * -Math.max(0, sailT(sq(x)) - .39)), n: new THREE.Vector3(0, 1, 0) }; }, C.deck);
    mesh('sail', 'top', [g, lidT], { rough: .5, metal: .2, double: 1 });
    const K = '#22282b', m = [cylY(.21, .21, 6, 15.2, 27.6, 0, K, 16), cylY(.25, .25, 15.15, 15.25, 27.6, 0, K, 16), cylY(.1, .1, 15.2, 17.1, 27.6, 0, K, 12), capY(.11, 16.9, 18.35, 27.6, 0, K, 12),
    cylY(.1, .1, 6, 14.95, 31.3, .35, '#b4c0c6', 12), cylY(.08, .06, 14.95, 17.3, 31.3, .35, K, 10), cylY(.02, .012, 17.3, 22.3, 31.3, .35, '#59646a', 6),
    boxG(32.35, 33.1, 6, 15.25, -.3, .3, K), cylY(.19, .19, 13.4, 15.2, 33.1, 0, '#b4c0c6', 18), cylY(.22, .22, 15.1, 15.45, 33.1, 0, '#dfe5e6', 18), capY(.2, 15.4, 16.7, 33.1, 0, '#7b868a', 18),
    cylY(.22, .22, 6, 15.15, 39.75, 0, K, 18), cylY(.27, .27, 15.1, 15.2, 39.75, 0, K, 18), cylY(.17, .15, 15.2, 15.6, 39.75, 0, '#9aa6ab', 14), boxG(39.6, 39.9, 15.55, 16.05, -.14, .14, '#aeb9bd'), cylX(.09, .09, 39.9, 39.96, 15.8, 0, '#1b3a52', 14)];
    mesh('masts', 'top', m, { parent: masts, rough: .4, metal: .35 });
    const rf = [], oct = (s, y0, y1, w, col, o) => [1, -1].map(sd => grid(14, 6, (u, v) => { const y = mix(y0, y1, u), k = y < y0 + w ? Math.sqrt(Math.max(0, 1 - ((y0 + w - y) / w) ** 2)) : 1, ss = s + (v - .5) * 2 * w * k, a = angAt(ss, Math.min(y, topC(ss) - .02)); return { p: P(ss, sd > 0 ? a : Math.PI - a, o), n: N(ss, sd > 0 ? a : Math.PI - a) }; }, col));
    for (const s of [116.2, 118.85, 120]) rf.push(...oct(s, 5.72, 7.95, .52, '#0c1012', .03), ...oct(s, 5.79, 7.9, .46, '#2a3134', .06), ...oct(s, 6.15, 6.3, .07, '#d8763a', .075)); // yopiq konteyner qopqoqlari
    mesh('rafts', 'top', rf, { rough: .55, double: 1, cut: { edge: '#0c1012' } });
    anchor('sail', 42.6, 10.6, 1, 1); anchor('masts', 33.1, 16.6, 0, 1); anchor('rafts', 33.85, 6.7, 4.4, 1);
  }

  // ---- 7b. paluba va minoradagi mayda detallar
  const surf = new THREE.Group(); surf.name = 'suv yuzasi'; surf.visible = false; root.add(surf);
  {
    const on = (x, z, g, lift = 0) => { const y = deckY(x, z), e = .05, n = new THREE.Vector3(-(deckY(x + e, z) - deckY(x - e, z)) / (2 * e), 1, -(deckY(x, z + e) - deckY(x, z - e)) / (2 * e)).normalize(); return g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), n)).translate(x, y + lift, z); };
    const f = [], ring = (r0, r1, h, col, seg = 40) => tint(new THREE.LatheGeometry([[r0, 0], [r1, 0], [r1, h], [r0, h], [r0, 0]].map(p => new THREE.Vector2(...p)), seg), col);
    for (const x of [-33.5, 49.5]) f.push(on(x, 0, ring(.86, 1.02, .035, '#e9ebe6')), on(x, 0, put(new THREE.CylinderGeometry(.46, .5, .1, 32), '#2b3235', 0, .05, 0)), on(x, 0, ring(.5, .58, .06, '#3d4649')), on(x, 0, put(new THREE.TorusGeometry(.13, .018, 6, 18).rotateX(Math.PI / 2), '#8d979a', 0, .13, 0)), on(x, 0, put(new THREE.BoxGeometry(.14, .06, .3), '#3d4649', 0, .06, -.52))); // kirish lyuklari, oq qutqaruv halqasi
    for (const x of [-46.5, 72.5]) for (let i = 0; i < 8; i++) f.push(on(x, 0, tint(new THREE.CylinderGeometry(.55, .55, .05, 5, 1, false, i * Math.PI / 4, Math.PI / 4), i % 2 ? '#c9372c' : '#eceee9'), .03)); // avariya buylari
    for (const x of [-52, -39, 53, 60.5, 67]) for (const z of [-1.5, 1.5]) f.push(on(x, z, put(new THREE.BoxGeometry(.95, .03, .34), '#0f1315', 0, .012, 0)), on(x, z, put(new THREE.BoxGeometry(.85, .035, .24), '#30383b', 0, .02, 0))); // yig'iladigan knextlar qopqog'i
    for (let x = -30; x < 68; x += 1.9) if (x < -27 || x > 49) for (const z of [-.95, .95]) f.push(on(x, z, put(new THREE.BoxGeometry(.12, .05, .05), '#596467', 0, .02, 0)));
    const line = (x0, x1, z) => { const p = []; for (let x = x0; x <= x1; x += 2.5) p.push([x, deckY(x, z) + .05, z]); return pipe(p, .022, '#6a7578'); };
    for (const z of [-.95, .95]) f.push(line(-58, -28, z), line(-20.5, -13.5, z), line(16, 23, z), line(48, 74, z));
    mesh('hull', 'outer', f, { rough: .55, cut: { edge: '#2b3235' } });
    // cho'kish belgilari
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 1024; const c = cv.getContext('2d'); c.fillStyle = '#eef0ec'; c.font = '700 58px Arial'; c.textBaseline = 'middle';
    for (let i = 0; i < 13; i++) { const y = 1000 - i * 80; c.fillRect(4, y - 3, i % 2 ? 26 : 44, 6); if (i % 2 === 0) c.fillText(String(i + 1), 54, y); }
    const tx = new THREE.CanvasTexture(cv); tx.encoding = THREE.sRGBEncoding; tx.anisotropy = 4;
    const mark = (s0, w, y0, y1, side) => { const g = grid(24, 4, (u, v) => { const y = mix(y0, y1, u), s = s0 + (v - .5) * w; let lo = -Math.PI / 2, hi = Math.PI / 2; for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2; P(s, m).y < y ? lo = m : hi = m; } const a = side > 0 ? lo : Math.PI - lo; return { p: P(s, a, .035), n: N(s, a) }; }, '#ffffff'); const uv = []; for (let i = 0; i <= 24; i++) for (let j = 0; j <= 4; j++) uv.push(side > 0 ? j / 4 : 1 - j / 4, i / 24); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); const mm = new THREE.MeshStandardMaterial({ map: tx, vertexColors: true, transparent: true, side: THREE.DoubleSide, roughness: .7, polygonOffset: true, polygonOffsetFactor: -2 }); cutMat(mm, { edge: '#e4e6e2', rim: .01 }); const m = new THREE.Mesh(g, mm); m.userData.part = 'hull'; m.userData.skip = 1; m.userData.cut = {}; m.receiveShadow = true; G.outer.add(m); return m; };
    for (const sd of [1, -1]) { mark(154, .75, -1.6, 6.2, sd); mark(87.9, .75, -.2, 6.9, sd); }
    // minora
    const t = [], K0 = '#0b0e10';
    for (const m of [-1, 1]) {
      const zz = x => m * sailT(clamp(sq(x), .0005, .9995)), slab = (x0, x1, y0, y1, col, o = .012, n = 6) => { const g = grid(n, 1, (u, v) => ({ p: new THREE.Vector3(mix(x0, x1, u), mix(y0, y1, v), zz(mix(x0, x1, u)) + m * o) }), col); if (m < 0) for (let i = 0; i < g.index.count; i += 3) { const a = g.index.array[i]; g.index.array[i] = g.index.array[i + 1]; g.index.array[i + 1] = a; } g.computeVertexNormals(); return g; };
      const box = (x0, x1, y0, y1, w = .03) => t.push(slab(x0, x1, y0, y0 + w, K0, .006), slab(x0, x1, y1 - w, y1, K0, .006), slab(x0, x0 + w, y0, y1, K0, .006, 1), slab(x1 - w, x1, y0, y1, K0, .006, 1));
      const at = (g, x, y, o) => g.translate(x, y, zz(x) + m * o);
      for (const x of [28.55, 34.55]) { const g = tint(new THREE.CapsuleGeometry(.36, .82, 6, 16).scale(1, 1, .16), '#30383c'), h = tint(new THREE.CapsuleGeometry(.42, .84, 6, 18).scale(1, 1, .1), K0); t.push(at(h, x, 8.98, 0), at(g, x, 8.98, .03), at(put(new THREE.BoxGeometry(.05, .2, .05), '#8d979a', 0, 0, 0), x + .2, 9, .1), slab(x - .3, x + .3, 8.18, 8.22, '#59646a', .12)); }
      for (const [a, b] of [[26.75, 28.05], [29.55, 33.9], [35.55, 40.9], [41.7, 42.6]]) { const p = []; for (let x = a; x <= b + .01; x += .26) { p.push([Math.min(x, b), 9.05, zz(Math.min(x, b)) + m * .1]); } t.push(pipe(p, .016, '#454e52')); for (let x = a; x <= b; x += .52) t.push(boxG(x - .012, x + .012, 9.035, 9.065, Math.min(zz(x), zz(x) + m * .1), Math.max(zz(x), zz(x) + m * .1), '#59646a')); } // tutqich
      const grille = (x0, x1, y0, y1, nx, ny) => { t.push(slab(x0, x1, y0, y1, '#030404', .008)); for (let k = 0; k <= nx; k++) t.push(slab(mix(x0, x1, k / nx) - .012, mix(x0, x1, k / nx) + .012, y0, y1, '#2a3236', .02, 1)); for (let k = 0; k <= ny; k++) t.push(slab(x0, x1, mix(y0, y1, k / ny) - .012, mix(y0, y1, k / ny) + .012, '#2a3236', .02)); };
      grille(27.4, 28.25, 10.87, 11.27, 6, 3); grille(30.75, 31.65, 9.6, 10.5, 6, 6);
      box(25.95, 26.6, 8.75, 9.55); box(23.85, 25.65, 8.35, 9.6); box(23.85, 25.65, 10.4, 11.25); box(38.4, 39.4, 9.4, 10.35); box(42.75, 44.15, 9.75, 10.95); for (const x of [38.05, 43.55]) t.push(slab(x, x + .03, 8.1, x > 40 ? 9.75 : 10.35, K0, .006, 1));
      t.push(slab(41.13, 41.63, 8.48, 9.18, '#d9ddd8', .01), slab(41.2, 41.56, 8.55, 9.11, '#2a3236', .02), slab(41.33, 41.43, 8.78, 8.88, '#d9ddd8', .03)); // favqulodda ulanish
      t.push(at(put(new THREE.BoxGeometry(.44, .52, .26), '#1d2326', 0, 0, 0), 36.15, 9.95, .1), at(put(new THREE.SphereGeometry(.13, 14, 10), m > 0 ? '#1fae5a' : '#d23327', 0, 0, 0), 36.2, 9.95, .2)); // yurish chirog'i
      for (let y = 8.2, k = 0; y < 11.75; y += .15, k++) t.push(slab(33.32 - (k % 5 ? 0 : .12), 33.52, y, y + .035, '#cfd5d1', .008, 1)); // belgi shkalasi
      t.push(slab(43.6, 44.18, 11.02, 11.36, '#0b1114', .015), slab(43.66, 44.12, 11.07, 11.31, '#2c454d', .025)); // old oyna
    }
    t.push(boxG(40.6, 42.9, ST + .004, ST + .02, -.62, .62, '#060809')); for (const z of [-.64, .64]) t.push(boxG(40.6, 42.9, ST - .04, ST + .12, z - .025, z + .025, '#1d2326')); t.push(boxG(42.9, 42.95, ST - .04, ST + .2, -.66, .66, '#1d2326'), boxG(40.55, 40.6, ST - .04, ST + .12, -.66, .66, '#1d2326'));
    for (const [x, w] of [[27.6, .5], [31.3, .45], [32.9, .8], [39.75, .5], [29.4, .6], [36.4, .7]]) t.push(put(new THREE.TorusGeometry(w, .025, 6, 30).rotateX(Math.PI / 2), K0, x, ST + .005, 0));
    mesh('sail', 'top', t, { rough: .45, double: 1 });
    { const pc = document.createElement('canvas'); pc.width = 160; pc.height = 224; const c = pc.getContext('2d'); c.fillStyle = '#dfe2df'; c.fillRect(0, 0, 160, 224); c.fillStyle = '#f7f8f6'; c.fillRect(10, 10, 140, 204); const sh = k => { c.beginPath(); c.moveTo(80 - 52 * k, 112 - 74 * k); c.lineTo(80 + 52 * k, 112 - 74 * k); c.lineTo(80 + 52 * k, 112 + 22 * k); c.quadraticCurveTo(80 + 48 * k, 112 + 62 * k, 80, 112 + 86 * k); c.quadraticCurveTo(80 - 48 * k, 112 + 62 * k, 80 - 52 * k, 112 + 22 * k); c.closePath(); c.fill(); }; c.fillStyle = '#c9a040'; sh(1); c.fillStyle = '#a8261f'; sh(.92); c.fillStyle = '#2b6fa8'; c.fillRect(34, 128, 92, 20); c.fillStyle = '#f1d58a'; c.beginPath(); c.arc(80, 84, 17, 0, 7); c.fill(); c.fillRect(70, 98, 20, 44); c.fillRect(52, 106, 56, 10);
      const pt = new THREE.CanvasTexture(pc); pt.encoding = THREE.sRGBEncoding; const g = new THREE.CylinderGeometry(.72, .72, 1.5, 24, 1, true, Math.PI / 2 - .62, 1.24), q = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: pt, roughness: .5, side: THREE.DoubleSide })); q.position.set(SF - .66, 10.3, 0); q.userData = { part: 'sail', skip: 1 }; q.castShadow = true; G.top.add(q); }
    // faqat suv yuzasida: to'siq ustunlari, knextlar, bayroq
    const u = []; for (const [a, b] of [[-58, -27], [49, 74]]) for (const z of [-1.7, 1.7]) { const p = [[], []]; for (let x = a; x <= b; x += 2.5) { const y = deckY(x, z); u.push(cylY(.018, .018, y, y + 1, x, z, '#b9c2c2', 7)); p[0].push([x, y + .98, z]); p[1].push([x, y + .52, z]); } u.push(pipe(p[0], .009, '#d5dcd9'), pipe(p[1], .009, '#d5dcd9')); }
    for (const x of [-39, 53, 67]) for (const z of [-1.5, 1.5]) for (const d of [-.25, .25]) { const y = deckY(x, z); u.push(cylY(.1, .1, y, y + .34, x + d, z, '#4a5559', 14), cylY(.14, .14, y + .34, y + .39, x + d, z, '#59656a', 14)); }
    u.push(cylY(.03, .025, 11.8, 15.8, 25.3, 0, '#c9d2d2', 10), put(new THREE.SphereGeometry(.06, 10, 8), '#d8b04a', 25.3, 15.84, 0));
    const um = mesh('deck', 'top', u, { parent: surf, rough: .4, metal: .3 }); anchor('deck', 55, deckY(55) + 1.8, 0, 1);
    const fc = document.createElement('canvas'); fc.width = 384; fc.height = 256; const k = fc.getContext('2d'); k.fillStyle = '#f6f7f5'; k.fillRect(0, 0, 384, 256); k.strokeStyle = '#1c4fa0'; k.lineWidth = 34; k.beginPath(); k.moveTo(0, 0); k.lineTo(384, 256); k.moveTo(384, 0); k.lineTo(0, 256); k.stroke(); const ft = new THREE.CanvasTexture(fc); ft.encoding = THREE.sRGBEncoding;
    const fg = new THREE.PlaneGeometry(2.4, 1.6, 24, 10).translate(-1.2, 0, 0), flag = new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ map: ft, side: THREE.DoubleSide, roughness: .8 })); flag.position.set(25.27, 14.95, 0); flag.userData = { part: 'bridge', skip: 1 }; flag.castShadow = true; surf.add(flag);
    surf.userData.wave = tm => { const p = fg.attributes.position; for (let i = 0; i < p.count; i++) { const x = -p.getX(i); p.setZ(i, Math.sin(x * 3.1 - tm * 6 + p.getY(i) * .8) * .16 * Math.min(1, x)); } p.needsUpdate = true; fg.computeVertexNormals(); };
    parts.bridge = { meshes: [], group: 'top' }; anchor('bridge', 41.8, 12.6, 0, 1);
  }

  // ---- 8. qutqaruv kamerasi (qalqib chiquvchi)
  {
    const x = -23.7, y = deckY(x), k = [put(new THREE.CylinderGeometry(2.55, 2.45, .34, 6), '#2c3336', x, y + .06, 0), cylY(1.05, 1.9, y - 4.4, y - .2, x, 0, '#b7c3c1', 30), cylY(1.25, 1.25, y - 4.7, y - 4.4, x, 0, '#8d9a99', 24), cylY(.5, .5, y + .2, y + .34, x, 0, C.orange, 20)];
    for (const h of [.9, 2.1, 3.3]) k.push(put(new THREE.TorusGeometry(mix(1.86, 1.12, h / 4.2), .07, 6, 30).rotateX(Math.PI / 2), '#7c8988', x, y - .2 - h, 0));
    mesh('pod', 'pod', k, { rough: .45, metal: .2 }); anchor('pod', x, y + .3, 0, 1);
  }

  // ---- 9. yon sonar, burun rullari
  {
    const fl = m => put(new THREE.CapsuleGeometry(.68, 56.9, 10, 22).rotateZ(Math.PI / 2).scale(1, 1, .5), '#2b3236', 7.1, -3.06, 6.1 * m);
    const lines = []; for (const m of [-1, 1]) for (let i = 0; i < 16; i++) lines.push(boxG(-19 + i * 3.5, -18.97 + i * 3.5, -3.5, -2.6, m > 0 ? 6.3 : -6.452, m > 0 ? 6.452 : -6.3, '#14191b'));
    mesh('flank', 'outer', [fl(1), fl(-1), ...lines], { rough: .45, metal: .2 }); anchor('flank', -6, -3.2, 6.6, 0);
  }
  function fin(root, tip, thk) { // root/tip: [x0,x1,y,z]; linza kesimli qanot
    return m => grid(8, 40, (u, v) => {
      const a = v * Math.PI * 2, q = (1 - Math.cos(a)) / 2, e = u > .9 ? Math.sqrt(1 - ((u - .9) / .1) ** 2 * .96) : 1;
      const x = mix(mix(root[1], root[0], q), mix(tip[1], tip[0], q), u), t = Math.sign(Math.sin(a)) * thk * 2 * Math.pow(q, .55) * Math.pow(1 - q, .85) * mix(1, .6, u) * e;
      const y = mix(root[2], tip[2], u), z = mix(root[3], tip[3], u);
      return { p: Math.abs(tip[3] - root[3]) > Math.abs(tip[2] - root[2]) ? new THREE.Vector3(x, y + t, z * m) : new THREE.Vector3(x, y * m, z + t) };
    }, C.deck);
  }
  {
    const pl = fin([67.6, 70.9, -.1, 5.3], [68.1, 70.2, -.1, 9.6], .26);
    mesh('planes', 'outer', [pl(1), pl(-1)], { double: 1, rough: .45 }); anchor('planes', 69.3, -.1, 8.8, 0);
    const ru = [fin([-74.9, -69.6, 2.2, 0], [-74.9, -71.5, 9.5, 0], .42)(1), fin([-76.2, -69.7, 2.0, 0], [-76.2, -70.4, 7.75, 0], .45)(-1), boxG(-73.1, -72.4, 9.45, 9.6, -.1, .1, '#2a3236'), cylY(.09, .07, 9.6, 9.85, -72.75, 0, '#e8ecea', 12), ...[1, -1].flatMap(s => Array.from({ length: 34 }, (_, i) => boxG(-72.95 - (i % 5 ? 0 : .12), -72.75, 4.4 + i * .145, 4.435 + i * .145, s * .36 * (1 - i * .011) - .012, s * .36 * (1 - i * .011) + .012, '#cfd5d1')))];
    mesh('rudder', 'stern', ru, { double: 1, rough: .45, metal: .2 }); anchor('rudder', -73.3, 8, .3, 1);
    const st = fin([-75.6, -67.5, 0, 1.2], [-74.2, -69.9, 0, 8.3], .45), ep = [];
    for (const m of [-1, 1]) { const sh = new THREE.Shape([[-74.3, -1.35], [-73.9, -1.5], [-70.2, -1.55], [-69.6, -1.2], [-69.5, 1.25], [-70.2, 1.62], [-71.5, 1.66], [-74.3, 1.35]].map(q => new THREE.Vector2(...q))); ep.push(tint(new THREE.ExtrudeGeometry(sh, { depth: .2, bevelEnabled: true, bevelSize: .12, bevelThickness: .1, bevelSegments: 3 }), '#2f373a').translate(0, 0, m * 8.3 - .1), latheX([[-74.35, .16], [-74.3, .24], [-71, .27], [-68.6, .25], [-66.8, .13], [-66.15, .001]], '#2b3236', 18).translate(0, 0, m * 8.52)); }
    mesh('endplate', 'stern', [st(1), st(-1), ...ep], { double: 1, rough: .45, metal: .2 }); anchor('endplate', -71.8, -.8, 8.6, 0);
  }

  // ---- 10. suv oqimli harakatlantirgich: halqa va yassi parraklar (shartli)
  const rotor = new THREE.Group(); G.stern.add(rotor); rotor.position.set(-81.6, 0, 0);
  {
    const duct = latheX([[-84.05, 2.52], [-83.9, 2.6], [-81.6, 3.0], [-79.6, 3.2], [-78.9, 3.18], [-78.6, 2.95], [-78.75, 2.85], [-79.6, 2.92], [-81.6, 2.74], [-83.95, 2.45], [-84.05, 2.52]], C.deck, 80), st = [];
    for (let i = 0; i < 6; i++) st.push(tint(new THREE.BoxGeometry(1, 2.3, .12).translate(-79.9, 2, 0).rotateX(i / 6 * Math.PI * 2 + .26), C.side));
    mesh('pumpjet', 'stern', [duct, ...st, latheX([[-85, .001], [-84.93, .32], [-84.7, .6], [-84.35, .78], [-83.9, .86], [-83.6, .84], [-83.5, .7]], C.side, 40)], { double: 1, rough: .4, metal: .3 });
    const b = []; for (let i = 0; i < 11; i++) b.push(tint(new THREE.BoxGeometry(.9, 1.62, .08).rotateY(.7).translate(0, 1.86, 0).rotateX(i / 11 * Math.PI * 2), C.brass));
    b.push(latheX([[-.75, .9], [-.7, 1.12], [.5, 1.42], [.55, 1.2]], '#3a3f40', 40));
    const m = mesh('pumpjet', 'stern', b, { parent: rotor, rough: .3, metal: .6, double: 1 }); m.castShadow = false;
    anchor('pumpjet', -82, 3.1, .4, 1);
  }

  // ---------- holatni boshqarish ----------
  const api = {
    surf, deckY,
    // ekipaj: crew.json (joylashuv) va crew.bin (geometriya)
    addCrew(list, buf) {
      const by = {}; for (const h of list) (by[h.g] = by[h.g] || []).push(h);
      const lut = new Float32Array(256); for (let i = 0; i < 256; i++) lut[i] = Math.pow(i / 255, 2.2);
      for (const g in by) {
        const nv = by[g].reduce((a, h) => a + h.v, 0), nt = by[g].reduce((a, h) => a + h.t, 0), p = new Float32Array(nv * 3), n = new Float32Array(nv * 3), c = new Float32Array(nv * 3), ix = new Uint32Array(nt); let v0 = 0, t0 = 0;
        for (const h of by[g]) {
          const a = new Int16Array(buf, h.o[0], h.v * 3), b = new Int8Array(buf, h.o[1], h.v * 4), d = new Uint8Array(buf, h.o[2], h.v * 4), e = new Uint16Array(buf, h.o[3], h.t), q = h.p.slice(); if (g === 'deck') q[1] = deckY(q[0], q[2]);
          for (let i = 0; i < h.v; i++) for (let k = 0; k < 3; k++) { p[(v0 + i) * 3 + k] = a[i * 3 + k] / 32767 * 2.4 + q[k]; n[(v0 + i) * 3 + k] = b[i * 4 + k] / 127; c[(v0 + i) * 3 + k] = lut[d[i * 4 + k]]; }
          for (let i = 0; i < h.t; i++) ix[t0 + i] = e[i] + v0; v0 += h.v; t0 += h.t;
        }
        const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(p, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(n, 3)); geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); geo.setIndex(new THREE.BufferAttribute(ix, 1));
        const out = g === 'deck' || g === 'bridge', m = mesh(g, 'core', geo, { double: 1, rough: .72, metal: 0, parent: out ? surf : G.core }); m.userData.crew = 1; m.name = 'ekipaj ' + g;
      }
    },
    root, parts, groups: G, rotor, masts, cutD, U, P, lids,
    set(cut, ex = 0, room = 0) { // cut: 0 yopiq, 1 to'liq kesilgan; ex: 0 yig'ilgan, 1 ajratilgan
      U.uCut.value = mix(84, -66, cut); U.uCutO.value = mix(84, -66, cut * (1 - clamp(ex * 3, 0, 1)));
      G.outer.position.y = 21 * ex; G.top.position.y = 33 * ex; G.pod.position.y = 30 * ex; G.stern.position.x = -14 * ex; G.bow.position.x = 9 * ex;
      U.uRoom.value = room;
    },
    setHatch(t) { for (const l of lids) l.piv.rotation.x = l.side * t * 1.75; },
    setMast(t) { masts.position.y = -7 * (1 - t); },
    isCut(m, p) { const c = m.userData.cut; if (!c) return false; return api.cutD(p.x, p.y, p.z, c.core ? U.uCut.value : U.uCutO.value) + (c.inset || 0) < 0 || (c.holes && hole(p.x, p.y, p.z)); },
    // eksport uchun kesimni haqiqiy geometriyaga o'tkazish
    baked(m) {
      const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry, p = g.attributes.position, keep = [], c = new THREE.Vector3();
      for (let i = 0; i < p.count; i += 3) { c.set((p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3, (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3); if (!api.isCut(m, c)) keep.push(i); }
      const out = new THREE.BufferGeometry();
      for (const k of ['position', 'normal', 'color', 'uv']) { const t = g.attributes[k]; if (!t) continue; const n = t.itemSize, s = t.array, a = new Float32Array(keep.length * 3 * n); keep.forEach((i, j) => a.set(s.subarray(i * n, i * n + 3 * n), j * 3 * n)); out.setAttribute(k, new THREE.BufferAttribute(a, n)); }
      return out;
    }
  };
  api.set(1); api.setMast(1);
  return api;
};
