// Loading page, public waiting room and after-match friend request.
(()=>{
const make=(id,css)=>{const e=document.createElement('div');e.id=id;e.hidden=true;e.style.cssText=css;document.body.append(e);return e};
const el=(tag,text,fn)=>{const e=document.createElement(tag);e.textContent=text;if(fn)e.onclick=fn;return e};
const full='position:fixed;inset:0;z-index:19;flex-direction:column;align-items:center;justify-content:center;gap:12px;background:linear-gradient(#0c2555,#1d4256);color:#fff;font-family:Outfit,sans-serif;text-align:center;overflow:auto';
const load=make('loading',full),wait=make('waiting',full),card=make('frq','position:fixed;left:50%;bottom:12px;transform:translateX(-50%);z-index:18;padding:10px 16px;border-radius:16px;background:#12372a;color:#fff;border:3px solid #ffd45a;text-align:center');
const show=(e,on)=>{e.hidden=!on;e.style.display=on?(e===card?'block':'flex'):'none'};

// Play -> loading page -> maps
$('aPlay').onclick=()=>{load.replaceChildren(el('h2','Loading maps…'),document.createElement('progress'));show(load,true);setTimeout(()=>{show(load,false);openPlay()},900)};

// public waiting room
let lws;
// "Connecting…" covers the screen from the join request until the game itself opens
const join$=make('joining',full);let slow;
const unjoin=()=>{clearTimeout(slow);show(join$,false)};
function connecting(text,cancel){const note=el('p',text);clearTimeout(slow);
  join$.replaceChildren(el('h2','Connecting…'),document.createElement('progress'),mapTag(pick),note,el('button','Cancel',cancel));show(join$,true);
  slow=setTimeout(()=>note.textContent='This is taking long. Check your internet, or press Cancel.',20000)}
const leave=()=>{send({t:'exit'});room='';if(ws){ws.onclose=null;ws.close()}unjoin()};
const close=()=>{if(lws){lws.onclose=null;lws.close();lws=null}unjoin();show(wait,false)};
$('pub').onclick=()=>{
  close();immersive();
  const note=el('p','Connecting…'),list=el('div',''),ask=el('div',''),name=LEVELS[pick].name;
  list.className='btns';
  const go2=(text,fn)=>{const b=el('button',text,fn);b.className='go';return b};
  wait.replaceChildren(el('h2','Public waiting room'),mapTag(pick),note,ask,list,el('button','Cancel',close));show(wait,true);
  lws=new WebSocket(location.origin.replace('http','ws')+'/lobby?map='+pick);
  const tx=m=>lws.send(JSON.stringify(m));
  lws.onclose=()=>{unjoin();note.textContent='Connection lost. Press Cancel and try again.';list.replaceChildren();ask.replaceChildren()};
  lws.onmessage=e=>{const m=JSON.parse(e.data);
    if(m.t==='players'){note.textContent=(m.list.length?'Select a player to start the match':'No one else has selected '+name+' yet. Waiting…')+(m.region?' (server: '+m.region+')':'');
      list.replaceChildren(...m.list.map(p=>el('button',p.name,()=>{tx({t:'invite',id:p.id});connecting('Waiting for '+p.name+' to accept…',()=>{tx({t:'cancel',id:p.id});unjoin()})})))}
    else if(m.t==='invite'){const row=el('div','');row.className='btns';
      row.append(go2('Accept',()=>tx({t:'accept',id:m.id})),el('button','Decline',()=>{tx({t:'decline',id:m.id});ask.replaceChildren()}));
      row.firstChild.addEventListener('click',()=>connecting('Joining '+m.name+'…',close));
      ask.replaceChildren(el('p',m.name+' wants to play '+name+' with you'),row);ask.dataset.from=m.id}
    else if(m.t==='cancelled'){if(ask.dataset.from===m.id){ask.replaceChildren();unjoin()}}
    else if(m.t==='declined'){unjoin();note.textContent=m.name+' declined. Choose another player.'}
    else if(m.t==='match'){close();connecting('Opening the game…',leave);me=m.me;room=m.code;dress(me,S.look);dress(1-me,{});connect(m.code,true)}
    else if(m.t==='error'){close();say(m.msg)}}};
$('back').addEventListener('click',()=>{close();show(card,false)});

// joining from a chat invite
window.joinByCode=code=>{connecting('Joining your friend…',()=>{if(ws){ws.onclose=null;ws.close()}room='';unjoin()});connect(code)};

// friend request after a match
let pal=null,asked=false;
const tell=text=>{$('info').querySelector('p').textContent=text;$('info').showModal()};
const reply=ok=>{api(ok?'friend':'unfriend',{id:pal.id}).then(()=>{pal.friend=ok;send({t:'fres',ok});show(card,false)}).catch(e=>tell(e.message))};
const join=connect;
connect=function(...a){
  join(...a);const game=ws.onmessage;
  ws.onmessage=e=>{const m=JSON.parse(e.data);
    if(m.pal){if(!pal||pal.id!==m.pal.id)asked=false;pal=m.pal}
    else if(m.t==='start')pal=null;
    if(m.t==='freq'&&pal){card.replaceChildren(el('div',pal.name+' sent you a friend request'),el('button','Accept',()=>reply(true)),el('button','Decline',()=>reply(false)));show(card,true)}
    else if(m.t==='fres'&&pal){pal.friend=m.ok;tell(pal.name+(m.ok?' accepted your request.':' declined your request.'));show(card,false)}
    game(e)}};
const done=next;
next=function(n){done(n);if(solo||!pal||pal.friend||pal.state==='sent'||asked||!card.hidden)return;
  const got=pal.state==='received';
  card.replaceChildren(el('button',got?'Accept '+pal.name+"'s friend request":'Add '+pal.name+' as friend',()=>api('friend',{id:pal.id}).then(d=>{asked=true;pal.friend=d.state==='friends';send(pal.friend?{t:'fres',ok:true}:{t:'freq'});show(card,false);tell(pal.friend?'You are now friends.':'Friend request sent.')}).catch(e=>tell(e.message))));show(card,true)};
const play=go;
go=function(n){show(card,false);unjoin();play(n)};
const notice=say;
say=function(text){unjoin();notice(text)};   // errors and "friend left" must not stay hidden behind it
})();
