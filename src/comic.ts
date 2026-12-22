// The last page: the panels this player caused, printed as one sheet, read from the right.
import {CH} from './ui'
import {clamp} from './kit'
const INK='#17120F',PAPER='#F8EED6'
const STEP=['糯米粉 300 克','揉到像耳垂','染紅，一滴','搓成圓球','水滾才下鍋','浮起再煮 1 分鐘','黑糖薑湯','吃一顆，老一歲','冬至快樂']
const ROW:Record<number,number[]>={1:[1],2:[1,1],3:[1,2],4:[1,2,1],5:[1,2,2],6:[2,1,2,1],7:[1,2,2,2],8:[2,1,2,1,2],9:[1,2,2,1,2,1]}
export function comic(cv:HTMLCanvasElement,shots:(HTMLCanvasElement|undefined)[]){
  const W=1200,H=1720,c=cv.getContext('2d')!;cv.width=W;cv.height=H;c.fillStyle=PAPER;c.fillRect(0,0,W,H);c.lineJoin='round'
  const list=shots.map((s,i)=>({s,i})).filter(q=>q.s) as {s:HTMLCanvasElement,i:number}[];const rows=ROW[Math.min(9,Math.max(1,list.length))]
  const M=44,top=212,bot=H-92,G=20,h=(bot-top-G*(rows.length-1))/rows.length
  // masthead
  c.save();c.beginPath();c.moveTo(M,M);c.lineTo(W-M,M);c.lineTo(W-M,top-34);c.lineTo(M,top-16);c.closePath();c.fillStyle='#E63A2B';c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke();c.clip();c.fillStyle='rgba(23,18,15,.16)';for(let y=M;y<top;y+=13)for(let x=M+((y/13)%2)*6.5;x<W;x+=13){c.beginPath();c.arc(x,y,1+3.4*clamp((x-W*.45)/(W*.6)),0,7);c.fill()}c.restore()
  c.textBaseline='alphabetic';c.textAlign='left';c.font='900 112px Round';c.lineWidth=20;c.strokeStyle=INK;c.strokeText('湯圓大暴走',M+30,M+116);c.fillStyle='#FFFBEF';c.fillText('湯圓大暴走',M+30,M+116);c.textAlign='right';c.font='900 40px Round';c.lineWidth=10;c.strokeText('冬至特別號',W-M-26,M+58);c.fillStyle='#F4B32E';c.fillText('冬至特別號',W-M-26,M+58);c.font='700 30px Round';c.lineWidth=8;c.strokeText('主廚 阿圓師',W-M-26,M+108);c.fillStyle='#FFFBEF';c.fillText('主廚 阿圓師',W-M-26,M+108)
  let k=0;rows.forEach((n,r)=>{const y0=top+r*(h+G),sl=(r%2?1:-1)*46;for(let j=0;j<n&&k<list.length;j++,k++){const {s,i}=list[k],a=n===1?[M,W-M,M,W-M]:j===0?[W/2+G/2+sl,W-M,W/2+G/2-sl,W-M]:[M,W/2-G/2+sl,M,W/2-G/2-sl]
    const x=Math.min(a[0],a[2]),w=Math.max(a[1],a[3])-x;c.save();c.beginPath();c.moveTo(a[0],y0);c.lineTo(a[1],y0);c.lineTo(a[3],y0+h);c.lineTo(a[2],y0+h);c.closePath();c.save();c.clip();const z=Math.max(w/s.width,h/s.height)*1.02,sw=w/z,sh=h/z,fx=(s as any).fx??.5,fy=(s as any).fy??.4;c.drawImage(s,clamp(fx*s.width-sw/2,0,s.width-sw),clamp(fy*s.height-sh*.42,0,s.height-sh),sw,sh,x,y0,w,h);c.restore();c.lineWidth=7;c.strokeStyle=INK;c.stroke();c.restore()
    const t=STEP[i]??CH[0][1];c.font='900 27px Round';const tw=c.measureText(t).width+26,tx=a[1]-tw-9,ty=y0+9;c.fillStyle='#FFFBEF';c.fillRect(tx,ty,tw,44);c.lineWidth=4;c.strokeRect(tx,ty,tw,44);c.fillStyle=INK;c.textAlign='left';c.fillText(t,tx+13,ty+32)}})
  const yr=[...String(new Date().getFullYear()-1911)].map(d=>'〇一二三四五六七八九'[+d]).join('');c.textAlign='left';c.fillStyle=INK;c.font='700 30px Round';c.fillText(`民國${yr}年冬至`,M,H-38);c.textAlign='right';c.fillText('完',W-M,H-38)}
