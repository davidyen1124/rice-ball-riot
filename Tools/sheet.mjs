// node Tools/sheet.mjs out.jpg height cols a.png b.png …
import sharp from 'sharp'
const [out,h,cols,...f]=process.argv.slice(2),H=+h
const t=await Promise.all(f.map(x=>sharp(x).resize({height:H}).flatten({background:'#fff'}).toBuffer({resolveWithObject:true})))
let x=0,y=0,W=0;const c=[];t.forEach((b,i)=>{if(i&&i%+cols===0){x=0;y+=H+6}c.push({input:b.data,left:x,top:y});x+=b.info.width+6;W=Math.max(W,x)})
await sharp({create:{width:W,height:y+H,channels:3,background:'#fff'}}).composite(c).jpeg({quality:84}).toFile(out)
