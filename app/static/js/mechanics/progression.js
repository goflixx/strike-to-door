function restart(show=true){
  const L=LEVELS[level],c=L.checks[cpi],at=i=>c.x+(i?-.65:.65);
  Object.assign(P,{x:at(me),y:c.y,vy:0,vx:0,buf:0,coy:0,on:null,face:1,ride:null});Object.assign(F,{ride:null,boat:null,held:0,x:at(1-me),y:c.y,tx:at(1-me),ty:c.y,face:1});Object.assign(lastF,{x:F.x,y:F.y});
  crates.forEach(b=>{if(b.by>=0||b.home.x>c.x-1)Object.assign(b,{x:b.home.x,y:b.home.y,by:-1})});
  gates.forEach(g=>{if(g.x>c.x){g.open=false;g.k=0}});plats.forEach(q=>{q.fell=0;q.timer=0});
  reach=[c.x,c.x];freeze=.7;sinceDeath=0;light();hud();if(show)flash()}
const light=()=>flags.forEach((f,i)=>{f.cloth.material.color.set(i<=cpi?'#f2a93b':'#8d96a0');f.fire.visible=i<=cpi});
function die(){deaths++;send({t:'die',level,d:deaths,cp:cpi});sfx('fall');restart()}
function reached(i){cpi=i;light();hud();toast('⚑ Checkpoint saved');sfx('button')}
function hud(){const L=LEVELS[level];$('hud').textContent=`Level ${level+1} · ⚑ ${cpi}/${L.checks.length-1} · 💀 ${deaths} · 🪙 ${S?S.coins:0}`}
function toast(text){const e=$('toast');e.textContent=text;e.style.opacity=text?1:0;clearTimeout(toast.t);if(text)toast.t=setTimeout(()=>e.style.opacity=0,4200)}
function flash(){const e=$('flash');e.style.transition='none';e.style.opacity=1;e.offsetHeight;e.style.transition='opacity .8s .2s';e.style.opacity=0}
