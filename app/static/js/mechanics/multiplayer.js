function lobby(code){let e=$('lobby');if(!e){if(!code)return;e=document.createElement('div');e.id='lobby';document.body.append(e)}
  if(!code&&!e.hidden)$('prof').close();
  e.hidden=!code;if(!code)return;e.dataset.code=code;
  e.innerHTML=`<p>Room code</p><b>${code}</b><p>Waiting for your friend…</p><div class="btns"><button class="go">Copy code</button><button>Cancel</button></div><p>Tap the chat button to send the code</p><button class="lmsg" aria-label="Messages"><svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M4 3h16a2 2 0 012 2v11a2 2 0 01-2 2H10l-6 4v-4a2 2 0 01-2-2V5a2 2 0 012-2z"/></svg></button>`;
  e.querySelector('b').before(mapTag(pick));
  const [copy,cancel,msg]=e.querySelectorAll('button');msg.onclick=()=>openMessages();
  copy.onclick=()=>navigator.clipboard&&navigator.clipboard.writeText(code).then(()=>copy.textContent='Copied');
  // back to the maps screen, not the home screen
  cancel.onclick=()=>{send({t:'exit'});room='';if(ws){ws.onclose=null;ws.close()}lobby();$('code').value='';openPlay();$('msg').textContent='Two friends, one forest. Reach the gate together.'}}
function say(text){lobby();$('menu').classList.remove('won');document.body.classList.remove('playing');$('msg').textContent=text;$('menu').hidden=false}
function go(n){lobby();$('menu').classList.remove('won');playing=false;build(n);$('sw').hidden=!solo;playing=true;document.body.classList.add('playing');$('menu').hidden=true;window.report&&report('opened map '+(n+1))}
function finish(n){
  if(ws&&!solo)ws.send(JSON.stringify({t:'level',n}));
  next(n)}
function next(n){sfx('win');kids.forEach(k=>k.cheer=performance.now()+2400);
  playing=false;S.coins+=5;S.add+=5;keep();const to=n%LEVELS.length;try{localStorage.setItem('adv',Math.min(Math.max(saved(),n),LEVELS.length))}catch{}pick=to;cards();sync();
  say(n<LEVELS.length?'🎉 Level complete! +5 coins':'🏆 All levels done! +5 coins');$('menu').classList.add('won');$('nextBtn').onclick=()=>{const start=()=>{send({t:'go',n:to});go(to)};solo&&window.TwinTrekLoad?TwinTrekLoad(start):start()}}
const saved=()=>{try{return +localStorage.getItem('adv')||0}catch{return 0}};
let room='',gone=false,view,px;const turn=[.3,-.3];
let region='',ice=[{urls:'stun:stun.l.google.com:19302'}];
const send=m=>{if(m.t==='st'){const now=performance.now();if(now-stAt<(stalled?1000:piling?400:0))return;stAt=now}   // fewer village updates on a slow link
  if(ws&&!solo&&ws.readyState===1)ws.send(JSON.stringify(m))};
// positions go straight from phone to phone when the networks allow it, otherwise through the server
let pc=null,dc=null,posOut=0,posIn=0;
// one clock for both phones (the host's), so platforms and dangers are in the same place on each
let clockOff=0,bestTrip=1e9,pinger=0;
const shared=()=>Date.now()+(solo?0:clockOff);
function clockStart(){clearInterval(pinger);bestTrip=1e9;const ping=()=>{if(!solo&&me===1)send({t:'clock',a:Date.now()})};
  for(let i=0;i<5;i++)setTimeout(ping,i*300);pinger=setInterval(ping,2000)}
function clockMsg(m){if(!me)return send({t:'clock',a:m.a,b:Date.now()});
  if(m.b===undefined)return;const now=Date.now(),trip=now-m.a;
  if(trip<=bestTrip*1.2){bestTrip=Math.min(bestTrip,trip);clockOff=m.b-(m.a+now)/2}}
// send my movement often, and at once when I start, stop, turn or jump. Each message also tells the friend
// the last one of theirs that arrived, so a slow connection is noticed before messages pile up in a line
let sentKey='',ackd=0,rtt=0,best=1e9,bestAt=0,piling=false,stalled=false,peerGap=50,stAt=0;const sentAt=[];
function shareMe(ms){const q=P.on&&!P.on.pad?P.on:null,i=q?plats.indexOf(q):-1,key=(keys.r-keys.l)+'|'+!P.on;   // the net sags, so send the true height on it
  // how long the oldest unanswered message has waited. Longer than usual means messages are lining up,
  // so send less; much longer means the line is stuck, so only test it twice a second until it clears.
  // The friend's own sending gap is part of the wait, and before the first answer 0.6 s is assumed
  const out=posOut-ackd,waiting=out<=0?0:out<256?performance.now()-sentAt[(ackd+1)%256]:1e9;
  const usual=(best<1e9?best:600)+peerGap+250;piling=waiting>usual;stalled=waiting>usual+400;
  const gap=stalled?500:piling?200:dc&&dc.readyState==='open'?33:50;
  if((ms-sent<gap&&(piling||key===sentKey))||ws.readyState!==1||ws.bufferedAmount>=1024)return;sent=ms;sentKey=key;
  // on a platform, send the place on that platform, so riding it looks exact
  sendPos({t:'pos',s:Math.round(net),level,d:deaths,at:shared(),ack:posIn,g:gap,p:i,x:i<0?P.x:P.x-q.off,y:i<0?P.y:P.y-q.top,vx:P.vx||0,vy:P.on?0:P.vy,air:P.on?0:1,face:P.face});sentAt[posOut%256]=performance.now()}
function gotPos(m){peerGap=m.g||50;friendNet=m.s||0;if(m.ack>ackd){ackd=m.ack;if(ackd<=posOut&&posOut-ackd<256){const now=performance.now();rtt=now-sentAt[ackd%256];
    best=Math.min(best+(now-bestAt)*.005,rtt);bestAt=now}}   // the usual delay slowly follows a network change
  if(m.level!==level||m.d!==deaths)return;
  if(m.n){if(m.n<=posIn&&posIn-m.n<100)return;posIn=m.n}   // drop late packets
  m.lead=Math.max(0,Math.min(.15,(shared()-m.at)/1000));m.got=performance.now();F.net=m;F.face=m.face}
// each phone's own delay to the server, so a slow phone can be told apart from a slow friend
let net=0,friendNet=0,hbs=[],slowSince=0,renewed=-1e9;
function heartbeat(){if(solo||!room||!ws||ws.readyState!==1||document.hidden){hbs=[];slowSince=0;return}
  const now=performance.now(),late=hbs.length?now-hbs[0]:0;
  // a connection can get stuck with old data queued in it. A fresh one starts empty
  if(Math.max(net,late)>2500&&!gone){slowSince=slowSince||now;
    if(now-slowSince>=4000&&now-renewed>20000){renewed=now;slowSince=0;hbs=[];net=0;connect(room,true);return}}
  else slowSince=0;
  if(hbs.length<30)hbs.push(now);ws.send(JSON.stringify({t:'hb',a:now,ms:Math.round(net)}))}
setInterval(heartbeat,1000);
// a small reading of frame rate and delay, to see what each phone is really getting
const meter=document.createElement('div');meter.style.cssText='position:fixed;left:50%;bottom:4px;transform:translateX(-50%);z-index:5;font:600 11px sans-serif;color:#fff;background:#0008;padding:2px 8px;border-radius:8px;pointer-events:none;white-space:nowrap';document.body.append(meter);
let shown=0,counted=0;
function meterTick(ms){meter.hidden=!playing;shown++;if(ms-counted<1000)return;
  meter.textContent=Math.round(shown*1000/(ms-counted))+' fps'+(solo?'':' · ping '+(rtt?Math.round(rtt)+' ms':'…')+(dc&&dc.readyState==='open'&&ms-dcGot<1000?' · direct':' · server')+' · server: '+(region||location.hostname.split('.').slice(-2).join('.'))+' · you '+Math.round(Math.max(net,hbs.length?performance.now()-hbs[0]:0))+' · friend '+friendNet);shown=0;counted=ms}
// where the friend is NOW: the last report carried forward by its age, then eased into
function follow(dt){const m=F.net;if(!m)return;
  const since=(performance.now()-m.got)/1000,most=(m.g||50)/1000+.2,a=m.lead+Math.min(since,most),moving=since<most&&!gone,q=plats[m.p];
  const x=m.x+(q?q.off:0)+m.vx*a,from=m.y+(q?q.top:0);let y=q&&q.wave&&!m.air?surf(q,x):from,vy=0;
  if(m.air){y+=m.vy*a-11*a*a;vy=m.vy-22*a;
    if(vy<0)for(const s of plats)if(s.solid&&s.top<=from+.05&&s.top>y&&x>s.a+s.off-.25&&x<s.b+s.off+.25){y=s.top;vy=0}}
  const held=F.held>performance.now(),k=1-Math.exp(-dt*18);if(m.air&&!F.air&&m.vy>2&&!gone){sfx(kids[1-me].girl?'girl':'boy',kids[1-me].snd||'');kids[1-me].squash=-.8}F.air=!!m.air&&!gone;F.tx=held?F.x:x;F.ty=y;
  if(Math.abs(x-F.x)>3||Math.abs(y-F.y)>3){F.x=F.tx=x;F.y=y;return}   // too far to glide
  if(moving){if(!held)F.x+=m.vx*dt;F.y+=vy*dt}
  if(!held)F.x+=(x-F.x)*k;F.y+=(y-F.y)*k}
let dcGot=0;
function sendPos(m){m.n=++posOut;const open=dc&&dc.readyState==='open';
  if(open&&dc.bufferedAmount<1024)dc.send(JSON.stringify(m));
  if(!open||performance.now()-dcGot>1000)send(m)}   // direct path missing or gone quiet: use the server
function peerNew(){if(pc)pc.close();dc=null;posIn=0;
  pc=new RTCPeerConnection({iceServers:ice});
  pc.onicecandidate=e=>{if(e.candidate)send({t:'p2p',ice:e.candidate})};
  dc=pc.createDataChannel('pos',{negotiated:true,id:0,ordered:false,maxRetransmits:0});
  dc.onmessage=e=>{dcGot=performance.now();gotPos(JSON.parse(e.data))}}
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
    if(m.t==='joined'){me=m.me;room=m.code;region=m.region||'';if(m.ice)ice=m.ice;if(!again){dress(me,S.look);dress(1-me,{});say(me?'Joined. Starting…':open?'Looking for another player…':`Your room code: ${m.code} — send it to your friend`);if(!me&&!open)lobby(m.code);if(me&&m.away)awaitFriend()}}
    else if(m.t==='look')dress(1-me,{g:'boy',...m.look});
    else if(m.t==='start'||(m.t==='back'&&$('lobby')&&!$('lobby').hidden)){gone=false;if(!me)peerStart();send({t:'look',look:S.look});clockStart();const n=pick||0;if(!me&&n)send({t:'sync',level:n});go(n)}
    else if(m.t==='away'){gone=true;$('hud').textContent='Friend disconnected. Waiting…'}
    else if(m.t==='back'){gone=false;if(!me)peerStart();clockStart();send({t:'look',look:S.look});hud();if(!me)send({t:'sync',level,d:deaths,cp:cpi,box:crates.map(c=>[c.x,c.y,c.by])})}
    else if(m.t==='sync'){if(m.level!==level)go(m.level);else if(m.d!==undefined){const fell=m.d>deaths;deaths=m.d;cpi=Math.max(cpi,m.cp);if(fell)restart();m.box.forEach(([x,y,by],i)=>crates[i]&&Object.assign(crates[i],{x,y,by}));light();hud()}}
    else if(m.t==='die'&&m.level===level&&playing){if(m.d>deaths){deaths=m.d;cpi=Math.max(cpi,m.cp);sfx('fall');restart()}if(cpi>m.cp)send({t:'cp',level,i:cpi})}
    else if(m.t==='cp'&&m.level===level&&m.i>cpi){reached(m.i);if(sinceDeath<2)restart(false)}
    else if(m.t==='pos')gotPos(m);
    else if(m.t==='pull')window.leverPulled?.(m);
    else if(m.t==='hb'){net=performance.now()-m.a;hbs=hbs.filter(t=>t>m.a)}
    else if(m.t==='clock')clockMsg(m);
    else if(m.t==='p2p')peerSignal(m);
    else if(m.t==='go')go(m.n);
    else if(m.t==='level')next(m.n);
    else if(m.t==='box'&&m.level===level&&crates[m.i])Object.assign(crates[m.i],{x:m.x,y:m.y,by:m.by});
    else if(m.t==='left'){gone=true;room='';playing=false;say('Your friend left the game.')}
    else if(m.t==='error'){ws.onclose=null;room='';playing=false;say(m.map===undefined?m.msg:otherMap(m.map));
      if(m.closed){$('info').querySelector('p').textContent=m.msg;$('info').showModal()}}}}
$('create').onclick=()=>connect('');$('join').onclick=()=>$('code').value.trim()?connect($('code').value.trim()):say('Type the room code.');
$('solo').onclick=()=>{room='';if(ws){ws.onclose=null;ws.close()}solo=true;gone=false;me=0;go(pick)};
const heightAt=x=>(LEVELS[level].p.find(q=>q.t==='g'&&x>=q.a&&x<=q.b)||{}).top;
