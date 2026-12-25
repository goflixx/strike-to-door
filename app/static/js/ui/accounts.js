let user=null,uid=null,utag=null,syncing=false;
const wipe=()=>{try{localStorage.removeItem('tt');localStorage.removeItem('adv')}catch{}};
function askDelete(){$('delpw').value=$('delmsg').textContent='';$('del').showModal()}
$('delno').onclick=()=>$('del').close();
$('delyes').onclick=async()=>{const b=$('delyes');b.disabled=true;
  try{const r=await fetch('/api/delete',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({password:$('delpw').value})});
    if(!r.ok)throw Error((await r.json().catch(()=>({}))).detail||'Could not delete. Try again.');
    user=null;wipe();location.reload()}
  catch(e){$('delmsg').textContent=e.message;b.disabled=false}};
// account progress lives on the server; this device keeps a copy plus unsent changes
async function sync(){if(!user||syncing)return;syncing=true;let again=false;
  const first=!S.who,add=S.add,look=S.newLook||(first&&Object.keys(S.look).length)?S.look:null;S.newLook=0;
  try{const r=await fetch('/api/sync',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({first,coins:S.coins,add,level:saved(),own:S.own,look})});
    if(!r.ok)throw 0;const d=await r.json();
    S.who=uid;S.add-=add;S.coins=Math.max(0,d.coins+S.add);S.own=[...new Set([...d.own,...S.own])];
    if(d.look&&!S.newLook&&JSON.stringify(d.look)!==JSON.stringify(S.look)){S.look=d.look;if(!playing)dress(0,S.look)}
    if(d.level>saved()){try{localStorage.setItem('adv',d.level)}catch{}if(!playing)pick=null}
    cards();keep();again=!!(S.add||S.newLook||saved()>d.level)
  }catch{if(look)S.newLook=1}
  syncing=false;if(again)sync()}
fetch('/api/me?who='+encodeURIComponent(S.who||'')).then(r=>r.json()).then(d=>{if(d.gone){wipe();return location.reload()}user=d.name;uid=d.id;utag=d.tag;if(!user)return;
  inbox();
  if(S.who&&S.who!==uid){Object.assign(S,{coins:0,own:[],look:{},add:0,newLook:0,who:''});try{localStorage.removeItem('adv')}catch{}pick=null;keep();cards();dress(0,S.look)}
  sync()}).catch(()=>{});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});
setInterval(()=>{if(!playing&&!document.hidden)sync()},15000);
async function signInOut(){if(!user)return location.href='/login';await sync();await fetch('/api/logout',{method:'POST'});
  if(S.who&&!S.add)try{localStorage.removeItem('tt');localStorage.removeItem('adv')}catch{}location.reload()}
// Chrome tab: first tap hides the address bar; Install appears when Chrome allows it
addEventListener('pointerup',()=>{if(matchMedia('(pointer:coarse)').matches&&!document.fullscreenElement&&!matchMedia('(display-mode: fullscreen),(display-mode: standalone)').matches)immersive()});
// the installed app may turn to landscape by itself, without a tap
const landscape=()=>screen.orientation?.lock?.('landscape').catch(()=>{});
landscape();document.addEventListener('visibilitychange',()=>{if(!document.hidden)landscape()});
navigator.serviceWorker?.register('/sw.js').catch(()=>{});
let ask;addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e});
function install(){if(ask)ask.prompt();ask=null}
const api=async(path,body)=>{const r=await fetch('/api/'+path,body&&{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}),d=await r.json().catch(()=>({}));if(!r.ok)throw Error(typeof d.detail==='string'?d.detail:'Something went wrong.');return d};
const oops=e=>$('pmsg').textContent=e.message;
const el=(tag,text,cls)=>{const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e};
const post=(path,id)=>api(path,{id}).then(card).catch(oops);
function row(name,note,actions){const p=el('p',''),who=el('span',name,'who'),acts=el('span','','acts');if(note)who.append(el('small',note));
  for(const [label,fn,cls] of actions){const b=el('button',label,cls);b.type='button';b.onclick=()=>fn(b);acts.append(b)}p.append(who,acts);return p}
// the "1 new" tag on the profile button
let fresh={new:0,requests:0};
function badge(n){fresh=n;for(const [id,v,t] of [['aNew',n.requests,' new'],['aMsgNew',n.new,'']]){const b=$(id);if(b){b.textContent=v+t;b.hidden=!v}}}
const inbox=()=>user&&api('inbox').then(badge).catch(()=>{});
async function card(){const d=await api('card');$('pa').value=d.age||'';$('sage').textContent=d.age||'–';
  $('reqbox').hidden=!d.requests.length;
  $('reqs').replaceChildren(...d.requests.map(f=>row(f.name,'wants to be your friend',[['Accept',()=>post('friend',f.id),'go'],['Decline',()=>post('unfriend',f.id)]])));
  $('flist').replaceChildren(...d.friends.map(f=>{const acts=[['Remove',b=>{if(b.textContent==='Remove')b.textContent='Confirm remove';else post('unfriend',f.id)},'quiet']];
    const p=row(f.name,f.mutual?status(f):'waiting for them to add you',acts);if(f.mutual)p.classList.add(f.online?'on':'off');return p}));
  if(!d.friends.length)$('flist').replaceChildren(el('p','No friends yet. Search by name or user ID.','empty'));
  inbox()}
let chat=null,chatSeen='';
const clock=t=>new Date(t).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});
function status(f){if(f.online)return 'Online';if(!f.seen)return 'Offline';
  const m=Math.max(1,Math.floor((Date.now()-new Date(f.seen))/60000));
  return m<60?m+' min ago':'Long time ago'}
async function loadChat(){const id=chat;if(!id)return;const d=await api('messages?friend='+id);if(chat!==id)return;
  $('cname').replaceChildren(el('span',d.name),el('small',status(d),d.online?'on':'off'));
  const key=JSON.stringify(d.messages);if(key===chatSeen)return;chatSeen=key;
  $('clog').replaceChildren(...d.messages.map(m=>{const p=el('p','',m.mine?'mine':''),meta=el('small',clock(m.at));
    if(m.mine){const t=el('i',m.state==='sent'?'✓':'✓✓',m.state);t.title=m.state;meta.append(t)}p.append(el('span',m.text),meta);return p}));
  if(!d.messages.length)$('clog').replaceChildren(el('p','No messages yet. Say hello 👋','empty'));$('clog').scrollTop=$('clog').scrollHeight;inbox()}
function showChat(id){chat=id;chatSeen='';$('chat').hidden=!id;$('social').hidden=$('chats').hidden=!!id;$('pmsg').textContent='';$('clog').replaceChildren();$('cname').textContent='';const l=$('lobby');$('ctext').value=id&&l&&!l.hidden?'Join my private room. Code: '+l.dataset.code:''}
const openChat=id=>{showChat(id);loadChat().then(()=>$('chat').scrollIntoView({block:'nearest'})).catch(oops)};
for(const e of '😀 😂 🤣 😊 😍 🥰 😘 😎 🤔 😴 😢 😭 😡 😱 🤯 🥳 👍 👎 👏 🙏 💪 👋 ❤️ 💔 🔥 🎉 ⭐ 🎲 🏆 🌳 🚪 😜'.split(' ')){const b=el('button',e);b.type='button';b.onclick=()=>{$('emo').hidden=true;sendChat(e)};$('emo').append(b)}
$('emob').onclick=()=>$('emo').hidden=!$('emo').hidden;
// faster refresh while a chat is open, and an online heartbeat during play
setInterval(()=>{if(!playing&&!document.hidden&&$('prof').open&&chat)loadChat().catch(oops)},3000);
setInterval(()=>{if(playing&&!document.hidden)inbox()},20000);
$('cback').onclick=()=>{showChat(null);($('prof').classList.contains('msgs')?loadChats():card()).catch(oops)};
function sendChat(text,typed){const b=$('csend');if(!text||b.disabled)return;b.disabled=true;
  api('message',{id:chat,text}).then(()=>{if(typed)$('ctext').value='';$('pmsg').textContent='';return loadChat()}).catch(oops).finally(()=>b.disabled=false)}
$('csend').onclick=()=>sendChat($('ctext').value.trim(),true);
$('csend').onpointerdown=e=>e.preventDefault(); // keeps the phone keyboard open
async function loadChats(){const d=await api('chats');
  $('clist').replaceChildren(...d.map(f=>{const p=el('button','',f.online?'on':'off'),who=el('span',f.name,'who');p.type='button';
    who.append(el('small',f.text?(f.mine?'You: ':'')+f.text:'Say hello 👋'));p.append(who,el('small',f.at?clock(f.at):''));
    if(f.unread)p.append(el('b',f.unread));p.onclick=()=>openChat(f.id);return p}));
  if(!d.length)$('clist').replaceChildren(el('p','No chats yet. Add friends from My profile.','empty'));inbox()}
function openMessages(){$('prof').classList.add('msgs');showChat(null);$('acc').hidden=!user;$('clist').replaceChildren();
  $('pmsg').textContent=user?'':'Sign in to send messages.';$('prof').showModal();if(user)loadChats().catch(oops)}
$('ctext').onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')$('csend').click()};
setInterval(()=>{if(playing||document.hidden)return;if($('prof').open&&chat)loadChat().catch(oops);else if($('prof').open&&user&&$('prof').classList.contains('msgs'))loadChats().catch(oops);else inbox()},8000);
const face=()=>{const girl=S.look.g==='girl';$('pface').src=picture(S.look,false,girl);
  for(const b of $('pg').children)b.setAttribute('aria-pressed',(b.dataset.g==='girl')===girl)};
function openProfile(){$('prof').classList.remove('msgs');$('pmsg').textContent='';$('found').replaceChildren();showChat(null);
  $('pid').textContent=user?'ID: '+utag:'Sign in to get a user ID, change your name and add friends.';$('acc').hidden=!user;$('pn').value=user||'';
  $('pname').textContent=user||'Guest explorer';face();$('sage').textContent='–';$('smaps').textContent=Math.min(saved(),LEVELS.length)+'/'+LEVELS.length;$('scoin').textContent=S.coins;$('sfit').textContent=S.own.length;
  $('pown').textContent=Object.entries(ITEMS).flatMap(([t,l])=>l.filter(x=>x[2]&&S.own.includes(t+x[0])).map(x=>`${x[1]} (${t})`)).join(', ')||'Nothing yet.';
  $('prof').showModal();if(user)card().catch(oops)}
$('px').onclick=()=>$('prof').close();
$('pg').onclick=e=>{const g=e.target.dataset.g;if(!g||g===(S.look.g||'boy'))return;S.look={...S.look,g};S.newLook=1;dress(0,S.look);save();face()};
$('psave').onclick=()=>api('card',{name:$('pn').value,age:$('pa').value}).then(()=>location.reload()).catch(oops);
$('pfind').onclick=()=>api('search?q='+encodeURIComponent($('pq').value.trim())).then(d=>{
  $('found').replaceChildren(...d.map(f=>row(f.name,'',[['Add',b=>api('friend',{id:f.id}).then(card).then(()=>{b.textContent='Added';b.disabled=true}).catch(oops),'go']])));
  $('pmsg').textContent=d.length?'':'No player found.'}).catch(oops);
save();dress(0,S.look);cards();build(0);requestAnimationFrame(frame);

// refit after screen off or app switch
