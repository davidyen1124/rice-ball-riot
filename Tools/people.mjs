// Sculpts 阿圓師, 阿嬤 and the organic props → public/m/*.bin   (node Tools/people.mjs)
import {writeFileSync,mkdirSync} from 'node:fs'
import {hypot,sph,ell,cap,box,cyl,torus,smin,uni,sub,inter,plane,grow,rot,flipX,mesh,ss,pack} from './sdf.mjs'
mkdirSync('public/m',{recursive:true})
const {min,max,abs,sin,cos,PI,atan2}=Math
const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]
const SKIN='#F3BE8C',GSKIN='#F0C39B',INK='#1C1613',CREAM='#FBF3DF'
const ONLY=process.argv[2]   // one model per process, so they can run side by side
function person(P){
  if(ONLY&&ONLY!==P.name)return
  const B=[['root',-1,[0,0,0]],['hips',0,[0,P.hip,0]],['spine',1,[0,P.hip+.17,0]],['chest',2,[0,P.sh-.10,0]],['head',3,[0,P.sh+.09,0]],
    ['hat1',4,[0,P.hy+.20,0]],['hat2',5,[0,P.hy+.33,0]],['hat3',6,[0,P.hy+.46,0]],['skirt',1,[0,P.hip+.02,.12]]]
  const k={};const add=(n,p,q)=>{k[n]=B.length;B.push([n,k[p]??B.findIndex(b=>b[0]===p),q])}
  B.forEach((b,i)=>k[b[0]]=i)
  const A=P.arm
  for(const [s,q] of [['L',1],['R',-1]]){
    add('arm'+s,'chest',[q*A.s,P.sh,0]);add('fore'+s,'arm'+s,[q*A.e,P.sh,0]);add('hand'+s,'fore'+s,[q*A.w,P.sh,0])
    add('fa'+s,'hand'+s,[q*(A.w+.13),P.sh,0]);add('fb'+s,'fa'+s,[q*(A.w+.175),P.sh,0])
    add('ia'+s,'hand'+s,[q*(A.w+.13),P.sh,.042]);add('ib'+s,'ia'+s,[q*(A.w+.175),P.sh,.042]);add('th'+s,'hand'+s,[q*(A.w+.045),P.sh,.05])
    add('leg'+s,'hips',[q*P.lx,P.hip-.03,0]);add('shin'+s,'leg'+s,[q*P.lx,P.hip*.55,0]);add('foot'+s,'shin'+s,[q*P.lx,.085,0])
  }
  const pieces=[]
  const piece=(name,f,bounds,h,{mat='flat',col,uv,w,err,cut}={})=>{
    const m=mesh(f,bounds,h,err);const c=[],u=[],si=[],sw=[]
    for(let i=0;i<m.n;i++){const x=m.pos[i*3],y=m.pos[i*3+1],z=m.pos[i*3+2],nx=m.nor[i*3],ny=m.nor[i*3+1],nz=m.nor[i*3+2]
      const C=typeof col==='function'?col(x,y,z,nx,ny,nz):hex(col||CREAM);c.push(C[0],C[1],C[2],C[3]??255)
      if(uv)u.push(...uv(x,y,z,nx,ny,nz))
      let W=Object.entries(w(x,y,z)).filter(e=>e[1]>.003).sort((a,b)=>b[1]-a[1]).slice(0,4);const s=W.reduce((a,b)=>a+b[1],0)
      for(let q=0;q<4;q++){si.push(W[q]?k[W[q][0]]:0);sw.push(W[q]?W[q][1]/s:0)}
      for(let q=0;q<4;q++)if(W[q]&&k[W[q][0]]===undefined)throw Error('bone '+W[q][0])}
    pieces.push({name,mat,pos:m.pos,nor:m.nor,idx:m.idx,uv:uv?u:null,col:c,si,sw});console.log(P.name,name,m.n,'v',m.idx.length/3,'t')}
  const wBody=(x,y,z)=>{const a=ss(P.hip+.02,P.hip+.20,y),b=ss(P.sh-.24,P.sh-.06,y);return{hips:1-a,spine:a*(1-b),chest:a*b}}
  // ---- head: skull, jaw, cheeks, ears, bulb nose. The face map is projected from the front.
  const H=P.head,cy=P.hy
  const ear=q=>smin(.02,ell(q*(H.rx+.012),cy-.015,-.005,.028,.062,.045),sph(q*(H.rx+.02),cy+.022,-.012,.03))
  const skull=smin(.09,ell(0,cy+.03,-.01,H.rx,H.ry,H.rz),ell(0,cy-.10,.012,H.jx,H.jy,H.rz*.94))
  const face=smin(.035,skull,ell(H.rx*.55,cy-.075,H.rz*.55,.08,.075,.08),ell(-H.rx*.55,cy-.075,H.rz*.55,.08,.075,.08))
  const head=smin(.012,smin(.02,face,ell(0,cy-.028,H.rz+.012,...H.nose),sph(H.nose[0]*.72,cy-.04,H.rz-.004,H.nose[0]*.5),sph(-H.nose[0]*.72,cy-.04,H.rz-.004,H.nose[0]*.5)),ear(1),ear(-1))
  const headAll=smin(.05,head,cap([0,P.sh+.02,-.01],[0,cy-.12,0],P.neck,P.neck))
  const HS=.235,uvF=(x,y)=>[.5+x/(2*HS),.5+(y-cy)/(2*HS)]
  piece('head',headAll,[-.33,P.sh-.02,-.30,.33,cy+.32,.36],.0062,{mat:'face',col:(x,y,z,nx,ny,nz)=>[...hex(P.skin),z>-.03&&y>cy-.25?255:0],uv:uvF,w:(x,y)=>{const a=ss(P.sh+.03,cy-.17,y);return{head:a,chest:1-a}}})
  P.build({piece,wBody,k,cy,skull,H,face})
  // ---- arms and mitten-free cartoon hands (three fingers and a thumb)
  for(const [s,q] of [['L',1],['R',-1]]){
    const X=a=>q*a,y=P.sh,w=A.w
    const arm=smin(.05,cap([X(A.s-.03),y-.01,0],[X(A.e),y,0],A.r0,A.r1),ell(X(A.s+.09),y+.012,.0,.09,A.r0*1.12,A.r0*1.1),ell(X(A.e+.085),y,0,.115,A.r2,A.r2*.98),cap([X(A.e+.1),y,0],[X(w+.01),y,0],A.r1,.040))
    const palm=box(X(w+.075),y,0,.062,.030,.066,.028)
    const fin=(z,l,r)=>cap([X(w+.115),y,z],[X(w+.135+l),y-.004,z*1.12],r,r*.93)
    const hand=smin(.014,smin(.03,palm,cap([X(w-.02),y,0],[X(w+.05),y,0],.038,.036)),fin(.045,.085,.0225),fin(0,.10,.0235),fin(-.045,.082,.0225),cap([X(w+.035),y-.004,.045],[X(w+.095),y-.008,.115],.025,.0215))
    const whole=smin(.03,arm,hand)
    const wt=(x,yy,z)=>{const a=abs(x);const e=ss(A.e-.045,A.e+.045,a),ww=ss(w-.03,w+.03,a)
      const o={['arm'+s]:1-e,['fore'+s]:e*(1-ww)};let h=ww
      const thumb=ss(.066,.082,z)*ss(w+.02,w+.05,a);o['th'+s]=h*thumb;h*=1-thumb
      const f=ss(w+.112,w+.142,a),g=ss(w+.160,w+.192,a),isI=z>.024
      o['hand'+s]=h*(1-f);o[(isI?'ia':'fa')+s]=h*f*(1-g);o[(isI?'ib':'fb')+s]=h*f*g
      if(P.sleeve){const c=1-ss(A.s-.04,A.s+.03,a);o.chest=c;for(const n in o)if(n!=='chest')o[n]*=1-c}
      return o}
    const lim=q>0?[A.s-.12,y-.14,-.16,w+.29,y+.14,.17]:[-w-.29,y-.14,-.16,-A.s+.12,y+.14,.17]
    piece('arm'+s,whole,lim,.0052,{col:P.skin,w:wt,err:.0008})
    if(P.sleeve){const sl=inter(grow(arm,.014),(x)=>abs(x)-P.sleeve,.012);piece('sleeve'+s,sl,lim,.006,{mat:'blouse',col:CREAM,uv:(x,yy,z)=>[x*1.6,(yy+z)*1.6],w:wt})}
    // legs
    const lx=X(P.lx),shin=smin(.04,cap([lx,P.hip-.05,0],[lx,.10,0],P.calf*1.05,P.calf*.72),ell(lx,P.hip*.42,-.02,P.calf*1.05,.09,P.calf*1.1))
    const foot=smin(.035,shin,cap([lx,.055,-.03],[X(P.lx+.015),.045,.10],.045,.05),ell(X(P.lx+.018),.04,.12,.058,.034,.05))
    const wl=(x,yy)=>{const a=1-ss(P.hip*.45,P.hip*.65,yy),b=1-ss(.06,.13,yy);return{['leg'+s]:1-a,['shin'+s]:a*(1-b),['foot'+s]:a*b}}
    piece('leg'+s,foot,[min(lx-.14,lx+.14),-.01,-.15,max(lx-.14,lx+.14),P.hip,.22],.0065,{col:P.legSkin||P.skin,w:wl})
    piece('pant'+s,inter(uni(cap([lx,P.hip-.02,0],[lx*1.08,P.pant,0],P.thigh,P.thigh*1.06)),(x,yy)=>P.pant-yy,.012),[lx-.2,P.pant-.03,-.22,lx+.2,P.hip+.16,.22],.008,{col:P.pantCol,w:wl})
  }
  const buf=pack({name:P.name,bones:B,pieces,hy:cy,sh:P.sh,arm:A});writeFileSync(`public/m/${P.name}.bin`,buf);console.log(P.name,(buf.length/1024).toFixed(0)+' KB')
}
// ---------------------------------------------------------------- 阿圓師
person({name:'chef',hip:.46,sh:1.0,hy:1.335,neck:.10,skin:SKIN,lx:.135,calf:.062,thigh:.135,pant:.27,pantCol:'#1F9C93',
  head:{rx:.255,ry:.235,rz:.225,jx:.238,jy:.165,nose:[.052,.044,.05]},
  arm:{s:.235,e:.455,w:.685,r0:.066,r1:.052,r2:.076},
  build({piece,wBody,k,cy,skull,H}){
    const torso=smin(.12,ell(0,.66,.045,.325,.27,.30),ell(0,.90,-.005,.255,.19,.185),ell(0,.52,.0,.275,.15,.23))
    piece('torso',torso,[-.4,.3,-.36,.4,1.14,.42],.0085,{mat:'torso',col:CREAM,uv:(x,y,z,nx,ny,nz)=>[(x/.8+.5)*.5+(nz<-.05?.5:0),(y-.35)/.8],w:wBody})
    // hair: a black shell round the back and sides, below the hat line
    const hair=sub(grow(skull,.022),uni(plane(0,0,-1,-.045),box(0,cy-.02,.30,.6,.17,.245,.02),(x,y,z)=>y-(cy-.19)-.0),.02)
    piece('hair',hair,[-.33,cy-.23,-.30,.33,cy+.3,.2],.0075,{col:INK,w:()=>({head:1})})
    // toque: tall band, then a fat lobed puff
    const hb=cy+.165
    const band=(x,y,z)=>{const t=(y-hb)/.16;return max(abs(hypot(x,z*1.08)-(.222+.016*t))-.010,abs(y-(hb+.075))-.075)-.006}
    const inner=(x,y,z)=>max(hypot(x,z*1.08)-(.222+.016*(y-hb)/.16),abs(y-(hb+.075))-.07)
    const wh=(x,y)=>{const a=ss(hb+.10,hb+.21,y),b=ss(hb+.24,hb+.36,y);return{hat1:1-a,hat2:a*(1-b),hat3:a*b}}
    piece('hatband',smin(.01,band,inner),[-.3,hb-.03,-.3,.3,hb+.2,.3],.0075,{col:'#FFFBEF',w:wh})
    const puff=(x,y,z)=>{const a=atan2(z,x),l=cos(a*7)*.5+.5,yy=(y-(hb+.27))/.155,r=.285+.030*(l-.4)*(1-.2*yy);return ell(0,hb+.265,0,r,.165,r)(x,y,z)}
    piece('hatpuff',smin(.05,puff,ell(.05,hb+.36,.0,.17,.075,.16)),[-.36,hb+.06,-.36,.36,hb+.48,.36],.0085,{col:'#FFFBEF',w:wh})
    // apron: a thick cloth pulled over the belly, hanging free below it
    const front=grow(torso,.020)
    const drape=(x,y,z)=>{const hang=max(abs(z-(.315-.05*ss(.62,.30,y)+.012*sin(x*26)*ss(.55,.32,y)-x*x*1.15))-.007,abs(x)-.30);return hang}
    const shape=(x,y)=>{const top=.915-.5*x*x,w=y>.74?.125+.30*ss(.90,.70,y)*.62:.305;return max(abs(x)-w,y-top,.285+.10*x*x-y)}
    const shell=(x,y,z)=>max(front(x,y,z),-(torso(x,y,z)-.008),-z+.02)
    const ap=(x,y,z)=>{const s=shape(x,y);const c=y>.60?shell(x,y,z):y<.52?drape(x,y,z):min(shell(x,y,z),drape(x,y,z));return max(c,s)-.003}
    piece('apron',ap,[-.36,.26,-.02,.36,.95,.42],.0062,{mat:'cloth',col:CREAM,uv:(x,y)=>[x*1.75+.5,y*1.75],w:(x,y,z)=>{const s=1-ss(.36,.60,y);const b=wBody(x,y,z);return{skirt:s,hips:b.hips*(1-s),spine:b.spine*(1-s),chest:b.chest*(1-s)}},err:.0009})
    piece('straps',uni(cap([.10,.905,.17],[.135,1.05,.045],.013),cap([-.10,.905,.17],[-.135,1.05,.045],.013),torus(0,.665,.03,.327,.014,1,1.08)),[-.4,.6,-.36,.4,1.1,.4],.006,{col:'#E63A2B',w:wBody})
    // towel round the neck
    const tw=smin(.03,torus(0,1.075,.0,.135,.036,1.1,.95),cap([.12,1.05,.10],[.135,.845,.225],.036,.04),cap([-.12,1.05,.10],[-.150,.90,.205],.036,.04))
    piece('towel',tw,[-.24,.76,-.22,.24,1.15,.32],.0065,{col:(x,y,z)=>y<.885&&y>.86||y<.845&&y>.83&&x>0?hex('#E63A2B'):hex('#FFFDF4'),w:(x,y,z)=>({chest:1})})
  }})
// ---------------------------------------------------------------- 阿嬤
person({name:'gran',hip:.40,sh:.80,hy:1.105,neck:.075,skin:GSKIN,lx:.10,calf:.05,thigh:.125,pant:.12,pantCol:'#4B3A5A',sleeve:.50,
  head:{rx:.228,ry:.215,rz:.21,jx:.212,jy:.15,nose:[.036,.032,.036]},
  arm:{s:.185,e:.37,w:.56,r0:.055,r1:.045,r2:.048},
  build({piece,wBody,cy,skull,H}){
    const torso=smin(.10,ell(0,.52,.02,.265,.24,.235),ell(0,.71,-.01,.205,.15,.155),ell(0,.40,0,.245,.12,.21))
    piece('torso',grow(torso,.004),[-.34,.22,-.3,.34,.92,.34],.008,{mat:'blouse',col:CREAM,uv:(x,y,z)=>[(x+z*.4)*1.6,y*1.6],w:wBody})
    piece('buttons',uni(...[.72,.62,.52,.42].map((y,i)=>sph(0,y,[.150,.232,.262,.245][i],.017))),[-.03,.38,.1,.03,.75,.3],.004,{col:'#F4B32E',w:wBody})
    piece('collar',smin(.02,torus(0,.855,.0,.098,.022,1,1),cap([.03,.84,.09],[.085,.79,.135],.02),cap([-.03,.84,.09],[-.085,.79,.135],.02)),[-.16,.74,-.15,.16,.9,.2],.005,{col:'#FFFDF4',w:()=>({chest:1})})
    // the perm: a helmet of tight curls
    const curls=[];const G=PI*(3-Math.sqrt(5));const n=120
    for(let i=0;i<n;i++){const y=1-(i+.5)/n*1.62,r=Math.sqrt(max(0,1-y*y)),a=i*G,x=cos(a)*r,z=sin(a)*r;if(z>.34&&y<.62)continue;if(z>.05&&y<.02)continue;curls.push(sph(x*.252,cy+.045+y*.236,z*.238-.012,.052+.008*sin(i*7)))}
    const perm=smin(.012,sub(grow(skull,.03),uni(box(0,cy-.06,.27,.5,.20,.20,.05),(x,y,z)=>y-(cy-.13)),.03),...curls)
    piece('perm',perm,[-.36,cy-.17,-.34,.36,cy+.36,.32],.007,{col:'#3A2B4A',w:()=>({head:1}),err:.0014})
  }})
// ---------------------------------------------------------------- props that need a soft hand
const prop=(name,parts)=>{if(ONLY&&ONLY!==name)return;const pieces=parts.map(([n,f,b,h,col,err])=>{const m=mesh(f,b,h,err);const c=[];for(let i=0;i<m.n;i++){const C=typeof col==='function'?col(m.pos[i*3],m.pos[i*3+1],m.pos[i*3+2]):hex(col);c.push(...C.slice(0,3),255)}console.log(name,n,m.n,'v');return{name:n,mat:'flat',pos:m.pos,nor:m.nor,idx:m.idx,col:c}})
  const buf=pack({name,bones:[],pieces});writeFileSync(`public/m/${name}.bin`,buf);console.log(name,(buf.length/1024).toFixed(0)+' KB')}
const soleShape=(g)=>(x,y,z)=>{const w=.052+.014*ss(-.05,.09,z)-.010*ss(-.02,-.11,z)-.012*Math.exp(-((z+.02)**2)/.0016);const d=max(hypot(x,max(0,abs(z)-.075)*1.0)-w,abs(z)-.142);return max(d,abs(y-.014)-.014)-g}
prop('slipper',[['sole',soleShape(.004),[-.1,-.02,-.17,.1,.05,.17],.0042,(x,y)=>y>.022?hex('#FFFDF4'):hex('#2F62B5'),.0006],
  ['strap',(x,y,z)=>{const q=hypot(x,(y-.012)*.98)-.072;return max(abs(q)-.0065,abs(z-.055-.12*abs(x)*abs(x)*4)-.034,-(y-.012))-.003},[-.1,0,-.02,.1,.11,.14],.0038,'#2F62B5',.0006]])
prop('sack',[['sack',(x,y,z)=>{const t=y/.46,b=1+.10*sin(t*PI)-.05*t,wr=.006*sin(y*46+x*9)*ss(.2,.42,y)+.004*sin(atan2(z,x)*9);return box(0,.23,0,.165*b,.235,.105*b,.07)(x,y,z)+wr},[-.24,-.03,-.18,.24,.52,.18],.007,'#FBF3DF',.001],
  ['neck',(x,y,z)=>{const a=atan2(z,x),r=.055+.075*ss(.47,.60,y)+.014*sin(a*8)*ss(.46,.58,y);return max(abs(hypot(x,z*1.35)-r)-.007,abs(y-.53)-.075)-.003},[-.2,.43,-.2,.2,.63,.2],.0055,'#FBF3DF',.0008],
  ['tie',torus(0,.462,0,.066,.014,1,1.3),[-.1,.43,-.1,.1,.5,.1],.005,'#E63A2B']])
// the dough that grabs his face: one skin over the front of the head (origin = middle of the head), with eye hollows, a nose, a screaming mouth and a throat that runs into the stretched dough
{const sk=smin(.09,ell(0,.03,-.01,.255,.235,.225),ell(0,-.10,.012,.238,.165,.2115)),wob=(x,y)=>.012*sin(x*23+y*9)+.010*sin(y*31-x*7)
 const edge=(x,y,z)=>{const a=atan2(y+.04,x),r=hypot(x*1.0,(y+.04)*1.02);return r-(.236+.014*sin(a*5+.6)+.008*sin(a*9))}
 const skin=inter(grow(sk,.040),(x,y,z)=>max(edge(x,y,z),.045-z),.05)
 const body=smin(.05,skin,ell(0,-.030,.262,.058,.046,.050),ell(.10,.085,.222,.085,.050,.045),ell(-.10,.085,.222,.085,.050,.045),ell(.145,-.07,.19,.07,.06,.05),ell(-.145,-.07,.19,.07,.06,.05),cap([0,-.250,.13],[0,-.42,.42],.135,.165))
 // squeezed-shut eyes  > <  inked on the skin, and a mouth screaming through it
 const flat=(ax,ay,bx,by,r)=>(x,y)=>{const dx=bx-ax,dy=by-ay,h=max(0,min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy)));return hypot(x-ax-dx*h,y-ay-dy*h)-r*(1-.35*(1-h))}
 const mouth=(x,y,z)=>ell(0,-.150,.262,.074+.012*sin(y*30),.066,.12)(x,y,z),skinF=(x,y,z)=>sub(body,mouth,.020)(x,y,z)+wob(x,y)*.20
 const eyes=(x,y,z)=>{const q=abs(x);return max(min(flat(.150,.108,.058,.066,.0135)(q,y),flat(.150,.026,.058,.066,.0135)(q,y)),abs(body(x,y,z)+wob(x,y)*.2)-.0045,.1-z)}
 prop('mask',[['mask',skinF,[-.31,-.56,-.02,.31,.23,.60],.0062,'#FFFAEA',.0006],['eyes',eyes,[-.18,-.01,.12,.18,.14,.36],.0040,INK,.0004],
  ['throat',inter(grow(sk,.014),ell(0,-.150,.21,.105,.100,.10),.004),[-.13,-.28,.08,.13,-.02,.33],.006,'#3A1210',.0006],['tongue',ell(0,-.192,.222,.046,.030,.045),[-.06,-.24,.15,.06,-.14,.29],.005,'#E63A2B',.0005]])}
prop('gas',[['tank',smin(.02,cyl(0,.36,0,.17,.27,.10),cyl(0,.05,0,.135,.05,.01)),[-.2,-.02,-.2,.2,.66,.2],.009,(x,y)=>y>.30&&y<.345?hex('#FBF3DF'):hex('#8E9AA0')],
  ['cap',uni(sub(cyl(0,.70,0,.10,.075,.01),uni(cyl(0,.72,0,.085,.12),box(0,.71,.1,.05,.035,.1,.01),box(.1,.71,0,.1,.035,.05,.01),box(-.1,.71,0,.1,.035,.05,.01))),cyl(0,.68,0,.03,.06,.01)),[-.13,.6,-.13,.13,.8,.13],.006,'#8E9AA0']])
