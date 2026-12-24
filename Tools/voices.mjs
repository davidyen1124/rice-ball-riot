// ElevenLabs eleven_v4, Taiwan Mandarin. Paid requests happen only here; every take is cached in .local/voices/takes.
//   node Tools/voices.mjs audition            chef candidates, two lines each
//   node Tools/voices.mjs record [id …]       every line of the script (or some)
//   node Tools/voices.mjs mix                 trim, character treatment, level → public/audio/v/<id>.m4a + src/voice.json
import {homedir} from 'node:os'
import {existsSync,readFileSync,writeFileSync,mkdirSync,appendFileSync,statSync} from 'node:fs'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
const sh=promisify(execFile)
import {createHash} from 'node:crypto'
import {SCRIPT} from './lines.mjs'
const QA='.local/voices', TAKES=QA+'/takes'; mkdirSync(TAKES,{recursive:true})
const V={Sarah:'EXAVITQu4vr4xnSDxMaL',George:'JBFqnCBsd6RMkjVDRZzb',Laura:'FGY2WhTYpPnrIDTdsKH5',Charlie:'IKne3meq5aSn9XLyUdCD',
 Matilda:'XrExE9yKIg1WjnnlVkGX',Bill:'pqHfZKP75CvOlQylNhV4',Jessica:'cgSgspJ2msm6clMCkdW9',Liam:'TX3LPaxmHKxFdv7VOQHJ',Lily:'pFZP5JQG7iQjIQuC4Bku',
 Eric:'cjVigY5qzO86Huf0OWal',Will:'bIHbv24MWmeRgasZH58o',Bella:'hpp4J3VqNfWAUOO0d1Us',Brian:'nPczCjzI2devNBz1zQrb',Callum:'N2lVS1w4EtoT3dr4eOWO',
 Chris:'iP95p4xoKVk53GoZ742B',Harry:'SOYHLrjzK2X1ezoPC6cr',Roger:'CwhRBWXzGAHq8TQ4Fs17',Adam:'pNInz6obpgDQGcFmaJgB',
 // Native Taiwan-Mandarin voices from the ElevenLabs voice library (this key may use them by id; it can't search for them)
 Hardy:'FS8UtxyDrvYcNCxVaziq',KuoYu:'Z9RJEkFYQw307BCQULDR',Kevin:'BrbEfHMQu0fyclQR7lfh',TwAdam:'Jbb2XME69aMsPUvhLJX3',Neil:'auoHciLZJwKTwYUoRTYz',
 Junnan:'42bu2zNrjJXYzreZrTEu',ChihWei:'kBM4yvnp8V7xqpQOsVaF',Yu:'fQj4gJSexpu8RDE2Ii5m',XiaoBai:'YaHyfWIwVxVEIhSTnKOi',Roy:'XXxvxx0YUt8icTEFE3c6',
 Ling:'Z8Aisvg1z70p27kGvkZZ',Jane:'0Aj540a9UWvQPWdx9Zq4',Tiffy:'1AKkSX7KMPHIWuz76m0n',AnnaC:'9lHjugDhwqoxA5MhX0az',TingTing:'gU2KtIu9OZWy3KqiqNj6',Chihiro:'NIqnuIdrAT3LLSSxN05L',Yui:'kGjJqO6wdwRN9iJsoeIC'}
const CAST=JSON.parse(readFileSync('Tools/cast.json','utf8'))
const key=()=>readFileSync(homedir()+'/.config/elevenlabs/tts.key','utf8').trim()
let spent=0
async function take(name,text,stability,seed,file,tries=0){
  if(existsSync(file))return file
  const r=await fetch('https://api.elevenlabs.io/v1/text-to-speech/'+V[name]+'?output_format=mp3_44100_128',{method:'POST',
    headers:{'xi-api-key':key(),'Content-Type':'application/json'},signal:AbortSignal.timeout(120000),
    body:JSON.stringify({text,model_id:'eleven_v4',language_code:'zh',voice_settings:{stability},seed})})
  if((r.status===409||r.status===429)&&tries<6){await new Promise(f=>setTimeout(f,900*(tries+1)));return take(name,text,stability,seed,file,tries+1)}
  if(!r.ok){const t=await r.text();throw Error(r.status+' '+t.slice(0,300))}
  spent+=Number(r.headers.get('character-cost')||0)
  const b=Buffer.from(await r.arrayBuffer()); if(b.length<1000)throw Error('empty '+file)
  writeFileSync(file,b); appendFileSync(QA+'/ledger.jsonl',JSON.stringify({file,name,text,stability,seed})+'\n'); return file
}
const conf=l=>{const base=CAST[l.who],o=(CAST.lines||{})[l.id]||{};return{...base,...o}}
const fileOf=l=>{const c=conf(l);if(c.file)return c.file;const t=(c.tags||l.tags)+(c.say||l.text);return TAKES+'/'+l.id+'-'+createHash('sha256').update(c.voice+t+c.stability+c.seed).digest('hex').slice(0,8)+'.mp3'}
async function pool(jobs,n=6){let i=0;const bad=[];await Promise.all(Array.from({length:n},async()=>{while(i<jobs.length){const j=jobs[i++];try{await j()}catch(e){bad.push(e.message);console.log('✗',e.message)}}}));return bad}
const [cmd,...ids]=process.argv.slice(2)
const pick=SCRIPT.filter(l=>!ids.length||ids.includes(l.id))
if(cmd==='audition'){
  mkdirSync(QA+'/audition2',{recursive:true})
  const by=Object.fromEntries(SCRIPT.map(l=>[l.id,l])),jobs=[]
  const want={C:[['Hardy','KuoYu','Kevin','TwAdam','Neil','Junnan','ChihWei','Yu','XiaoBai'],['c1a','c2b']],G:[['Ling','Jane','Matilda'],['g4','g3']],
    L:[['Hardy','Kevin','Neil','Junnan'],['l1']],N:[['Yu','Neil','ChihWei'],['n1']],T:[['AnnaC','TingTing','Chihiro','Yui'],['t5','t11']]}
  for(const [r,[vs,ls]] of Object.entries(want))for(const v of vs)for(const l of ls)jobs.push(()=>take(v,by[l].tags+' '+by[l].text,.5,713,`${QA}/audition2/${r}-${v}-${l}.mp3`))
  await pool(jobs);console.log('credits',spent)
}
if(cmd==='record'){
  await pool(pick.map(l=>async()=>{const c=conf(l);await take(c.voice,(c.tags||l.tags)+' '+(c.say||l.text),c.stability,c.seed,fileOf(l))}))
  console.log(pick.length,'lines, credits this run',spent)
}
// try id=voice|tags|words=… several seeds each; the listener (whisper + ears) picks, the winner goes into cast.json
if(cmd==='try'){
  mkdirSync(QA+'/try',{recursive:true})
  const want=JSON.parse(readFileSync(ids[0],'utf8')),jobs=[]
  for(const w of want)for(const s of w.seeds||[11,22,33])jobs.push(()=>take(w.voice,w.tags+' '+w.say,w.stability??.5,s,`${QA}/try/${w.id}-${w.voice}-${s}.mp3`))
  await pool(jobs,8);console.log(jobs.length,'takes, credits',spent)
}
if(cmd==='files')for(const l of pick)console.log(l.id,l.who,fileOf(l),l.text)
if(cmd==='mix'){
  mkdirSync('public/audio/v',{recursive:true});const out={}
  await pool(SCRIPT.map(l=>async()=>{
    const c=conf(l),src=fileOf(l);if(!existsSync(src)){console.log('missing',l.id);return}
    const f=[`atrim=start=${c.from||0}${c.to?`:end=${c.to}`:''}`,'asetpts=N/SR/TB','silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.02','areverse','silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08','areverse','aresample=44100']
    if(c.pitch){f.push(`asetrate=${Math.round(44100*c.pitch)}`,'aresample=44100');if(c.keep)f.push(`atempo=${(c.keep/c.pitch).toFixed(3)}`)}
    // cut: the parts of the treated take to keep, in seconds (v4 likes to say short lines twice)
    if(c.cut)f.push('asetnsamples=n=64:p=0',`aselect='${c.cut.map(([a,b])=>`between(t,${a},${b})`).join('+')}'`,'asetpts=N/SR/TB','afade=t=in:d=0.006','silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.02','areverse','afade=t=in:d=0.02','silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08','areverse')
    if(c.fx)f.push(c.fx)
    const m=await sh('ffmpeg',['-nostdin','-hide_banner','-i',src,'-af',f.join(',')+',loudnorm=I=-15:TP=-1.5:LRA=11:print_format=json','-f','null','-'])
    const j=JSON.parse(m.stderr.match(/\{[^{}]*\}/g).at(-1))
    let gain=(c.db||0)+Math.min(-15-Number(j.input_i),-1.2-Number(j.input_tp)+5); if(!isFinite(gain))gain=0
    const dst=`public/audio/v/${l.id}.m4a`
    await sh('ffmpeg',['-nostdin','-v','error','-y','-i',src,'-af',f.join(',')+`,volume=${gain.toFixed(2)}dB,alimiter=limit=0.86:level=false`,'-ac','1','-ar','44100','-c:a','aac','-b:a','80k',dst])
    const dur=Number((await sh('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',dst])).stdout)
    out[l.id]={w:l.who,t:l.text,d:+dur.toFixed(2)}
  }),8)
  writeFileSync('src/voice.json',JSON.stringify(Object.fromEntries(SCRIPT.filter(l=>out[l.id]).map(l=>[l.id,out[l.id]]))).replaceAll('},','},\n'))
  console.log(Object.keys(out).length,'mixed',Object.values(out).reduce((a,b)=>a+b.d,0).toFixed(1)+'s')
}
