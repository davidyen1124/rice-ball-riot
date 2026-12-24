// Everything printed on top of the picture: balloons, captions, the big button, chapter cards, the page turn, the last page.
import {clamp,mix,rnd} from './kit'
const $=<X extends HTMLElement=HTMLElement>(s:string)=>document.querySelector(s) as X
export const CH=[['第一話','糯米粉三百克'],['第二話','像耳垂一樣軟'],['第三話','一滴就好'],['第四話','我最會搓湯圓'],['第五話','湯圓大逃亡'],['第六話','全部泡湯'],['第七話','甜鹹大戰'],['最終話','吃一顆老一歲']]
type P={x:number,y:number}
type Bal={el:HTMLElement,box:HTMLElement,path:SVGPathElement,at:()=>P&{r?:number},w:number,h:number,x:number,y:number,kind:string,seed:number,dead:boolean,k:number,tx:number,ty:number,fit:()=>void}
// closed smooth path through points
const loop=(p:number[][])=>{const n=p.length;let d=`M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;for(let i=0;i<n;i++){const a=p[(i-1+n)%n],b=p[i],c=p[(i+1)%n],e=p[(i+2)%n];d+=`C${(b[0]+(c[0]-a[0])/6).toFixed(1)} ${(b[1]+(c[1]-a[1])/6).toFixed(1)} ${(c[0]-(e[0]-b[0])/6).toFixed(1)} ${(c[1]-(e[1]-b[1])/6).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`}return d+'Z'}
const h1=(x:number)=>{const s=Math.sin(x*127.1)*43758.5453;return s-Math.floor(s)}
// where a long phrase may turn into the next column without cutting a word in half
const WORDS=/色素|紅紅的|不是血|痱子粉|圍標|湯圓|阿圓師|耳垂|糯米粉|帽子|拖鞋|五分鐘|辦公室|敬老金|香菜|粉紅色|飛碟|一樣|年輕|鍋底|藍白拖|肚子|阿公|內褲|公開|配合|水溝|地震|洗車|標準|答案|報警|鄰居|一百|人家|以為|妳怎麼|怎麼|黑糖|薑湯|本來|就是|今天|開始|發光|放進去|不是|冬至|快樂|大家|一顆|一歲|就長|會發光|一滴|怎麼會/g
const fit=(s:string,n:number)=>{const bad=new Set<number>();for(const m of s.matchAll(WORDS))for(let i=1;i<m[0].length;i++)bad.add(m.index!+i);for(const d of [0,1,-1,2,-2])if(!bad.has(n+d)&&n+d>1&&n+d<s.length)return n+d;return n}
export class UI{
  W=1;H=1;short=false;por=false;list:Bal[]=[];avoid:()=>{x:number,y:number,w:number,h:number,k?:number}[]=()=>[];safe={t:0,b:0,l:0,r:0};go=$<HTMLButtonElement>('#go');chips=$('#chips');held=false;onPress:()=>void=()=>{};onRelease:()=>void=()=>{};chapter=0
  onJump:(i:number)=>void=()=>{};onSound:(on:boolean)=>void=()=>{};onTouch:()=>void=()=>{};label=''
  constructor(){
    const g=this.go;const down=(e:Event)=>{e.preventDefault();if(this.held||g.hidden)return;this.onTouch();this.held=true;g.classList.add('down');g.classList.remove('nag');this.onPress()},up=()=>{if(!this.held)return;this.held=false;g.classList.remove('down');this.onTouch();this.onRelease()}
    g.addEventListener('pointerdown',e=>{try{g.setPointerCapture(e.pointerId)}catch{}down(e)});for(const k of ['pointerup','pointercancel','lostpointercapture'])g.addEventListener(k,up);g.addEventListener('contextmenu',e=>e.preventDefault())
    // screen readers and switch controls send a bare click
    g.addEventListener('click',e=>{if((e as PointerEvent).detail===0&&!this.held){down(e);setTimeout(up,260)}})
    addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat&&!g.hidden&&!$<HTMLDialogElement>('#toc').open&&(document.activeElement===document.body||document.activeElement===g)){e.preventDefault();down(e)}});addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter'){if(this.held)e.preventDefault();up()}});addEventListener('blur',up)
    const toc=$<HTMLDialogElement>('#toc'),ol=$('#toc ol');CH.forEach(([a,b],i)=>{const li=document.createElement('li');li.innerHTML=`<button><b>${a}</b><span>${b}</span></button>`;li.firstElementChild!.addEventListener('click',()=>{toc.close();this.onTouch();this.onJump(i+1)});ol.append(li)})
    $('#menu').addEventListener('click',()=>{this.onTouch();ol.querySelectorAll('button').forEach((x,i)=>i+1===this.chapter?x.setAttribute('aria-current','true'):x.removeAttribute('aria-current'));toc.showModal()});toc.querySelector('.x')!.addEventListener('click',()=>toc.close());toc.addEventListener('click',e=>{if(e.target===toc)toc.close()})
    $('#snd').addEventListener('click',()=>{const b=$('#snd'),on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',String(on));this.onSound(on)})
    this.go.addEventListener('animationend',()=>g.classList.remove('new','nag'))
  }
  get paused(){return $<HTMLDialogElement>('#toc').open}
  size(W:number,H:number){this.W=W;this.H=H;this.por=H>W;this.short=H<=480&&W>H;document.documentElement.style.setProperty('--vh',H+'px');const s=getComputedStyle(document.documentElement);void s;const cs=getComputedStyle($('#top'));const top=parseFloat(cs.top)||20,phone=W<=620;const inB=parseFloat(getComputedStyle($('#act')).bottom)||20,z=W>=1700&&H>=900?1.35:1;document.documentElement.style.setProperty('--z',String(z))
    const chips=!this.chips.hidden,go=!this.go.hidden,ah=((go?(phone?68:72)+18:0)+(chips?(phone?82*2+8:98)+12:0))*z
    this.safe=this.short?{t:top+50,b:12,l:14,r:chips?Math.min(304,W*.46)+22:154}:{t:(top+(phone?60:54))*z,b:inB*z+Math.max(ah,((phone?68:72)+18)*z)-6,l:12,r:12};return this.safe}
  top(on:boolean){$('#top').hidden=!on}
  cap(a='',b=''){const c=$('#cap');c.classList.toggle('no',!a);c.children[0].textContent=a;c.children[1].textContent=b}
  num(v?:string,unit='',hit=true){const n=$('#num');n.hidden=v===undefined;if(v===undefined)return;const b=n.children[0];if(b.textContent!==v){b.textContent=v;if(hit){n.classList.remove('hit');void n.offsetWidth;n.classList.add('hit')}}n.children[1].textContent=unit}
  button(label?:string,next=false){const g=this.go;this.label=label||'';if(!label){g.hidden=true;this.fill(0);return}const was=g.hidden||g.textContent!==label;g.hidden=false;g.firstElementChild!.textContent=label;g.classList.toggle('next',next);if(was){g.classList.remove('new','nag');void g.offsetWidth;g.classList.add('new')}}
  fill(k:number){this.go.style.setProperty('--k',clamp(k).toFixed(3))}
  nag(){this.go.classList.remove('nag','new');void this.go.offsetWidth;this.go.classList.add('nag')}
  // ---- balloons
  say(text:string,at:()=>P&{r?:number},kind=''){const el=document.createElement('div');el.className='b '+kind;const box=document.createElement('div');box.innerHTML='<svg><path/></svg><p></p>';el.append(box);const p=box.querySelector('p')!;$('#bal').append(el);const b={el,box,path:box.querySelector('path')!,at,w:0,h:0,x:0,y:0,kind,seed:rnd(99),dead:false,k:0,tx:0,ty:0} as unknown as Bal;
    // letter size and columns follow the window, also when a phone is folded or turned in the middle of a line
    b.fit=()=>{p.style.padding='0';const fs=clamp(Math.min(this.W*.052,this.H*.036),17,36)*(kind.includes('ball')?.9:1);el.style.setProperty('--fs',fs+'px')
    // break into columns: at punctuation if possible, else by length
    const max=this.short?6:this.por?7:8;const cols:string[]=[];for(const part of text.split(/(?<=[，。！？、]|…(?!…))/)){let s=part;if(cols.length&&(cols[cols.length-1]+s).length<=max&&(!/[。！？]$/.test(cols[cols.length-1])||s.length<3&&cols[cols.length-1].length+s.length<5)){cols[cols.length-1]+=s;continue}while(s.length>max+1){const n=fit(s,Math.ceil(s.length/Math.ceil(s.length/max)));cols.push(s.slice(0,n));s=s.slice(n)}cols.push(s)}
    p.textContent=cols.join('\n');const w=p.offsetWidth,h=p.offsetHeight,px=kind.includes('shout')?fs*1.35:kind.includes('radio')?fs*.8:fs*.95,py=kind.includes('shout')?fs*1.5:kind.includes('radio')?fs*.75:fs*.9;p.style.padding=`${py}px ${px}px`;b.w=w+px*2;b.h=h+py*2}
    b.fit();this.place(b);this.put(b);this.list.push(b);this.draw(b);return b}
  private put(b:Bal,j=0){b.el.style.transform=`translate(${(b.x+rnd(-j,j)).toFixed(1)}px,${(b.y+rnd(-j,j)).toFixed(1)}px)`}
  ahead=<R>(f:()=>R):R=>f();private place(b:Bal){const s=this.safe,a=this.ahead(b.at),L=s.l+10,R=this.W-s.r-10-b.w,T=s.t+4,B=Math.max(T,this.H-s.b-b.h-8);const ob=this.ahead(this.avoid);ob.push(...this.list.filter(q=>!q.dead&&q!==b).map(q=>({x:q.x,y:q.y,w:q.w,h:q.h,k:3})));let best=1e9,bx=b.x,by=b.y;const r=a.r??40;if(b.kind.includes('ball'))ob.push({x:a.x-r,y:a.y-r,w:r*2,h:r*2,k:3})
    const xs=[...((a as any).R?[(a as any).R,(a as any).L-b.w]:[]),R,L,a.x+r+18,a.x-r-18-b.w,a.x-b.w/2,mix(L,R,.75),mix(L,R,.25)],ys=[T,mix(T,B,.12),mix(T,B,.28),mix(T,B,.5),a.y-r-b.h-22,a.y-b.h*.75,a.y-b.h*.4,...((a as any).R?[(a as any).B,(a as any).T-b.h,ob[0].y+ob[0].h+4]:[])],cut=!!(a as any).R,h=ob[0]
    const cost=(x:number,y:number,side:boolean)=>{let c=0;for(const o of ob){const ox=Math.max(0,Math.min(x+b.w,o.x+o.w)-Math.max(x,o.x)),oy=Math.max(0,Math.min(y+b.h,o.y+o.h)-Math.max(y,o.y));c+=ox*oy/(b.w*b.h)*9*(o.k??1)}
      const cx=x+b.w/2,cy=y+b.h/2,d=Math.hypot(Math.max(0,Math.abs(cx-a.x)-b.w/2),Math.max(0,Math.abs(cy-a.y)-b.h/2));c+=Math.max(0,d-r*1.1)/Math.min(this.W,this.H)*(b.kind.includes('ball')?6:3)+(cy>a.y+r*.4&&!b.kind.includes('ball')&&!cut?1.2:0)+(side?0:.12)
      // whoever speaks from a panel: the tail must not run across the cook's face
      if(cut)for(let i=1;i<12;i++){const X=mix(cx,a.x,i/12),Y=mix(cy,a.y,i/12);if(X>h.x+h.w*.17&&X<h.x+h.w*.83&&Y>h.y+h.h*.36&&Y<h.y+h.h*.86){c+=1.6;break}}return c}
    for(const x0 of xs)for(const y0 of ys){const x=clamp(x0,L,Math.max(L,R)),y=clamp(y0,T,B),c=cost(x,y,x0===R||x0===a.x+r+18);if(c<best){best=c;bx=x;by=y}}
    // a balloon never moves while it is read
    b.x=bx;b.y=by
    b.tx=a.x;b.ty=a.y;b.box.style.setProperty('--ox',clamp((a.x-b.x)/b.w,-.2,1.2)*100+'%');b.box.style.setProperty('--oy',clamp((a.y-b.y)/b.h,-.2,1.2)*100+'%')}
  private draw(b:Bal){const {w,h}=b,cx=w/2,cy=h/2;let dx=b.tx-(b.x+cx),dy=b.ty-(b.y+cy);const L=Math.hypot(dx,dy)||1;const ta=Math.atan2(dy/h,dx/w),K=b.kind;const P:number[][]=[];const reach=(ex:number,ey:number)=>{const e=Math.hypot(ex,ey),A=b.at() as any,m=A.R?clamp(L-A.r*1.3-e,14,260):clamp(L-(A.r??30)*.9-e,14,K.includes('shout')?90:64);return m}
    if(K.includes('radio')){const z=(x:number,y:number,k:number)=>[x+(h1(b.seed+k)-.5)*9,y+(h1(b.seed+k+7)-.5)*9];const side=Math.abs(dx/w)>Math.abs(dy/h)?(dx>0?1:3):(dy>0?2:0);const q:number[][]=[];const C=[[2,2],[w-2,2],[w-2,h-2],[2,h-2]];for(let i=0;i<4;i++){const a=C[i],c=C[(i+1)%4];q.push(z(a[0],a[1],i));const m=[(a[0]+c[0])/2,(a[1]+c[1])/2],u=[(c[0]-a[0])/Math.hypot(c[0]-a[0],c[1]-a[1]),(c[1]-a[1])/Math.hypot(c[0]-a[0],c[1]-a[1])];if(i===side){const n=[u[1],-u[0]];const S=(s:number,o:number)=>q.push([m[0]+u[0]*s+n[0]*o,m[1]+u[1]*s+n[1]*o]);S(-15,0);S(-9,20);S(-19,17);S(2,44);S(1,24);S(11,27);S(8,0)}else q.push(z(m[0]+u[0]*0,m[1]+u[1]*0,i+20))}b.path.setAttribute('d','M'+q.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L')+'Z');return}
    if(K.includes('shout')){const n=Math.round(clamp((w+h)/17,16,34));let ti=0,bd=9;for(let i=0;i<n;i++){const a=i/n*6.2832,d=Math.abs(Math.atan2(Math.sin(a-ta),Math.cos(a-ta)));if(d<bd){bd=d;ti=i}}let d='';for(let i=0;i<n;i++){const a0=i/n*6.2832,am=(i+.5)/n*6.2832,a=ta+(i-ti)/n*6.2832;const sq=(t:number)=>1/Math.pow(Math.pow(Math.abs(Math.cos(t)),3)+Math.pow(Math.abs(Math.sin(t)),3),1/3);void a0;let k=1.01+.17*h1(b.seed+i)+(i%2?.05:0);let x=cx+Math.cos(a)*w*.5*sq(a)*k,y=cy+Math.sin(a)*h*.5*sq(a)*k;if(i===ti){const m=reach(x-cx,y-cy);x+=dx/L*m;y+=dy/L*m}const b2=a+(.5/n)*6.2832,q=sq(b2)*.86;void am;d+=(i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)+`L${(cx+Math.cos(b2)*w*.5*q).toFixed(1)} ${(cy+Math.sin(b2)*h*.5*q).toFixed(1)}`}b.path.setAttribute('d',d+'Z');return}
    const n=22;let pts=0;for(let i=0;i<n;i++){const a=ta+.16+i/n*(6.2832-.32)*(n/(n-1));const p=Math.pow(Math.pow(Math.abs(Math.cos(a)),2.7)+Math.pow(Math.abs(Math.sin(a)),2.7),-1/2.7);P.push([cx+Math.cos(a)*w*.5*p*(1+.012*Math.sin(i*2.4+b.seed)),cy+Math.sin(a)*h*.5*p*(1+.012*Math.cos(i*1.9+b.seed))]);pts++}void pts
    // body curve, then a curved tail that closes it
    let d=`M${P[0][0].toFixed(1)} ${P[0][1].toFixed(1)}`;for(let i=0;i<n-1;i++){const a=P[Math.max(0,i-1)],q=P[i],c=P[i+1],e=P[Math.min(n-1,i+2)];d+=`C${(q[0]+(c[0]-a[0])/6).toFixed(1)} ${(q[1]+(c[1]-a[1])/6).toFixed(1)} ${(c[0]-(e[0]-q[0])/6).toFixed(1)} ${(c[1]-(e[1]-q[1])/6).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`}
    const ex=(P[0][0]+P[n-1][0])/2-cx,ey=(P[0][1]+P[n-1][1])/2-cy,m=reach(ex,ey),X=cx+ex+dx/L*m,Y=cy+ey+dy/L*m,nx=-dy/L*7,ny=dx/L*7;d+=`Q${((P[n-1][0]+X)/2+nx).toFixed(1)} ${((P[n-1][1]+Y)/2+ny).toFixed(1)} ${X.toFixed(1)} ${Y.toFixed(1)}Q${((P[0][0]+X)/2+nx).toFixed(1)} ${((P[0][1]+Y)/2+ny).toFixed(1)} ${P[0][0].toFixed(1)} ${P[0][1].toFixed(1)}Z`;b.path.setAttribute('d',d);void loop}
  drop(b?:Bal|null){if(!b||b.dead)return;b.dead=true;b.el.classList.add('out');setTimeout(()=>b.el.remove(),130)}
  hush(){this.list.forEach(b=>this.drop(b));this.list=[]}
  replace(){this.list.forEach(b=>{if(!b.dead){b.fit();this.place(b);this.put(b)}})}
  step(dt:number,shake=0){this.list=this.list.filter(b=>!b.dead);for(const b of this.list){const a=b.at();const k=1-Math.exp(-14*dt);b.tx=mix(b.tx,a.x,k);b.ty=mix(b.ty,a.y,k);b.k+=dt;const j=b.kind.includes('shout')?(shake*5+Math.max(0,.35-b.k)*9):0;this.put(b,j);this.draw(b)}}
  // ---- chapter card and page turn
  card(i:number){const c=$('#card');const [a,b]=CH[i-1];c.querySelector('b')!.textContent=a;const s=c.querySelector('span')!,cut=[3,3,2,3,2,2,2,3][i-1];s.textContent=b.slice(0,cut)+'\n'+b.slice(cut)+'！';s.style.setProperty('--n',String(Math.max(cut,b.length-cut+1)));c.hidden=false;return c}
  uncard(){$('#card').hidden=true}
  // the current picture lifts off and turns like a page bound on the right
  turn(src:HTMLCanvasElement|null,card=false){const p=$<HTMLCanvasElement>('#page');if(src){p.width=src.width;p.height=src.height;p.getContext('2d')!.drawImage(src,0,0)}else if(card){const c=$('#card');c.getAnimations({subtree:true});}
    const el:HTMLElement=src?p:$('#card');if(src){p.style.width=src.style.width||'100vw';p.style.height=src.clientHeight+'px';p.style.width=src.clientWidth+'px';p.style.display='block'}el.style.transformOrigin='100% 50%';el.style.willChange='transform'
    const a=el.animate([{transform:'perspective(2400px) rotateY(0deg)',filter:'brightness(1)'},{transform:'perspective(2400px) rotateY(38deg)',filter:'brightness(.93)',offset:.4},{transform:'perspective(2400px) rotateY(96deg)',filter:'brightness(.7)'}],{duration:520,easing:'cubic-bezier(.5,0,.75,.6)',fill:'forwards'});a.onfinish=()=>{a.cancel();if(src){p.style.display='none';p.width=p.height=1}else{el.hidden=true;this.bars()}};return a}
  // Safari colours its bars from what touches the edges, and keeps a mix of the red card when it goes: a changed page colour makes it look again
  private bars(){let i=0;const b=document.body.style;const f=()=>{b.backgroundColor=++i%2?'#F8EED7':'';if(i<6)setTimeout(f,260)};f()}
  flour(k:number){$('#flour').style.opacity=String(k);$('#flour').style.transform=`scale(${1+.25*(1-k)}) translateY(${(1-k)*9}%)`}
}
