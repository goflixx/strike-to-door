let ac,beat=0,when=0,hiss,wasOn=false;
// try to start music as soon as the game opens; browsers that block this start it on the first tap
try{ac=window.ac0||new(window.AudioContext||window.webkitAudioContext)();ac.resume()}catch{}
function tone(f,d,type,vol,to,at=0){if(!ac||ac.state!=='running')return;const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();
  o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}
let grain;
function grit(d,vol,type,f,q=1,at=0,to){if(!ac||ac.state!=='running')return;if(!grain){grain=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const a=grain.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
  const t=ac.currentTime+at,n=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();n.buffer=grain;b.type=type;b.frequency.setValueAtTime(f,t);if(to)b.frequency.exponentialRampToValueAtTime(to,t+d);b.Q.value=q;
  g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(vol,t+Math.min(.008,d/4));g.gain.exponentialRampToValueAtTime(.001,t+d);n.connect(b).connect(g).connect(ac.destination);n.start(t,Math.random()*.4);n.stop(t+d)}
function footfall(t='g',p=1){const r=.85+Math.random()*.3;
  if(t==='g'){grit(.11,.5*p,'lowpass',420*r,.7);for(let i=0;i<5;i++)grit(.018,(.05+Math.random()*.1)*p,'bandpass',1400+Math.random()*2200,2,.008+Math.random()*.08)}
  else if(t==='s'){grit(.03,.3*p,'bandpass',2600*r,2);grit(.07,.4*p,'lowpass',260*r);grit(.05,.08*p,'highpass',4000,1,.015)}
  else{tone(175*r,.13,'sine',.3*p,120*r);tone(430*r,.06,'triangle',.08*p,330*r);grit(.09,.7*p,'bandpass',240*r,9);grit(.02,.2*p,'bandpass',1800,2);if(t==='x'&&Math.random()<.2)grit(.22,.25*p,'bandpass',620*r,25,.04,900*r)}}
// cartoon kid shout: a gliding buzz shaped by two vowel filters
// a short "yeah!": a buzzing voice shaped like a mouth moving from "y" to "eh" to "ah"
function yeah(p,k){if(!ac||ac.state!=='running')return;const t=ac.currentTime,o=ac.createOscillator(),wob=ac.createOscillator(),depth=ac.createGain(),g=ac.createGain();
  p*=.94+Math.random()*.12;
  o.type='sawtooth';o.frequency.setValueAtTime(p,t);o.frequency.linearRampToValueAtTime(p*1.35,t+.11);o.frequency.linearRampToValueAtTime(p,t+.32);
  wob.frequency.value=6;depth.gain.value=p*.02;wob.connect(depth).connect(o.frequency);
  g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.55,t+.04);g.gain.setValueAtTime(.55,t+.18);g.gain.exponentialRampToValueAtTime(.001,t+.33);
  for(const[a,b,c,v]of[[300,620,750,1],[2300,1800,1300,.55],[3000,2600,2600,.25]]){const f=ac.createBiquadFilter(),l=ac.createGain();f.type='bandpass';f.Q.value=8;
    f.frequency.setValueAtTime(a*k,t);f.frequency.linearRampToValueAtTime(b*k,t+.09);f.frequency.linearRampToValueAtTime(c*k,t+.32);l.gain.value=v;o.connect(f).connect(l).connect(g)}
  g.connect(ac.destination);o.start(t);wob.start(t);o.stop(t+.35);wob.stop(t+.35)}
function noise(d,vol,cut,at){if(!hiss){hiss=ac.createBuffer(1,ac.sampleRate/4,ac.sampleRate);const a=hiss.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
  const t=ac.currentTime+at,n=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();n.buffer=hiss;f.type='highpass';f.frequency.value=cut;
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+d);n.connect(f).connect(g).connect(ac.destination);n.start(t);n.stop(t+d)}
// short "haa!" when jumping: a breathy "h", then an open "ah" voice. p = pitch, k = mouth size
function ha(p,k){if(!ac||ac.state!=='running')return;const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();
  p*=.96+Math.random()*.08;
  grit(.09,.22,'bandpass',1200*k,1.2);
  o.type='sawtooth';o.frequency.setValueAtTime(p*1.05,t+.04);o.frequency.linearRampToValueAtTime(p*1.2,t+.1);o.frequency.linearRampToValueAtTime(p*.9,t+.3);
  g.gain.setValueAtTime(.001,t);g.gain.setValueAtTime(.001,t+.04);g.gain.exponentialRampToValueAtTime(.7,t+.08);g.gain.setValueAtTime(.7,t+.17);g.gain.exponentialRampToValueAtTime(.001,t+.32);
  for(const[hz,q,v]of[[800,7,1],[1200,9,.6],[2800,12,.2]]){const f=ac.createBiquadFilter(),l=ac.createGain();f.type='bandpass';f.frequency.value=hz*k;f.Q.value=q;l.gain.value=v;o.connect(f).connect(l).connect(g)}
  g.connect(ac.destination);o.start(t+.04);o.stop(t+.34)}
const FX={boy:()=>ha(150,1),girl:()=>ha(320,1.18),coin:()=>{tone(988,.08,'sine',.2);tone(1319,.25,'sine',.2,0,.08)},
  box:()=>tone(140,.15,'triangle',.3,80),button:()=>tone(440,.25,'triangle',.2,660),fall:()=>{tone(400,.35,'sine',.1,90);grit(.6,.6,'lowpass',2800,.7,.25,250);for(let i=0;i<8;i++)tone(500+Math.random()*700,.07,'sine',.07,1400,.4+Math.random()*.4)},
  win:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.35,'triangle',.2,0,i*.14))};
const sfx=n=>{if(S.sound!==false)FX[n]()};
// adventure theme: 8 bars of melody, galloping bass, arpeggio and drums
const hz=m=>440*2**((m-69)/12),ROOTS=[45,41,48,43,45,41,43,40];
const TUNE=[69,0,72,76,0,74,72,69, 65,69,72,0,77,0,76,72, 76,0,0,72,74,76,79,0, 74,0,71,0,67,71,74,0,
 81,0,79,76,0,79,81,0, 77,0,76,72,0,69,72,77, 79,0,77,74,0,71,74,79, 80,0,76,0,71,76,80,83];
setInterval(()=>{if(S.music===false||!ac||ac.state!=='running')return;
  if(when<ac.currentTime)when=ac.currentTime+.05;
  for(;when<ac.currentTime+.25;when+=.22,beat++){const i=beat%64,k=i%8,at=when-ac.currentTime,r=ROOTS[i>>3],n=TUNE[i];
    if(n){tone(hz(n),.3,'square',0.045,0,at);tone(hz(n),.42,'triangle',0.108,0,at)}
    tone(hz(r+(k%4===2?12:0)),.18,'triangle',0.198,0,at);
    if(k%2)tone(hz(r+24+[0,r===45?3:4,7,12][k>>1]),.16,'sine',0.072,0,at);
    if(k===0||k===4||k===5)tone(130,.16,'sine',0.450,45,at);
    if(k===2||k===6)noise(.14,0.162,1500,at);
    noise(.04,0.045,7000,at)}},50);
// phones only unlock audio when a tap ends (pointerup/touchend/click), not when it starts
for(const e of['pointerdown','pointerup','touchend','click','keydown'])addEventListener(e,()=>{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running')ac.resume()},true);
document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():ac.resume()});
function labels(){$('mus').textContent='🎵 Music: '+(S.music===false?'Off':'On');$('fx').textContent='🔔 Sound: '+(S.sound===false?'Off':'On')}
$('snd').onclick=()=>{$('sndbox').hidden=!$('sndbox').hidden;labels()};
$('mus').onclick=()=>{S.music=S.music===false;save();labels()};
$('fx').onclick=()=>{S.sound=S.sound===false;save();labels()};
var S=(()=>{const d={coins:0,look:{},own:[],add:0};try{return Object.assign(d,JSON.parse(localStorage.getItem('tt')))}catch{return d}})();
