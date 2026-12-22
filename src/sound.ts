// Voices, recorded kitchen clips, synthesised cartoon effects and the music, on one AudioContext that survives iPhone tab switches.
import lines from './voice.json'
import {clamp,rnd,pick} from './kit'
type Clip=string
const KIT=['pour','scoop','boil','lid','lidup','clank1','clank2','land1','land2','water','stretch1','stretch2','snap','pop','click','page1','page2','steam','lamp','stool','squeeze','plastic','tap','plate','roar','straw','sparrow','beep']
class Sound{
  ctx:AudioContext|null=null;on=true;master!:GainNode;sfx!:GainNode;voice!:GainNode;music!:GainNode;an!:AnalyserNode;buf:Record<string,AudioBuffer>={};raw:Record<string,ArrayBuffer>={};noise!:AudioBuffer
  speaking:{id:string,who:string,end:number,src:AudioBufferSourceNode|null}|null=null;level=0;private d=new Uint8Array(256);loops:Record<string,{g:GainNode,s:AudioBufferSourceNode,v:number}>={};tune:{n:string,s:AudioBufferSourceNode,g:GainNode}|null=null;wantTune='';suspect=false;rebuilt=0;duck=1;ready:Promise<any>=Promise.resolve();started=0
  // fetch early, decode once there is a context
  preload(){const get=async(k:string,u:string)=>{try{this.raw[k]=await(await fetch(u)).arrayBuffer();if(this.ctx)await this.decode(k)}catch{}};this.ready=Promise.all([get('v/crowd','audio/v/crowd.m4a'),...KIT.map(k=>get('s/'+k,`audio/s/${k}.m4a`)),...Object.keys(lines).map(k=>get('v/'+k,`audio/v/${k}.m4a`))]);for(const m of ['bgm','end'])get('m/'+m,`audio/m/${m}.m4a`)}
  private async decode(k:string){if(this.buf[k]||!this.raw[k])return;const r=this.raw[k];delete this.raw[k];try{this.buf[k]=await this.ctx!.decodeAudioData(r);if(k==='m/'+this.wantTune)this.play(this.wantTune)}catch{}}
  build(){const AC=window.AudioContext||(window as any).webkitAudioContext;try{(navigator as any).audioSession&&((navigator as any).audioSession.type='playback')}catch{}
    const c=this.ctx=new AC({latencyHint:'interactive'});const G=(v:number,to:AudioNode)=>{const g=c.createGain();g.gain.value=v;g.connect(to);return g}
    const lim=c.createDynamicsCompressor();lim.threshold.value=-9;lim.ratio.value=12;lim.attack.value=.003;lim.release.value=.16;lim.knee.value=4;const trim=G(.78,c.destination);lim.connect(trim);this.master=G(this.on?1:0,lim);this.sfx=G(.62,this.master);this.voice=G(1.12,this.master);this.music=G(.17,this.master);this.an=c.createAnalyser();this.an.fftSize=512;this.voice.connect(this.an)
    const n=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;this.noise=n;this.loops={};this.tune=null}
  start(){if(!this.ctx){this.build();for(const k of Object.keys(this.raw))this.decode(k);this.started=performance.now()}this.ctx!.resume();}
  get running(){return this.ctx?.state==='running'}
  // effects made while the browser still holds the sound back would all go off together later: drop them
  asked=-9e9;wake(){this.asked=performance.now();this.start()}
  private get live(){return !!this.ctx&&(this.running||performance.now()-this.asked<600)}
  // everybody at once (the cover). false until the browser allows sound and the clip is there
  crowd(){const b=this.buf['v/crowd'];if(!this.running||!b)return false;this.hush();const src=this.ctx!.createBufferSource(),g=this.ctx!.createGain();g.gain.value=1.1;src.buffer=b;src.connect(g);g.connect(this.voice);src.start();this.speaking={id:'crowd',who:'C',end:performance.now()+1500,src};return true}
  // iPhone Safari may hand back a dead context after a tab switch: rebuild it inside the next tap
  returned(){this.suspect=true;this.rebuilt=0;this.mark=this.ctx?.currentTime??0;this.markT=performance.now()}
  mark=0;markT=0
  gesture(){if(!this.ctx||!this.on)return;const c=this.ctx;if(c.state!=='running')c.resume();if(this.suspect){const alive=c.state==='running'&&c.currentTime>this.mark+.02;if(!alive&&performance.now()-this.markT>150&&this.rebuilt<2){this.rebuilt++;try{c.close()}catch{}const lp=Object.entries(this.loops).filter(([,l])=>l.v>0).map(([k,l])=>[k,l.v] as [string,number]),t=this.wantTune;this.build();this.ctx!.resume();lp.forEach(([k,v])=>this.loop(k,v));this.play(t);this.mark=0;this.markT=performance.now()}else if(alive)this.suspect=false}}
  hide(h:boolean){if(!this.ctx)return;if(h)this.ctx.suspend();else{this.ctx.resume();this.returned()}}
  mute(on:boolean){this.on=on;if(on)this.start();if(this.ctx)this.master.gain.setTargetAtTime(on?1:0,this.ctx.currentTime,.03)}
  say(id:string){this.hush();const l=(lines as any)[id];if(!l)return 0;const b=this.buf['v/'+id];const d=l.d;let src:AudioBufferSourceNode|null=null;if(this.ctx&&b){src=this.ctx.createBufferSource();src.buffer=b;src.connect(this.voice);src.start()}this.speaking={id,who:l.w,end:performance.now()+d*1000,src};return d}
  // a second voice over the first (crowd lines)
  shout(id:string,v=.9,rate=1){const b=this.buf['v/'+id];if(!this.ctx||!b)return;const s=this.ctx.createBufferSource(),g=this.ctx.createGain();g.gain.value=v;s.playbackRate.value=rate;s.buffer=b;s.connect(g);g.connect(this.voice);s.start()}
  hush(){if(this.speaking?.src){try{this.speaking.src.stop()}catch{}}this.speaking=null}
  tick(){if(this.speaking&&performance.now()>this.speaking.end+60)this.speaking=null;let v=0;if(this.ctx&&this.speaking?.src){this.an.getByteTimeDomainData(this.d);for(const x of this.d){const y=(x-128)/128;v+=y*y}v=clamp(Math.sqrt(v/this.d.length)*4.2)}else if(this.speaking)v=.5+.5*Math.sin(performance.now()*.03)>.5?.6:0;this.level+=(v-this.level)*.55
    if(this.ctx){const q=this.speaking?.42:1;if(q!==this.duck){this.duck=q;this.music.gain.setTargetAtTime(.17*q,this.ctx.currentTime,.18)}}}
  play(n:string){this.wantTune=n;if(!this.ctx)return;if(this.tune?.n===n)return;const c=this.ctx,t=c.currentTime;if(this.tune){const o=this.tune;o.g.gain.setTargetAtTime(0,t,.3);o.s.stop(t+1.5);this.tune=null}const b=this.buf['m/'+n];if(!n||!b)return;const s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.loop=true;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+.6);s.connect(g);g.connect(this.music);s.start();this.tune={n,s,g}}
  clip(n:Clip,v=1,rate=1,at=0){const b=this.buf['s/'+n];if(!this.live||!b)return;const s=this.ctx!.createBufferSource(),g=this.ctx!.createGain();s.buffer=b;s.playbackRate.value=rate;g.gain.value=v;s.connect(g);g.connect(this.sfx);s.start(this.ctx!.currentTime+at);return s}
  loop(n:Clip,v:number,rate=1){const l=this.loops[n];if(!this.ctx)return;const t=this.ctx.currentTime;if(l){l.v=v;l.g.gain.setTargetAtTime(v,t,.08);l.s.playbackRate.setTargetAtTime(rate,t,.1);return}if(v<=0)return;const b=this.buf['s/'+n];if(!b)return;const s=this.ctx.createBufferSource(),g=this.ctx.createGain();s.buffer=b;s.loop=true;s.playbackRate.value=rate;g.gain.setValueAtTime(0,t);g.gain.setTargetAtTime(v,t,.08);s.connect(g);g.connect(this.sfx);s.start();this.loops[n]={g,s,v}}
  quiet(){for(const k in this.loops)this.loop(k,0)}
  // ---- synthesis
  private env(g:GainNode,t:number,a:number,p:number,d:number){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(p,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)}
  tone(f0:number,f1:number,d:number,v=.5,type:OscillatorType='sine',at=0,vib=0){const c=this.ctx;if(!c||!this.live)return;const t=c.currentTime+at,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);if(vib){const l=c.createOscillator(),k=c.createGain();l.frequency.value=vib;k.gain.value=f0*.12;l.connect(k);k.connect(o.frequency);l.start(t);l.stop(t+d+.05)}this.env(g,t,.004,v,d);o.connect(g);g.connect(this.sfx);o.start(t);o.stop(t+d+.08)}
  hiss(f0:number,f1:number,q:number,d:number,v=.5,at=0,type:BiquadFilterType='bandpass',a=.004){const c=this.ctx;if(!c||!this.live)return;const t=c.currentTime+at,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=this.noise;s.loop=true;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+a+d);this.env(g,t,a,v,d);s.connect(f);f.connect(g);g.connect(this.sfx);s.start(t,rnd(1));s.stop(t+a+d+.08)}
  boom(v=1){this.tone(150,32,.75,1.1*v,'sine');this.tone(95,28,.5,.6*v,'triangle');this.hiss(900,90,.6,.7,1.1*v,0,'lowpass');this.hiss(4200,700,.7,.16,.7*v);this.clip('land2',.8*v,.55)}
  thud(v=1){this.tone(130,45,.22,.9*v);this.hiss(500,120,.8,.13,.6*v,0,'lowpass')}
  slap(v=1){this.hiss(2300,900,.8,.07,1.2*v);this.hiss(700,260,.9,.10,.9*v);this.tone(210,80,.09,.5*v);this.clip('land1',.5*v,1.3)}
  boing(p=1,v=.5){this.tone(150*p,430*p,.42,v,'triangle',0,17);this.tone(75*p,215*p,.42,v*.5,'sine',0,17)}
  pop(p=1,v=.45){this.tone(420*p,1150*p,.07,v);this.hiss(1800,2600,2,.02,v*.4)}
  whoosh(v=.5,d=.32,f=1){this.hiss(500*f,2600*f,1.1,d*.45,v,0,'bandpass',d*.5)}
  drip(){this.tone(900,1900,.05,.4);this.tone(1500,700,.09,.25,'sine',.05)}
  ding(p=1,v=.35){for(const [m,g] of [[1,1],[2.76,.45],[5.4,.2]])this.tone(1180*p*m,1175*p*m,.9/m**.5,v*g)}
  stamp(v=.9){this.thud(v);this.hiss(3200,1200,.7,.05,.5*v)}
  gong(v=.6){for(const [m,g,d] of [[1,1,1.8],[1.48,.7,1.4],[2.09,.5,1.1],[2.72,.4,.9],[3.6,.25,.6]])this.tone(185*m,178*m,d,v*g*.5,'sine');this.hiss(2600,900,.5,.5,v*.3)}
  roll(d=.8,v=.3){for(let i=0;i<d*22;i++){this.hiss(900,500,1.2,.045,v*(.4+.6*i/(d*22)),i/22)}}
  zap(v=.4){this.tone(1900,120,.28,v,'sawtooth',0,38);this.hiss(5000,900,.8,.22,v)}
  shine(v=.22){[1,1.26,1.5,2,2.52,3].forEach((m,i)=>this.tone(880*m,880*m,1.1,v,'sine',i*.07))}
  squish(p=1,v=.5){this.clip('squeeze',v*1.4,1.1*p);this.tone(300*p,120*p,.12,v*.6,'sine',0,30)}
  slip(v=.5){this.tone(340,1500,.24,v*.5,'sine');this.whoosh(v*.6,.2,1.4)}
  sad(v=.28){[392,370,349,311].forEach((f,i)=>this.tone(f,f*(i===3?.94:.995),i===3?.8:.24,v,'sawtooth',i*.27,i===3?6:0))}
}
export const S=new Sound()
export const LINES=lines as Record<string,{w:string,t:string,d:number}>
void pick
