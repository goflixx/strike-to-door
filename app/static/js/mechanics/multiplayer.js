function lobby(code){let e=$('lobby');if(!e){if(!code)return;e=document.createElement('div');e.id='lobby';document.body.append(e)}
  if(!code&&!e.hidden)$('prof').close();
  e.hidden=!code;if(!code)return;e.dataset.code=code;
  e.innerHTML=`<p>Room code</p><b>${code}</b><p>Waiting for your friend…</p><div class="btns"><button class="go">Copy code</button><button>Cancel</button></div><p>Tap the chat button to send the code</p><button class="lmsg" aria-label="Messages"><svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M4 3h16a2 2 0 012 2v11a2 2 0 01-2 2H10l-6 4v-4a2 2 0 01-2-2V5a2 2 0 012-2z"/></svg></button>`;
  e.querySelector('b').before(mapTag(pick));
  const [copy,cancel,msg]=e.querySelectorAll('button');msg.onclick=()=>openMessages();
  copy.onclick=()=>navigator.clipboard&&navigator.clipboard.writeText(code).then(()=>copy.textContent='Copied');
  cancel.onclick=()=>{lobby();$('back').onclick()}}
function say(text){lobby();$('menu').classList.remove('won');document.body.classList.remove('playing');$('msg').textContent=text;$('menu').hidden=false}
function go(n){lobby();$('menu').classList.remove('won');playing=false;build(n);$('sw').hidden=!solo;playing=true;document.body.classList.add('playing');$('menu').hidden=true}
function finish(n){
  if(ws&&!solo)ws.send(JSON.stringify({t:'level',n}));
  next(n)}
function next(n){sfx('win');kids.forEach(k=>k.cheer=performance.now()+2400);
  playing=false;S.coins+=5;S.add+=5;keep();const to=n%LEVELS.length;try{localStorage.setItem('adv',Math.min(Math.max(saved(),n),LEVELS.length))}catch{}pick=to;cards();sync();
  say(n<LEVELS.length?'🎉 Level complete! +5 coins':'🏆 All levels done! +5 coins');$('menu').classList.add('won');$('nextBtn').onclick=()=>{send({t:'go',n:to});go(to)}}
const saved=()=>{try{return +localStorage.getItem('adv')||0}catch{return 0}};
let room='',gone=false,view,px;const turn=[.3,-.3];
const send=m=>{if(ws&&!solo&&ws.readyState===1)ws.send(JSON.stringify(m))};
// positions go straight from phone to phone when the networks allow it, otherwise through the server
let pc=null,dc=null,posOut=0,posIn=0;
function gotPos(m){if(m.level!==level||m.d!==deaths)return;
  if(m.n){if(m.n<=posIn&&posIn-m.n<100)return;posIn=m.n}   // drop late packets
  Object.assign(F,{tx:m.x,ty:m.y,face:m.face,ride:m.ride,boat:m.boat})}
function sendPos(m){m.n=++posOut;
  if(dc&&dc.readyState==='open'){if(dc.bufferedAmount<1024)dc.send(JSON.stringify(m))}else send(m)}
function peerNew(){if(pc)pc.close();dc=null;posIn=0;
  pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]});
  pc.onicecandidate=e=>{if(e.candidate)send({t:'p2p',ice:e.candidate})};
  dc=pc.createDataChannel('pos',{negotiated:true,id:0,ordered:false,maxRetransmits:0});
  dc.onmessage=e=>gotPos(JSON.parse(e.data))}
let signals=Promise.resolve();
function peerStart(){signals=signals.then(async()=>{peerNew();await pc.setLocalDescription(await pc.createOffer());send({t:'p2p',sdp:pc.localDescription})}).catch(()=>{})}
function peerSignal(m){signals=signals.then(async()=>{
  if(m.sdp){if(m.sdp.type==='offer')peerNew();await pc.setRemoteDescription(m.sdp);
    if(m.sdp.type==='offer'){await pc.setLocalDescription(await pc.createAnswer());send({t:'p2p',sdp:pc.localDescription})}}
  else if(pc)await pc.addIceCandidate(m.ice)}).catch(()=>{})}   // on any failure the server route stays in use
function quit(){send({t:'exit'});room='';if(ws)ws.onclose=null;location.href='/'}
function connect(code,again,open){
  if(ws){ws.onclose=null;ws.close()}
  if(!again)room='';solo=false;
  ws=new WebSocket(location.origin.replace('http','ws')+'/adv');
  ws.onopen=()=>ws.send(JSON.stringify(again?{code,me}:{code,public:!!open,map:pick}));
  ws.onclose=()=>{if(room){$('hud').textContent='Reconnecting…';setTimeout(()=>connect(room,true),1500)}else say('Connection lost. Try again.')};
  ws.onmessage=e=>{const m=JSON.parse(e.data);
    if(m.t==='joined'){me=m.me;room=m.code;if(!again){dress(me,S.look);dress(1-me,{});say(me?'Joined. Starting…':open?'Looking for another player…':`Your room code: ${m.code} — send it to your friend`);if(!me&&!open)lobby(m.code)}}
    else if(m.t==='look')dress(1-me,{g:'boy',...m.look});
    else if(m.t==='start'){gone=false;if(!me)peerStart();send({t:'look',look:S.look});go(0);if(!me&&pick){send({t:'sync',level:pick});go(pick)}}
    else if(m.t==='away'){gone=true;$('hud').textContent='Friend disconnected. Waiting…'}
    else if(m.t==='back'){gone=false;if(!me)peerStart();send({t:'look',look:S.look});hud();if(!me)send({t:'sync',level,d:deaths,cp:cpi,box:crates.map(c=>[c.x,c.y,c.by])})}
    else if(m.t==='sync'){if(m.level!==level)go(m.level);else if(m.d!==undefined){const fell=m.d>deaths;deaths=m.d;cpi=Math.max(cpi,m.cp);if(fell)restart();m.box.forEach(([x,y,by],i)=>crates[i]&&Object.assign(crates[i],{x,y,by}));light();hud()}}
    else if(m.t==='die'&&m.level===level&&playing){if(m.d>deaths){deaths=m.d;cpi=Math.max(cpi,m.cp);sfx('fall');restart()}if(cpi>m.cp)send({t:'cp',level,i:cpi})}
    else if(m.t==='cp'&&m.level===level&&m.i>cpi){reached(m.i);if(sinceDeath<2)restart(false)}
    else if(m.t==='pos')gotPos(m);
    else if(m.t==='p2p')peerSignal(m);
    else if(m.t==='go')go(m.n);
    else if(m.t==='level')next(m.n);
    else if(m.t==='box'&&m.level===level&&crates[m.i])Object.assign(crates[m.i],{x:m.x,y:m.y,by:m.by});
    else if(m.t==='left'){gone=true;room='';playing=false;say('Your friend left the game.')}
    else if(m.t==='error'){ws.onclose=null;room='';playing=false;say(m.map===undefined?m.msg:otherMap(m.map))}}}
$('create').onclick=()=>connect('');$('join').onclick=()=>$('code').value.trim()?connect($('code').value.trim()):say('Type the room code.');
$('solo').onclick=()=>{room='';if(ws){ws.onclose=null;ws.close()}solo=true;gone=false;me=0;go(pick)};
const heightAt=x=>(LEVELS[level].p.find(q=>q.t==='g'&&x>=q.a&&x<=q.b)||{}).top;
