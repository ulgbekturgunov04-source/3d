/* Suv yuzasi: osmon, to'lqin, kema atrofidagi ko'pik va orqadagi iz. */
window.buildSea = function (THREE, B) {
  const LEVEL = 2.7, SUN = new THREE.Vector3(60, 110, 90).normalize();
  const SKY = `vec3 skyc(vec3 d){float h=max(d.y,0.);vec3 c=mix(vec3(.86,.87,.84),vec3(.60,.74,.82),smoothstep(0.,.22,h));c=mix(c,vec3(.27,.47,.65),smoothstep(.15,.8,h));
vec2 p=d.xz/(d.y+.16)*1.5;float n=0.,a=.5;for(int i=0;i<5;i++){n+=a*vn2(p);p=p*2.03+7.1;a*=.5;}float cl=smoothstep(.44,.78,n)*smoothstep(.02,.2,h);c=mix(c,mix(vec3(.72,.77,.80),vec3(.97,.97,.95),smoothstep(.45,.9,n)),cl*.85);
c+=vec3(1.,.93,.8)*pow(max(dot(d,sunD),0.),350.)*1.2+vec3(.18,.16,.12)*pow(max(dot(d,sunD),0.),9.);return c;}`;
  const NO = `uniform vec3 sunD;float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float vn2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`;
  const VS = 'varying vec3 wp;void main(){vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
  const sky = lin => new THREE.Mesh(new THREE.SphereGeometry(lin ? 50 : 1500, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, toneMapped: false, uniforms: { sunD: { value: SUN } }, vertexShader: 'varying vec3 dr;void main(){dr=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: NO + SKY + `varying vec3 dr;void main(){vec3 d=normalize(dr);vec3 c=d.y>0.?skyc(d):mix(skyc(vec3(d.x,.01,d.z)),vec3(.05,.13,.16),smoothstep(0.,-.12,d.y));gl_FragColor=vec4(${lin ? 'pow(c,vec3(2.2))*1.25' : 'c'},1.);}` }));
  const g = new THREE.Group(); g.visible = false; const dome = sky(false); dome.renderOrder = -2; g.add(dome);
  const N = 64, hw = []; for (let i = 0; i < N; i++) { const s = 1 + i / (N - 1) * 168.8; let lo = 0, hi = Math.PI / 2; for (let k = 0; k < 22; k++) { const m = (lo + hi) / 2; B.P(s, m).y < LEVEL ? lo = m : hi = m; } const p = B.P(s, lo); hw.push(p.y > LEVEL - .1 ? p.z : 0); }
  const U = { t: { value: 0 }, sunD: { value: SUN }, hw: { value: hw } };
  const water = new THREE.Mesh(new THREE.CircleGeometry(1480, 96).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: U, transparent: true, toneMapped: false, vertexShader: VS, fragmentShader: NO + SKY + `uniform float t;uniform float hw[${N}];varying vec3 wp;
float hwid(float x){float f=clamp((x+84.)/168.8,0.,1.)*${N - 1}.;int i=int(floor(f));int j=min(i+1,${N - 1});return (x<-84.||x>84.8)?0.:mix(hw[i],hw[j],fract(f));}
float hgt(vec2 p){vec2 q=p;q.x+=t*4.2;float h=0.;h+=.34*sin(dot(q,vec2(.11,.05))+t*.6);h+=.2*sin(dot(q,vec2(-.07,.19))+t*.9+1.3);h+=.11*sin(dot(q,vec2(.34,.21))+t*1.4+4.);h+=.5*(vn2(q*.24+vec2(0.,t*.25))-.5);h+=.3*(vn2(q*.62-vec2(t*.35,0.))-.5);h+=.13*(vn2(q*1.7+vec2(t*.5,t*.4))-.5);h+=.05*(vn2(q*4.3-t*.8)-.5);return h;}
void main(){vec2 p=wp.xz;vec3 vd=cameraPosition-wp;float D=length(vd);vd/=D;float e=.06+D*.0012;float az=abs(p.y),w=hwid(p.x);
float h0=hgt(p),hx=hgt(p+vec2(e,0.)),hz=hgt(p+vec2(0.,e));
float k1=az-(82.-p.x)*.21,k2=az-(82.-p.x)*.34;float bh=step(p.x,83.)*(exp(-k1*k1*.35)*.8+exp(-k2*k2*.12)*.35)*exp(-(82.-p.x)*.012);
vec2 gd=vec2(hx-h0,hz-h0)/e;gd+=sign(p.y)*vec2(.21,1.)*(-k1*.7*exp(-k1*k1*.35))*.55*step(p.x,83.)*exp(-(82.-p.x)*.012);gd*=1.05/(1.+D*.013);vec3 n=normalize(vec3(-gd.x,1.,-gd.y));
float fr=.02+.98*pow(1.-max(dot(n,vd),0.),5.);fr=min(fr,.92);vec3 rd=reflect(-vd,n);rd.y=abs(rd.y);vec3 sk=skyc(normalize(rd));vec3 dp=mix(vec3(.030,.115,.135),vec3(.07,.235,.245),clamp(h0*.7+.45,0.,1.));vec3 c=mix(dp,sk,fr);
c+=vec3(1.,.95,.85)*pow(max(dot(rd,sunD),0.),160.)*.55;
vec2 fq=p;fq.x+=t*4.2;float fn=vn2(fq*1.3)*.5+vn2(fq*3.1+3.)*.3+vn2(fq*7.7)*.2;float d=az-w;float side=smoothstep(2.6,0.,d)*step(-.6,d)*step(abs(p.x),84.);float bowf=smoothstep(40.,83.,p.x)*smoothstep(5.,0.,d)*step(p.x,86.);
float wake=step(p.x,-52.)*smoothstep(7.+(-52.-p.x)*.09,1.5,az)*exp((p.x+52.)*.0055);float crest=smoothstep(.9,0.,abs(k1))*exp(-(82.-p.x)*.016)*step(p.x,83.);
float fo=clamp(side*1.15+bowf*1.1+wake*.95+crest*.8,0.,1.35);float cap=smoothstep(.66,.98,h0+.35*(fn-.5))*.5/(1.+D*.006);float f=smoothstep(1.-fo*.72,1.12-fo*.45,fn+.12)*step(.02,fo)+cap*smoothstep(.5,.75,fn);f=clamp(f,0.,1.);
c=mix(c,vec3(.88,.93,.92)*(.8+.25*fn),f*.9);c=mix(c,vec3(.10,.33,.34),clamp((wake+side*.5)*.35*(1.-f),0.,1.));
float hz2=1.-exp(-D*.0021);vec3 hc=skyc(normalize(vec3(-vd.x,.015,-vd.z)));c=mix(c,hc,hz2*hz2);gl_FragColor=vec4(c,mix(.86,1.,clamp(f+fr+D*.004,0.,1.)));}` }));
  water.position.y = LEVEL; water.renderOrder = 5; g.add(water);
  return { group: g, LEVEL, update(t) { U.t.value = t; }, env(pm) { const s = new THREE.Scene(); s.add(sky(true)); return pm.fromScene(s, .01).texture; } };
};
