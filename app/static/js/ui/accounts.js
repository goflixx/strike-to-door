let store=(()=>{try{return JSON.parse(localStorage.getItem('ttc'))||{}}catch{return {}}})();
let user=store.name||null,uid=store.uid||null,utag=store.tag||null,syncing=false;
const wipe=()=>{try{localStorage.removeItem('tt');localStorage.removeItem('adv');localStorage.removeItem('ttc')}catch{}};
// the last friend lists stay on this device, so they show at once while the server is asked again
const stash=()=>{try{localStorage.setItem('ttc',JSON.stringify(store))}catch{}};
const forget=()=>{store={};user=null;uid=null;utag=null;try{localStorage.removeItem('ttc')}catch{}};
const chatCache={};let socialNow=null;
const getSocial=()=>socialNow||(socialNow=api('social').then(d=>{store.social=d;stash();return d}).finally(()=>socialNow=null));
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
function updateAccountUi(){
  const nameEl=$('aName'),authEl=$('sAuth'),delEl=$('sDel');
  if(nameEl)nameEl.textContent=user||'Guest';
  if(authEl)authEl.textContent=user?'Sign out':'Sign in';
  if(delEl)delEl.hidden=!user;
}
function checkMe(){
  fetch('/api/me?who='+encodeURIComponent(S.who||'')).then(r=>r.json()).then(d=>{
    if(d.gone){forget();wipe();updateAccountUi();return location.reload()}
    user=d.name||null;uid=d.id||null;utag=d.tag||null;
    if(!user){forget();updateAccountUi();return}
    store={uid,name:user,tag:utag};stash();updateAccountUi();prefetch();
    inbox();
    if(S.who&&S.who!==uid){Object.assign(S,{coins:0,own:[],look:{},add:0,newLook:0,who:''});try{localStorage.removeItem('adv')}catch{}pick=null;keep();cards();dress(0,S.look)}
    sync();
  }).catch(()=>{
    if(store.name){user=store.name;uid=store.uid;utag=store.tag||'';updateAccountUi()}
  });
}
checkMe();
addEventListener('online',checkMe);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});
setInterval(()=>{if(!playing&&!document.hidden)sync()},15000);
async function signInOut(){if(!user)return location.href='/login';await sync();await fetch('/api/logout',{method:'POST'});forget();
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
// friend actions redraw whichever screen is open; the button is off meanwhile, so nothing is sent twice
const refresh=()=>$('prof').classList.contains('msgs')?loadChats():card();
const post=(path,id,b)=>{const was=b&&b.textContent;if(b){b.disabled=true;b.textContent='Please wait…'}
  return api(path,{id}).then(()=>{socialNow=null;return refresh()}).catch(e=>{if(b){b.disabled=false;b.textContent=was}oops(e)})};
function row(name,note,actions,pic){const p=el('p',''),who=el('span',name,'who'),acts=el('span','','acts');if(note)who.append(el('small',note));
  for(const [label,fn,cls] of actions){const b=el('button',label,cls);b.type='button';if(fn)b.onclick=()=>fn(b);else b.disabled=true;acts.append(b)}
  if(pic)p.append(pic);p.append(who,acts);return p}
// a small photo of the other player's character
function avatar(f){const img=el('img','','pav');img.alt='';try{img.src=portrait(f.look||{},(f.look||{}).g==='girl')}catch{}return img}
function ago(t){const m=Math.floor((Date.now()-new Date(t))/60000);
  return m<1?'just now':m<60?m+' min ago':m<1440?Math.floor(m/60)+' h ago':Math.floor(m/1440)+' d ago'}
// the button that fits where the two of you stand
const choices=f=>f.state==='friends'?[['Message',()=>{if(!$('prof').classList.contains('msgs')){$('prof').close();openMessages()}openChat(f.id)},'go']]
  :f.state==='sent'?[['Request sent']]
  :f.state==='received'?[['Accept',b=>post('friend',f.id,b),'go'],['Reject',b=>post('unfriend',f.id,b)]]
  :[['Add friend',b=>post('friend',f.id,b),'go']];
const recentRow=f=>row(f.name,f.state==='received'?'sent you a request':'played '+ago(f.at),choices(f),avatar(f));
const askRow=f=>row(f.name,'wants to be your friend',choices({...f,state:'received'}),avatar(f));
const empty=text=>el('p',text,'empty');
// the "1 new" tag on the profile button
let fresh={new:0,requests:0};
function badge(n){fresh=n;for(const [id,v,t] of [['aNew',n.requests,' new'],['aMsgNew',n.new,'']]){const b=$(id);if(b){b.textContent=v+t;b.hidden=!v}}}
const inbox=()=>user&&api('inbox').then(badge).catch(()=>{});
async function card(){
  if(store.card&&store.social)drawCard(store.card,store.social);else $('flist').replaceChildren(empty('Loading…'));
  const [d,s]=await Promise.all([api('card'),getSocial()]);store.card=d;stash();drawCard(d,s)}
function drawCard(d,s){$('pa').value=d.age||'';$('sage').textContent=d.age||'–';
  $('reqbox').hidden=!d.requests.length;
  $('reqs').replaceChildren(...d.requests.map(askRow));
  $('flist').replaceChildren(...d.friends.map(f=>{const acts=[[f.mutual?'Remove':'Cancel request',b=>{if(f.mutual&&b.textContent==='Remove')b.textContent='Confirm remove';else post('unfriend',f.id,b)},'quiet']];
    const p=row(f.name,f.mutual?status(f):'Request sent',acts);if(f.mutual)p.classList.add(f.online?'on':'off');return p}));
  if(!d.friends.length)$('flist').replaceChildren(empty('No friends yet. Search by name or user ID.'));
  $('recent').replaceChildren(...s.recent.map(recentRow));
  if(!s.recent.length)$('recent').replaceChildren(empty('Players you meet online appear here.'));
  inbox()}
let chat=null,chatSeen='';
const clock=t=>new Date(t).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});
function status(f){if(f.online)return 'Online';if(!f.seen)return 'Offline';
  const m=Math.max(1,Math.floor((Date.now()-new Date(f.seen))/60000));
  return m<60?m+' min ago':'Long time ago'}
function bubble(m){const p=el('p','',m.mine?'mine':''),meta=el('small',clock(m.at));
  if(m.mine){const t=el('i',m.state==='sending'?'🕓':m.state==='sent'?'✓':'✓✓',m.state);t.title=m.state;meta.append(t)}p.append(el('span',m.text),meta);
  const inv=!m.mine&&/private room\. Code: ([A-Z0-9]{4})\b(?: Map (\d+))?/i.exec(m.text);
  if(inv){const b=el('button','Join','go');b.type='button';b.style.cssText='display:block;margin-top:6px';b.onclick=()=>joinRoom(inv[1],inv[2]);p.append(b)}
  return p}
// an invite in chat: go to the maps screen, select the host's map and join
function joinRoom(code,map){lobby();$('prof').close();openPlay();const i=map-1;
  if(map&&LEVELS[i]){if(i>saved())return say(otherMap(i));pick=i;cards()}
  joinByCode(code.toUpperCase())}
const toEnd=()=>$('clog').scrollTop=$('clog').scrollHeight;
async function loadChat(){const id=chat;if(!id)return;const d=await api('messages?friend='+id);chatCache[id]=d;if(chat!==id)return;
  drawChat(d)}
function drawChat(d){
  $('cname').replaceChildren(el('span',d.name),el('small',status(d),d.online?'on':'off'));
  const key=JSON.stringify(d.messages);if(key===chatSeen)return;chatSeen=key;
  $('clog').replaceChildren(...d.messages.map(bubble));
  if(!d.messages.length)$('clog').replaceChildren(empty('No messages yet. Say hello 👋'));toEnd();inbox()}
function showChat(id){$('ctext').blur();chat=id;chatSeen='';$('chat').hidden=!id;$('social').hidden=$('chats').hidden=!!id;$('pmsg').textContent='';$('clog').replaceChildren();$('cname').textContent='';const l=$('lobby');$('ctext').value=id&&l&&!l.hidden?'Join my private room. Code: '+l.dataset.code+' Map '+(pick+1):''}
const openChat=id=>{showChat(id);
  const old=chatCache[id],f=store.social?.friends.find(x=>x.id===id);
  if(old)drawChat(old);else{if(f)$('cname').textContent=f.name;$('clog').replaceChildren(empty('Loading…'))}
  loadChat().then(()=>$('chat').scrollIntoView({block:'nearest'})).catch(oops)};
for(const e of '😀 😂 🤣 😊 😍 🥰 😘 😎 🤔 😴 😢 😭 😡 😱 🤯 🥳 👍 👎 👏 🙏 💪 👋 ❤️ 💔 🔥 🎉 ⭐ 🎲 🏆 🌳 🚪 😜'.split(' ')){const b=el('button',e);b.type='button';b.onclick=()=>{$('emo').hidden=true;sendChat(e)};$('emo').append(b)}
$('emob').onclick=()=>$('emo').hidden=!$('emo').hidden;
// faster refresh while a chat is open, and an online heartbeat during play
setInterval(()=>{if(!document.hidden&&$('prof').open&&chat)loadChat().catch(oops)},3000);
setInterval(()=>{if(playing&&!document.hidden)inbox()},20000);
$('cback').onclick=()=>{showChat(null);($('prof').classList.contains('msgs')?loadChats():card()).catch(oops)};
// the message shows at once with a clock, then turns into ticks when the server has it
function sendChat(text,typed){const b=$('csend'),id=chat;if(!text||b.disabled||!id)return;b.disabled=true;
  const p=bubble({mine:true,text,at:new Date(),state:'sending'});$('clog').querySelector('.empty')?.remove();$('clog').append(p);toEnd();
  if(typed)$('ctext').value='';
  api('message',{id,text}).then(()=>{$('pmsg').textContent='';chatSeen='';return loadChat()})
    .catch(e=>{p.remove();if(typed&&chat===id&&!$('ctext').value)$('ctext').value=text;oops(e)}).finally(()=>b.disabled=false)}
$('csend').onclick=()=>sendChat($('ctext').value.trim(),true);
$('csend').onpointerdown=e=>e.preventDefault(); // keeps the phone keyboard open
async function loadChats(){drawChats(await getSocial())}
function drawChats(d){
  const convo=f=>{const p=el('button','','convo '+(f.online?'on':'off')),who=el('span',f.name,'who');p.type='button';
    who.append(el('small',f.text?(f.mine?'You: ':'')+f.text:'Say hello 👋'));p.append(avatar(f),who);
    if(f.unread)p.append(el('b',f.unread));p.onclick=()=>openChat(f.id);return p};
  const sent=f=>row(f.name,'',[['Request sent'],['Cancel',b=>post('unfriend',f.id,b),'quiet']],avatar(f));
  $('clist').replaceChildren(...d.requests.map(askRow),...d.friends.map(convo),...d.sent.map(sent));
  if(!$('clist').children.length)$('clist').replaceChildren(empty('No friends yet. Add someone you played with, or search in My profile.'));
  $('rlist').replaceChildren(...d.recent.map(recentRow));
  if(!d.recent.length)$('rlist').replaceChildren(empty('Players you meet online appear here.'));
  inbox()}
function openMessages(){$('prof').classList.add('msgs');showChat(null);const known=user||store.name;$('acc').hidden=!known;
  if(known&&store.social)drawChats(store.social);else{$('clist').replaceChildren(...(known?[empty('Loading…')]:[]));$('rlist').replaceChildren()}
  $('pmsg').textContent=known?'':'Sign in to send messages.';if(!$('prof').open)$('prof').showModal();if(known)loadChats().catch(oops)}
// fetch the lists as soon as the game opens, before anyone taps
function prefetch(){getSocial().catch(()=>{});api('card').then(d=>{store.card=d;stash()}).catch(()=>{})}
// a click on every button (the move and jump pads keep their own game sounds). On the first tap the phone
// is still switching audio on, so the click waits for that
// a keyboard key: a sharp tick with a soft knock under it
const clickSound=()=>{grit(.022,.9,'bandpass',3200,1.4);grit(.035,.5,'lowpass',900,.8,.004);tone(190,.03,'sine',.25,120)};
addEventListener('click',e=>{const b=e.target.closest?.('button,[role=button]');
  if(!b||b.classList.contains('pad')||S.sound===false||!ac)return;
  if(ac.state==='running')clickSound();else ac.resume().then(clickSound).catch(()=>{})},true);
$('ctext').onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')$('csend').click()};
setInterval(()=>{if(document.hidden||(playing&&!$('prof').open))return;if($('prof').open&&chat)loadChat().catch(oops);else if($('prof').open&&user&&$('prof').classList.contains('msgs'))loadChats().catch(oops);else inbox()},8000);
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
  $('found').replaceChildren(...d.map(f=>row(f.name,'',f.state==='friends'?[['Friends']]:f.state==='sent'?[['Request sent']]
    :[[f.state==='received'?'Accept':'Add friend',b=>{b.disabled=true;api('friend',{id:f.id}).then(r=>{b.textContent=r.state==='friends'?'Friends':'Request sent';return card()}).catch(e=>{b.disabled=false;oops(e)})},'go']],avatar(f))));
  $('pmsg').textContent=d.length?'':'No player found.'}).catch(oops);
save();dress(0,S.look);cards();build(0);requestAnimationFrame(frame);

// refit after screen off or app switch
