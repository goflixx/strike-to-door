function act(){
  if(!playing||freeze>0)return;let i=crates.findIndex(c=>c.by===me);
  if(i>=0){const c=crates[i];let x=P.x+P.face*.75;const q=plates.find(q=>Math.abs(q.x-x)<1.2&&Math.abs(q.y-P.y)<.6);if(q)x=q.x;
    const y=heightAt(x);if(y!==undefined&&Math.abs(y-P.y)>.6)return;
    Object.assign(c,y===undefined?c.home:{x,y:q?y+.2:y},{by:-1});if(Math.abs(P.x-c.x)<.65&&Math.abs(P.y-c.y)<.5)P.x=c.x-P.face*.66}
  else{i=crates.findIndex(c=>c.by<0&&Math.abs(c.x-P.x)<1.3&&Math.abs(c.y-P.y)<1.2);if(i<0)return;crates[i].by=me}
  const c=crates[i];sfx('box');send({t:'box',level,i,x:c.x,y:c.y,by:c.by})}
// the installed app is already full screen; asking again makes Chrome show the site address
const inApp=()=>matchMedia('(display-mode: fullscreen),(display-mode: standalone)').matches;
async function immersive(){try{if(!inApp()&&!document.fullscreenElement)await document.documentElement.requestFullscreen({navigationUI:'hide'});await screen.orientation.lock('landscape')}catch{}}
for(const id of['create','join','solo'])$(id).addEventListener('click',immersive);
function jump(){if(playing)P.buf=.18}
addEventListener('blur',()=>{keys.l=keys.r=0});
for(const k of['l','r']){const b=$(k);b.onpointerdown=()=>keys[k]=1;b.onpointerup=b.onpointerleave=b.onpointercancel=()=>keys[k]=0}
// light up a button while it is held (phones do not show :active here)
for(const id of['l','r','j','a','sw']){const b=$(id);if(!b)continue;
  b.addEventListener('pointerdown',()=>b.classList.add('held'));
  for(const e of['pointerup','pointerleave','pointercancel'])b.addEventListener(e,()=>b.classList.remove('held'))}
// a thumb can slide from one arrow to the other without lifting
for(const k of['l','r']){const o=k==='l'?'r':'l',b=$(k);let id=null,on=k,own,other;
  const inside=(r,e)=>e.clientX>r.left-6&&e.clientX<r.right+6&&e.clientY>r.top-6&&e.clientY<r.bottom+6;
  const set=to=>{if(to===on)return;keys[on]=0;$(on).classList.remove('held');on=to;keys[on]=1;$(on).classList.add('held')};
  b.addEventListener('pointerdown',e=>{id=e.pointerId;on=k;own=b.getBoundingClientRect();other=$(o).getBoundingClientRect()});
  b.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;if(inside(other,e))set(o);else if(inside(own,e))set(k)});
  for(const end of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(end,e=>{if(e.pointerId!==id)return;id=null;if(on!==k){keys[on]=0;$(on).classList.remove('held')}})}
// a press is remembered for a moment, so tapping in mid-jump switches on landing
let wantSwap=0;
function swap(){if(playing&&solo)wantSwap=.9}
function trySwap(dt){if(wantSwap<=0)return;wantSwap-=dt;if(!P.on)return;wantSwap=0;const x=P.x,y=P.y;
  Object.assign(P,{x:F.x,y:F.y,vy:0,vx:0,on:null});Object.assign(F,{x,y,tx:x,ty:y,vy:0,face:P.face});Object.assign(lastF,{x,y});reach.reverse();me=1-me}
// solo: the waiting child rides platforms and falls like anyone else, so you can switch anywhere
function rest(dt){let top=-99,on=null;
  const friends=[{a:P.x-.3,b:P.x+.3,top:P.y+1.3,off:0,d:0,solid:true},...crates.filter(c=>c.by<0).map(c=>({a:c.x-.38,b:c.x+.38,top:c.y+.76,off:0,d:0,solid:true}))];
  for(const q of[...plats,...friends])if(q.solid&&F.x>q.a+q.off-.25&&F.x<q.b+q.off+.25&&surf(q,F.x)<=F.y+.3&&surf(q,F.x)>top){top=surf(q,F.x);on=q}
  F.vy=(F.vy||0)-22*dt;const y=F.y+F.vy*dt;
  if(on&&y<=top+.1){F.y=top;F.vy=0;F.x+=on.d||0}else F.y=y;
  F.tx=F.x;F.ty=F.y}
$('sw').onpointerdown=swap;addEventListener('keydown',e=>{if(e.key==='s')swap()});
$('j').onpointerdown=jump;$('a').onpointerdown=act;
// holding a control must not trigger Android's long-press buzz; pointer events still fire
addEventListener('touchstart',e=>{if(e.target.closest?.('.pad,.hpad,#kb'))e.preventDefault()},{passive:false});
onkeydown=e=>{if(e.key==='ArrowLeft')keys.l=1;if(e.key==='ArrowRight')keys.r=1;if(e.key===' ')jump();if(e.key==='e')act()};
onkeyup=e=>{if(e.key==='ArrowLeft')keys.l=0;if(e.key==='ArrowRight')keys.r=0};
oncontextmenu=e=>e.preventDefault();
const stands=(p,x,y)=>Math.abs(p.x-x)<.8&&Math.abs(p.y-y)<.3;
// does a moving danger touch this child?
