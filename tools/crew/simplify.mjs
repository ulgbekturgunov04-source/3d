// .work/ dagi geometriyani soddalashtirib, sahifa o'qiydigan crew-figures.json ga yozadi
import {MeshoptSimplifier as S} from 'meshoptimizer';import fs from 'fs';const W=new URL('.work/',import.meta.url);
await S.ready;const rd=(f,T)=>{const b=fs.readFileSync(new URL(f,W));return new T(b.buffer,b.byteOffset,b.byteLength/4)};
const H=JSON.parse(fs.readFileSync(new URL('ch.json',W))),P=rd('cp.bin',Float32Array),N=rd('cn.bin',Float32Array),C=rd('cc.bin',Float32Array),I=rd('ci.bin',Uint32Array);let vo=0,to=0,tot=0;const out=[],bufs=[];let bo=0;const push=a=>{let b=Buffer.from(a.buffer,a.byteOffset,a.byteLength);const pad=(4-b.length%4)%4;bufs.push(b,Buffer.alloc(pad));const o=bo;bo+=b.length+pad;return o};
for(const h of H){const p=P.slice(vo*3,(vo+h.nv)*3),n=N.slice(vo*3,(vo+h.nv)*3),c=C.slice(vo*3,(vo+h.nv)*3),ix=I.slice(to*3,(to+h.nt)*3);vo+=h.nv;to+=h.nt;
 const at=new Float32Array(h.nv*6);for(let i=0;i<h.nv;i++){for(let k=0;k<3;k++){at[i*6+k]=n[i*3+k];at[i*6+3+k]=c[i*3+k]}}
 const run=(idx,target)=>S.simplifyWithAttributes(idx,p,3,at,6,[.12,.12,.12,.5,.5,.5],null,Math.min(idx.length,Math.floor(target)*3),.05,[])[0];
 const hd=run(ix.slice(0,h.head*3),h.g==='bare'?2600:1700),bd=run(ix.slice(h.head*3),2500);const all=new Uint32Array(hd.length+bd.length);all.set(hd);all.set(bd,hd.length);
 const map=new Map(),ni=new Uint16Array(all.length);for(let i=0;i<all.length;i++){let m=map.get(all[i]);if(m===undefined){m=map.size;map.set(all[i],m)}ni[i]=m}
 const nv=map.size,q=new Int16Array(nv*3),nn=new Int8Array(nv*4),cc=new Uint8Array(nv*4);for(const [s,d] of map){for(let k=0;k<3;k++){q[d*3+k]=Math.round(p[s*3+k]/2.4*32767);nn[d*4+k]=Math.round(Math.max(-1,Math.min(1,n[s*3+k]))*127);cc[d*4+k]=Math.round(Math.pow(Math.min(1,Math.max(0,c[s*3+k])),1)*255)}cc[d*4+3]=255}
 out.push({g:h.g,p:h.p,v:nv,t:ni.length,o:[push(q),push(nn),push(cc),push(ni)]});tot+=ni.length/3}
const buf=Buffer.concat(bufs),data=[];for(let i=0;i<buf.length;i+=60000)data.push(buf.subarray(i,i+60000).toString('base64'));
const txt=JSON.stringify({list:out,data});fs.writeFileSync(new URL('../../crew-figures.json',import.meta.url),txt);console.log('uchburchak',tot,'hajmi',txt.length,'bayt (page.js dagi need qiymati)');
