// game home screen
const el=(tag,props={},...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids);return e};
// name, sky, horizon, far hill, near hill, decoration
const tree=c=>`<path d="M0 0v-9" stroke="#5a3a22" stroke-width="4"/><path d="M-11-7L0-32L11-7Z" fill="${c}"/>`,
  dot=(c,r)=>`<path d="M0 0v-16" stroke="#fff" stroke-width="2"/><circle cy="-20" r="${r}" fill="${c}" stroke="#fff8" stroke-width="2"/>`;
const MAPS=[['Forest','#5ec8ff','#d8f6c8','#3f9e4d','#247a37',tree('#0f5c32')],
  ['Desert','#ffb45a','#ffe9b0','#e0a24a','#c9822e','<path d="M0 0v-26M0-12h-8v-8M0-16h8v-8" fill="none" stroke="#2f7d43" stroke-width="5" stroke-linecap="round"/>'],
  ['Ocean','#48b9f5','#cdf3ff','#1f86c9','#0d5f9c','<path d="M-10-4L0-26V-4ZM-12-2H12L7 4H-7Z" fill="#fff"/>'],
  ['Volcano','#3b0d0d','#ff7a2f','#5c2418','#2b1210','<path d="M-7 0Q-12-14 0-24Q-1-13 7-10Q10-2 3 0Z" fill="#ffb21e"/>'],
  ['Candy','#ff9fd0','#ffe6f4','#b98cff','#ff6fb0',dot('#ff3f7f',8)],
  ['Snow','#8fb8e8','#eef7ff','#cfe3f5','#ffffff',tree('#2d6a73')],
  ['Night','#070b2a','#31407a','#1c2a55','#0e1836',dot('#ffd45a',5)],
  ['Autumn','#ffc27a','#fff0c9','#c56a25','#8f4514',tree('#e4572e')],
  ['Galaxy','#12002e','#6b1fa8','#3a1470','#1d0845',dot('#38e8ff',6)],
  ['Royal','#5a7bff','#ffe9b0','#7a4fb0','#4b2d7f','<path d="M-9 0V-22L-4-17L0-26L4-17L9-22V0Z" fill="#ffd45a"/>']];
const thumb=([n,a,b,far,near,deco],i)=>`<svg viewBox="0 0 160 100"><defs><linearGradient id="s${i}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset=".7" stop-color="${b}"/></linearGradient></defs><rect width="160" height="100" fill="url(#s${i})"/><circle cx="126" cy="22" r="11" fill="#fff6c8"/><path d="M0 64L34 30L66 62L104 26L160 66V100H0Z" fill="${far}"/><path d="M0 68Q50 44 92 66T160 60V100H0Z" fill="${near}"/><path d="M62 100Q112 84 76 75T92 60" fill="none" stroke="#e8c98a" stroke-width="9" stroke-linecap="round"/><path d="M86 61V50a6 7 0 0 1 12 0v11Z" fill="#7a4320" stroke="#ffd45a" stroke-width="2"/>`
  +[[22,86,1.1],[136,88,1.3],[44,70,.7]].map(([x,y,s])=>`<g transform="translate(${x} ${y}) scale(${s})">${deco}</g>`).join('')+'</svg>';
const HUE=[0,285,70,240,190,60,120,320,150,35];
let data={games:0,tokens:0,friends:[],notes:[]},map=+(load('map')||0);
const post=async(u,b={})=>{const r=await fetch('/api/'+u,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)});
  $('info').textContent=r.ok?'':(await r.json()).detail;await refresh();return r.ok};
// web page opened from the small bar after a purchase
const SHOP_LINK='';
function bought(item){const bar=el('div',{className:'toast'},'✔ Bought '+item+' ');if(SHOP_LINK)bar.append(el('a',{href:SHOP_LINK,target:'_blank',rel:'noopener',textContent:'Visit our page'}));document.body.append(bar);setTimeout(()=>bar.remove(),6000)}
// pop-up sheets
const panes={},title=el('h2'),body=el('div',{className:'card2'}),sheet=el('div',{className:'sheet',hidden:true},body);
body.append(el('button',{className:'mini',textContent:'✕ Close',onclick:()=>sheet.hidden=true}),title);
for(const t of ['Play','Shop','Friends','Profile','Settings'])body.append(panes[t]=el('div',{className:'pane'}));
const open=t=>{title.textContent=t;for(const k in panes)panes[k].hidden=k!==t;sheet.hidden=false};
panes.Play.append(...$('lobby').children);
const player=panes.Play.querySelector('details');player.open=true;
panes.Profile.append(el('div',{className:'row'},el('span',{},'Your player ID: ',el('b',{id:'uid',textContent:'sign in to get one'})),el('button',{className:'mini',textContent:'Copy',onclick:()=>navigator.clipboard?.writeText(data.id||'')})),el('small',{textContent:'Share this ID. Your friend opens Friends, types it and taps Add.'}),panes.Play.querySelector('#who'),player);
panes.Settings.append(toggle('🎵 Music',()=>music,()=>{music=!music;save('music',+music)}),toggle('🔊 Sounds',()=>!muted,()=>{muted=!muted;save('sfx',+!muted)}));
// online room size as buttons
const size=panes.Play.querySelector('#size'),sizes=[2,3,4].map(n=>el('button',{textContent:n+' players',onclick:()=>{size.value=n;mark()}}));
const mark=()=>sizes.forEach((b,i)=>b.className=+size.value===i+2?'go':'');
size.parentElement.style.display='none';size.parentElement.before(el('div',{className:'join online'},...sizes));mark();
// home screen
const round=(icon,t)=>el('button',{className:'round',textContent:icon,ariaLabel:t,onclick:()=>open(t)});
const games=el('div',{className:'pill'}),coins=el('div',{className:'pill'}),online=el('div',{className:'pill'});
document.body.insertBefore(el('div',{id:'hud'},round('👤','Profile'),online,games,coins,round('⚙️','Settings')),document.querySelector('h1'));
const wood=(icon,text,go)=>el('button',{className:'wood',onclick:go},el('b',{textContent:icon}),text);
const hero=el('div'),gift=wood('🎁','Daily 50 🪙',()=>post('daily'));
const rail=el('div',{id:'maps'}),cards=MAPS.map((m,i)=>{const c=el('button',{onclick:()=>{if(c.classList.contains('lock'))return $('info').textContent=`Play ${i*2} games to unlock ${m[0]}.`;map=i;save('map',i);paint()}});
  c.innerHTML=thumb(m,i)+`<span>${m[0]}</span>`;rail.append(c);return c});
rail.append(el('button',{disabled:true},el('span',{textContent:'✨ More maps coming soon'})));
$('lobby').append(el('div',{id:'stage'},el('div',{className:'col'},wood('🧍','Characters',()=>open('Profile')),wood('🗺️','Maps',()=>rail.scrollBy({left:410,behavior:'smooth'})),gift),hero,
  el('div',{className:'col'},wood('🛒','Shop',()=>open('Shop')),wood('👥','Friends',()=>open('Friends')))),
  rail,el('button',{className:'wood',textContent:'🌳 3D Adventure (2 players)',onclick:()=>location.href='/adventure'}),el('button',{id:'play',textContent:'▶ PLAY',onclick:()=>open('Play')}),sheet);
function paint(){
  const n=Math.min(10,1+Math.floor(data.games/2));if(map>=n)map=0;
  cards.forEach((c,i)=>{c.className=(i>=n?'lock':'')+(i===map?' sel':'')});
  $('board').style.filter=`hue-rotate(${HUE[map]}deg) brightness(${map===6?1.1:1.4})`;
  online.textContent='🟢 '+(data.online??'-');games.textContent='🎮 '+data.games;coins.textContent='🪙 '+data.tokens;gift.lastChild.textContent=data.claimed?'Come tomorrow':'Daily 50 🪙';
  hero.innerHTML=`<svg id="hero" viewBox="-30 -90 60 108"><ellipse cy="12" rx="24" ry="6" fill="#ffd45a66"/>${guy(0,look).replace('class="you"','display="none"')}</svg>`;
}
$('opts').addEventListener('change',paint);
function shop(){
  const items=[];OPTS.forEach(([name,vals],i)=>[1,3,4,5,6].includes(i)&&vals.forEach((v,k)=>{if(!k)return;const id=i+':'+k,has=owned.includes(id),price={1:40,3:60,4:30,5:30,6:50}[i],trial=[...look];trial[i]=k;
    const b=el('button',{className:'tile',onclick:()=>{if(has){look[i]=k;save('look',JSON.stringify(look));profile();post('profile',{look})}else if(confirm(`Buy for ${price} tokens?`))post('buy',{item:id}).then(ok=>ok&&bought(v+' '+name.toLowerCase()))}});
    b.innerHTML=`<svg viewBox="-30 -90 60 105" height="80">${guy(0,trial).replace('class="you"','display="none"')}</svg><br>${v} ${name.toLowerCase()}<br>${has?'✔ Wear':'🪙 '+price}`;items.push(b)}));
  panes.Shop.replaceChildren(el('div',{className:'grid'},...items));
}
const myId=el('b'),add=el('input',{placeholder:'Friend’s ID or name'}),list=el('div',{className:'pane'});
panes.Friends.append(el('div',{className:'row'},add,el('button',{className:'mini',textContent:'Add',onclick:()=>post('friend',{name:add.value})})),list);
function friends(){
  list.replaceChildren(...data.friends.map(f=>{const text=el('input',{placeholder:'Message or room code',maxLength:200});
    return el('div',{className:'row'},el('span',{textContent:(f.online?'🟢 ':'⚪ ')+f.name}),text,el('button',{className:'mini',textContent:'Send',onclick:()=>post('message',{to:f.name,text:text.value})}))}),
    ...data.notes.map(n=>el('div',{textContent:'🔔 '+n})));
  if(data.notes.length)list.append(el('button',{className:'mini',textContent:'Clear notifications',onclick:()=>post('read')}));
}
async function refresh(){
  const r=await fetch('/api/home').catch(()=>0);
  if(r&&r.ok){data=await r.json();owned=data.owned;panes.Profile.querySelector('#uid').textContent=data.id;if(!panes.Friends.contains(document.activeElement))friends();if(!player.contains(document.activeElement))profile()}
  paint();shop()}
window.onWin=won=>post('played',{won});
paint();shop();refresh();setInterval(()=>{if(!$('lobby').hidden&&!panes.Friends.contains(document.activeElement))refresh()},15000);

// install as an app (Chrome)
navigator.serviceWorker?.register('/sw.js');
addEventListener('beforeinstallprompt',e=>{e.preventDefault();
  const b=el('button',{className:'wood',textContent:'📲 Install app',onclick:()=>{e.prompt();b.remove()}});
  $('play').before(b)});
