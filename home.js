// game home menu
const css=document.createElement('style');css.textContent=`
#lobby{max-width:460px}#top{display:flex;justify-content:space-around;font-weight:900;color:#ffd45a;background:#0006;border-radius:12px;padding:10px}
#tabs{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}#tabs button{padding:8px 0;font-size:12px}#tabs .sel{background:#e8a824;color:#3b2600}
.pane{display:flex;flex-direction:column;gap:12px}.grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.tile{padding:14px 6px;font-size:14px;min-height:74px}.tile.sel{outline:3px solid #ffd45a}.row{display:flex;gap:6px;align-items:center}.row span,.row input{flex:1;text-align:left}`;
document.head.append(css);
const MAPS=['Forest','Desert','Ocean','Volcano','Candy','Snow','Night','Autumn','Galaxy','Royal'],HUE=[0,285,70,240,190,60,120,320,150,35];
let data={games:0,tokens:0,friends:[],notes:[]},tab='Play',map=+(load('map')||0);
const paint=()=>$('board').style.filter=`hue-rotate(${HUE[map]}deg) brightness(${map===6?1.1:1.4})`;
const post=async(u,b={})=>{const r=await fetch('/api/'+u,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)});
  if(!r.ok)$('info').textContent=(await r.json()).detail;await refresh()};
const el=(tag,props={},...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids);return e};
const top1=el('div',{id:'top'}),tabs=el('div',{id:'tabs'}),panes={};
for(const t of ['Play','Maps','Shop','Friends','Profile'])panes[t]=el('div',{className:'pane',hidden:t!=='Play'});
panes.Play.append(...$('lobby').children);
const player=panes.Play.querySelector('details');player.open=true;
$('lobby').append(top1,tabs,...Object.values(panes));
function draw5(){
  top1.replaceChildren(el('span',{textContent:'🟢 '+(data.online??'-')+' online'}),el('span',{textContent:'🎮 '+data.games+' played'}),el('span',{textContent:'🪙 '+data.tokens}));
  tabs.replaceChildren(...Object.keys(panes).map(t=>el('button',{className:t===tab?'sel':'',textContent:t+(t==='Friends'&&data.notes.length?' 🔔'+data.notes.length:''),
    onclick:()=>{tab=t;for(const k in panes)panes[k].hidden=k!==t;draw5()}})));
  const open=Math.min(10,1+Math.floor(data.games/2));if(map>=open)map=0;paint();
  panes.Maps.replaceChildren(el('div',{className:'grid'},...MAPS.map((m,i)=>el('button',{className:'tile'+(i===map?' sel':''),disabled:i>=open,
    textContent:i<open?'🗺 '+m:`🔒 ${m} (${i*2} games)`,onclick:()=>{map=i;save('map',i);draw5()}}))));
  const items=[];OPTS.forEach(([name,vals],i)=>[1,3,4,5,6].includes(i)&&vals.forEach((v,k)=>{if(!k)return;const id=i+':'+k,has=owned.includes(id),price={1:40,3:60,4:30,5:30,6:50}[i];
    items.push(el('button',{className:'tile',textContent:`${v} ${name.toLowerCase()} ${has?'✔ Wear':'🪙 '+price}`,
      onclick:()=>{if(has){look[i]=k;save('look',JSON.stringify(look));profile();post('profile',{look})}else if(confirm(`Buy for ${price} tokens?`))post('buy',{item:id})}}))}));
  panes.Shop.replaceChildren(el('div',{className:'grid'},...items));
}
const add=el('input',{placeholder:'Friend’s player name'}),list=el('div',{className:'pane'});
panes.Friends.append(el('div',{className:'row'},add,el('button',{className:'mini',textContent:'Add',onclick:()=>post('friend',{name:add.value})})),list);
function friends(){
  list.replaceChildren(...data.friends.map(f=>{const text=el('input',{placeholder:'Message or room code',maxLength:200});
    return el('div',{className:'pane'},el('div',{className:'row'},el('span',{textContent:(f.online?'🟢 ':'⚪ ')+f.name}),text,el('button',{className:'mini',textContent:'Send',onclick:()=>post('message',{to:f.name,text:text.value})})))}),
    ...data.notes.map(n=>el('div',{textContent:'🔔 '+n})));
  if(data.notes.length)list.append(el('button',{className:'mini',textContent:'Clear notifications',onclick:()=>post('read')}));
}
panes.Profile.append($('who'),player,toggle('🎵 Music',()=>music,()=>{music=!music;save('music',+music)}),toggle('🔊 Sounds',()=>!muted,()=>{muted=!muted;save('sfx',+!muted)}));
async function refresh(){
  const r=await fetch('/api/home').catch(()=>0);
  if(r&&r.ok){data=await r.json();owned=data.owned;draw5();if(!panes.Friends.contains(document.activeElement))friends();if(!player.contains(document.activeElement))profile()}else draw5()}
window.onWin=won=>post('played',{won});
draw5();refresh();setInterval(()=>{if(!$('lobby').hidden&&!panes.Friends.contains(document.activeElement))refresh()},15000);
