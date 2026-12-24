// A cartoon actor: skinned pieces on a flat bone list that this file poses itself (two-bone IK with rubber stretch, springs, drawn faces).
import * as T from 'three'
import {mat,newId} from './ink'
import {V,Spr,Spr3,clamp,mix,expk,ss} from './kit'
const q1=new T.Quaternion(),q2=new T.Quaternion(),m1=new T.Matrix4(),v1=V(),v2=V(),v3=V(),X=V(1,0,0),Z=V(0,0,1)
export type Hand={p:T.Vector3,f?:T.Vector3,n?:T.Vector3,c?:number,i?:number,t?:number,world?:boolean,lock?:boolean,o?:T.Vector3}   // o = where the elbow points; contact point, finger direction, palm normal, curl, index curl, thumb
// How a hand holds a thing, in the thing's own space: c = middle of the handle, a = along the handle towards the thumb, n = from the palm into the handle, r = handle radius (palm to its middle), e = how far along the fingers it lies
export type Grip={o:T.Object3D,s:'L'|'R',c:T.Vector3,a:T.Vector3,n:T.Vector3,r:number,e?:number,k?:number,i?:number,t?:number}
const gb=new T.Matrix4(),hb=new T.Matrix4(),gx=V(),gy=V(),gz=V(),gf=V()
export type Pose={L?:Hand,R?:Hand,lean?:number,twist?:number,roll?:number,y?:number,hx?:number,hy?:number,hz?:number}
export class Actor{
  bones:T.Bone[]=[];sk:T.Skeleton;id:Record<string,number>={};rest:T.Vector3[]=[];par:number[]=[];q:T.Quaternion[]=[];lp:T.Vector3[]=[];lq:T.Quaternion[]=[];ls:T.Vector3[]=[]
  obj=new T.Group();mats:any={};meshes:Record<string,T.SkinnedMesh>={};pos=V();rot=0;tilt=V();scale=1;sq=new Spr(1,260,.32);M=new T.Matrix4();Mi=new T.Matrix4()
  hand={L:{o:V(.75,-.55,-.5),p:new Spr3(V(.3,.8,.3),190,.62),f:V(0,-1,0),n:V(-1,0,0),c:.3,i:.3,t:.2,w:V(),lk:0},R:{o:V(-.75,-.55,-.5),p:new Spr3(V(-.3,.8,.3),190,.62),f:V(0,-1,0),n:V(1,0,0),c:.3,i:.3,t:.2,w:V(),lk:0}} as any
  b={lean:new Spr(0,120,.6),twist:new Spr(0,120,.6),roll:new Spr(0,120,.6),y:new Spr(0,170,.5),hx:new Spr(0,150,.55),hy:new Spr(0,150,.55),hz:new Spr(0,150,.5)} as Record<string,Spr>
  pose:(t:number,a:Actor)=>Pose=()=>({});pt=0;t=Math.random()*9;headW=V();headV=V();hat=[new Spr(0,120,.25),new Spr(0,120,.25)];skirt=new Spr(0,80,.3);faces:Record<string,T.Texture>={};shut='';open='';mouth=0;mouthT=0;isOpen=false;headScale=new Spr(1,300,.35);handScale=1;age=0
  fly=0;feet=[V(),V()];rate=1;look:T.Vector3|null=null;ghosts:Ghost[]=[];fan=false;hatOff=0;ball=.035
  constructor(public h:any,tex:any,layer=0){
    h.bones.forEach(([n,p,r]:any,i:number)=>{this.id[n]=i;this.par.push(p);this.rest.push(V(...(r as [number,number,number])));this.q.push(new T.Quaternion());this.lp.push(V());this.lq.push(new T.Quaternion());this.ls.push(V(1,1,1));const b=new T.Bone();b.matrixAutoUpdate=false;this.bones.push(b)})
    const inv=this.rest.map(r=>new T.Matrix4().makeTranslation(-r.x,-r.y,-r.z));this.sk=new T.Skeleton(this.bones,inv)
    const ids:any={};const gid=(k:string)=>ids[k]??=newId()
    for(const p of h.pieces){const key=/^(torso|collar)/.test(p.name)?'torso':/^arm|^head/.test(p.name)?p.name:/^hat/.test(p.name)?p.name:p.name
      const o:any={vc:true,env:1,id:gid(key),flourK:1};if(p.mat==='face'){o.map=tex.face;o.mode=1}else if(p.mat!=='flat'){o.map=tex[p.mat];if(tex.rep?.[p.mat])o.rep=tex.rep[p.mat]}
      const m=mat(o);this.mats[p.name]=m;const s=new T.SkinnedMesh(p.geo,m);s.bind(this.sk,new T.Matrix4());s.frustumCulled=false;s.matrixAutoUpdate=false;s.name=p.name;s.userData.actor=this;this.meshes[p.name]=s;this.obj.add(s)}
    this.obj.traverse(o=>{if(layer)o.layers.set(layer)})
  }
  set(k:string,v:any){for(const n in this.mats)if(this.mats[n].uniforms[k])this.mats[n].uniforms[k].value=v}
  face(open:string,shut=open){this.open=open;this.shut=shut;this.showFace(this.isOpen?open:shut)}
  private showFace(n:string){const t=this.faces[n];if(t&&this.mats.head.uniforms.uMap.value!==t){this.mats.head.uniforms.uMap.value=t}}
  act(p:(t:number,a:Actor)=>Pose){this.pose=p;this.pt=0}
  hit(k=.7){this.sq.x=k;this.sq.v=0}
  // the thing leads: the hand goes exactly where the thing's handle is (same frame, no lag)
  grab(g:Grip):Hand{const q=g.o.quaternion,k=g.o.scale.x;if(g.s==='L')gf.crossVectors(g.a,g.n);else gf.crossVectors(g.n,g.a);const f=gf.clone().applyQuaternion(q),n=g.n.clone().applyQuaternion(q);const p=g.c.clone().multiplyScalar(k).applyQuaternion(q).add(g.o.position).addScaledVector(f,.085-(g.e??.098)).addScaledVector(n,-g.r);return{p,f,n,c:g.k??.72,i:g.i??g.k??.72,t:g.t??0,world:true,lock:true}}
  // the hand leads: the thing sits in the real, already posed hand
  carry(g:Grip){const e=this.bones[this.id['hand'+g.s]].matrixWorld.elements,s=g.s==='L'?1:-1,o=g.o;gx.set(e[0],e[1],e[2]).multiplyScalar(s).normalize();gy.set(-e[4],-e[5],-e[6]).normalize();gz.set(e[8],e[9],e[10]).normalize();hb.makeBasis(gx,gy,gz);if(g.s==='L')gf.crossVectors(g.a,g.n);else gf.crossVectors(g.n,g.a);gb.makeBasis(gf,g.n,g.a).transpose();hb.multiply(gb);o.quaternion.setFromRotationMatrix(hb);o.position.set(e[12],e[13],e[14]).addScaledVector(gx,(g.e??.098)*this.scale).addScaledVector(gy,(.03+g.r)*this.scale).sub(gz.copy(g.c).multiplyScalar(o.scale.x).applyQuaternion(o.quaternion))}
  // where a bone-attached prop goes: matrix of hand L/R with the palm at the origin (x = fingers, y = back of the hand)
  handM(s:'L'|'R',out:T.Matrix4){const i=this.id['hand'+s];return out.copy(this.bones[i].matrixWorld)}
  bonePos(n:string,off=V(),out=V()){return out.copy(off).applyMatrix4(this.bones[this.id[n]].matrixWorld)}
  private limb(S:T.Vector3,W:T.Vector3,la:number,lb:number,pole:T.Vector3,E:T.Vector3){v1.subVectors(W,S);let d=v1.length();let k=1;const L=la+lb;if(d>L*.998){k=d/(L*.998);la*=k;lb*=k}d=Math.max(d,Math.abs(la-lb)+.002);v1.normalize();const a=(la*la-lb*lb+d*d)/(2*d),h=Math.sqrt(Math.max(0,la*la-a*a));v2.copy(pole).addScaledVector(v1,-pole.dot(v1)).normalize();E.copy(S).addScaledVector(v1,a).addScaledVector(v2,h);return k}
  update(dt:number){
    this.t+=dt;this.pt+=dt;const id=this.id,A=this.h.arm
    const P=this.pose(this.pt,this)||{}
    for(const k in this.b){this.b[k].to=(P as any)[k]??0;this.b[k].step(dt)}
    this.sq.step(dt);const sy=this.sq.x,sx=1/Math.sqrt(Math.max(.2,sy))
    q1.setFromEuler(new T.Euler(this.tilt.x,this.rot+this.tilt.y,this.tilt.z,'YXZ'))
    this.M.compose(this.pos,q1,v1.set(sx,sy,sx).multiplyScalar(this.scale));this.Mi.copy(this.M).invert()
    const br=Math.sin(this.t*2.1)*.006
    const Q=(n:string,x:number,y:number,z:number)=>this.q[id[n]].setFromEuler(new T.Euler(x,y,z,'YXZ'))
    const B=this.b;Q('spine',B.lean.x*.5,B.twist.x*.45,B.roll.x*.5);Q('chest',B.lean.x*.5-br*3,B.twist.x*.55,B.roll.x*.5)
    let hx=B.hx.x-B.lean.x*.55,hy=B.hy.x-B.twist.x*.4,hz=B.hz.x
    if(this.look){v3.copy(this.look).applyMatrix4(this.Mi).sub(v2.set(0,this.h.hy,0));hy+=clamp(Math.atan2(v3.x,v3.z),-.9,.9)*.8;hx+=clamp(-Math.atan2(v3.y,Math.hypot(v3.x,v3.z)),-.6,.6)*.7}
    this.lookS.x=mix(this.lookS.x,hx,expk(14,dt));this.lookS.y=mix(this.lookS.y,hy,expk(14,dt));Q('head',this.lookS.x,this.lookS.y,hz)
    const hipY=B.y.x+br
    // forward kinematics, parents first
    const wp=(i:number)=>{const p=this.par[i];if(p<0){this.lp[i].copy(this.rest[i]);this.lq[i].copy(this.q[i]);return}v1.subVectors(this.rest[i],this.rest[p]);v1.x*=this.ls[p].x;v1.applyQuaternion(this.lq[p]);this.lp[i].addVectors(this.lp[p],v1);this.lq[i].multiplyQuaternions(this.lq[p],this.q[i])}
    const n=this.bones.length
    for(let i=0;i<n;i++){const nm=this.h.bones[i][0];if(/^(arm|fore|hand|fa|fb|ia|ib|th|leg|shin|foot)[LR]$/.test(nm))continue;if(nm==='hat1'){Q('hat1',this.hat[0].x*.35,0,this.hat[1].x*.35);Q('hat2',this.hat[0].x*.8,0,this.hat[1].x*.8);Q('hat3',this.hat[0].x*.9,0,this.hat[1].x*.9)}if(nm==='skirt')Q('skirt',this.skirt.x,0,0);wp(i);if(nm==='hips')this.lp[i].y+=hipY}
    // mouth & head swell
    this.headScale.to=1+this.mouth*.05;this.headScale.step(dt);const hs=this.headScale.x;this.ls[id.head].set(1+(1-hs)*.4,hs,1);this.mouthT-=dt;const op=this.mouth>.16;if(op!==this.isOpen&&this.mouthT<=0){this.isOpen=op;this.mouthT=.085;this.showFace(op?this.open:this.shut)}
    for(const s of ['L','R'] as const){const g=s==='L'?1:-1,H=this.hand[s],w=(P as any)[s] as Hand|undefined
      if(w){if(w.world)H.p.to.copy(w.p).applyMatrix4(this.Mi);else H.p.to.copy(w.p);H.lk=w.lock?Math.min(1,H.lk+dt*6):0;const k=Math.max(expk(16,dt),H.lk*H.lk);if(w.f){v1.copy(w.f);if(w.world)v1.transformDirection(this.Mi);H.f.lerp(v1.normalize(),k).normalize()}if(w.n){v1.copy(w.n);if(w.world)v1.transformDirection(this.Mi);H.n.lerp(v1.normalize(),k).normalize()}H.c=mix(H.c,w.c??.25,k);H.i=mix(H.i,w.i??w.c??.25,k);H.t=mix(H.t,w.t??.1,k)}
      H.p.step(dt);if(H.lk>0){H.p.x.lerp(H.p.to,H.lk*H.lk);if(H.lk===1)H.p.v.set(0,0,0)}
      // a hand never sinks into the table, however squashed or fast he is
      {const p=gz.copy(H.p.x).applyMatrix4(this.M),fy=gy.copy(H.f).transformDirection(this.M).y,lo=.835+Math.max(0,-fy)*.11;if(p.z>.36&&p.z<1.16&&Math.abs(p.x)<1.27&&p.y<lo&&p.y>.3){p.y=lo;H.p.x.copy(p.applyMatrix4(this.Mi))}}
      H.o.lerp(w?.o??v2.set(g*.75,-.55,-.5),expk(14,dt));this.arm(s,g,A,H.p.x,H.f,H.n,H.c,H.i,H.t,this.lp,this.lq,this.ls,H.o)
      H.w.copy(H.p.x).applyMatrix4(this.M)
      // legs: planted feet, or dangling when flying
      const li=id['leg'+s],si=id['shin'+s],fi=id['foot'+s],hp=id.hips;v1.subVectors(this.rest[li],this.rest[hp]).applyQuaternion(this.lq[hp]);const S=this.lp[li].addVectors(this.lp[hp],v1).clone(),r=this.rest[fi]
      const F=v3.set(r.x,r.y,r.z).add(this.feet[g>0?0:1]).clone();if(this.fly>0){F.lerp(V(r.x*1.5+Math.sin(this.t*9+g)*.05,r.y-.02,r.z-.12+Math.sin(this.t*11+g*2)*.16),this.fly)}
      const E=V(),k=this.limb(S,F,this.rest[li].y-this.rest[si].y,this.rest[si].y-this.rest[fi].y,V(g*.25,0,1),E)
      this.lq[li].setFromUnitVectors(V(0,-1,0),v1.subVectors(E,S).normalize());this.ls[li].set(1,k,1);this.lp[si].copy(E);this.lq[si].setFromUnitVectors(V(0,-1,0),v1.subVectors(F,E).normalize());this.ls[si].set(1,k,1);this.lp[fi].copy(F);this.lq[fi].setFromEuler(new T.Euler(this.fly*.6,g*.18,0))}
    for(let i=0;i<n;i++){m1.compose(this.lp[i],this.lq[i],this.ls[i]);this.bones[i].matrixWorld.multiplyMatrices(this.M,m1)}
    for(const G of this.ghosts)G.update(this,dt)
    // secondary motion
    this.bonePos('hat1',V(),v3);if(dt>0){v1.subVectors(v3,this.headW).multiplyScalar(1/Math.max(dt,.004));if(v1.length()>12)v1.setLength(12);this.headV.lerp(v1,.5);v2.copy(this.headV).applyAxisAngle(V(0,1,0),-this.rot);this.hat[0].to=clamp(-v2.z*.28+v2.y*.05,-1.1,1.1);this.hat[1].to=clamp(v2.x*.28,-1.1,1.1);this.skirt.to=clamp(-v2.z*.2-B.lean.x*.6,-.5,.7)}this.headW.copy(v3);this.hat[0].step(dt);this.hat[1].step(dt);this.skirt.step(dt)
  }
  lookS=V()
  arm(s:'L'|'R',g:number,A:any,p:T.Vector3,f:T.Vector3,nr:T.Vector3,c:number,ic:number,th:number,lp:T.Vector3[],lq:T.Quaternion[],ls:T.Vector3[],o?:T.Vector3){
    const id=this.id,a=id['arm'+s],b=id['fore'+s],h=id['hand'+s],ch=id.chest
    v1.subVectors(this.rest[a],this.rest[ch]).applyQuaternion(this.lq[ch]);const S=V().addVectors(this.lp[ch],v1)
    const W=V().copy(p).addScaledVector(f,-.085*this.handScale).addScaledVector(nr,-.03),E=V(),pole=(o?V().copy(o):V(g*.75,-.55,-.5)).applyQuaternion(this.lq[ch]);const la=A.e-A.s,lb=A.w-A.e
    const k=this.limb(S,W,la,lb,pole,E);lp[a].copy(S);lp[b].copy(E);lp[h].copy(W)
    const R=V(g,0,0),thin=1/Math.sqrt(k);lq[a].setFromUnitVectors(R,v1.subVectors(E,S).normalize());ls[a].set(k,thin,thin)
    lq[b].setFromUnitVectors(R,v1.subVectors(W,E).normalize());ls[b].set(k,thin,thin)
    const x=V().copy(f).multiplyScalar(g),y=V().copy(nr).multiplyScalar(-1);y.addScaledVector(x,-y.dot(x));if(y.lengthSq()<1e-4)y.set(0,1,.01);y.normalize();const z=V().crossVectors(x,y);m1.makeBasis(x,y,z);lq[h].setFromRotationMatrix(m1);ls[h].setScalar(this.handScale)
    // share the wrist twist with the forearm
    q1.copy(lq[b]).invert().multiply(lq[h]);let tw=2*Math.atan2(q1.x,q1.w);if(tw>Math.PI)tw-=2*Math.PI;if(tw<-Math.PI)tw+=2*Math.PI;q2.setFromAxisAngle(X,tw*.55);lq[b].multiply(q2)
    const seg=(n:string,parent:number,ax:T.Vector3,ang:number)=>{const i=id[n+s];v1.subVectors(this.rest[i],this.rest[parent]).multiplyScalar(this.handScale).applyQuaternion(lq[parent]);lp[i].addVectors(lp[parent],v1);q1.setFromAxisAngle(ax,ang);lq[i].multiplyQuaternions(lq[parent],q1);ls[i].setScalar(this.handScale);return i}
    const fa=seg('fa',h,Z,-g*c*1.35);seg('fb',fa,Z,-g*c*1.75);const ia=seg('ia',h,Z,-g*ic*1.35);seg('ib',ia,Z,-g*ic*1.75);seg('th',h,X,th*1.1)
  }
}
// extra arms for the thousand-hand technique: the same arm meshes on their own little skeletons
export class Ghost{lp:T.Vector3[];lq:T.Quaternion[];ls:T.Vector3[];bones:T.Bone[]=[];sk:T.Skeleton;m:T.SkinnedMesh;p=new Spr3(V(0,1,0),120,.55);on=new Spr(0,120,.6);w=V();nw=V(0,0,1)
  constructor(public a:Actor,public s:'L'|'R',public target:(t:number)=>{p:T.Vector3,f:T.Vector3,n:T.Vector3},id:number){
    this.lp=a.lp.map(()=>V());this.lq=a.lq.map(()=>new T.Quaternion());this.ls=a.ls.map(()=>V(1,1,1));a.lp.forEach(()=>{const b=new T.Bone();b.matrixAutoUpdate=false;this.bones.push(b)});this.sk=new T.Skeleton(this.bones,a.rest.map(r=>new T.Matrix4().makeTranslation(-r.x,-r.y,-r.z)))
    const src=a.meshes['arm'+s];this.m=new T.SkinnedMesh(src.geometry,mat({vc:true,env:1,id}));this.m.bind(this.sk,new T.Matrix4());this.m.frustumCulled=false;this.m.matrixAutoUpdate=false;this.m.visible=false;a.obj.add(this.m)}
  update(a:Actor,dt:number){this.on.step(dt);const k=clamp(this.on.x,0,1.4);this.m.visible=k>.03;if(!this.m.visible)return
    const g=this.s==='L'?1:-1,t=this.target(a.t);this.p.to.copy(t.p);this.p.step(dt);const S=V(g*.2,1.0,-.03),p=V().lerpVectors(S,this.p.x,k)
    for(let i=0;i<a.lp.length;i++){this.lp[i].copy(a.lp[i]);this.lq[i].copy(a.lq[i]);this.ls[i].copy(a.ls[i])}
    this.w.copy(p).applyMatrix4(a.M);this.nw.copy(t.n).addScaledVector(t.f,-t.n.dot(t.f)).transformDirection(a.M)
    a.arm(this.s,g,a.h.arm,p,t.f,t.n,.42,.42,.35,this.lp,this.lq,this.ls)
    for(let i=0;i<this.bones.length;i++){m1.compose(this.lp[i],this.lq[i],this.ls[i]);this.bones[i].matrixWorld.multiplyMatrices(a.M,m1)}}
}
