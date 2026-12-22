import * as T from 'three'
import {mat} from './ink'
import {C,V,Spr,brush,clamp,cyl,draw,FONT,group,lathe,loadBin,loadImg,mesh,plane,prep,rbox,rnd,sphere,ss,tex,torus,tube} from './kit'
export const TY=.80 // table top
export const POT=V(1.55,.93,-.42)
const noCast=(o:T.Object3D)=>{o.traverse(x=>x.layers.set(3));return o}
const ink=(c:CanvasRenderingContext2D,w=5)=>{c.strokeStyle=C.ink;c.lineWidth=w}
export const textures={
  tile:()=>draw(512,512,c=>{c.fillStyle='#F3EAD0';c.fillRect(0,0,512,512);for(let i=0;i<4;i++)for(let j=0;j<4;j++){const x=i*128,y=j*128;c.fillStyle=(i*3+j*5)%7===2?'#DDEBDD':'#FBF4E2';c.fillRect(x+5,y+5,118,118);c.strokeStyle='#6FA39A';c.lineWidth=4;c.strokeRect(x+5,y+5,118,118);c.strokeStyle='#FFFFFF';c.lineWidth=5;c.beginPath();c.moveTo(x+18,y+44);c.lineTo(x+18,y+18);c.lineTo(x+48,y+18);c.stroke();
    if((i===1&&j===2)||(i===3&&j===0)){c.save();c.translate(x+64,y+64);for(let k=0;k<5;k++){c.rotate(Math.PI*.4);c.fillStyle=C.pink;c.beginPath();c.ellipse(0,-24,13,18,0,0,7);c.fill();ink(c,3.5);c.stroke()}c.fillStyle=C.must;c.beginPath();c.arc(0,0,10,0,7);c.fill();c.stroke();c.restore()}}},true),
  floor:()=>draw(512,512,c=>{for(let i=0;i<2;i++)for(let j=0;j<2;j++){c.fillStyle=(i+j)%2?'#E9D9B4':'#D9695A';c.fillRect(i*256,j*256,256,256)}for(let k=0;k<420;k++){c.fillStyle=['#FBF4E2','#1F9C93','#1C1613','#F4B32E'][k%4];const x=rnd(512),y=rnd(512),r=rnd(2,6);c.beginPath();c.moveTo(x+r,y);c.lineTo(x,y+r*rnd(.5,1));c.lineTo(x-r,y-r*.4);c.lineTo(x,y-r);c.fill()}ink(c,4);c.strokeRect(0,0,256,256);c.strokeRect(256,256,256,256)},true),
  terrazzo:()=>draw(512,512,c=>{c.fillStyle='#FBF1D8';c.fillRect(0,0,512,512);for(let k=0;k<330;k++){c.fillStyle=['#E9C9A0','#1F9C93','#D9695A','#8A7A66','#F4B32E'][k%5];const x=rnd(512),y=rnd(512),r=rnd(2,7);c.beginPath();c.moveTo(x+r,y);c.lineTo(x,y+r*rnd(.5,1));c.lineTo(x-r,y-r*.4);c.lineTo(x+r*.3,y-r);c.fill()}},true),
  torso:()=>draw(1024,512,c=>{const S='#F3BE8C',px=(x:number)=>(x/.8+.5)*512,py=(y:number)=>(1-(y-.35)/.8)*512;c.fillStyle='#FFFDF4';c.fillRect(0,0,1024,512)
    for(const o of [0,512]){const d=o?.98:.90;c.save();c.beginPath();c.rect(o,0,512,512);c.clip();c.translate(o,0);c.fillStyle=S;ink(c,6)
      c.beginPath();c.moveTo(px(-.13),-20);c.bezierCurveTo(px(-.12),py(d-.02),px(.12),py(d-.02),px(.13),-20);c.fill();c.stroke()
      for(const s of [-1,1]){c.beginPath();c.moveTo(px(s*.185),-20);c.bezierCurveTo(px(s*.19),py(.95),px(s*.22),py(.87),px(s*.42),py(.84));c.lineTo(px(s*.5),-20);c.fill();c.stroke()
        brush(c,[[px(s*.25),py(.80)],[px(s*.20),py(.76)],[px(s*.18),py(.70)]],8);brush(c,[[px(s*.31),py(.60)],[px(s*.24),py(.56)],[px(s*.17),py(.555)]],8);brush(c,[[px(s*.30),py(.53)],[px(s*.23),py(.50)]],6)}
      if(!o){for(const [x,y] of [[-.03,.955],[.02,.965],[.0,.94]])brush(c,[[px(x),py(y)],[px(x+.01),py(y-.02)]],4)}c.restore()}}),
  blouse:()=>draw(256,256,c=>{c.fillStyle='#2BA59B';c.fillRect(0,0,256,256);for(const [x,y,r,k] of [[64,64,30,0],[192,192,30,1],[196,62,17,2],[60,196,17,3]]){for(const [ox,oy] of [[0,0],[256,0],[0,256]]){c.save();c.translate(x-ox*0,y-oy*0);c.rotate(k);for(let i=0;i<5;i++){c.rotate(Math.PI*.4);c.fillStyle=r>20?'#FFF6E4':C.pink;c.beginPath();c.ellipse(0,-r*.62,r*.36,r*.5,0,0,7);c.fill();ink(c,3);c.stroke()}c.fillStyle=C.red;c.beginPath();c.arc(0,0,r*.24,0,7);c.fill();c.stroke();c.restore()}}},true),
  calendar:()=>draw(384,560,c=>{c.fillStyle='#FFFDF4';c.fillRect(0,0,384,560);c.fillStyle=C.red;c.fillRect(0,0,384,92);c.fillStyle='#FFF6E4';c.textAlign='center';c.font=FONT(900,54);c.fillText('十二月',192,66);c.fillStyle=C.red;c.font=FONT(900,250);c.fillText('22',192,330);c.fillStyle=C.ink;c.font=FONT(900,92);c.fillText('冬至',192,452);c.font=FONT(700,34);c.fillText('宜 吃湯圓　忌 加班',192,516);ink(c,8);c.strokeRect(4,4,376,552)}),
  man:()=>draw(256,256,c=>{c.fillStyle=C.red;c.fillRect(0,0,256,256);ink(c,8);c.strokeStyle=C.must;c.strokeRect(14,14,228,228);c.save();c.translate(128,128);c.rotate(-Math.PI/4);c.fillStyle=C.ink;c.textAlign='center';c.textBaseline='middle';c.font=FONT(900,150);c.fillText('滿',0,6);c.restore()}),
  sack:()=>draw(512,512,c=>{c.fillStyle='#FBF3DF';c.fillRect(0,0,512,512);c.save();c.translate(256,250);c.strokeStyle=C.red;c.lineWidth=16;c.beginPath();c.arc(0,0,170,0,7);c.stroke();c.lineWidth=5;c.beginPath();c.arc(0,0,148,0,7);c.stroke();c.fillStyle=C.red;c.textAlign='center';c.textBaseline='middle';c.font=FONT(900,118);c.fillText('糯米',0,-44);c.font=FONT(900,96);c.fillText('300克',0,66);c.restore()}),
  // 16 little faces for the rice balls
  balls:()=>draw(1024,1024,c=>{const cell=(i:number,f:()=>void)=>{c.save();c.translate((i%4)*256+128,Math.floor(i/4)*256+128);f();c.restore()};const dot=(x:number,y:number,r:number,col=C.ink)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill()};const ln=(p:number[][],w=11)=>{c.strokeStyle=C.ink;c.lineWidth=w;c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.stroke()};const arc=(x:number,y:number,r:number,a:number,b:number,w=11)=>{c.strokeStyle=C.ink;c.lineWidth=w;c.beginPath();c.arc(x,y,r,a,b);c.stroke()};const mouth=(w:number,h:number,y=34,tongue=true)=>{c.fillStyle='#B5202A';c.beginPath();c.ellipse(0,y,w,h,0,0,7);c.fill();if(tongue){c.save();c.clip();c.fillStyle='#F58BA4';c.beginPath();c.ellipse(0,y+h*.75,w*.8,h*.6,0,0,7);c.fill();c.restore()}c.strokeStyle=C.ink;c.lineWidth=9;c.beginPath();c.ellipse(0,y,w,h,0,0,7);c.stroke()};const blush=()=>{for(const s of [-1,1]){c.fillStyle='rgba(230,58,43,.42)';c.beginPath();c.ellipse(s*78,22,20,12,0,0,7);c.fill()}};const eyes=(r=14,dx=44,y=-12)=>{dot(-dx,y,r);dot(dx,y,r);dot(-dx+5,y-5,r*.32,'#fff');dot(dx+5,y-5,r*.32,'#fff')}
    cell(0,()=>{eyes();blush();arc(0,18,20,.25,Math.PI-.25)});cell(1,()=>{eyes();blush();mouth(24,20)})
    cell(2,()=>{for(const s of [-1,1]){dot(s*46,-18,30,C.ink);dot(s*46,-18,23,'#fff');dot(s*46,-18,7)}mouth(26,34,48)})
    cell(3,()=>{blush();for(const s of [-1,1])arc(s*46,-6,20,Math.PI*1.1,Math.PI*1.9);arc(-12,26,12,0,Math.PI,9);arc(12,26,12,0,Math.PI,9)})
    cell(4,()=>{for(const s of [-1,1]){ln([[s*46-16,-28],[s*46+16,4]]);ln([[s*46+16,-28],[s*46-16,4]])}ln([[-26,40],[-13,30],[0,40],[13,30],[26,40]],9)})
    cell(5,()=>{ln([[-62,-18],[-28,-18]]);ln([[62,-18],[28,-18]]);dot(-44,-8,9);dot(44,-8,9);ln([[-18,36],[18,36]],9)})
    cell(6,()=>{ln([[-66,-40],[-26,-22]],13);ln([[66,-40],[26,-22]],13);eyes(12,44,-4);mouth(30,16,40,false);c.fillStyle='#fff';c.fillRect(-24,32,48,9)})
    cell(7,()=>{for(const s of [-1,1]){ln([[s*30,-26],[s*60,-14],[s*30,-2]],12)}mouth(20,24,42)})
    cell(8,()=>{eyes(18);dot(0,36,12);dot(0,36,6,'#B5202A')})
    cell(9,()=>{for(const s of [-1,1])arc(s*46,-16,20,.15,Math.PI-.15);blush();mouth(16,12,34)})
    cell(10,()=>{eyes(14);arc(0,46,20,Math.PI*1.2,Math.PI*1.8);c.fillStyle='#4AAFC0';for(const s of [-1,1]){c.beginPath();c.ellipse(s*50,18,10,16,0,0,7);c.fill()}})
    cell(11,()=>{ln([[-62,-14],[-26,-14]],13);ln([[62,-14],[26,-14]],13);arc(16,24,16,.1,2.2,9)})}),
}
export async function buildKitchen(scene:T.Scene){
  const tx:any={};for(const k in textures)tx[k]=(textures as any)[k]()
  const [cloth,grandpa,god,street,sackM,gasM,slipM]=await Promise.all([loadImg('tex/cloth.webp',true),loadImg('tex/grandpa.webp'),loadImg('tex/kitchengod.webp'),loadImg('tex/street.webp'),loadBin('m/sack.bin'),loadBin('m/gas.bin'),loadBin('m/slipper.bin')])
  const K:any={tx,cloth,pokes:{},upd:[]};const add=(...o:T.Object3D[])=>{o.forEach(x=>scene.add(x));return o[0]}
  const poke=(n:string,o:T.Object3D)=>{o.traverse(x=>x.userData.poke=n);K.pokes[n]=o;return o}
  // room
  const wallM=mat({col:'#F7E3B4'}),tileM=mat({map:tx.tile,rep:[5,2.6,0,0]})
  const WX0=-1.62,WX1=-.46,WY0=1.12,WY1=2.12,Z=-1.2
  const wall=group(mesh(plane(1.6,2.0),wallM,-2.42,2.36,Z),mesh(plane(3.2,2.0),wallM,1.14,2.36,Z),mesh(plane(1.16,1.24),wallM,-1.04,2.74,Z));add(noCast(wall))
  const til=(x0:number,x1:number,y0:number,y1:number)=>{const g=plane(x1-x0,y1-y0),u=g.attributes.aUv as T.BufferAttribute;for(let i=0;i<4;i++)u.setXY(i,(x0+u.getX(i)*(x1-x0))*1.05,(y0+u.getY(i)*(y1-y0))*1.05);return mesh(g,tileT,(x0+x1)/2,(y0+y1)/2,Z+.004)}
  const tileT=mat({map:tx.tile});add(noCast(group(til(-3.2,WX0,0,1.36),til(WX1,2.75,0,1.36),til(WX0,WX1,0,WY0),mesh(rbox(1.62,.035,.03,.01),{col:C.teal},-2.41,1.375,Z+.01),mesh(rbox(3.2,.035,.03,.01),{col:C.teal},1.14,1.375,Z+.01))))
  const fl=plane(6.4,8);const fu=fl.attributes.aUv as T.BufferAttribute;for(let i=0;i<4;i++)fu.setXY(i,fu.getX(i)*8,fu.getY(i)*10);add(noCast(mesh(fl,{map:tx.floor,flourK:.8},0,0,2.8,-Math.PI/2)))
  const side=(x:number,r:number)=>noCast(mesh(plane(8,3.4),{col:'#EFD79F'},x,1.66,2.8,0,r));add(side(-3.2,Math.PI/2),side(2.75,-Math.PI/2))
  K.ceil=noCast(mesh(plane(6.4,8),{col:'#EAD7A8'},0,3.36,2.8,Math.PI/2));add(K.ceil)
  K.hole=noCast(group(mesh(new T.CircleGeometry(.52,11),{col:'#9FD8D2',unlit:1},0,0,0,Math.PI/2),mesh(new T.CircleGeometry(.16,24),{col:C.must,unlit:1},.18,-.004,.1,Math.PI/2)));K.hole.position.set(POT.x-.1,3.35,POT.z+.5);K.hole.visible=false;add(K.hole)
  // window, grille and the street
  add(noCast(mesh(plane(2.5,1.8),{map:street,unlit:1},-1.06,1.72,-2.0)))
  const fr=C.teal,W=WX1-WX0,H=WY1-WY0,cx=(WX0+WX1)/2,cy=(WY0+WY1)/2
  add(noCast(group(mesh(rbox(W+.12,.07,.16),{col:fr},cx,WY1+.01,Z),mesh(rbox(W+.16,.07,.24),{col:C.cream},cx,WY0-.01,Z+.04),mesh(rbox(.07,H,.16),{col:fr},WX0,cy,Z),mesh(rbox(.07,H,.16),{col:fr},WX1,cy,Z),mesh(rbox(.045,H,.08),{col:fr},cx,cy,Z))))
  const gm=mat({col:'#FFF9E8'}),gr=group();const t=(p:number[][],cl=false)=>gr.add(mesh(tube(p,.011,cl?30:20,6,cl),gm))
  for(const s of [-1,1]){const ox=cx+s*W/4;for(let k=0;k<5;k++){const a=k*Math.PI*.4+Math.PI/2,c=Math.cos(a),d=Math.sin(a);t([[ox,cy,0],[ox+c*.10-d*.05,cy+d*.10+c*.05,0],[ox+c*.18,cy+d*.18,0],[ox+c*.10+d*.05,cy+d*.10-c*.05,0]],true)}for(const v of [-1,1])t([[ox-.22,cy+v*.42,0],[ox-.10,cy+v*.30,0],[ox,cy+v*.40,0],[ox+.10,cy+v*.30,0],[ox+.22,cy+v*.42,0]]);t([[ox-.25,cy-.45,0],[ox-.25,cy+.45,0]]);t([[ox+.25,cy-.45,0],[ox+.25,cy+.45,0]])}
  t([[WX0,cy+.24,0],[cx,cy+.24,0],[WX1,cy+.24,0]]);t([[WX0,cy-.24,0],[cx,cy-.24,0],[WX1,cy-.24,0]]);gr.position.z=Z-.10;add(noCast(gr))
  // the neighbourhood loudspeaker
  const sp=group(mesh(lathe([[.03,-.16],[.05,-.12],[.055,-.02],[.09,.06],[.17,.15],[.175,.17],[.155,.165],[.07,.05],[.0,.03]],28),{col:'#C9D2CF',side:T.DoubleSide},0,0,0,Math.PI/2),mesh(cyl(.05,.05,.1),{col:C.steel2},0,0,-.2,Math.PI/2),mesh(cyl(.018,.018,2.4,10),{col:C.steel2},0,-1.25,-.1));sp.position.set(-.80,1.86,-1.62);sp.rotation.set(.08,.35,0);add(noCast(sp));K.speaker=poke('speaker',sp)
  // counter with a floral curtain
  const top=mesh(rbox(2.5,.07,.70,.03,3),{map:tx.terrazzo,env:.5,flourK:1.4},0,TY-.035,.75);add(top);K.table=top
  add(mesh(rbox(2.52,.035,.71,.015),{col:C.wood,env:.5},0,TY-.085,.755))
  const cg=new T.PlaneGeometry(2.44,.66,150,1),cp=cg.attributes.position,cu=cg.attributes.uv;for(let i=0;i<cp.count;i++){const x=cp.getX(i);cp.setZ(i,Math.sin(x*34)*.017*(cp.getY(i)<0?1.5:.8));cu.setXY(i,x*1.35+.5,cp.getY(i)*1.35+.5)}cg.computeVertexNormals();add(mesh(cg,{map:cloth,env:.5,flourK:.3},0,TY-.43,1.06))
  add(mesh(rbox(.06,.7,.60),{col:C.wood2,env:.5},-1.19,TY-.44,.75),mesh(rbox(.06,.7,.60),{col:C.wood2,env:.5},1.19,TY-.44,.75))
  // stove corner
  const st=group(mesh(rbox(1.3,.05,.72,.015),{col:C.steel},0,.86,0),mesh(rbox(1.26,.82,.68,.02),{col:'#DCE3DD'},0,.42,0),...[-.32,.32].map(x=>mesh(rbox(.56,.6,.02,.02),{col:C.teal},x,.42,.345)),...[-.09,.09].map(x=>mesh(rbox(.03,.12,.03,.01),{col:C.steel2},x,.52,.37)),
    mesh(torus(.17,.022),{col:'#2A2422'},.0,.905,-.02,Math.PI/2),mesh(cyl(.10,.13,.04),{col:'#2A2422'},0,.895,-.02),...[0,1,2,3].map(i=>mesh(rbox(.05,.03,.13,.008),{col:'#2A2422'},Math.cos(i*Math.PI/2+.78)*.2,.915,Math.sin(i*Math.PI/2+.78)*.2-.02,0,-i*Math.PI/2+.78)))
  st.position.set(POT.x,0,POT.z);add(st);K.knob=mesh(cyl(.045,.05,.035),{col:C.red},POT.x-.42,.80,POT.z+.37,Math.PI/2);add(K.knob)
  const hood=mesh(prep(new T.CylinderGeometry(.36,.80,.42,4,1)),{col:C.steel},POT.x+.02,2.24,POT.z-.32,0,Math.PI/4);hood.scale.set(1,1,.62);add(noCast(group(hood,mesh(rbox(.34,.9,.3,.02),{col:C.steel},POT.x+.02,2.86,POT.z-.5),mesh(rbox(1.16,.06,.72,.02),{col:C.red},POT.x+.02,2.02,POT.z-.32))))
  const flame=new T.InstancedMesh(prep(new T.ConeGeometry(.034,.12,8)),mat({col:'#2C8FC9',unlit:1,env:.5}),14);flame.frustumCulled=false;add(flame);K.flame=0;const fmM=new T.Matrix4()
  K.upd.push((dt:number,time:number)=>{flame.visible=K.flame>.02;if(!flame.visible)return;for(let i=0;i<14;i++){const a=i/14*6.283,k=K.flame*(.75+.35*Math.sin(time*23+i*2.4));fmM.makeScale(1+K.flame*.35,Math.max(.001,k),1+K.flame*.35);fmM.setPosition(POT.x+Math.cos(a)*(.15+.05*K.flame),.915+.055*k,POT.z-.02+Math.sin(a)*(.15+.05*K.flame));flame.setMatrixAt(i,fmM)}flame.instanceMatrix.needsUpdate=true;(flame.material as any).uniforms.uCol.value.set(K.flame>1.6?C.must:'#2C8FC9')})
  // the big pot
  const pot=group(),al=mat({col:'#D5DAD3',env:.5,side:T.DoubleSide});pot.add(mesh(lathe([[0,0],[.27,0],[.30,.03],[.30,.30],[.325,.305],[.325,.32],[.288,.32],[.285,.04],[0,.035]],44),al));for(const s of [-1,1])pot.add(mesh(tube([[s*.30,.20,-.07],[s*.37,.215,-.05],[s*.37,.215,.05],[s*.30,.20,.07]],.016),{col:C.steel2,env:.5}));pot.position.copy(POT);add(pot);K.pot=poke('pot',pot)
  // gas cylinder and hose
  const gas=group(...gasM.pieces.map((p:any)=>mesh(p.geo,{vc:true})));gas.position.set(2.42,0,-.35);add(gas);poke('gas',gas);add(mesh(tube([[2.42,.72,-.35],[2.30,.95,-.2],[2.22,.55,-.12],[2.1,.62,-.3]],.014,30),{col:C.must}))
  // prints on the wall
  const frame=(m:T.Texture,x:number,y:number,w:number,h:number,col:string,n?:string)=>{const g=group(mesh(rbox(w+.05,h+.05,.035,.01),{col}),mesh(plane(w,h),{map:m,unlit:.6},0,0,.0195));g.position.set(x,y,Z+.03);add(noCast(g));if(n)poke(n,g);return g}
  frame(god,.62,1.86,.44,.66,C.red,'god');K.grandpa=frame(grandpa,1.05,2.62,.40,.40,C.must,'grandpa');K.grandpa.position.set(-2.12,2.04,Z+.03);K.calendar=frame(tx.calendar,.98,1.80,.26,.38,C.wood2,'calendar')
  const rj=group(mesh(lathe([[0,0],[.13,0],[.165,.08],[.17,.22],[.14,.30],[.12,.31],[0,.31]],30),{col:'#8F5B36'}),mesh(cyl(.125,.13,.035),{col:C.wood},0,.325,0),mesh(plane(.17,.17),{map:tx.man},0,.17,.172,0,0,Math.PI/4));rj.position.set(.86,.0,-.95);add(rj)
  // fridge and rice cooker
  const fg=group(mesh(rbox(.66,1.42,.6,.06,3),{col:'#8CC9BE'},0,.72,0),mesh(rbox(.60,.015,.02),{col:C.ink},0,.98,.301),mesh(rbox(.03,.24,.04,.012),{col:C.steel},-.25,1.14,.32),mesh(rbox(.03,.30,.04,.012),{col:C.steel},-.25,.74,.32),mesh(cyl(.035,.035,.02),{col:C.red},.12,1.22,.31,Math.PI/2),mesh(rbox(.11,.09,.012),{col:'#FFFDF4'},.1,1.13,.31,0,0,.12),mesh(cyl(.03,.03,.02),{col:C.must},-.05,.86,.31,Math.PI/2));fg.position.set(-2.50,0,-.80);add(fg);poke('fridge',fg)
  const rc=group(mesh(lathe([[0,0],[.17,0],[.185,.02],[.185,.19],[.175,.20],[0,.20]],36),{col:'#3E9A63'}),mesh(lathe([[.19,.20],[.19,.215],[.15,.255],[.03,.275],[0,.275]],36),{col:'#E4E9E2'}),mesh(sphere(.022),{col:C.ink},0,.29,0),mesh(rbox(.06,.03,.03),{col:C.ink},0,.05,.19),...[-1,1].map(s=>mesh(rbox(.05,.02,.07),{col:C.ink},s*.2,.15,0)));rc.position.set(-2.50,1.43,-.78);add(rc);K.cooker=poke('cooker',rc)
  // things on the wall rail
  add(noCast(mesh(rbox(.95,.02,.02),{col:C.steel2},-1.0,1.03,Z+.05)));for(const [x,k] of [[-1.36,0],[-1.16,1],[-.78,2],[-.6,3]] as any){const g=group(mesh(cyl(.008,.008,.26,8),{col:C.steel2},0,-.15,0),k%2?mesh(sphere(.045,16,10),{col:C.steel},0,-.31,0):mesh(rbox(.085,.11,.012,.02),{col:C.wood},0,-.31,0));g.position.set(x,1.02,Z+.07);add(noCast(g))}
  // red stool and the striped market bag
  const stool=group(mesh(rbox(.32,.03,.32,.015),{col:C.red},0,.44,0),...[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>mesh(cyl(.022,.03,.44,10),{col:C.red},a*.135,.22,b*.135,b*.06,0,-a*.06)),...[-1,1].map(a=>mesh(rbox(.26,.03,.02),{col:C.red},0,.2,a*.14)));stool.position.set(1.72,0,.62);add(stool)
  const bagT=draw(256,256,c=>{const cs=['#2F62B5','#E63A2B','#4E9E57'];for(let i=0;i<16;i++){c.fillStyle=['#2F62B5','#2F62B5','#E63A2B','#4E9E57'][i%4];c.fillRect(i*16,0,16,256)}c.strokeStyle='rgba(255,246,228,.55)';c.lineWidth=2;for(let i=0;i<32;i++){c.beginPath();c.moveTo(0,i*8);c.lineTo(256,i*8);c.stroke()}void cs})
  const bag=group(mesh(rbox(.36,.34,.14,.03),{map:bagT},0,.17,0),...[-1,1].map(s=>mesh(tube([[-.1,.33,s*.05],[-.08,.5,s*.03],[.08,.5,s*.03],[.1,.33,s*.05]],.01),{col:C.red})));bag.position.set(1.72,.46,.62);bag.rotation.y=-.3;add(bag)
  // ring lamp on a cord
  const lamp=group(mesh(cyl(.006,.006,.75,6),{col:C.ink},0,.42,0),mesh(cyl(.09,.17,.07),{col:C.teal},0,.03,0),mesh(torus(.20,.026),{col:'#FFFFFF',unlit:1},0,-.02,0,Math.PI/2),mesh(cyl(.003,.003,.28,6),{col:C.ink},.05,-.16,0),mesh(sphere(.016,12,8),{col:C.red},.05,-.31,0));lamp.position.set(.10,2.56,.42);add(lamp);K.lamp=poke('lamp',lamp);K.lampS=new Spr(0,22,.06);K.lampT=new Spr(0,18,.06);K.upd.push((dt:number)=>{lamp.rotation.z=K.lampS.step(dt);lamp.rotation.x=K.lampT.step(dt)})
  // table dressing that stays
  const bott=(x:number,z:number,h:number,r:number,col:string,cap:string,lab:string)=>{const g=group(mesh(lathe([[0,0],[r,0],[r,h*.55],[r*.38,h*.78],[r*.36,h*.95],[0,h*.95]],22),{col,env:.5}),mesh(cyl(r*.44,r*.44,h*.09,16),{col:cap,env:.5},0,h*.97,0),mesh(cyl(r*1.02,r*1.02,h*.26,22,true),{col:lab,env:.5},0,h*.28,0));g.position.set(x,TY,z);add(g);return g}
  K.bottles=[bott(1.06,.46,.27,.038,'#5B2A1C',C.red,C.must),bott(1.165,.52,.23,.035,'#BFD9C4',C.teal,'#FFFDF4'),bott(1.09,.60,.16,.03,C.red,C.ink,'#FFFDF4')]
  const steam=group(...[0,1].map(i=>group(mesh(cyl(.17,.17,.085,32,true),{col:'#DDB36B',env:.5,side:T.DoubleSide},0,.043+i*.088,0),mesh(torus(.17,.009),{col:C.wood2,env:.5},0,.012+i*.088,0,Math.PI/2),mesh(torus(.17,.009),{col:C.wood2,env:.5},0,.078+i*.088,0,Math.PI/2))),mesh(lathe([[.178,.17],[.17,.19],[.09,.215],[0,.22]],32),{col:'#E6C27E',env:.5}),mesh(torus(.03,.009),{col:C.wood2,env:.5},0,.24,0));steam.position.set(-1.05,TY,.59);add(steam);K.steamer=poke('steamer',steam)
  // hero props, shown per chapter
  const hide=(o:T.Object3D)=>{o.visible=false;add(o);return o}
  const bowl=(r:number,h:number,col:string)=>group(mesh(lathe([[0,.012],[r*.42,.012],[r*.45,0],[r*.5,0],[r*.52,.02],[r*.86,h*.55],[r,h],[r*.965,h+.004],[r*.82,h*.56],[r*.44,.035],[0,.03]],44),{col,env:.75,side:T.DoubleSide}))
  K.bowl=hide(bowl(.27,.17,'#F9F3E1'));(K.bowl as T.Group).add(mesh(cyl(.268,.262,.02,44,true),{col:C.teal,env:.75},0,.158,0))
  K.mound=mesh(prep(new T.SphereGeometry(1,40,18,0,7,0,Math.PI/2)),{col:'#FFFDF6',env:.75,flourK:0});K.mound.visible=false;add(K.mound)
  const sk=group();for(const p of sackM.pieces){if(p.name==='sack'){const a=p.geo.attributes.position,uv=new Float32Array(a.count*2);for(let i=0;i<a.count;i++){uv[i*2]=a.getX(i)/.30+.5;uv[i*2+1]=(a.getY(i)-.22)/.30+.5}p.geo.setAttribute('aUv',new T.BufferAttribute(uv,2))}sk.add(mesh(p.geo,p.name==='sack'?{map:tx.sack,env:.9}:{vc:true,env:.9}))}
  sk.children.forEach(c=>c.position.y-=.25);K.sack=hide(sk)
  const sc=group(mesh(rbox(.34,.12,.24,.03),{col:C.red,env:.6},0,.06,0),mesh(cyl(.085,.085,.012,36),{col:'#FFFDF4',env:.6},0,.065,.122,Math.PI/2),mesh(cyl(.13,.10,.02),{col:C.steel,env:.6},0,.135,0));const nd=group(mesh(rbox(.010,.075,.006,.002),{col:C.red,env:.6},0,.03,0),mesh(sphere(.011,10,8),{col:C.ink,env:.6}));nd.position.set(0,.065,.132);sc.add(nd);K.needle=nd;K.scale=hide(sc)
  // 水瓢: a red plastic scoop. Middle of the round bowl = origin, handle along −x, pours over +x. The inside is half a ball of radius .105, so its water is always a flat disc.
  const wa=mesh(cyl(1,1,.004,36),{col:'#A9DDE2',env:.9,flourK:0});K.scoopR=.105;K.scoopWater=wa
  const la=group(mesh(lathe([[0,-.115],[.052,-.115],[.060,-.108],[.088,-.080],[.108,-.044],[.118,-.004],[.123,.004],[.119,.012],[.110,.010],[.105,0],[.0965,-.041],[.0745,-.074],[.041,-.0965],[0,-.105]],44),{col:C.red,env:.9}),mesh(tube([[-.112,-.008,0],[-.16,.006,0],[-.23,.014,0],[-.335,.014,0]],.0175,18,14),{col:C.red,env:.9}),mesh(sphere(.0175,14,10),{col:C.red,env:.9},-.335,.014,0),mesh(torus(.017,.0065,22,8),{col:C.red,env:.9},-.365,.014,0,Math.PI/2),mesh(sphere(.03,14,10),{col:C.red,env:.9},-.118,-.012,0),wa);{const id=(la.children[0] as any).material.uniforms.uId.value;la.children.forEach((m:any)=>{if(m!==wa)m.material.uniforms.uId.value=id})}K.ladleW=hide(la)
  // red food colour: a squeeze bottle with a black screw cap that ends in a nozzle (stands on y = 0; he holds it upside down by its foot)
  const dyeT=draw(512,128,c=>{c.fillStyle='#FFFDF4';c.fillRect(0,0,512,128);c.fillStyle=C.red;c.fillRect(0,0,512,14);c.fillRect(0,114,512,14);c.save();c.textAlign='center';c.textBaseline='middle';c.font=FONT(900,74);for(const x of [64,192,320,448]){c.save();c.translate(x,66);c.rotate(Math.PI);c.fillText('紅',0,0);c.restore()}c.restore()})
  const dye=group(mesh(lathe([[0,0],[.044,0],[.050,.006],[.050,.165],[.044,.186],[.022,.200],[.022,.214],[0,.214]],28),{col:C.red,env:.9}),mesh(cyl(.0512,.0512,.072,28,true),{map:dyeT,env:.9},0,.126,0));const cap=mesh(lathe([[.028,.0],[.028,.032],[.014,.048],[.007,.082],[0,.082]],18),{col:C.ink,env:.9},0,.202,0);dye.add(cap);K.dyeCap=cap;K.dye=hide(dye)
  const tray=group(mesh(cyl(.46,.44,.035,48),{col:'#E3BE79',env:.6},0,.018,0),mesh(torus(.455,.022,56),{col:C.wood,env:.6},0,.038,0,Math.PI/2));for(let i=-4;i<=4;i++){const l=Math.sqrt(.44*.44-(i*.095)**2)*2;tray.add(mesh(rbox(.008,.004,l),{col:'#B98240',env:.6},i*.095,.037,0),mesh(rbox(l,.004,.008),{col:'#B98240',env:.6},0,.038,i*.095))}K.tray=hide(tray)
  // soup ladle: bowl at the origin, a straight steel handle leaning to +x with a red grip near the top
  const ladle=group(mesh(lathe([[0,-.080],[.045,-.070],[.074,-.040],[.087,0],[.090,.005],[.085,.007],[.080,0],[.068,-.036],[.041,-.064],[0,-.072]],32),{col:C.steel,env:.9}),mesh(tube([[.083,-.004,0],[.105,.12,0],[.127,.24,0],[.170,.46,0],[.176,.485,0],[.160,.495,0],[.148,.478,0]],.0095,26,10),{col:C.steel2,env:.9}));{const h=mesh(cyl(.0195,.0185,.20,18),{col:C.red,env:.9},.1465,.335,0,0,0,-.187);ladle.add(h,mesh(sphere(.0195,14,8),{col:C.red,env:.9},.1465+.0186,.335+.0983,0),mesh(sphere(.0185,14,8),{col:C.red,env:.9},.1465-.0186,.335-.0983,0));const id=(h as any).material.uniforms.uId.value;for(const q of [3,4])(ladle.children[q] as any).material.uniforms.uId.value=id}K.ladle=hide(ladle)
  const lid=group(mesh(lathe([[.325,0],[.32,.018],[.20,.07],[.04,.095],[0,.095]],44),{col:'#DCE1DA',env:.6,side:T.DoubleSide}),mesh(sphere(.032,18,12),{col:C.red,env:.6},0,.115,0));K.lid=hide(lid)
  const sl=()=>group(...slipM.pieces.map((p:any)=>mesh(p.geo,{vc:true,env:1})));K.slipper=sl;K.slipM=slipM
  const rb=bowl(.17,.11,'#FFFDF4');for(let i=0;i<10;i++){const a=i/10*6.283;rb.add(mesh(sphere(.017,10,8),{col:i%2?C.red:C.teal,env:.8},Math.cos(a)*.143,.068,Math.sin(a)*.143))}K.rice=hide(rb)
  K.update=(dt:number,time:number)=>K.upd.forEach((f:any)=>f(dt,time))
  return K
}
