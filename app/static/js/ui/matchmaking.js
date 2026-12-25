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
const close=()=>{if(lws){lws.onclose=null;lws.close();lws=null}show(wait,false)};
$('pub').onclick=()=>{
  close();immersive();
  const note=el('p','Connecting…'),list=el('div',''),ask=el('div',''),name=LEVELS[pick].name;
  list.className='btns';
  const go2=(text,fn)=>{const b=el('button',text,fn);b.className='go';return b};
  wait.replaceChildren(el('h2','Public waiting room'),mapTag(pick),note,ask,list,el('button','Cancel',close));show(wait,true);
  lws=new WebSocket(location.origin.replace('http','ws')+'/lobby?map='+pick);
  const tx=m=>lws.send(JSON.stringify(m));
  lws.onclose=()=>{note.textContent='Connection lost. Press Cancel and try again.';list.replaceChildren();ask.replaceChildren()};
  lws.onmessage=e=>{const m=JSON.parse(e.data);
    if(m.t==='players'){note.textContent=(m.list.length?'Select a player to start the match':'No one else has selected '+name+' yet. Waiting…')+(m.region?' (server: '+m.region+')':'');
      list.replaceChildren(...m.list.map(p=>el('button',p.name,()=>{tx({t:'invite',id:p.id});note.textContent='Waiting for '+p.name+' to accept…'})))}
    else if(m.t==='invite'){const row=el('div','');row.className='btns';
      row.append(go2('Accept',()=>tx({t:'accept',id:m.id})),el('button','Decline',()=>{tx({t:'decline',id:m.id});ask.replaceChildren()}));
      ask.replaceChildren(el('p',m.name+' wants to play '+name+' with you'),row)}
    else if(m.t==='declined')note.textContent=m.name+' declined. Choose another player.';
    else if(m.t==='match'){close();me=m.me;room=m.code;dress(me,S.look);dress(1-me,{});connect(m.code,true)}
    else if(m.t==='error'){close();say(m.msg)}}};
$('back').addEventListener('click',()=>{close();show(card,false)});

// friend request after a match
let pal=null,asked=false;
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
next=function(n){done(n);if(solo||!pal||pal.friend||asked||!card.hidden)return;
  card.replaceChildren(el('button','Add '+pal.name+' as friend',()=>api('friend',{id:pal.id}).then(()=>{asked=true;send({t:'freq'});show(card,false);tell('Friend request sent.')}).catch(e=>tell(e.message))));show(card,true)};
const play=go;
go=function(n){show(card,false);play(n)};
})();
