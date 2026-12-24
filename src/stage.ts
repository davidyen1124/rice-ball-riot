// The set, the cast, the camera and the inset panels.
import * as T from 'three'
import {Press,G,newId,mat} from './ink'
import {V,Spr,Spr3,clamp,mix,expk,loadBin,loadImg,rnd,C,sphere,mesh,torus,prep,lathe,group} from './kit'
import {buildKitchen,TY,POT} from './kitchen'
import {Actor,Ghost,type Grip} from './rig'
import {Puffs,Drops,Splash,Letters,Dough,Stream} from './fx'
import {Balls} from './balls'
import {buildProps} from './props'
export type Shot={x?:number,y?:number,z?:number,w?:number,h?:number,yaw?:number,pitch?:number,roll?:number,fov?:number}
export class Stage{
  scene=new T.Scene();cam=new T.PerspectiveCamera(32,1,.1,40);press:Press;K:any;X!:ReturnType<typeof buildProps>;chef!:Actor;gran!:Actor;puffs!:Puffs;steam!:Puffs;dye!:Splash;drops!:Drops;letters!:Letters;dough!:Dough;doughB!:Dough;water!:Stream;red!:Stream;balls!:Balls
  t=0;fx:any={uBg:0,uBgT:1,uFocus:0,uFlash:0,uGrey:0,uMargin:10,uBot:0,uCen:new T.Vector2(),uTone:new T.Color(1,1,1)};bgTo=0;focusTo=0;W=1;H=1;safe={t:0,b:0,l:0,r:0}
  c={p:new Spr3(V(0,1.1,.2),60,.85),d:new Spr(4,60,.85),yaw:new Spr(0,60,.85),pit:new Spr(.12,60,.85),roll:new Spr(0,60,.8),punch:new Spr(0,190,.42)};shot:Shot={};shake=0;fov=32;sway=1
  cuts:any[]=[];who:any={};grips!:Record<string,Grip>;held=new Map<Grip,Actor>();mob:boolean;cen=V(0,1.2,.2)
  constructor(canvas:HTMLCanvasElement){this.mob=matchMedia('(pointer:coarse)').matches||Math.min(screen.width,screen.height)<700;this.press=new Press(canvas,this.mob);this.cam.layers.mask=0b1111111}
  async load(prog:(k:number)=>void){
    let n=0;const all=21,p=<X,>(q:Promise<X>)=>q.then(r=>{prog(++n/all);return r})
    const CF=['smug','talk','shout','grit','scream','flat','sneeze','bliss','star','hot','old','ancient'],GF=['flat','talk','smile','angry']
    const [kit,mask,ch,gr,cf,gf]=await Promise.all([p(buildKitchen(this.scene)),p(loadBin('m/mask.bin')),p(loadBin('m/chef.bin')),p(loadBin('m/gran.bin')),Promise.all(CF.map(f=>p(loadImg(`tex/chef-${f}.webp`)))),Promise.all(GF.map(f=>p(loadImg(`tex/gran-${f}.webp`))))]) as any
    this.K=kit;const tx=kit.tx
    this.chef=new Actor(ch,{face:cf[0],torso:tx.torso,cloth:kit.cloth},2);CF.forEach((f,i)=>this.chef.faces[f]=cf[i]);this.chef.face('talk','smug')
    this.gran=new Actor(gr,{face:gf[0],blouse:tx.blouse},1);GF.forEach((f,i)=>this.gran.faces[f]=gf[i]);this.gran.face('talk','flat')
    this.scene.add(this.chef.obj,this.gran.obj);this.gran.pos.set(-1.72,0,-.12);this.gran.rot=.5
    const s=this.scene;this.puffs=new Puffs(s,this.mob?90:130,'#FFFDF6');this.steam=new Puffs(s,40,'#FFFFFF',-1.1);this.drops=new Drops(s,170);this.dye=new Splash(s,'#D4202A',this.drops);this.letters=new Letters(s,this.cam);this.dough=new Dough(s);this.doughB=new Dough(s);this.water=new Stream(s,'#8FD3DE');this.red=new Stream(s,'#D4202A');this.balls=new Balls(s,tx.balls,this.mob?72:88);this.balls.solids=[{o:kit.steamer,r:.18,h:.22},...kit.bottles.map((o:any)=>({o,r:.038,h:.24})),{o:kit.pot,r:.32,h:.32},{o:kit.rice,r:.165,h:.11},{o:kit.bowl,r:.27,h:.17},{o:kit.tray,r:.46,h:.04}];this.X=buildProps(s)
    // extras worn or held by the cook
    const o=(m:T.Object3D)=>{m.visible=false;m.matrixAutoUpdate=false;m.traverse(x=>x.layers.set(2));s.add(m);return m}
const mk=group(...mask.pieces.map((q:any,i:number)=>mesh(q.geo,{vc:true,env:.9,flourK:0,...(i?{}:{id:this.dough.u.uId.value})})))
    const bm=mat({col:'#FFFDF6',env:1}),beard=group();for(let i=0;i<9;i++){const u=(i-4)/4,l=.60-.26*u*u,x=u*.15;beard.add(mesh(lathe([[0,-l],[.012,-l*.93],[.034,-l*.62],[.047,-l*.28],[.040,-.02],[.02,.03],[0,.035]],10),bm,x,-.02+.05*u*u,-.03*u*u+(i%2)*.012,0,0,-u*.16))}for(const g of [-1,1])beard.add(mesh(lathe([[0,-.17],[.02,-.12],[.03,-.04],[.02,.01],[0,.02]],10),bm,g*.045,.045,.045,0,0,g*1.05))
    this.who={mask:o(mk),beard:o(beard),halo:o(mesh(torus(.27,.03,44,10),{col:C.must,env:1,unlit:1})),slip:o(kit.slipper()),slipG:o(kit.slipper())}
    this.who.slipG.children.forEach((m:any,i:number)=>{m.material=mat({col:i?C.red:C.pink,env:1})})
    // how each thing is held
    const K=kit,g=(o:T.Object3D,s:'L'|'R',c:number[],a:number[],n:number[],r:number,x:any={}):Grip=>({o,s,c:V(...(c as [number,number,number])),a:V(...(a as [number,number,number])).normalize(),n:V(...(n as [number,number,number])).normalize(),r,...x})
    this.grips={stir:g(K.ladle,'L',[.1465,.335,0],[.186,.983,0],[0,0,-1],.0195),wave:g(K.ladle,'R',[.1465,.335,0],[-.186,-.983,0],[.983,-.186,0],.0195),scoop:g(K.ladleW,'R',[-.25,.014,0],[1,0,0],[0,-1,0],.0175),
      dye:g(K.dye,'R',[0,.040,0],[0,-1,0],[1,0,0],.051,{e:.104,k:.44}),sackL:g(K.sack,'L',[.186,-.02,.05],[0,1,0],[-1,0,0],0,{e:.085,k:.55}),sackR:g(K.sack,'R',[-.168,-.150,.05],[-.25,1,0],[1,.25,0],0,{e:.085,k:.55}),
      slip:g(this.who.slip,'R',[0,.014,-.100],[0,0,1],[-1,0,0],.064,{e:.122,k:.5}),slipG:g(this.who.slipG,'R',[0,.014,-.100],[0,0,1],[-1,0,0],.064,{e:.122,k:.5})}
    for(const o of [this.who.slip,this.who.slipG]){o.matrixAutoUpdate=true;o.scale.setScalar(1.55)}
    // a fan of twelve open hands around him, clear of his head and hat, each palm turned up and to the front with room for a 湯圓
    const fan=(k:number,g:number)=>(t:number)=>{const a=-.24+k*.25,r=.77+.02*Math.sin(t*3+k),q=t*15+k*1.7;return{p:V(g*Math.cos(a)*r+Math.cos(q)*.014,1.06+Math.sin(a)*r+Math.sin(q)*.014,.06-k*.04),f:V(g*Math.cos(a),Math.sin(a),.15).normalize(),n:V(0,.15+.6*Math.cos(a),1).normalize()}}
    for(let k=0;k<6;k++)for(const g of ['L','R'] as const)this.chef.ghosts.push(new Ghost(this.chef,g,fan(k,g==='L'?1:-1),newId()))
    this.chef.obj.traverse(x=>x.layers.set(2));kit.speaker.traverse((x:any)=>x.layers.set(4));kit.grandpa.traverse((x:any)=>x.layers.set(5))
    prog(1)}
  // framing: a box w × h metres round (x,y,z) must fit inside the part of the window the interface leaves free
  look(s:Shot,cut=false){this.shot={x:0,y:1.1,z:.2,w:1.4,h:1.4,yaw:0,pitch:.1,roll:0,fov:32,...s};this.aim();if(cut){const c=this.c;c.p.x.copy(c.p.to);c.p.v.set(0,0,0);for(const k of ['d','yaw','pit','roll'] as const){(c[k] as Spr).x=(c[k] as Spr).to;(c[k] as Spr).v=0}}}
  private aim(){const s=this.shot,c=this.c;const vw=Math.max(80,this.W-this.safe.l-this.safe.r),vh=Math.max(80,this.H-this.safe.t-this.safe.b);const th=Math.tan(s.fov!*Math.PI/360);const px=Math.max(s.h!/vh,s.w!/vw);c.d.to=px*this.H/2/th;
    // a tall window has room to spare: keep it above the cook, where the balloons and inset panels go
    const spare=Math.max(0,vh*px-s.h!);c.p.to.set(s.x!,s.y!+spare*.30,s.z!);c.yaw.to=s.yaw!;c.roll.to=s.roll!;this.fov=s.fov!
    // the camera stays under the ceiling: from far back it looks along the room instead of down into it
    c.pit.to=c.p.to.y<3?Math.min(s.pitch!,Math.asin(clamp((3.05-c.p.to.y)/c.d.to,-1,1))):s.pitch!}
  // run f with the camera already where it is going, so that what is placed now still fits when it gets there
  ahead<R>(f:()=>R):R{const c=this.c,cam=this.cam,p=cam.position.clone(),q=cam.quaternion.clone(),o=cam.fov,put=()=>{cam.updateProjectionMatrix();cam.updateMatrixWorld()};const x=c.p.to,y=c.yaw.to,k=c.pit.to,d=c.d.to;cam.setViewOffset(this.W,this.H,(this.safe.r-this.safe.l)/2,(this.safe.b-this.safe.t)/2,this.W,this.H);cam.fov=this.fov;cam.position.set(x.x+Math.sin(y)*Math.cos(k)*d,Math.max(.12,x.y+Math.sin(k)*d),x.z+Math.cos(y)*Math.cos(k)*d);cam.up.set(0,1,0);cam.lookAt(x);cam.rotateZ(c.roll.to);put();const r=f();cam.fov=o;cam.position.copy(p);cam.quaternion.copy(q);put();return r}
  resize(W:number,H:number,dpr:number,safe:any){this.cuts.forEach(c=>{c.lim=c.y0=undefined});this.safe=safe;const ch=this.press.size(W,H,dpr);this.W=W;this.H=H;this.aim();if(ch){this.c.d.x=this.c.d.to}}
  project(p:T.Vector3){const q=p.clone().project(this.cam);return{x:(q.x*.5+.5)*this.W,y:(-.5*q.y+.5)*this.H,z:q.z}}
  ray(x:number,y:number){const r=new T.Raycaster();r.layers.mask=0b1111111;r.setFromCamera(new T.Vector2(x/this.W*2-1,1-y/this.H*2),this.cam);return r}
  bump(v=.5){this.shake=Math.min(1.4,this.shake+v)}
  punch(v=.12){this.c.punch.v+=v*16}
  flash=0;boom(v=1){this.flash=.13*v+.05;this.bump(v);this.punch(.1*v)}
  bg(t:number,k=1){if(t)this.fx.uBgT=t;this.bgTo=k}
  cut(o:any){const c:any={cam:new T.PerspectiveCamera(o.fov??30,1,.1,30),k:new Spr(0,190,.62,1),t:0,side:'L',bg:1,poly:[[0,0],[0,0],[0,0],[0,0]],slot:this.cuts.some(q=>!q.out)?1:0,...o};c.cam.layers.mask=1<<({gran:1,chef:2,speaker:4,grandpa:5}[o.who as string] as number);this.cuts.push(c);if(this.cuts.length>2)this.cuts.shift();return c}
  uncut(){this.cuts.forEach(c=>{c.out=true;c.k.to=0;c.k.z=1})}
  private layoutCuts(dt:number){for(const n of ['speaker','grandpa']){const e=this.cuts.some(c=>c.who===n)?.5:0;this.K[n].traverse((x:any)=>{if(x.material)x.material.uniforms.uEnv.value=e})}
    const W=this.W,H=this.H,por=H>W*1.05;this.cuts=this.cuts.filter(c=>{c.t+=dt;c.k.step(dt);return !(c.out&&c.k.x<.02)})
    this.cuts.forEach(c=>{const k=clamp(c.k.x,0,1.15),R=c.side==='R';let x,y,w,h;const m=this.fx.uMargin+8
      if(por){w=Math.min(W*.60,H*.42);h=Math.min(H*.255,w*1.02);let y0=this.safe.t+(c.slot?H*.33:56)
        // the panel ends above the cook's eyebrows when there is room for it
        if(!c.slot&&!c.out){const q=this.project(this.chef.bonePos('head',V(0,.47,.2))),v=q.y-y0>34?Math.max(92,Math.min(h,q.y-y0)):q.y>0&&!this.chef.fly?92:h;c.lim=c.lim===undefined?v:mix(c.lim,v,.12)}if(c.lim<h){w=Math.min(w,c.lim*1.34);h=c.lim}
        // a second panel goes under his chin
        if(c.slot){const q=this.project(this.chef.bonePos('head',V(0,-.03,.2)));c.y0??=clamp(q.y+6,y0,Math.max(y0,H-this.safe.b-h+20));y0=c.y0}
        x=R?W-m-w:m;y=H-h-y0}
      else{h=Math.min((H-this.safe.t-m)*.62,W*(W<700?.26:.34));if(c.who==='speaker'&&H>480)h=Math.min(h,Math.max(h*.6,H-this.safe.t-this.safe.b-215)); // his notice goes under the panel
        w=h*.92;
        // beside him, not over his cheek
        if(!R&&!c.out){const q=this.project(this.chef.bonePos('head',V(-.24,.19,.12))),v=!this.chef.fly&&q.x>0&&q.x-m<w?Math.max(84,q.x-m):w;c.lim=c.lim===undefined?v:mix(c.lim,v,.12)}if(!R&&c.lim<w){w=c.lim;h=w/.92}x=R?W-m-w:m;y=H-this.safe.t-h+(this.safe.t>60?10:14)-(c.slot&&this.cuts[0].side===c.side?h*.3:0)}
      const dx=(1-k)*(w+m+30)*(R?1:-1),s=w*.10;c.box={x:x+dx,fx:x,sy:H-y-h,w,h}
      c.poly=[[x+dx+(R?s:0),y+(R?0:h*.03)],[x+dx+w-(R?0:s),y+(R?h*.03:0)],[x+dx+w,y+h-(R?0:h*.05)],[x+dx,y+h-(R?h*.05:0)]]
      const j=Math.sin(c.t*41)*.004*(c.jit||0);const f=V();if(c.who==='gran'||c.who==='chef'){const a=c.who==='gran'?this.gran:this.chef;a.bonePos('head',V(0,c.who==='gran'?.16:.18,0),f);const yaw=a.rot+(c.yaw??(R?-.35:.35)),d=(c.d??1.55)*(1-.04*Math.min(c.t,2));c.cam.position.set(f.x+Math.sin(yaw)*d+j,f.y+.02,f.z+Math.cos(yaw)*d);c.cam.lookAt(f.x+j,f.y,f.z)}
      else if(c.who==='speaker'){this.K.speaker.getWorldPosition(f);c.cam.position.set(f.x+1.15,f.y-.10,f.z+.55);c.cam.lookAt(f.x+.02+j*3,f.y+j,f.z+.02)}
      else{this.K.grandpa.getWorldPosition(f);c.cam.position.set(f.x+.04,f.y,f.z+1.0);c.cam.lookAt(f.x,f.y,f.z)}
      c.cam.updateMatrixWorld()})}
  step(dt:number,raw:number,mouths:Record<string,number>){
    this.t+=dt;G.uT.value=this.t;const K=this.K;K.update(dt,this.t)
    this.chef.mouth=mouths.C||0;this.gran.mouth=mouths.G||0;this.chef.update(dt);this.gran.update(dt)
    const sp=mouths.L||0;K.speaker.scale.setScalar(1+sp*.16);K.speaker.rotation.z=sp?Math.sin(this.t*50)*.03*sp:0
    for(const [g,a] of this.held)if(g.o.visible)a.carry(g)
    if(K.ladleW.visible)this.scoop();this.wear();this.dough.step(dt);this.doughB.step(dt);this.balls.step(dt,this.t);this.puffs.step(dt);this.steam.step(dt);this.dye.step(dt);this.drops.step(dt);this.letters.step(dt)
    // camera
    const c=this.c;c.p.step(raw);for(const k of ['d','yaw','pit','roll','punch'] as const)(c[k] as Spr).step(raw);this.shake=Math.max(0,this.shake-raw*1.9);const q=this.shake*this.shake*.05,t=this.t
    const yaw=c.yaw.x+Math.sin(t*.37)*.022*this.sway,pit=c.pit.x+Math.sin(t*.29+1)*.012*this.sway,d=c.d.x*(1-clamp(c.punch.x,-.4,.5));const cam=this.cam
    cam.fov=this.fov;cam.position.set(c.p.x.x+Math.sin(yaw)*Math.cos(pit)*d,c.p.x.y+Math.sin(pit)*d,c.p.x.z+Math.cos(yaw)*Math.cos(pit)*d);cam.up.set(0,1,0);cam.lookAt(c.p.x);cam.rotateZ(c.roll.x+rnd(-q,q)*.6);cam.position.x+=rnd(-q,q);cam.position.y+=rnd(-q,q)
    if(cam.position.y<.12)cam.position.y=.12
    // lens shift: the shot is centred in the free area, not in the window
    const W=this.W,H=this.H,ox=(this.safe.r-this.safe.l)/2,oy=(this.safe.b-this.safe.t)/2;cam.setViewOffset(W,H,ox,oy,W,H);cam.aspect=W/H;cam.updateProjectionMatrix();cam.updateMatrixWorld()
    const e=this.project(this.cen);this.fx.uCen.set(e.x,H-e.y);this.fx.uBg=mix(this.fx.uBg,this.bgTo,expk(this.bgTo?18:9,raw));if(this.fx.uBg<.015&&!this.bgTo)this.fx.uBg=0;this.fx.uFocus=mix(this.fx.uFocus,this.focusTo,expk(12,raw));if(this.fx.uFocus<.02&&!this.focusTo)this.fx.uFocus=0;this.flash=Math.max(0,this.flash-raw);this.fx.uFlash=this.flash>0?1:0
    this.layoutCuts(raw)}
  // the water in the scoop stays level: a flat cut through half a ball. low = how far it has run out (metres below the rim)
  scoopLow=.028;private scoop(){const o=this.K.ladleW,w=this.K.scoopWater,R=this.K.scoopR,up=V(0,1,0).applyQuaternion(o.quaternion),h=Math.min(R*.96,Math.max(this.scoopLow,R*Math.sqrt(Math.max(0,1-up.y*up.y))));w.quaternion.copy(o.quaternion).invert();w.position.set(0,-h,0).applyQuaternion(w.quaternion);const r=Math.sqrt(R*R-h*h)*.985;w.scale.set(r,1,r)}
  private wear(){const w=this.who,a=this.chef,h=a.bones[a.id.head].matrixWorld;const put=(o:T.Object3D,m:T.Matrix4,x:number,y:number,z:number,sx=1,sy=sx,sz=sx,rx=0)=>{o.matrix.copy(m).multiply(new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,0,0)),V(sx,sy,sz)))}
    const hy=a.h.hy-a.rest[a.id.head].y;if(w.mask.visible)put(w.mask,h,0,hy,0,1,1,w.mask.userData.k??1);if(w.beard.visible){const k=w.beard.userData.k??1;put(w.beard,h,0,hy-.165,.185,.55+.45*k,Math.max(.05,k),1,-.10)}if(w.halo.visible)put(w.halo,h,0,hy+.86+Math.sin(this.t*2)*.015,0,1,1,1,Math.PI/2+.42)}
  render(raw:number){this.press.render(this.scene,this.cam,this.fx,this.cuts,raw)}
}
export {TY,POT}
