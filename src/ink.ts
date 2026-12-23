// The printing press. The 3D scene is drawn once into two plates (flat colour + light, normal + identity) and a full-screen pass
// prints them as a 1970s comic page: brush outlines, screentone, slightly misregistered colour, manga backgrounds.
import * as T from 'three'
T.ColorManagement.enabled=false
export const PAPER=new T.Color('#F8EED6'),INK=new T.Color('#17120F')
export const LIGHT=new T.Vector3(-.46,.80,.62).normalize()

export const G={ // uniforms every material shares
  uShadow:{value:null as any},uShadowM:{value:new T.Matrix4()},uShadowOn:{value:1},uPass:{value:0},uL:{value:LIGHT},uT:{value:0},
  uFlour:{value:0},uPinkC:{value:new T.Vector3()},uPinkR:{value:0},uPinkK:{value:0},
}
const VS=/*glsl*/`
#include <common>
#include <skinning_pars_vertex>
in vec4 aCol; in vec2 aUv;
#ifdef BALL
in vec4 aBall;           // face cell, colour, flash, unused
flat out vec4 vBall; out vec3 vLoc;
#endif
uniform float uId,uIds; flat out float vId;
out vec4 vCol; out vec3 vN,vW; out vec2 vUv2;
#ifdef DOUGH
uniform vec3 uHO[3],uHD[3]; uniform float uHS[3],uT,uSoft;
vec3 dough(vec3 p){
  float w1=.5+.5*sin(p.x*17.+p.z*11.),w2=sin(p.z*23.-p.x*9.);
  p*=1.+uSoft*(.030*w1+.018*w2);
  vec3 q=p;
  for(int i=0;i<3;i++){
    float l=length(uHD[i]); if(l<1e-4)continue;
    float d=distance(p,uHO[i])/uHS[i],w=exp(-d*d*1.6); w=w*w*(3.-2.*w);
    vec3 ax=uHD[i]/l,rel=q-uHO[i],rad=rel-ax*dot(rel,ax);
    float neck=smoothstep(0.,.5,w)*smoothstep(1.02,.72,w);
    q-=rad*neck*(1.-1./(1.+l*2.6))*.92;
    q+=uHD[i]*w; q.y+=-sin(w*3.14159)*l*.10*neck;
  }
  return q;
}
#endif
void main(){
  vec3 transformed=position,objectNormal=normal;
  #ifdef DOUGH
  vec3 tn=normalize(abs(normal.y)<.9?cross(normal,vec3(0,1,0)):cross(normal,vec3(1,0,0))),bn=cross(normal,tn);
  vec3 p0=dough(position),p1=dough(position+tn*.012),p2=dough(position+bn*.012);
  transformed=p0; objectNormal=normalize(cross(p1-p0,p2-p0)); if(dot(objectNormal,normal)<-.6)objectNormal=-objectNormal;
  #endif
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <skinning_vertex>
  mat4 M=modelMatrix;
  vId=uId;
  #ifdef USE_INSTANCING
  M=modelMatrix*instanceMatrix; vId=uId+mod(float(gl_InstanceID),max(uIds,1.));
  #endif
  #ifdef BALL
  vBall=aBall; vLoc=position;
  #endif
  mat3 m=mat3(M); vec3 n=objectNormal/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]));
  vN=m*n; vec4 w=M*vec4(transformed,1.); vW=w.xyz; vCol=aCol; vUv2=aUv;
  gl_Position=projectionMatrix*viewMatrix*w;
}`
const FS=/*glsl*/`
precision highp float; precision highp int;
layout(location=0) out vec4 gA; layout(location=1) out vec4 gB;
uniform vec3 uCol,uL; uniform float uVC,uEnv,uUnlit,uShadowOn,uFlour,uFlourK,uPinkR,uPinkK,uDust,uT,uBack; uniform vec3 uPinkC,uTint; uniform float uTintK;
uniform sampler2D uShadow; uniform mat4 uShadowM; uniform int uPass;
in vec4 vCol; in vec3 vN,vW; in vec2 vUv2; flat in float vId;
#ifdef MAP
uniform sampler2D uMap; uniform vec4 uRep; uniform int uMode;
#endif
#ifdef BALL
flat in vec4 vBall; in vec3 vLoc; uniform sampler2D uFaces;
#endif
float h3(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.71)))*43758.5453);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){
  if(uPass==1){gA=vec4(1);gB=vec4(1);return;}
  vec3 N=normalize(vN); if(!gl_FrontFacing)N=-N;
  vec3 a=mix(uCol,vCol.rgb,uVC); float keep=0.;
  #ifdef MAP
  vec4 t=texture(uMap,vUv2*uRep.xy+uRep.zw);
  if(uMode==1){a=mix(a,t.rgb,vCol.a);keep=vCol.a*(1.-smoothstep(.10,.30,dot(t.rgb,vec3(.3,.6,.1))));}
  else if(uMode==2){if(t.a<.5)discard;a=t.rgb;}
  else a=t.rgb*a;
  #endif
  #ifdef BALL
  a=vBall.y>1.5?vec3(.16,.13,.12):vBall.y>.5?vec3(.965,.60,.67):vec3(1.,.985,.94);
  if(vLoc.z>0.){vec2 q=vLoc.xy*.5/.78+.5;if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){float c=vBall.x;vec4 f=texture(uFaces,(q+vec2(mod(c,4.),3.-floor(c/4.)))*.25);a=mix(a,f.rgb,f.a);keep=f.a;}}
  a=mix(a,vec3(1),vBall.z);
  #endif
  a=mix(a,uTint,uTintK*(1.-keep));
  a=mix(a,vec3(1.,.99,.965),uDust*(1.-keep*.85));
  float fl=uFlour*uFlourK*smoothstep(.55,.62,N.y*.8+vn(vW*7.)*.55+uFlour*.25-.05); a=mix(a,vec3(1.,.99,.965),fl*(1.-keep));
  if(uPinkK>0.){float r=distance(vW,uPinkC)+(vn(vW*3.)-.5)*.5;float in_=1.-smoothstep(uPinkR-.04,uPinkR,r);float l=dot(a,vec3(.35,.5,.15));
    vec3 p=mix(vec3(.62,.05,.16),vec3(.99,.42,.55),smoothstep(.05,.55,l));p=mix(p,vec3(1.,.80,.83),smoothstep(.62,1.,l));if(l<.13)p=a;
    a=mix(a,p,in_*uPinkK*(1.-keep));}
  float ndl=dot(N,uL),sh=1.;
  if(uShadowOn>.5&&ndl>-.1){vec4 s=uShadowM*vec4(vW+N*.012+uL*.006,1.);vec3 c=s.xyz*.5+.5;
    if(c.x>0.&&c.x<1.&&c.y>0.&&c.y<1.&&c.z<1.){float z=c.z-.0012,o=.5/2048.;vec2 px=vec2(o);
      sh=(step(z,texture(uShadow,c.xy+px*vec2(-1,-1)).r)+step(z,texture(uShadow,c.xy+px*vec2(1,-1)).r)+step(z,texture(uShadow,c.xy+px*vec2(-1,1)).r)+step(z,texture(uShadow,c.xy+px).r))*.25;}}
  float L=clamp(ndl*.55+.45,0.,1.); L=min(L,mix(.24,1.,sh)); L=mix(L,1.,uUnlit);
  vec3 vN2=(viewMatrix*vec4(N,0.)).xyz;
  gA=vec4(clamp(a,0.,1.),L); gB=vec4(vN2.xy*.5+.5,(vId+.5)/255.,uEnv);
}`
let nextId=2
export const newId=(n=1)=>{const i=nextId;nextId+=n;if(nextId>250)nextId=nextId%250+2;return i}
type MO={col?:string|T.Color,vc?:boolean,env?:number,id?:number,ids?:number,unlit?:number,map?:T.Texture,rep?:number[],mode?:number,ball?:boolean,dough?:boolean,side?:T.Side,flourK?:number,faces?:T.Texture,uniforms?:any}
// env: 0 = background (can be swapped for a manga pattern), .5 = furniture near the cook, 1 = actor
export function mat(o:MO={}){
  const u:any={...G,uCol:{value:new T.Color(o.col??'#ffffff')},uVC:{value:o.vc?1:0},uEnv:{value:o.env??0},uId:{value:o.id??newId()},uIds:{value:o.ids??1},uUnlit:{value:o.unlit??0},
    uFlourK:{value:o.flourK??1},uDust:{value:0},uTint:{value:new T.Color('#fff')},uTintK:{value:0},uBack:{value:0},...(o.uniforms||{})}
  const d:any={}
  if(o.map){d.MAP=1;u.uMap={value:o.map};u.uRep={value:new T.Vector4(...(o.rep??[1,1,0,0]))};u.uMode={value:o.mode??0}}
  if(o.ball){d.BALL=1;u.uFaces={value:o.faces}}
  if(o.dough){d.DOUGH=1;u.uHO={value:[0,1,2].map(()=>new T.Vector3())};u.uHD={value:[0,1,2].map(()=>new T.Vector3())};u.uHS={value:[.16,.16,.16]};u.uSoft={value:1}}
  return new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:VS,fragmentShader:FS,uniforms:u,defines:d,side:o.side??T.FrontSide})
}
const QV=/*glsl*/`out vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`
const QF=/*glsl*/`
precision highp float; precision highp int; in vec2 vUv; out vec4 o;
uniform sampler2D tA,tB,tD; uniform vec2 uRes,uOff,uFull; uniform float uPx,uNear,uFar,uT,uBoil,uBg,uFocus,uFlash,uMargin,uBot,uGrey,uLine,uDotK; uniform int uBgT; uniform vec2 uCen; uniform vec3 uPaper,uInk,uTone;
uniform vec2 uPoly[4]; uniform int uCut; uniform float uShake;
float h1(float x){return fract(sin(x*127.1)*43758.5453);}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float lin(float d){return uNear*uFar/(uFar-d*(uFar-uNear));}
vec2 rot(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(c*p.x-s*p.y,s*p.x+c*p.y);}
float dots(vec2 p,float cell,float tone,float aa){vec2 q=rot(p,.785)/cell;vec2 f=fract(q)-.5;float r=sqrt(clamp(tone,0.,1.)*.62);return smoothstep(r+aa/cell,r-aa/cell,length(f));}
// spokes: how much ink at angle a, distance d (css px)
float spokes(vec2 p,float n,float inner,float seed,float dens){
  float d=length(p),a=atan(p.y,p.x)/6.28318+.5,x=a*n,i=floor(x),f=fract(x)-.5,r=h1(i+seed*17.3),st=inner*(.75+.9*h1(i*1.7+seed*3.1));
  float w=smoothstep(st,st+inner*2.2+60.,d)*(.10+.42*r)*step(1.-dens,h1(i*2.3+seed)); float px=n/(6.28318*max(d,1.));
  return smoothstep(w+px*.7,w-px*.7,abs(f))*step(.001,w);
}
vec3 bg(int t,vec2 p){ // p in css px, centred on uCen
  float s=uBoil; vec3 ink=uInk,pap=uPaper;
  if(t==1)return mix(pap,ink,max(spokes(p,190.,230.,s,.55),spokes(p,70.,330.,s+5.,.35)));
  if(t==2){float d=length(p),a=atan(p.y,p.x);float n=74.,x=(a/6.28318+.5)*n,i=floor(x),f=abs(fract(x)-.5)*2.;float R=170.+170.*h1(i+s*3.);float e=R*(1.-f);return mix(pap,ink,smoothstep(-6.,6.,d-150.-e));}
  if(t==3){float y=p.y/7.,i=floor(y),f=abs(fract(y)-.5);float r=h1(i+s*7.);float w=.46*r*step(.45,h1(i*3.1+s));float x=p.x/uFull.x+.5*h1(i);w*=smoothstep(0.,.5,abs(fract(x*.5+h1(i*5.)+uT*(.6+r))-.5)*2.);return mix(pap,ink,smoothstep(w+.07,w-.07,f));}
  if(t==4){float x=p.x/5.,i=floor(x),f=abs(fract(x)-.5);float l=(.25+.75*h1(i+3.))*uFull.y*.9;float y=uFull.y*.5-p.y;float w=.34*smoothstep(l,l*.2,y);vec3 c=mix(vec3(.62,.68,.72),pap,smoothstep(0.,1.,y/uFull.y));return mix(c,ink,smoothstep(w+.1,w-.1,f));}
  if(t==5){float g=clamp(length(p)/(.55*uFull.y),0.,1.);vec3 c=mix(vec3(1.,.93,.90),vec3(.98,.62,.70),dots(p,11.,g*.95,1.));
    for(int k=0;k<9;k++){float K=float(k);vec2 q=p-vec2((h1(K+2.)-.5)*uFull.x*.95,(h1(K+9.)-.5)*uFull.y*.9);q=abs(q);float z=(22.+40.*h1(K+4.))*(.7+.3*sin(uT*5.+K*2.));float st=pow(q.x/z,.5)+pow(q.y/z,.5);c=mix(c,vec3(1.,.99,.95),smoothstep(1.03,.97,st));c=mix(c,ink,smoothstep(.06,.0,abs(st-1.02))*.9);}return c;}
  if(t==6){float a=atan(p.y,p.x)/6.28318+uT*.018;float x=a*20.,f=abs(fract(x)-.5);float w=length(p)*6.28318/20.;return mix(vec3(.985,.80,.32),vec3(1.,.95,.78),smoothstep(-.7/w,.7/w,f-.25));}
  if(t==7){float g=clamp(.5-p.y/uFull.y,0.,1.);return mix(vec3(.93,.28,.19),vec3(.60,.10,.10),dots(p,9.,1.-g*1.15,1.));}
  if(t==8){float g=clamp(.55+p.y/uFull.y,0.,1.);return mix(vec3(.42,.78,.74),vec3(.12,.60,.57),dots(p,10.,1.-g*1.1,1.));}
  // 9: two camps, split by a lightning bolt
  float zig=(abs(fract(p.y/170.+.25)-.5)*4.-1.)*34.+p.y*.28;float d=p.x-zig;vec3 c=d<0.?mix(vec3(.98,.70,.76),vec3(.90,.30,.42),dots(p,9.,.35,1.)):mix(vec3(.45,.80,.76),vec3(.10,.50,.50),dots(p,9.,.35,1.));
  c=mix(c,vec3(1.,.95,.6),smoothstep(16.,14.,abs(d)));return mix(c,ink,smoothstep(3.,1.5,abs(abs(d)-16.)));
}
float side(vec2 p,vec2 a,vec2 b){vec2 e=normalize(b-a);return e.x*(p.y-a.y)-e.y*(p.x-a.x);}
void main(){
  vec2 fc=vUv*uRes, css=(fc+uOff)/uPx;
  float edge=1e4;
  if(uCut==1){ edge=min(min(side(css,uPoly[0],uPoly[1]),side(css,uPoly[1],uPoly[2])),min(side(css,uPoly[2],uPoly[3]),side(css,uPoly[3],uPoly[0]))); if(edge<-5.)discard; if(edge<0.){o=vec4(uPaper,1.);return;} }
  else { vec2 q=min(css-vec2(0.,uBot),uFull-css)-uMargin; edge=min(q.x,q.y)+(vn(css*.05+uBoil)-.5)*.7; if(edge<0.){float n=.965+.035*h2(floor(css*1.3));o=vec4(uPaper*n,1.);return;} }
  vec2 tx=1./uRes, wob=(vec2(vn(css*.045+uBoil*3.1),vn(css*.045+17.+uBoil*2.3))-.5)*1.7*uPx, uv=vUv+wob*tx;
  vec4 B=texture(tB,uv); float d0=lin(texture(tD,uv).r); float env=B.a;
  float near=clamp(3.4/d0,.42,1.25); float wt=.62+.75*vn(css*.018+B.b*40.);
  float r1=uLine*uPx*near*wt*(env>.75?1.25:env>.25?1.:.8), r2=.95*uPx*near;
  float sil=0.,cre=0.,envMin=env; vec3 n0=vec3(B.rg*2.-1.,0.); n0.z=sqrt(max(0.,1.-dot(n0.xy,n0.xy)));
  for(int i=0;i<10;i++){float a=float(i)*.6283185+.31;vec2 k=vec2(cos(a),sin(a));
    vec2 u=uv+k*r1*tx;vec4 b=texture(tB,u);float d=lin(texture(tD,u).r);
    float dd=abs(d-d0)/min(d,d0); float idd=step(.0019,abs(b.b-B.b)); sil+=max(idd,smoothstep(.035,.06,dd)); envMax: envMin=max(envMin,b.a);
    u=uv+k*r2*tx;b=texture(tB,u);vec3 n=vec3(b.rg*2.-1.,0.);n.z=sqrt(max(0.,1.-dot(n.xy,n.xy)));cre+=smoothstep(.22,.42,1.-dot(n,n0))*step(abs(b.b-B.b),.0019);}
  float ink=max(smoothstep(.05,.24,sil*.1),smoothstep(.12,.38,cre*.1)*.92);
  vec4 A=texture(tA,uv+vec2(1.25,-.95)*uPx*tx*.9); vec3 c=A.rgb; float L=texture(tA,uv).a;
  float tone=clamp((.60-L)*2.3,0.,1.); vec3 shade=c*mix(vec3(.80,.60,.58),vec3(.62,.50,.55),smoothstep(.5,1.,tone))*uTone;
  float cell=(uFull.x<700.?4.4:5.6)*uDotK; float dt=dots(css,cell,tone,.75);
  c=mix(c,shade,dt); c=mix(c,shade,smoothstep(.80,.92,tone)*.75);
  // background swaps
  if(uBg>0.){float m=smoothstep(uBg*1.35-.18,uBg*1.35-.22,vn(css*.02)*.7+.3*length(css-uFull*.5)/length(uFull*.5)); float e=1.-smoothstep(.2,.3,envMin); float e2=1.-smoothstep(.2,.3,env);
    vec3 b=bg(uBgT,css-uCen); c=mix(c,b,m*e2); ink*=1.-m*e;}
  c=mix(c,uInk,ink);
  if(uFocus>0.){vec2 p=css-uCen;float n=max(spokes(p,210.,min(uFull.x,uFull.y)*.36,uBoil,.7),spokes(p,80.,min(uFull.x,uFull.y)*.42,uBoil+4.,.5));c=mix(c,uInk,n*uFocus);}
  if(uGrey>0.){float l=dot(c,vec3(.33,.5,.17));vec3 g=mix(uInk,uPaper,smoothstep(.16,.9,l));c=mix(c,g,uGrey);}
  if(uFlash>0.){float l=dot(A.rgb,vec3(.33,.5,.17))*(.4+.6*L);float k=step(.52,l);vec3 f=mix(uPaper,uInk,k);if(env<.25)f=mix(uInk,uPaper,spokes(css-uCen,150.,120.,uBoil,.8));f=mix(f,vec3(.93,.20,.14),(1.-k)*step(.75,env)*.0);f=mix(f,mix(uInk,uPaper,k),ink);c=mix(c,f,uFlash);}
  // paper
  float fib=vn(css*vec2(.9,.22))*.5+vn(css*vec2(.21,.8)+9.)*.5; c=c*mix(vec3(1),uPaper/vec3(.985,.985,.985),.72)*(.965+.05*fib)-.018*h2(css*1.7);
  c=mix(c,uInk,smoothstep(3.4,2.4,edge));
  o=vec4(c,1.);
}`.replace('envMax: ','')
export class Press{
  r:T.WebGLRenderer;gb:T.WebGLRenderTarget;cuts:T.WebGLRenderTarget[]=[];sh:T.WebGLRenderTarget;lc:T.OrthographicCamera;quad:T.Mesh;q:any;cutQ:any[]=[];W=1;H=1;px=1;tier=1;boil=0;private bt=0;dummy:T.DataTexture;qs=new T.Scene();qc=new T.OrthographicCamera(-1,1,1,-1,0,1)
  constructor(canvas:HTMLCanvasElement,public mobile:boolean){
    this.r=new T.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance',stencil:false,depth:false,preserveDrawingBuffer:false})
    this.r.outputColorSpace=T.LinearSRGBColorSpace;this.r.autoClear=false;this.r.info.autoReset=false
    this.gb=this.target(4,4)
    const S=mobile?1024:2048;this.sh=new T.WebGLRenderTarget(S,S,{minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthTexture:new T.DepthTexture(S,S,T.UnsignedIntType)})
    this.sh.depthTexture.minFilter=this.sh.depthTexture.magFilter=T.NearestFilter
    this.lc=new T.OrthographicCamera(-3.1,3.1,2.9,-1.9,.1,14);this.lc.position.copy(LIGHT).multiplyScalar(7).add(new T.Vector3(.2,.9,0));this.lc.lookAt(.2,.9,0);this.lc.layers.mask=0b111;this.lc.updateMatrixWorld()
    G.uShadowM.value.multiplyMatrices(this.lc.projectionMatrix,this.lc.matrixWorldInverse)
    this.dummy=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1);this.dummy.needsUpdate=true
    const mk=()=>new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:QV,fragmentShader:QF,depthTest:false,depthWrite:false,uniforms:{tA:{value:null},tB:{value:null},tD:{value:null},uRes:{value:new T.Vector2()},uOff:{value:new T.Vector2()},uFull:{value:new T.Vector2()},uPx:{value:1},uNear:{value:.1},uFar:{value:40},uT:{value:0},uBoil:{value:0},uBg:{value:0},uBgT:{value:1},uFocus:{value:0},uFlash:{value:0},uMargin:{value:10},uBot:{value:0},uGrey:{value:0},uLine:{value:1.75},uDotK:{value:1},uCen:{value:new T.Vector2()},uPaper:{value:PAPER},uInk:{value:INK},uTone:{value:new T.Color(1,1,1)},uPoly:{value:[0,1,2,3].map(()=>new T.Vector2())},uCut:{value:0},uShake:{value:0}}})
    this.q=mk();this.cutQ=[mk(),mk()];this.cutQ.forEach(m=>m.uniforms.uCut.value=1)
    this.quad=new T.Mesh(new T.PlaneGeometry(2,2),this.q);this.quad.frustumCulled=false;this.qs.add(this.quad)
    this.cuts=[this.target(4,4),this.target(4,4)]
  }
  target(w:number,h:number){const t=new T.WebGLRenderTarget(w,h,{count:2,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType)});t.textures[1].minFilter=t.textures[1].magFilter=T.NearestFilter;t.depthTexture.minFilter=t.depthTexture.magFilter=T.NearestFilter;return t}
  size(W:number,H:number,dpr:number){
    const cap=this.mobile?2.6e6:5.2e6;let p=Math.min(dpr,this.mobile?2:2);if(W*H*p*p>cap)p=Math.sqrt(cap/W/H);p*=this.tier
    const w=Math.round(W*p),h=Math.round(H*p);if(this.W===W&&this.H===H&&this.gb.width===w&&this.gb.height===h)return false
    this.W=W;this.H=H;this.px=w/W;this.r.setPixelRatio(1);this.r.setSize(w,h,false);this.gb.setSize(w,h);return true}
  // cut: {cam, layer, poly:[x,y css, y up ×4], bg, cen}
  render(scene:T.Scene,cam:T.PerspectiveCamera,o:any,cuts:any[],dt:number){
    const r=this.r;r.info.reset();this.bt+=dt;if(this.bt>.125){this.bt=0;this.boil=(this.boil+1)%64}
    const w=this.gb.width,h=this.gb.height
    // shadow plate
    G.uShadow.value=this.dummy;G.uPass.value=1;r.setRenderTarget(this.sh);r.setClearColor(0xffffff,1);r.clear();r.render(scene,this.lc);G.uPass.value=0;G.uShadow.value=this.sh.depthTexture
    const plate=(t:any,c:any)=>{r.setRenderTarget(t);r.setClearColor(0xf8eed6,0);r.clear();r.render(scene,c)}
    plate(this.gb,cam)
    cuts.forEach((c,i)=>{const x0=Math.max(0,Math.floor(Math.min(...c.poly.map(p=>p[0]))-6)),y0=Math.max(0,Math.floor(Math.min(...c.poly.map(p=>p[1]))-6)),x1=Math.min(this.W,Math.ceil(Math.max(...c.poly.map(p=>p[0]))+6)),y1=Math.min(this.H,Math.ceil(Math.max(...c.poly.map(p=>p[1]))+6))
      c.rect=[x0,y0,x1-x0,y1-y0];if(c.rect[2]<8||c.rect[3]<8){c.rect=null;return}
      const cw=Math.round(c.rect[2]*this.px),ch=Math.round(c.rect[3]*this.px);if(this.cuts[i].width!==cw||this.cuts[i].height!==ch)this.cuts[i].setSize(cw,ch)
      c.cam.aspect=cw/ch;c.cam.updateProjectionMatrix();plate(this.cuts[i],c.cam)})
    const put=(m:any,t:any,cam:any,off:number[],s:any)=>{const u=m.uniforms;u.tA.value=t.textures[0];u.tB.value=t.textures[1];u.tD.value=t.depthTexture;u.uRes.value.set(t.width,t.height);u.uOff.value.set(off[0],off[1]);u.uFull.value.set(this.W,this.H);u.uPx.value=this.px;u.uNear.value=cam.near;u.uFar.value=cam.far;u.uT.value=G.uT.value;u.uBoil.value=this.boil;for(const k in s){const v=(u as any)[k];if(!v)continue;if(v.value?.copy)v.value.copy(s[k]);else v.value=s[k]}this.quad.material=m;r.render(this.qs,this.qc)}
    r.setRenderTarget(null);r.setViewport(0,0,w,h);r.setClearColor(0xf8eed6,1);r.clear();put(this.q,this.gb,cam,[0,0],o)
    cuts.forEach((c,i)=>{if(!c.rect)return;const [x,y]=c.rect,ox=Math.round(x*this.px),oy=Math.round(y*this.px),t=this.cuts[i];r.setViewport(ox,oy,t.width,t.height);const m=this.cutQ[i];c.poly.forEach((p,k)=>m.uniforms.uPoly.value[k].set(p[0],p[1]));put(m,t,c.cam,[ox,oy],{uBg:1,uBgT:c.bg??1,uCen:new T.Vector2(c.rect[0]+c.rect[2]/2,c.rect[1]+c.rect[3]/2),uFocus:0,uFlash:c.flash??0})})
    r.setViewport(0,0,w,h)
  }
}
