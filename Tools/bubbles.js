// Runs inside the test browser only (BUB=1 node Tools/play.mjs …, dev server): how often a balloon changes its place while it is being read,
// and what balloons, panels and buttons cover. window.__bub: {key:{max,n,t,ch,new}}
(()=>{window.__bub={};const seen=new Map(),C=window.__bub;let n=0
const put=(k,d,min,info)=>{if(d<=min)return;const s=window.__s.show,key='ch'+s.ch+' '+k,e=C[key]??={max:0,n:0};e.n++;if(d>e.max+.02){if(d>e.max*1.25+.03)e.new=1;e.max=+d.toFixed(2);e.t=+s.t.toFixed(1);e.info=info}}
const box=q=>{const e=document.querySelector(q);if(!e||e.hidden||e.closest('[hidden]'))return null;const r=e.getBoundingClientRect();return r.width&&getComputedStyle(e).opacity>.5?{x:r.x,y:r.y,w:r.width,h:r.height}:null}
const over=(a,b)=>Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y))
const tick=()=>{requestAnimationFrame(tick);if(!window.__s)return;const {st,show}=window.__s,ui=show.ui;if(!ui||document.querySelector('#card')&&!document.querySelector('#card').hidden)return
  const live=ui.list.filter(b=>!b.dead);for(const b of live){const name=b.el.textContent.replace(/\n/g,'').slice(0,14);let r=seen.get(b);if(!r)seen.set(b,r={x:b.x,y:b.y,m:0,path:0,xs:[]});const d=Math.hypot(b.x-r.x,b.y-r.y);if(d>10){r.m++;r.path+=d;const back=r.xs.some(p=>Math.hypot(p[0]-b.x,p[1]-b.y)<14);r.xs.push([r.x,r.y]);r.x=b.x;r.y=b.y;put('MOVES '+name,r.m,0,(back?'back and forth, ':'')+Math.round(r.path)+' px')}}
  if(++n%6)return;const h=show.head(),face={x:h.x-h.r*.7,y:h.y-h.r*.6,w:h.r*1.4,h:h.r*1.25},fa=face.w*face.h,faceOn=h.y>0&&h.y<st.H&&h.x>0&&h.x<st.W&&!(st.chef.fly>0)&&st.chef.obj.visible!==false
  const U={menu:box('#menu'),cap:box('#cap'),snd:box('#snd'),num:box('#num'),go:document.querySelector('#go').classList.contains('new')?null:box('#go'),chips:box('#chips')},K=Object.keys(U).filter(k=>U[k])
  for(let i=0;i<K.length;i++){const a=U[K[i]];for(let j=i+1;j<K.length;j++)put(K[i]+' × '+K[j],over(a,U[K[j]])/Math.min(a.w*a.h,U[K[j]].w*U[K[j]].h),.02);const out=1-over(a,{x:0,y:0,w:innerWidth,h:innerHeight})/(a.w*a.h);put(K[i]+' off the page',out,.02)}
  const L=live.filter(b=>b.k>.35).map(b=>({b,x:b.x,y:b.y,w:b.w,h:b.h,name:b.el.textContent.replace(/\n/g,'').slice(0,14)}))
  for(const q of L){const a=q.w*q.h;put('page edge cuts '+q.name,1-over(q,{x:0,y:0,w:innerWidth,h:innerHeight})/a,.01);for(const k of K)put(k+' over '+q.name,over(q,U[k])/a,.03);if(faceOn)put('FACE under '+q.name,over(q,face)/fa,.12);for(const o of L)if(o!==q)put('two balloons '+q.name,over(q,o)/a,.05)
    for(const c of st.cuts)if(!c.out&&c.box&&c.t>.4&&(c.who==='gran'||c.who==='chef')){const f={x:c.box.fx+c.box.w*.24,y:c.box.sy+c.box.h*.2,w:c.box.w*.52,h:c.box.h*.6};put('panel face under '+q.name,over(q,f)/(f.w*f.h),.12)}}
  for(const c of st.cuts)if(!c.out&&c.box&&c.t>.5){const r={x:c.box.fx,y:c.box.sy,w:c.box.w,h:c.box.h};if(faceOn)put('FACE under panel '+c.who,over(r,face)/fa,.12);for(const k of K)put(k+' over panel '+c.who,over(r,U[k])/(r.w*r.h),.05);put('page edge cuts panel '+c.who,1-over(r,{x:0,y:0,w:innerWidth,h:innerHeight})/(r.w*r.h),.03)}
  if(L.length||U.go)put('head off the page',faceOn?1-over({x:h.x-h.r,y:h.y-h.r*.9,w:h.r*2,h:h.r*2},{x:0,y:0,w:innerWidth,h:innerHeight})/(4*h.r*h.r):0,.12)}
requestAnimationFrame(tick)})()
