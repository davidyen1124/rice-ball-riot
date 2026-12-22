// node Tools/look.mjs out.jpg WxH[@dpr] "js" ["js" …]  – one screenshot per snippet, tiled side by side
import {chromium} from 'playwright-core';import sharp from 'sharp';import os from 'os';import fs from 'fs'
const [out,size,...js]=process.argv.slice(2);const [,w,h,d]=size.match(/(\d+)x(\d+)(?:@([\d.]+))?/)
const exe=os.homedir()+'/Library/Caches/ms-playwright/chromium_headless_shell-1259/chrome-headless-shell-mac-arm64/chrome-headless-shell'
const b=await chromium.launch({executablePath:exe,args:['--use-angle=metal','--enable-gpu','--mute-audio']});const p=await b.newPage({viewport:{width:+w,height:+h},deviceScaleFactor:+(d||1)})
p.on('console',m=>{if(['error','warning'].includes(m.type()))console.log(m.type(),m.text().slice(0,1500))});let bad;const dead=new Promise((_,r)=>bad=r);dead.catch(()=>{});p.on('pageerror',e=>{console.log('PAGEERROR',e.message.slice(0,1500));bad(e)})
await p.goto('http://localhost:5320/Tools/look.html');await Promise.race([p.waitForFunction('window.ok',null,{timeout:15000}),dead]).catch(async e=>{await b.close();process.exit(1)});const im=[]
for(const j of js){const r=await p.evaluate(j);if(r!==undefined&&r!==null)console.log(JSON.stringify(r));im.push(await p.screenshot())}
await b.close();const W=w*(d||1),H=h*(d||1),n=im.length,c=Math.min(n,Math.max(1,Math.round(Math.sqrt(n*H/W*1.6))));const R=Math.ceil(n/c);const s=Math.min(1,2200/(c*W));const tw=Math.round(W*s),th=Math.round(H*s)
const t=await Promise.all(im.map(async(x,i)=>({input:await sharp(x).resize(tw,th).toBuffer(),left:(i%c)*tw,top:Math.floor(i/c)*th})));await sharp({create:{width:c*tw,height:R*th,channels:3,background:'#888'}}).composite(t).jpeg({quality:88}).toFile(out);fs
