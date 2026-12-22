// Things that only some chapters need: the water in the pot, foam, toppings, a cloud to stand on, the title in fat letters.
import * as T from 'three'
import {mat} from './ink'
import {C,V,cyl,group,lathe,mesh,prep,rbox,sphere,torus,tube,clamp} from './kit'
import {glyph} from './fx'
export function buildProps(scene:T.Scene){
  const hide=<X extends T.Object3D,>(o:X)=>{o.visible=false;scene.add(o);return o}
  const water=hide(mesh(cyl(.284,.284,.012,44),{col:'#A9DDE2',env:.5,flourK:0}))
  const fm=mat({col:'#FFFFFF',env:.75,flourK:0}),foam=hide(group());for(let i=0;i<26;i++)foam.add(mesh(sphere(1,14,10),fm))
  const setFoam=(k:number,t:number)=>{foam.visible=k>.02;foam.children.forEach((c,i)=>{const a=i*2.4,r=(.27+.10*clamp(k-.8,0,1))*Math.sqrt((i+.5)/26);c.position.set(Math.cos(a)*r,.02+k*.16*(1-(i/26)*.55)-clamp(k-.9,0,1)*.10*(i/26),Math.sin(a)*r);c.scale.setScalar((.05+.045*((i*7)%5)/5)*(.5+.7*k)*(1+.10*Math.sin(t*7+i*2)))})}
  const lump=(n:number,r:number,col:string,sx=1,sy=1,sz=1,R=.055)=>{const g=group(),ms=[0,1,2,3].map(()=>mat({col,env:1}));for(let i=0;i<n;i++){const a=i*2.4,q=r*Math.sqrt((i+.5)/n);const b=mesh(sphere(R,12,9),ms[i%4],Math.cos(a)*q,(1-q/r)*R*2.1,Math.sin(a)*q,i*1.7,i*2.3,0);b.scale.set(sx,sy,sz);g.add(b)}return g}
  const leaf=(x:number,y:number,r:number,rz:number)=>{const g=group();const m=mat({col:'#5FB04A',env:1});for(const [a,b,c] of [[0,.045,.05],[-.045,.01,.04],[.045,.01,.04],[-.022,.03,.036],[.022,.03,.036]]){const p=mesh(sphere(1,12,8),m,a,b,0);p.scale.set(c*.8,c*.9,.014);g.add(p)}g.position.set(x,y,0);g.rotation.z=rz;g.scale.setScalar(r);return g}
  const tops:T.Object3D[]=[
    lump(13,.15,'#A5231F',1.25,.85,.95),
    group(mesh(prep(new T.SphereGeometry(.17,24,12,0,7,0,Math.PI/2)),{col:'#E9BE78',env:1}),...[[-.05,.15,.05],[.07,.13,.06],[.0,.10,.14]].map(([x,y,z],i)=>{const m=mat({col:'#D08A3E',env:1}),g=group(mesh(sphere(.042,14,10),m,-.028),mesh(sphere(.042,14,10),m,.03));g.position.set(x,y,z);g.rotation.z=i;return g})),
    (()=>{const m=mat({col:'#E8B65E',env:1}),g=group();for(const [x,y,r,sx] of [[0,0,.075,1.9],[-.13,.05,.058,1.2],[.13,.04,.06,1.25],[-.03,.10,.05,1],[.07,.10,.045,1],[-.17,.11,.036,1],[.20,.0,.045,1]]){const q=mesh(sphere(r,16,12),m,x,y,0);q.scale.set(sx,1,.9);g.add(q)}for(const x of [-.06,.02,.10])g.add(mesh(torus(.072,.004,20,6),{col:C.wood,env:1},x,0,0,0,Math.PI/2));return g})(),
    group(...[[-.10,0,.05,.2],[.09,.02,.0,-.25]].map(([x,y,z,r])=>{const g=group(mesh(lathe([[0,.10],[.05,.092],[.098,.05],[.104,.02],[.09,.006],[0,.012]],22),{col:'#6B4226',env:1}),mesh(cyl(.026,.032,.09,14),{col:'#F6E6C6',env:1},0,-.035,0),mesh(sphere(.017,8,6),{col:'#C99A62',env:1},.03,.088,.03),mesh(sphere(.013,8,6),{col:'#C99A62',env:1},-.045,.075,.04));g.position.set(x,y,z);g.rotation.z=r;return g}),...[0,1,2].map(i=>mesh(tube([[-.07,-.09+i*.01,.10],[0,-.06,.13],[.08,-.09+i*.02,.11]],.017,12,8),{col:'#E08A72',env:1},i*.05-.05,0,i*.02))),
    (()=>{const m=mat({col:'#8CC46A',env:1}),g=group();for(const [x,b] of [[-.09,-.3],[0,.05],[.09,.35]])g.add(mesh(tube([[0,-.17,0],[x*.3,-.02,.01],[x,.10,0]],.009,12,7),m),leaf(x,.10,1.25,-b),leaf(x*.8-.06,.01,.85,.6),leaf(x*.8+.06,.02,.85,-.6));return g})(),
    lump(10,.14,'#33211C',1,1,1,.062),
    group(...[[-.075,0,.45],[.085,.01,-.35]].map(([x,z,r])=>{const g=group(mesh(prep(new T.SphereGeometry(.10,24,14,0,7,Math.PI/2,Math.PI/2)),{col:'#4A3524',env:1}),mesh(cyl(.10,.10,.008,28),{col:'#6E4B2B',env:1},0,.004,0),mesh(cyl(.062,.062,.014,24),{col:'#6F8472',env:1},0,.008,0),mesh(cyl(.034,.034,.02,20),{col:'#2F3C35',env:1},0,.010,0));g.position.set(x,0,z);g.scale.set(1,1,1.25);g.rotation.set(.75,0,r*.5);return g})),
    group(...[[-.09,0,.02,.2],[.08,-.01,.05,-.3],[-.01,.12,.0,.5]].map(([x,y,z,r])=>{const g=group(mesh(rbox(.13,.12,.13,.02),{col:'#E1A23C',env:1}),mesh(rbox(.07,.02,.07,.01),{col:'#8A4A16',env:1},0,.056,0));g.position.set(x,y,z);g.rotation.set(.1,r,0);return g})),
  ];tops.forEach(hide)
  const cm=mat({col:'#FFFFFF',env:1,flourK:0}),cloud=hide(group());for(const [x,y,z,r] of [[-.32,0,0,.17],[-.12,.03,.08,.22],[.12,.02,.08,.23],[.33,0,0,.17],[0,-.04,-.06,.24],[-.47,-.04,0,.10],[.48,-.03,0,.11]])cloud.add(mesh(sphere(r,18,12),cm,x,y,z))
  // the title: five characters that can be poked
  const tm=[C.red,C.red,C.must,C.must,C.must].map(col=>mat({col,env:1}))
  const title=[...'湯圓大暴走'].map((ch,i)=>{const g=new T.Group();g.add(new T.Mesh(glyph(ch),tm[i]));g.visible=false;scene.add(g);return g})
  return{water,foam,setFoam,tops,cloud,title}
}
export {V}
