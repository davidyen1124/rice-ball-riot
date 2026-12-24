// Many people shouting 「湯圓大暴走！」 together: library-voice takes, trimmed, stretched to one length, spread left to right, in a small hall.
//   node Tools/voices.mjs try .local/voices/crowd.json && node Tools/crowd.mjs
import {execFile} from 'node:child_process';import {promisify} from 'node:util';import {mkdirSync,statSync} from 'node:fs'
const sh=promisify(execFile),T='.local/voices/try/crowd-',W='.local/voices/crowd';mkdirSync(W,{recursive:true})
const take=['KuoYu-11','KuoYu-22','TwAdam-11','Neil-11','Neil-22','Junnan-11','Junnan-22','ChihWei-11','ChihWei-22','Yu-11','Yu-22','Roy-11','Roy-22','Ling-11','Ling-22','Jane-11','Jane-22','Tiffy-22','TingTing-11','Yui-11','Yui-22']
// front row plain, then the same people further back at other pitches: 30-odd throats, two of them very small and round
const row=[...take.map((t,i)=>({t,p:1,g:i%7===0?0:-3})),...take.filter((_,i)=>i%2===0).map((t,i)=>({t,p:[.9,1.08,.94,1.13][i%4],g:-7})),{t:'Yui-11',p:1.45,g:-5},{t:'Tiffy-22',p:1.5,g:-7},
  // the back of the hall: other takes, later, duller
  ...['ChihWei-33','ChihWei-44','Neil-33','Neil-44','Yu-33','Yu-44','Yui-33','Yui-44','Junnan-44','KuoYu-44','Ling-44','Roy-44','Tiffy-44','TwAdam-44','Jane-44','KuoYu-33'].map((t,i)=>({t,p:[1,.96,1.05][i%3],g:-10,far:1}))]
let r=7;const rnd=()=>(r=(r*16807)%2147483647)/2147483647
const trim='silenceremove=start_periods=1:start_threshold=-34dB,areverse,silenceremove=start_periods=1:start_threshold=-34dB,areverse'
const LEN=1.28,part=[]
await Promise.all(row.map(async(v,i)=>{const a=`${W}/${i}.wav`,b=`${W}/${i}b.wav`
  await sh('ffmpeg',['-nostdin','-v','error','-y','-i',T+v.t+'.mp3','-af',`${trim},asetrate=${Math.round(44100*v.p)},aresample=44100`,'-ac','1',a])
  const d=+(await sh('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',a])).stdout
  await sh('ffmpeg',['-nostdin','-v','error','-y','-i',a,'-af',`atempo=${Math.max(.6,Math.min(1.9,d/LEN)).toFixed(4)},loudnorm=I=-18:TP=-2,aresample=44100`,'-ac','1',b]);part[i]=b}))
const f=row.map((v,i)=>{const pan=(rnd()*2-1)*.85,l=Math.cos((pan+1)*Math.PI/4).toFixed(3),R=Math.sin((pan+1)*Math.PI/4).toFixed(3),d=Math.round((v.far?70:20)+rnd()*(v.far?110:i<21?55:95));return`[${i}]volume=${v.g}dB,${v.far?'lowpass=f=3600,':''}adelay=${d},pan=stereo|c0=${l}*c0|c1=${R}*c0[v${i}]`}).join(';')
  +`;${row.map((_,i)=>`[v${i}]`).join('')}amix=inputs=${row.length}:normalize=0,apad=pad_dur=1.6,asplit[d][w];[w]highpass=f=300,lowpass=f=5200,aecho=0.7:0.6:37|61|97|149|233|331:0.5|0.42|0.34|0.28|0.2|0.13,volume=-9dB[r];[d][r]amix=inputs=2:normalize=0,acompressor=threshold=-14dB:ratio=3:attack=4:release=120,loudnorm=I=-12.5:TP=-1.2,aresample=44100,afade=t=out:st=2.1:d=0.6,atrim=0:2.7`
mkdirSync('public/audio/v',{recursive:true})
await sh('ffmpeg',['-nostdin','-v','error','-y',...part.flatMap(p=>['-i',p]),'-filter_complex',f,'-c:a','aac','-b:a','128k','public/audio/v/crowd.m4a'],{maxBuffer:1e8})
console.log(row.length,'voices',(statSync('public/audio/v/crowd.m4a').size/1024).toFixed(0)+' KB')
