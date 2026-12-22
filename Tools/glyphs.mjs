// The 3D sound-effect lettering: outlines of the site's own typeface → src/glyphs.json
import opentype from 'opentype.js'
import {writeFileSync,readFileSync} from 'node:fs'
const L='轟啪砰噗哈啾咚嘩咻搓逃爆紅彈黏叮滾亮老！一歲噴香鹹甜臭嘿圓開湯大暴走'
const b=readFileSync(process.argv[2]),f=opentype.parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)),out={}
for(const ch of L){const g=f.charToGlyph(ch),p=g.getPath(0,0,1000);const r=[];for(const c of p.commands){const n=v=>Math.round(v);if(c.type==='M')r.push(0,n(c.x),n(-c.y));else if(c.type==='L')r.push(1,n(c.x),n(-c.y));else if(c.type==='Q')r.push(2,n(c.x1),n(-c.y1),n(c.x),n(-c.y));else if(c.type==='C')r.push(3,n(c.x1),n(-c.y1),n(c.x2),n(-c.y2),n(c.x),n(-c.y))}out[ch]=r}
writeFileSync('src/glyphs.json',JSON.stringify(out));console.log(Object.keys(out).length,'glyphs',JSON.stringify(out).length,'bytes')
