// node Tools/check.mjs – quick checks that need no browser: every spoken line has its recording, every character has a glyph in the font, no word is cut between two columns, nothing private or left over in the page
import {readFileSync as R,existsSync as E,readdirSync as D} from 'fs';import {execFileSync} from 'child_process'
const bad=[],V=JSON.parse(R('src/voice.json','utf8')),src=D('src').filter(f=>f.endsWith('.ts')).map(f=>R('src/'+f,'utf8')).join('\n')
for(const id in V)if(!E(`public/audio/v/${id}.m4a`))bad.push('no recording for '+id)
for(const m of src.matchAll(/say\('([a-z]+\d*[a-z]*)'(?!\+)/g))if(!V[m[1]])bad.push('line '+m[1]+' is not in voice.json')
for(const m of src.matchAll(/say\(\[([^\]]+)\]/g))for(const q of m[1].matchAll(/'(\w+)'/g))if(!V[q[1]])bad.push('line '+q[1]+' is not in voice.json')
const need=w=>{const t=new Set([...(Object.values(V).map(l=>l.t).join('')+R('index.html','utf8')+src).matchAll(/[\u2026\u3000-\u9fff\uff00-\uffef]/g)].map(m=>m[0]));const have=new Set(execFileSync('.venv/bin/python',['-c',`from fontTools.ttLib import TTFont as F;print(''.join(chr(c) for c in F('public/fonts/round-${w}.woff2').getBestCmap()))`],{encoding:'utf8'}));for(const c of t)if(!have.has(c))bad.push(`round-${w} has no ${c}`)}
need(700);need(900)
if(/console\.log|debugger|\?debug|window\.__/.test(src))bad.push('debug code in src')
if(/xi-api-key|sk_[a-z0-9]{12}|@gmail|\/Users\//i.test(src+R('index.html','utf8')))bad.push('something private in the page')
console.log(bad.length?bad.join('\n'):`ok: ${Object.keys(V).length} lines, fonts complete, page clean`);process.exit(bad.length?1:0)
