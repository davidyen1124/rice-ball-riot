// Runs the scenes: cancellable waits, speech with balloons and inset panels, the player's hand on things, kept panels.
import * as T from 'three'
import {G} from './ink'
import {V,clamp,mix,pick,rnd,ss,Spr} from './kit'
import {S,LINES} from './sound'
import {Stage,TY,POT} from './stage'
import {Po} from './poses'
import type {Actor,Pose} from './rig'
import {UI,CH} from './ui'
export type Ptr={x:number,y:number,dx:number,dy:number}
type Wait={f:(dt:number)=>boolean,r:()=>void}
export class Show{
  waits:Wait[]=[];upd:((dt:number)=>void)[]=[];ch=0;t=0;idle=0;nags=0;busyT=0;touch=false;ptr:Ptr={x:0,y:0,dx:0,dy:0};near:{at:()=>T.Vector3,r:number}|null=null;pressed:(()=>void)|null=null;tapped:((p:Ptr)=>boolean)|null=null;moved:((p:Ptr)=>void)|null=null;up:(()=>void)|null=null
  shots:HTMLCanvasElement[]=[];want:{i:number,at?:T.Vector3,r?:number}|null=null;after:((c:HTMLCanvasElement)=>void)|null=null;poke=0;age=0;base:(t:number,a:Actor)=>Pose=Po.idle;speakers=0;open=true
  constructor(public st:Stage,public ui:UI){
    ui.onPress=()=>{this.idle=0;this.pressed?.()};ui.onRelease=()=>{this.idle=0;this.up?.()}
    ui.ahead=f=>st.ahead(f)
    ui.avoid=()=>{const o:any[]=[];const h=this.head();if(st.chef.fly>0)o.push({x:h.x-h.r*1.7,y:0,w:h.r*3.4,h:st.H*.86,k:1.6});else o.push({x:h.x-h.r*1.05,y:h.y-h.r*1.5,w:h.r*2.1,h:h.r*2.5,k:1.6});for(const s of ['L','R']){const q=st.project(st.chef.hand[s].w),r=h.r*.38;o.push({x:q.x-r,y:q.y-r,w:r*2,h:r*2,k:.35})}if(st.chef.fan)for(const g of st.chef.ghosts){const q=st.project(g.target(0).p.add(st.chef.pos)),r=h.r*.42;o.push({x:q.x-r,y:q.y-r,w:r*2,h:r*2,k:.9})}for(const g of st.held.keys()){const q=st.project(g.o.position),r=h.r*.42;o.push({x:q.x-r,y:q.y-r,w:r*2,h:r*2,k:1})}for(const c of st.cuts)if(!c.out&&c.box)o.push({...this.cutRect(c),k:1.4});for(const c of st.cuts)if(!c.out&&c.box&&(c.who==='gran'||c.who==='chef')){const r=this.cutRect(c);o.push({x:r.x+r.w*.16,y:r.y+r.h*.1,w:r.w*.68,h:r.h*.75,k:2.6})};const n=document.querySelector('#num') as HTMLElement;if(!n.hidden){const r=n.getBoundingClientRect();o.push({x:r.x,y:r.y,w:r.width,h:r.height,k:3})}if(st.gran.obj.visible&&!st.cuts.some(c=>c.who==='gran'&&!c.out)){const g=st.project(st.gran.bonePos('head',V(0,.18,0)));o.push({x:g.x-h.r*.8,y:g.y-h.r,w:h.r*1.6,h:h.r*1.9,k:.5})}return o}
  }
  private cutRect(c:any){const b=c.box,m=st0(c);return{x:m.x,y:m.y,w:b.w,h:b.h}}
  head(){const st=this.st,p=st.chef.bonePos('head',V(0,.19,.12)),q=st.project(p),d=p.distanceTo(st.cam.position);return{x:q.x,y:q.y,r:.30*st.chef.scale/(2*Math.tan(st.cam.fov*Math.PI/360)*Math.max(.3,d))*st.H}}
  // ---- time
  until(f:(dt:number)=>boolean){return new Promise<void>(r=>this.waits.push({f,r}))}
  wait(s:number){let t=0;return this.until(dt=>(t+=dt)>=s)}
  tween(s:number,f:(k:number)=>void,ease=true){let t=0;return this.until(dt=>{t=Math.min(1,t+dt/s);f(ease?ss(0,1,t):t);return t>=1})}
  each(f:(dt:number)=>void){this.upd.push(f);return()=>{const i=this.upd.indexOf(f);if(i>=0)this.upd.splice(i,1)}}
  frame(dt:number){this.t+=dt;for(const f of [...this.upd])f(dt);for(const [o,s] of this.jolts){o.rotation.z=o.userData.z0+s.step(dt);if(Math.abs(s.x)<.0004&&Math.abs(s.v)<.01){o.rotation.z=o.userData.z0;this.jolts.delete(o)}}const w=this.waits;this.waits=[];const keep:Wait[]=[];for(const q of w){if(q.f(dt))q.r();else keep.push(q)}this.waits=[...keep,...this.waits]
    if(S.speaking||this.held)this.idle=0;else this.idle+=dt
    if(this.idle>9&&this.ui.label&&this.ch>0){this.idle=0;this.ui.nag();this.nags++;if(this.ui.label!=='翻頁'||this.nags%2)this.say(['w2','w1','w3'][this.nags%3],{quiet:true})}}
  // ---- speech
  say(id:string,o:any={}):Promise<void>{const {st,ui}=this,l=LINES[id];if(!l)return Promise.resolve();const d=S.say(id)||l.d,w=l.w;if(!o.keep)ui.hush();if(w==='N')return this.wait(d);let kind='',at:()=>any,cut:any=null
    if(w==='C'){kind=o.kind??(/！|？！/.test(l.t)&&!o.low?'shout':o.low?'low':'');at=()=>{const h=this.head();return{x:h.x,y:h.y+h.r*.25,r:h.r}};if(o.face)st.chef.face(o.face,o.shut??o.face)}
    else if(w==='G'){st.gran.face(o.face??'talk',o.shut??'flat');st.gran.act(Po.granTalk);if(!o.nocut){st.cuts.filter(c=>c.who==='gran').forEach(c=>{c.out=true;c.k.to=0;c.k.z=1});cut=st.cut({who:'gran',side:o.side??'L',bg:o.bg??1,...(o.cut||{})});S.whoosh(.5,.18,1.3);S.stamp(.5)}kind=o.kind??'';at=()=>cut?cen(cut,st,.62):this.gHead()}
    else if(w==='L'){cut=st.cut({who:'speaker',side:o.side??'R',bg:3,jit:1});S.clip('beep',.5);kind='radio';at=()=>cen(cut,st,.45)}
    else{kind='ball'+(/！/.test(l.t)&&o.loud?' shout':'');at=o.at??(()=>{const b=st.balls.a[0];return b?this.ballAt(b):{x:st.W/2,y:st.H/2,r:30}})}
    if(cut)st.step(0,0,{});const b=ui.say(l.t,at,kind);if(cut)ui.replace();if(!o.quiet)this.idle=0;const u:any=this.wait(Math.max(d,.9)+(o.tail??.22)).then(()=>{ui.drop(b);if(cut){cut.out=true;cut.k.to=0;cut.k.z=1;if(w==='G'){st.gran.act(Po.gran);st.gran.face('flat')}}});return u}
  gHead(){const st=this.st,p=st.gran.bonePos('head',V(0,.16,.1)),q=st.project(p),d=p.distanceTo(st.cam.position);return{x:q.x,y:q.y,r:.24/(2*Math.tan(st.cam.fov*Math.PI/360)*d)*st.H}}
  ballAt(b:any){const st=this.st,q=st.project(b.p),d=b.p.distanceTo(st.cam.position);return{x:q.x,y:q.y,r:b.r/(2*Math.tan(st.cam.fov*Math.PI/360)*d)*st.H*1.3}}
  // ---- the player
  get held(){return this.ui.held||this.touch}
  // the big button; touching the thing itself does the same
  offer(label:string,at?:(()=>T.Vector3)|null,r=.3,next=false){this.ui.button(label,next);this.near=at?{at,r}:null;this.layout()}
  layout=()=>{}
  unoffer(){this.ui.button();this.near=null;this.pressed=null;this.up=null;this.moved=null;this.touch=false;this.layout()}
  press(label:string,at?:(()=>T.Vector3)|null,r=.3,next=false){this.offer(label,at,r,next);return new Promise<void>(res=>{this.pressed=()=>{S.clip('click',.5);this.unoffer();res()}})}
  down(p:Ptr){this.ptr=p;this.idle=0;if(this.tapped?.(p))return;if(this.near){const q=this.st.project(this.near.at()),d=this.near.at().distanceTo(this.st.cam.position),R=Math.max(44,this.near.r/(2*Math.tan(this.st.cam.fov*Math.PI/360)*d)*this.st.H);if(Math.hypot(q.x-p.x,q.y-p.y)<R){this.touch=true;this.pressed?.();return}}this.prod(p)}
  move(p:Ptr){this.ptr=p;if(this.touch||this.moved)this.moved?.(p);this.idle=0}
  lift(){if(this.touch){this.touch=false;this.up?.()}}
  hot(x:number,y:number){if(this.near){const q=this.st.project(this.near.at());if(Math.hypot(q.x-x,q.y-y)<70)return true}const h=this.head();if(Math.hypot(h.x-x,h.y-y)<h.r)return true;return !!this.hitProp(x,y)}
  boxes:Record<string,T.Box3>={}
  hitProp(x:number,y:number){const ray=this.st.ray(x,y).ray;let best='',bd=1e9;const v=V();for(const n in this.st.K.pokes){const o=this.st.K.pokes[n];if(!o.visible)continue;const b=n==='pot'?new T.Box3().setFromObject(o):this.boxes[n]??=new T.Box3().setFromObject(o);if(ray.intersectBox(b,v)){const d=v.distanceTo(ray.origin);if(d<bd){bd=d;best=n}}}return best?{n:best,p:ray.at(bd,V())}:null}
  onPlane(p:Ptr,z:number,out=V()){const r=this.st.ray(p.x,p.y).ray;return r.at((z-r.origin.z)/r.direction.z,out)}
  // everything in the kitchen reacts to a poke
  prod(p:Ptr){const {st}=this,K=st.K;for(const [i,g] of st.X.title.entries())if(g.visible){const q=st.project(g.position),s=g.userData.px?.()??60;if(Math.hypot(q.x-p.x,q.y-p.y)<s){g.userData.hit?.();S.boing(.8+i*.15,.5);return}}
    const h=this.head();if(Math.hypot(h.x-p.x,h.y-p.y)<h.r*1.05||Math.hypot(h.x-p.x,(h.y+h.r*1.5-p.y)*.8)<h.r){st.chef.hit(.72);S.squish(rnd(.8,1.2),.5);if(!S.speaking&&this.poke<=this.t){this.poke=this.t+3.2;const a=st.chef.pose,f=[st.chef.open,st.chef.shut],id=pick(['p1','p2','p3']);st.chef.act(id==='p2'?Po.flex:Po.tickle);const me=st.chef.pose;this.say(id,{face:id==='p2'?'shout':'talk',shut:id==='p2'?'grit':'bliss'}).then(()=>{if(st.chef.pose===me){st.chef.act(a);st.chef.face(f[0],f[1])}})}return}
    const q=this.hitProp(p.x,p.y);if(!q){S.pop(rnd(.7,1.4),.18);return}const w=(c:string,o:any={})=>st.letters.say(c,q.p.clone().add(V(0,.16,.12)),.2,{hold:.5,...o});const jolt=(o:T.Object3D)=>this.jolt(o)
    switch(q.n){case'lamp':K.lampS.v=rnd(4,7)*(K.lampS.x>0?-1:1);S.clip('lamp',1);break;case'pot':S.clip(pick(['clank1','clank2']),.8);w('咚',{col:'teal'});jolt(K.pot);break;case'cooker':S.ding(.9);w('叮',{col:'yellow'});jolt(K.cooker);break
      case'fridge':S.thud(.6);S.clip('plate',.4);jolt(K.cooker);break;case'speaker':S.clip('beep',.6);S.tone(900,1500,.3,.2,'square');w('！',{col:'red'});break;case'grandpa':jolt(K.grandpa);S.clip('tap',.7);w('嘿',{col:'pink'});break
      case'god':S.gong(.4);st.bg(6);this.wait(.5).then(()=>{if(st.fx.uBgT===6&&!this.bgOn)st.bgTo=0});break;case'calendar':S.clip('page1',.8);jolt(K.calendar);break;case'gas':S.clip('steam',.5);S.hiss(3000,2400,.6,.5,.2);break;case'steamer':S.clip('lidup',.7);for(let i=0;i<6;i++)st.steam.add(q.p,V(rnd(-.2,.2),rnd(.4,.9),rnd(-.2,.2)),rnd(.05,.09),1.1);break}}
  // however often a thing is tapped, it swings around the place where it belongs
  jolts=new Map<T.Object3D,Spr>();jolt(o:T.Object3D){const s=this.jolts.get(o);if(s){s.x=.14;s.v=0;return}o.userData.z0??=o.rotation.z;this.jolts.set(o,new Spr(.14,260,.16,0))}
  bgOn=0;gaze:number|undefined
  bg(t:number,k=1){this.bgOn=k?t:0;this.st.bg(t,k)}
  // hit words
  fxWord(t:string,p:T.Vector3,s=.42,o:any={}){const st=this.st,q=st.project(p),d=p.distanceTo(st.cam.position),k=2*Math.tan(st.cam.fov*Math.PI/360)*d/st.H,h=[...t].length*s*.56/k,lo=st.safe.l+16+h,hi=st.W-st.safe.r-16-h;if(q.z<1&&lo<hi&&(q.x<lo||q.x>hi))p=p.clone().add(V(1,0,0).applyQuaternion(st.cam.quaternion).multiplyScalar((clamp(q.x,lo,hi)-q.x)*k))
    return this.st.letters.say(t,p,s,o)}
  slam(k=1){this.st.boom(k);S.boom(k)}
  // ---- keep this frame as a panel of the last page
  snap(i:number,at?:T.Vector3){this.want={i,at}}
  kept(cv:HTMLCanvasElement){if(this.after){const f=this.after;this.after=null;f(cv)}if(!this.want)return;const {i}=this.want;this.want=null;const c=document.createElement('canvas'),W=cv.width,H=cv.height,k=W/this.st.W,m=16*k,sf=this.st.safe;const x=m,y=(sf.t*.35+8)*k,w=W-2*m,h=H-y-Math.max(m+this.st.fx.uBot*k,sf.b*.55*k);const s=Math.min(1,1000/Math.max(w,h));c.width=Math.round(w*s);c.height=Math.round(h*s);c.getContext('2d')!.drawImage(cv,x,y,w,h,0,0,c.width,c.height);const h0=this.head();(c as any).fx=clamp((h0.x*k-x)/w,.2,.8);(c as any).fy=clamp((h0.y*k-y)/h,.2,.8);this.shots[i]=c}
  // ---- a clean kitchen
  reset(){const {st,ui}=this,K=st.K,X=st.X,c=st.chef,g=st.gran;for(const o of this.jolts.keys())o.rotation.z=o.userData.z0;this.jolts.clear();this.waits=[];this.upd=[];this.tapped=null;this.unoffer();this.bgOn=0;ui.hush();ui.cap();ui.num();ui.flour(0);ui.chips.hidden=true;ui.chips.replaceChildren();S.quiet();S.hush()
    for(const o of [K.scale,K.bowl,K.mound,K.sack,K.ladleW,K.dye,K.tray,K.ladle,K.lid,K.rice,X.water,X.foam,X.cloud,...X.tops,...X.title,st.who.mask,st.who.beard,st.who.halo,st.who.slip,st.who.slipG,st.dough.m,st.doughB.m])o.visible=false
    st.dye.clear();st.held.clear();st.scoopLow=.028;K.rice.scale.setScalar(1);K.lid.rotation.set(0,0,0);K.sack.rotation.set(0,0,0);K.pot.visible=K.lamp.visible=true;K.pot.position.copy(POT);K.pot.rotation.set(0,0,0);K.pot.scale.setScalar(1);K.knob.position.set(POT.x-.42,.80,POT.z+.37);K.flame=0;K.hole.visible=false;K.dyeCap.position.set(0,.202,0);K.dyeCap.rotation.set(0,0,0);st.balls.clear();st.letters.clear();st.puffs.a=[];st.steam.a=[];st.drops.a=[];st.water.set(false);st.red.set(false);st.cuts=[];st.bgTo=0;st.fx.uBg=0;st.focusTo=0;st.fx.uFocus=0;st.fx.uGrey=0;st.fx.uTone.setRGB(1,1,1);st.sway=1
    c.fan=false;G.uFlour.value=0;G.uPinkK.value=0;G.uPinkR.value=0;for(const a of [c,g]){a.set('uDust',0);a.set('uTintK',0)}c.pos.set(0,0,0);c.rot=0;c.tilt.set(0,0,0);c.fly=0;c.scale=1;c.handScale=1;c.rate=1;c.look=null;c.ghosts.forEach(q=>{q.on.to=0;q.on.x=0});c.face('talk','smug');c.act(Po.idle);g.pos.set(-1.72,0,-.12);g.rot=.5;g.look=null;g.act(Po.gran);g.face('flat')
    for(const d of [st.dough,st.doughB]){d.h.forEach(h=>{h.hold=false;h.d.set(0,0,0);h.v.set(0,0,0);h.o.set(0,0,0)});d.u.uTintK.value=0;d.u.uSoft.value=1;d.u.uHS.value=[.16,.16,.16];d.sq.x=1;d.sq.v=0}st.balls.face.set(0,0,1);st.balls.onHit=()=>{}}
}
const st0=(c:any)=>({x:c.box.fx,y:c.box.sy??0})
const cen=(c:any,st:Stage,fy:number)=>{const b=c.box;return{x:b.fx+b.w/2,y:b.sy+b.h*fy,r:b.w*.34,L:b.fx-8,R:b.fx+b.w+8,T:b.sy-8,B:b.sy+b.h+8}}
export {CH,TY,mix}
