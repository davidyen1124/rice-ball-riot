import * as T from 'three'
import {mat,newId} from './ink'
import {C,V,clamp,mix,pick,prep,rbox,rnd,sphere} from './kit'
import {TY,POT} from './kitchen'
const M=new T.Matrix4(),Q=new T.Quaternion(),S=V(),P=V(),D=V(),R2=new T.Quaternion(),E=new T.Euler()
export const FACE={happy:0,open:1,scream:2,bliss:3,dizzy:4,flat:5,smug:6,squint:7,oh:8,laugh:9,cry:10,hmm:11}
export type Ball={i:number,p:T.Vector3,v:T.Vector3,r:number,c:number,f:number,q:T.Quaternion,yaw:number,mode:string,t:number,s:number,sv:number,run:number,home:T.Vector3,flash:number,on:boolean,grow:number,a?:T.Vector3,b?:T.Vector3,T?:number,h?:number,land?:(b:Ball)=>void,hop?:number,float?:number,ang?:number,rad?:number,towel?:boolean,sink?:number,hide?:string}
export class Balls{m:T.InstancedMesh;legs:T.InstancedMesh;tow:T.InstancedMesh;st:T.InstancedBufferAttribute;a:Ball[]=[];N:number;face=V(0,0,1);tableOn=true;rail=false;bowl:{p:T.Vector3,r:number,y:number,c?:number}|null=null;pot=POT;solids:{o:T.Object3D,r:number,h:number}[]=[];onHit:(b:Ball,v:number)=>void=()=>{}
  constructor(scene:T.Scene,faces:T.Texture,N:number){this.N=N;const g=sphere(1,30,22);this.st=new T.InstancedBufferAttribute(new Float32Array(N*4),4);g.setAttribute('aBall',this.st);this.m=new T.InstancedMesh(g,mat({ball:true,faces,env:1,ids:47,id:newId(48),flourK:.2}),N);this.m.frustumCulled=false;this.m.userData.poke='ball';scene.add(this.m)
    this.legs=new T.InstancedMesh(rbox(.018,.06,.026,.008),mat({col:C.ink,env:1}),N*2);this.legs.frustumCulled=false;scene.add(this.legs)
    this.tow=new T.InstancedMesh(rbox(.075,.018,.055,.008),mat({col:'#FFFDF4',env:1,ids:9,id:newId(10)}),N);this.tow.frustumCulled=false;scene.add(this.tow);this.m.count=this.legs.count=this.tow.count=0}
  add(p:T.Vector3,v=V(),c=Math.random()<.5?1:0,f=0,mode='free'){if(this.a.length>=this.N)return this.a[this.a.length-1];const b:Ball={i:this.a.length,p:p.clone(),v:v.clone(),r:rnd(.056,.066),c,f,q:new T.Quaternion(),yaw:rnd(-.5,.5),mode,t:rnd(9),s:1,sv:0,run:0,home:p.clone(),flash:0,on:true,grow:0,hop:0,sink:4};this.a.push(b);return b}
  clear(){this.a=[];this.rail=false;this.pot=POT;this.bowl=null}
  remove(b:Ball){const i=this.a.indexOf(b);if(i>=0)this.a.splice(i,1)}
  // send a ball on an arc to a place
  toss(b:Ball,to:T.Vector3,T_=.7,h=.6,land?:(b:Ball)=>void){b.mode='arc';b.a=b.p.clone();b.b=to.clone();b.T=T_;b.h=h;b.t=0;b.land=land}
  step(dt:number,time:number){const g=6.5
    for(const b of [...this.a]){b.t+=dt;b.grow=Math.min(1,b.grow+dt*6);b.flash=Math.max(0,b.flash-dt*5);b.sv+=(-420*(b.s-1)-14*b.sv)*dt;b.s=clamp(b.s+b.sv*dt,.45,1.6);b.run=mix(b.run,b.mode==='run'?1:0,1-Math.exp(-10*dt))
      if(b.mode==='arc'){const t=clamp(b.t/b.T!);b.p.lerpVectors(b.a!,b.b!,t);b.p.y+=Math.sin(t*Math.PI)*b.h!;b.q.multiply(R2.setFromEuler(E.set(dt*9,dt*4,0)));if(t>=1){b.mode='free';b.v.set(0,-1,0);const l=b.land;b.land=undefined;l?.(b)}continue}
      if(b.mode==='held')continue
      if(b.mode==='bath'){b.ang!+=dt*(.12+(b.hop||0));b.p.x=this.pot.x+Math.cos(b.ang!)*b.rad!;b.p.z=this.pot.z+Math.sin(b.ang!)*b.rad!;b.p.y=mix(b.p.y,this.pot.y+b.float!+Math.sin(time*2.4+b.i)*.008,1-Math.exp(-(b.sink??4)*dt));continue}
      b.v.y-=g*dt
      if(b.mode==='run'){D.subVectors(b.home,b.p);D.y=0;const d=D.length();if(d<.12||b.hop!<=0&&d>9){b.home.set(rnd(this.bowl?-.25:-.8,.9),0,rnd(.48,1.0))}D.normalize();const sp=1.15;b.v.x=mix(b.v.x,D.x*sp,1-Math.exp(-6*dt));b.v.z=mix(b.v.z,D.z*sp,1-Math.exp(-6*dt));b.yaw=Math.atan2(b.v.x,b.v.z)}
      b.p.addScaledVector(b.v,dt)
      const r=b.r;let fl=0;if(Math.abs(b.p.x)<1.25&&b.p.z>.40&&b.p.z<1.10&&b.p.y>TY-.05)fl=TY;if(this.bowl&&b.mode==='run'){const dx=b.p.x-this.bowl.p.x,dz=b.p.z-this.bowl.p.z,d=Math.hypot(dx,dz)||1,R=this.bowl.r+r*1.4;if(d<R){b.p.x+=dx/d*(R-d);b.p.z+=dz/d*(R-d);b.home.set(rnd(-.3,.85),0,rnd(.48,1.0))}}else if(this.bowl){const dx=b.p.x-this.bowl.p.x,dz=b.p.z-this.bowl.p.z,d=Math.hypot(dx,dz);if(d<this.bowl.r&&b.p.y>this.bowl.p.y-.05){fl=this.bowl.y+this.bowl.p.y+d*d*(this.bowl.c??1.1);if(d>this.bowl.r-r*1.2){const k=(d-(this.bowl.r-r*1.2))/d;b.p.x-=dx*k;b.p.z-=dz*k;b.v.x*=.6;b.v.z*=.6}}}
      // whatever stands on the table is solid: a ball goes round it, and rolls off its top
      if(b.p.y>TY-.05)for(const s of this.solids){if(!s.o.visible)continue;const k=s.o.scale.x,o=s.o.position,dx=b.p.x-o.x,dz=b.p.z-o.z,R=s.r*k,d=Math.hypot(dx,dz)||.001;if(this.bowl&&this.bowl.p.x===o.x&&this.bowl.p.z===o.z)continue;const top=o.y+s.h*s.o.scale.y;if(b.p.y>top){if(d<R+r*.4){fl=Math.max(fl,top);if(s.h>.1){b.v.x+=dx/d*dt*3;b.v.z+=dz/d*dt*3}}}else if(d<R+r){b.p.x+=dx/d*(R+r-d);b.p.z+=dz/d*(R+r-d);const vn=(b.v.x*dx+b.v.z*dz)/d;if(vn<0){b.v.x-=dx/d*vn*1.3;b.v.z-=dz/d*vn*1.3}if(b.mode==='run')b.home.set(rnd(-.25,.9),0,rnd(.48,1.0))}}
      if(b.p.y<fl+r&&b.v.y<0){const im=-b.v.y;b.p.y=fl+r;b.v.y=im>.5?im*.48:0;if(im>.8){b.sv-=im*3.2;this.onHit(b,im)}const k=b.mode==='run'?1:Math.exp(-2.2*dt);b.v.x*=k;b.v.z*=k;if(b.mode==='run'&&Math.random()<.35)b.v.y=rnd(.7,1.5)}
      if(b.p.z<-1.05){b.p.z=-1.05;b.v.z*=-.6}if(b.p.z>2.4){b.p.z=2.4;b.v.z*=-.6}if(b.p.x<-2.1){b.p.x=-2.1;b.v.x*=-.6}if(b.p.x>2.3){b.p.x=2.3;b.v.x*=-.6}
      if(b.mode==='free'){const sp=Math.hypot(b.v.x,b.v.z);if(sp>.05&&b.p.y<fl+r+.01){R2.setFromAxisAngle(D.set(b.v.z,0,-b.v.x).normalize(),sp*dt/r);b.q.premultiply(R2)}else b.q.slerp(R2.setFromEuler(E.set(-.15,b.yaw,0)),1-Math.exp(-5*dt))}}
    const n=this.a.length;for(let k=0;k<2;k++)for(let i=0;i<n;i++){const a=this.a[i];if(a.mode==='held'||a.mode==='arc')continue;for(let j=i+1;j<n;j++){const b=this.a[j];if(b.mode==='held'||b.mode==='arc'||a.mode==='bath'!==(b.mode==='bath'))continue;const dx=b.p.x-a.p.x,dz=b.p.z-a.p.z,R=a.r+b.r;if(dx>R||dx<-R||dz>R||dz<-R)continue;const dy=b.p.y-a.p.y,d2=dx*dx+dy*dy+dz*dz;if(d2>R*R||d2<1e-8)continue;const d=Math.sqrt(d2),o=(R-d)*.5/d;
        if(a.mode==='bath'){const x=.6*o;a.ang!-=Math.sign(1)*0;const na=Math.atan2(a.p.z-dz*x-this.pot.z,a.p.x-dx*x-this.pot.x),nb=Math.atan2(b.p.z+dz*x-this.pot.z,b.p.x+dx*x-this.pot.x);a.rad=clamp(Math.hypot(a.p.x-dx*x-this.pot.x,a.p.z-dz*x-this.pot.z),0,.215);b.rad=clamp(Math.hypot(b.p.x+dx*x-this.pot.x,b.p.z+dz*x-this.pot.z),0,.215);a.ang=na;b.ang=nb;continue}
        a.p.x-=dx*o;a.p.y-=dy*o;a.p.z-=dz*o;b.p.x+=dx*o;b.p.y+=dy*o;b.p.z+=dz*o;const vn=((b.v.x-a.v.x)*dx+(b.v.y-a.v.y)*dy+(b.v.z-a.v.z)*dz)/d;if(vn<0){const im=vn*.62/d;a.v.x+=dx*im;a.v.y+=dy*im;a.v.z+=dz*im;b.v.x-=dx*im;b.v.y-=dy*im;b.v.z-=dz*im}}}
    if(this.rail)for(const b of this.a)if((b.mode==='free'||b.mode==='run')&&b.p.y>TY){b.p.x=clamp(b.p.x,-1.16,1.16);b.p.z=clamp(b.p.z,.47,1.02)} // nobody falls off the table
    for(const b of this.a)if(b.mode==='free'||b.mode==='run')for(const s of this.solids){if(!s.o.visible||s.h<.1||this.bowl&&this.bowl.p.x===s.o.position.x)continue;const o=s.o.position,dx=b.p.x-o.x,dz=b.p.z-o.z,R=s.r*s.o.scale.x+b.r,d=Math.hypot(dx,dz)||.001;if(d<R&&b.p.y>o.y&&b.p.y<o.y+s.h*s.o.scale.y){b.p.x=o.x+dx/d*R;b.p.z=o.z+dz/d*R}}
    let k=0,l=0,w=0;for(const b of this.a){if(!b.on)continue;const s=b.r*b.grow,sx=1/Math.sqrt(b.s);let q=b.q;if(b.mode==='run'||b.mode==='bath'){const yaw=b.mode==='bath'?Math.atan2(this.face.x,this.face.z)+Math.sin(time+b.i)*.25:b.yaw*.55;q=R2.setFromEuler(E.set(b.mode==='bath'?-.55:-.1,yaw,b.mode==='run'?Math.sin(time*22+b.i)*.16:0))}
      const up=b.run*.045;M.compose(P.set(b.p.x,b.p.y+up-(1-b.s)*s*.8,b.p.z),q,S.set(s*sx,s*b.s,s*sx));this.m.setMatrixAt(k,M);this.st.setXYZW(k,b.f,b.c,b.flash,0);k++
      if(b.run>.25){for(const g of [-1,1]){const a=Math.sin(time*26+b.i*2+(g>0?Math.PI:0));E.set(a*.9,b.yaw,0,'YXZ');Q.setFromEuler(E);E.order='XYZ';P.set(g*.022,-s*.82+up+Math.max(0,a)*.01,a*.02).applyAxisAngle(S.set(0,1,0),b.yaw).add(b.p);M.compose(P,Q,S.setScalar(b.run));this.legs.setMatrixAt(l++,M)}}
      if(b.towel){M.compose(P.set(b.p.x-this.face.x*.012,b.p.y+s*.93,b.p.z-this.face.z*.012),R2.setFromEuler(E.set(0,Math.atan2(this.face.x,this.face.z),.08*Math.sin(b.i))),S.setScalar(1));this.tow.setMatrixAt(w++,M)}}
    this.m.count=k;this.legs.count=l;this.tow.count=w;this.m.instanceMatrix.needsUpdate=this.legs.instanceMatrix.needsUpdate=this.tow.instanceMatrix.needsUpdate=true;this.st.needsUpdate=true}
}
