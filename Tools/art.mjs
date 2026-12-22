// art/raw → public/tex. Faces: skin normalised to one flat colour and faded to it at the border, so the projection never shows a seam.
import sharp from 'sharp'
import {readdirSync,mkdirSync} from 'node:fs'
mkdirSync('public/tex',{recursive:true})
const SK={chef:[0xF3,0xBE,0x8C],gran:[0xF0,0xC3,0x9B]}
await Promise.all([
  ...readdirSync('art/raw').filter(f=>/^(chef|gran)-/.test(f)).map(async f=>{
    const N=768,who=f.slice(0,4),S=SK[who];const {data:d}=await sharp('art/raw/'+f).removeAlpha().resize(N,N).raw().toBuffer({resolveWithObject:true})
    // the paper skin = the most common colour
    const h=new Map();for(let i=0;i<d.length;i+=3*7){const k=(d[i]>>3)<<10|(d[i+1]>>3)<<5|d[i+2]>>3;h.set(k,(h.get(k)||0)+1)}
    const top=[...h].sort((a,b)=>b[1]-a[1])[0][0],c=[(top>>10)*8+4,(top>>5&31)*8+4,(top&31)*8+4]
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(y*N+x)*3,dr=d[i]-c[0],dg=d[i+1]-c[1],db=d[i+2]-c[2],dist=Math.sqrt(dr*dr+dg*dg+db*db)
      const e=Math.min(x,y,N-1-x,N-1-y)/N,b=Math.min(1,Math.max(0,(e-.012)/.03)),k=Math.min(1,Math.max(0,(dist-16)/26))*b
      for(let q=0;q<3;q++)d[i+q]=Math.round(S[q]+(d[i+q]-S[q])*k)}
    await sharp(d,{raw:{width:N,height:N,channels:3}}).webp({quality:88}).toFile('public/tex/'+f.replace('png','webp'))}),
  sharp('art/raw/cloth.png').resize(768,768).webp({quality:84}).toFile('public/tex/cloth.webp'),
  sharp('art/raw/grandpa.png').resize(512,512).webp({quality:86}).toFile('public/tex/grandpa.webp'),
  sharp('art/raw/kitchengod.png').resize(512,768).webp({quality:84}).toFile('public/tex/kitchengod.webp'),
  sharp('art/raw/street.png').metadata().then(m=>sharp('art/raw/street.png').extract({left:Math.round(m.width*.185),top:0,width:Math.round(m.width*.765),height:Math.round(m.height*.83)}).resize(1024,740,{fit:'cover'}).webp({quality:82}).toFile('public/tex/street.webp')),
])
