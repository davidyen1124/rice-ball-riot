import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mat} from './ink'
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export const clamp=(x:number,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a:number,b:number,t:number)=>a+(b-a)*t
export const ss=(a:number,b:number,x:number)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)}
export const rnd=(a=1,b?:number)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),pick=<X,>(a:X[])=>a[Math.floor(Math.random()*a.length)]
export const expk=(k:number,dt:number)=>1-Math.exp(-k*dt)
// a damped spring for numbers; k = stiffness, z = damping ratio (<1 overshoots)
export class Spr{v=0;constructor(public x=0,public k=160,public z=.55,public to=x){}step(dt:number){const n=Math.ceil(dt/.012),h=dt/n,w=Math.sqrt(this.k);for(let i=0;i<n;i++){this.v+=(-this.k*(this.x-this.to)-2*this.z*w*this.v)*h;this.x+=this.v*h}return this.x}}
export class Spr3{v=V();x=V();to=V();constructor(p:T.Vector3=V(),public k=160,public z=.6){this.x.copy(p);this.to.copy(p)}step(dt:number){const n=Math.ceil(dt/.012),h=dt/n,w=Math.sqrt(this.k);for(let i=0;i<n;i++){this.v.addScaledVector(this.x,-this.k*h).addScaledVector(this.to,this.k*h).multiplyScalar(Math.max(0,1-2*this.z*w*h));this.x.addScaledVector(this.v,h)}return this.x}}
export const C={paper:'#FBF3DF',red:'#E63A2B',pink:'#F58BA4',teal:'#1F9C93',must:'#F4B32E',ink:'#1C1613',steel:'#C9D2CF',steel2:'#93A3A3',wood:'#C98F4E',wood2:'#9A6230',cream:'#FFFBEF',blue:'#2F62B5',green:'#4E9E57'}
export const prep=(g:T.BufferGeometry)=>{if(g.attributes.uv)g.setAttribute('aUv',g.attributes.uv);return g}
export const rbox=(w:number,h:number,d:number,r=.012,s=2)=>prep(new RoundedBoxGeometry(w,h,d,s,Math.min(r,w/2.01,h/2.01,d/2.01)))
export const cyl=(r0:number,r1:number,h:number,s=32,open=false)=>prep(new T.CylinderGeometry(r0,r1,h,s,1,open))
export const sphere=(r:number,a=28,b=18)=>prep(new T.SphereGeometry(r,a,b))
export const lathe=(p:number[][],s=40)=>prep(new T.LatheGeometry(p.map(q=>new T.Vector2(q[0],q[1])),s))
export const tube=(pts:number[][],r:number,seg=24,rs=8,closed=false)=>prep(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...(p as [number,number,number]))),closed),seg,r,rs,closed))
export const torus=(R:number,r:number,a=40,b=10)=>prep(new T.TorusGeometry(R,r,b,a))
export const plane=(w:number,h:number)=>prep(new T.PlaneGeometry(w,h))
export const mesh=(g:T.BufferGeometry,o:any={},x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const m=new T.Mesh(prep(g),o.isMaterial?o:mat(o));m.position.set(x,y,z);m.rotation.set(rx,ry,rz);return m}
export const group=(...k:T.Object3D[])=>{const g=new T.Group();k.forEach(c=>g.add(c));return g}
// ---- ink-drawn textures
export const FONT=(w:number,s:number)=>`${w} ${s}px "Round"`
export function draw(w:number,h:number,f:(c:CanvasRenderingContext2D)=>void,rep=false){const cv=document.createElement('canvas');cv.width=w;cv.height=h;const c=cv.getContext('2d')!;c.lineCap=c.lineJoin='round';f(c);return tex(cv,rep)}
export function tex(src:any,rep=false){const t=new T.Texture(src);t.colorSpace=T.NoColorSpace;t.anisotropy=4;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;t.needsUpdate=true;return t}
export const loadTex=async(u:string,rep=false)=>{const b=await(await fetch(u)).blob();return tex(await createImageBitmap(b,{imageOrientation:'flipY'} as any),rep)}
export async function loadImg(u:string,rep=false){const t=await loadTex(u,rep);t.flipY=false;return t}
// a brush stroke: width swells in the middle
export function brush(c:CanvasRenderingContext2D,p:number[][],w:number,col=C.ink){c.fillStyle=col;const n=40;const cv=new T.CatmullRomCurve3(p.map(q=>V(q[0],q[1],0)));const L:number[][]=[],R:number[][]=[];for(let i=0;i<=n;i++){const t=i/n,q=cv.getPoint(t),d=cv.getTangent(t),k=w*.5*Math.pow(Math.sin(Math.PI*clamp(t*.96+.02)),.55);L.push([q.x-d.y*k,q.y+d.x*k]);R.push([q.x+d.y*k,q.y-d.x*k])}c.beginPath();[...L,...R.reverse()].forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();c.fill()}
export async function loadBin(u:string){const b=await(await fetch(u)).arrayBuffer(),n=new DataView(b).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),o=4+n
  for(const p of h.pieces){const g=new T.BufferGeometry(),N=p.n
    const src=new Int16Array(b,o+p.pos,N*4),pos=new Float32Array(N*3);for(let i=0;i<N;i++)for(let c=0;c<3;c++)pos[i*3+c]=src[i*4+c]/32767*p.r
    g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.InterleavedBufferAttribute(new T.InterleavedBuffer(new Int8Array(b,o+p.nor,N*4),4),3,0,true))
    if(p.uv!==undefined){const s=new Uint16Array(b,o+p.uv,N*2),uv=new Float32Array(N*2);for(let i=0;i<N*2;i++)uv[i]=s[i]/65535*4-1;g.setAttribute('aUv',new T.BufferAttribute(uv,2))}
    if(p.col!==undefined)g.setAttribute('aCol',new T.BufferAttribute(new Uint8Array(b,o+p.col,N*4),4,true))
    if(p.si!==undefined){g.setAttribute('skinIndex',new T.BufferAttribute(new Uint8Array(b,o+p.si,N*4),4));g.setAttribute('skinWeight',new T.BufferAttribute(new Uint8Array(b,o+p.sw,N*4),4,true))}
    g.setIndex(new T.BufferAttribute(p.i32?new Uint32Array(b,o+p.idx,p.ni):new Uint16Array(b,o+p.idx,p.ni),1));p.geo=g}
  return h}
