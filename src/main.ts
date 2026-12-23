import {S} from './sound'
import {Stage} from './stage'
import {UI} from './ui'
import {Story} from './story'
import {comic} from './comic'
import * as T from 'three'
import {V} from './kit'
const $=<X extends HTMLElement=HTMLElement>(s:string)=>document.querySelector(s) as X
const canvas=$<HTMLCanvasElement>('#c'),load=$('#load'),bar=$('#load s'),fin=$('#fin')
async function boot(){
  S.preload();const fonts=Promise.all([document.fonts.load('900 40px Round','湯圓'),document.fonts.load('700 40px Round','湯圓')]);await fonts
  const st=new Stage(canvas),ui=new UI(),show=new Story(st,ui);await st.load(k=>{bar.style.width=k*100+'%'})
  let W=0,H=0,vh=0
  const fit=()=>{const w=innerWidth,h=Math.max(innerHeight,canvas.clientHeight||0),v=Math.round(visualViewport?.height??innerHeight);if(visualViewport&&visualViewport.scale>1.01)return;W=w;H=h;vh=Math.min(v,innerHeight);const s=ui.size(W,vh);st.resize(W,H,Math.min(devicePixelRatio||1,2),{...s,b:s.b+H-vh});st.fx.uBot=H-vh}
  fit()
  // chapters replace layout(); whatever they set, the free area is measured first
  let own:()=>void=()=>{};Object.defineProperty(show,'layout',{get:()=>()=>{fit();own()},set:f=>{own=f}})
  let rz=0;const re=()=>{cancelAnimationFrame(rz);rz=requestAnimationFrame(()=>{fit();own();ui.replace()})};addEventListener('resize',re);visualViewport?.addEventListener('resize',re);screen.orientation?.addEventListener?.('change',()=>setTimeout(re,120))
  // little pictures of the toppings, printed by the same press: each one alone, high above the kitchen, sized to fill a 1.6 : 1 card
  const icon=(i:number)=>{const o=st.X.tops[i],w=.64,h=.40,at=V(0,30,0),box=new T.Box3(),q=V();o.visible=true;o.position.set(0,0,0);o.scale.setScalar(1);o.rotation.set([.55,.30,.30,.12,.18,.55,.62,.42][i],-.32,0);o.updateMatrixWorld(true);box.setFromObject(o,true);box.getSize(q);const k=Math.min(.52/q.x,.315/q.y);o.scale.setScalar(k);box.getCenter(q).multiplyScalar(-k);o.position.copy(at).add(q)
    st.look({x:at.x,y:at.y,z:at.z,w,h,pitch:.02},true);st.fx.uFocus=0;st.bgTo=1;st.fx.uBg=1;st.fx.uBgT=[5,6,8,6,5,8,6,7][i];st.step(0,0,{});st.fx.uBg=1;st.cam.position.y-=st.c.p.x.y-at.y;st.cam.updateMatrixWorld();const m=st.project(at),r=canvas.width/W,s=st.safe,ppm=Math.min((W-s.l-s.r)/w,(H-s.t-s.b)/h)*r;st.fx.uCen.set(m.x,H-m.y);st.render(0)
    const c=document.createElement('canvas');c.width=256;c.height=160;c.getContext('2d')!.drawImage(canvas,m.x*r-w*ppm/2,m.y*r-h*ppm/2,w*ppm,h*ppm,0,0,256,160);o.visible=false;o.scale.setScalar(1);return c}
  const hidden=[st.chef.obj,st.gran.obj];hidden.forEach(o=>o.visible=false);const uw=st.fx.uMargin;show.icons=st.X.tops.map((_,i)=>icon(i));st.fx.uMargin=uw;hidden.forEach(o=>o.visible=true);st.bg(0,0);st.fx.uBg=0
  S.start();for(const k of ['pointerdown','keydown','touchend'])addEventListener(k,()=>{if(!S.running)S.wake()},{capture:true,passive:true})
  show.cover();st.step(1/60,1/60,{});ui.size(W,vh)
  // ---- pointer
  const pt=(e:PointerEvent)=>({x:e.clientX,y:e.clientY,dx:e.movementX||0,dy:e.movementY||0});let id=-1;const touched=()=>{S.gesture()};ui.onTouch=touched
  canvas.addEventListener('pointerdown',e=>{if(id>=0&&e.pointerType==='touch')return;id=e.pointerId;try{canvas.setPointerCapture(id)}catch{}e.preventDefault();show.down(pt(e));canvas.classList.toggle('grabbing',show.touch)})
  canvas.addEventListener('pointermove',e=>{if(e.pointerId===id)show.move(pt(e));else if(e.pointerType==='mouse'){hx=e.clientX;hy=e.clientY;show.gaze=hx/W*2-1}});let hx=-1,hy=0,hv=0
  const up=(e:PointerEvent)=>{if(e.pointerId!==id)return;id=-1;show.lift();canvas.classList.remove('grabbing');touched()};canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);canvas.addEventListener('lostpointercapture',up)
  for(const k of ['gesturestart','dblclick','contextmenu'])document.addEventListener(k,e=>e.preventDefault(),{passive:false});document.addEventListener('touchmove',e=>{if(!(e.target as HTMLElement).closest?.('dialog'))e.preventDefault()},{passive:false})
  ui.onSound=on=>S.mute(on);ui.onJump=i=>{fin.hidden=true;show.open_(i)}
  // ---- the last page
  const sheet=$<HTMLCanvasElement>('#fin canvas');show.ends=()=>{ui.hush();ui.top(false);comic(sheet,show.shots);fin.hidden=false}
  $('#again').addEventListener('click',()=>{touched();show.shots=[];fin.hidden=true;show.cover()})
  $('#share').addEventListener('click',()=>{touched();sheet.toBlob(async b=>{if(!b)return;const f=new File([b],'湯圓大暴走.png',{type:'image/png'});try{if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]})){await navigator.share({files:[f],title:'湯圓大暴走'});return}}catch(e){if((e as Error).name==='AbortError')return}const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)},'image/png')})
  // ---- loop
  let last=0,slow=0,quick=0,stop=false;const m:Record<string,number>={};const look=V()
  const frame=(now:number)=>{if(stop)return;requestAnimationFrame(frame);const raw=Math.min(.05,(now-last)/1000||.016);const real=now-last;last=now;if(!fin.hidden||ui.paused)return
    S.tick();for(const k of ['C','G','L','T'])m[k]=0;if(S.speaking)m[S.speaking.who]=S.level;show.frame(raw);if(show.gaze!==undefined&&show.ch===0)st.chef.look=look.set(show.gaze*1.6,1.25,2.4);st.step(raw,raw,m);st.render(raw);show.kept(canvas);ui.step(raw,st.shake)
    if(hx>=0&&++hv%8===0&&id<0)canvas.classList.toggle('hot',show.hot(hx,hy))
    // a slower phone gets a coarser print, never a stutter
    if(real<100){slow=real>21?slow+1:Math.max(0,slow-2);quick=real<14?quick+1:0;if(slow>50&&st.press.tier>.6){st.press.tier-=.13;slow=0;fit()}}}
  requestAnimationFrame(t=>{last=t;requestAnimationFrame(frame)});load.classList.add('done');setTimeout(()=>load.remove(),400)
  document.addEventListener('visibilitychange',()=>{S.hide(document.hidden);last=performance.now()});canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();stop=true;setTimeout(()=>location.reload(),300)});addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
}
boot().catch(e=>{$('#load p').innerHTML='<b>這台裝置打不開 3D 廚房</b>';throw e})
