// Map 1 only: village scenery and tasks. Loaded after game.js.
(()=>{
const L=LEVELS[0];L.theme='village';
const mine=()=>LEVELS[level].theme==='village',host=()=>solo||!me;
THEMES.village=Object.assign({},THEMES.day,{top:'#5d9fd6',low:'#e8f4fb',fog:'#cfe3ea',grass:'#7cbc2c',water:'#2f8fc4'});
// where things stand (same numbers on both devices)
const TREES=[14,18,22],BASKET=25,SPOTS=[[-.85,3],[-.25,2.75],[.35,3.25],[.9,2.85]],DUCK_HOME=47,DUCKS=[30,35,40],DOCK=57,BOAT=3.2,SAIL=17-BOAT-.2,END=81,POSTS=[END+5,END+10];
const fresh=()=>({shakes:0,apples:0,hold:[0,0],fall:[],picked:{},ducks:DUCKS.slice(),row:0,last:-1,lit:[0,0],done:false});
let S1=fresh(),things=null,boat=null,sent1=0,cine=0,pending=null,timer=0;
const add=(g,c,x,y,z,parent=world,glow)=>{const m=mesh(g,c,x,y,z,parent);if(glow)m.material.emissive.set(glow);return m};
const group=(x,y,z)=>{const g=new THREE.Group();g.position.set(x,y,z);world.add(g);return g};

// ---------- scenery: one wide meadow, a dirt path, big trees, a lake ----------
const oldLand=land;
land=function(a,b,top,T,w){
  if(T!==THEMES.village)return oldLand(a,b,top,T,w);
  const wide=b-a,c=(a+b)/2;
  put(box(wide,6,26),mat('#7a9a3a','dirt'),c,top-3.05,-1);
  put(box(wide,.1,26),mat(T.grass,'grass'),c,top-.05,-1);
  put(box(wide,.02,1.5),mat('#b99c6c','dirt'),c,top+.005,0);
  grass(a,b,top,w,T.grass);grass(a,b,top,w,'#9ccc3c');
  for(const z of[-3.9,-7.6]){const g=new THREE.Group();g.position.z=z;w.add(g);grass(a,b,top,g,'#6fa82a')}
  for(const x of TREES)if(x>=a&&x<b)broadleaf(x,top,-2.3,.85,T,w);
  for(let x=a+1;x<b;x+=3.4){const k=hash(x),z=-5-hash(x+1)*7;
    if(k<.6)broadleaf(x,top,z,.9+hash(x+2)*.5,T,w);else pine(x,top,z,1+hash(x+3)*.4,T,w);
    stoneAt(x+1.4,top+.05,-2.4-hash(x+4),.18+k*.2,x|0);
    for(let i=0;i<4;i++)flower(x+i*.35,top,-1.5-hash(x+i)*1.2,['#fff','#ffd93a','#ff7aa8'][i%3])}
  for(let x=a+.3;x<b;x+=1.1){put(box(.12,.8,.12),mat('#8a6238','wood'),x,top+.4,-3.6)}
  put(box(wide,.1,.1),mat('#8a6238','wood'),c,top+.72,-3.6)};
const oldHorizon=horizon;
horizon=function(end,T){
  if(T!==THEMES.village)return oldHorizon(end,T);
  for(let x=-30,i=0;x<end+40;x+=8,i++){
    put(geo('hill',()=>lump(1,3,.1,5)),mat(T.grass,'grass'),x,-2,-24-(i%3)*3,{sx:8,sy:4+i%3,sz:6});
    for(let j=0;j<4;j++)broadleaf(x+j*2-3,1.2+(j%2),-21-(i%3)*3,.55,T,world);
    if(i%3===0)put(geo('cliff',()=>lump(1,2,.25,8)),mat('#8d9a7c','stone'),x,4,-40,{sx:7,sy:11+i%4,sz:5})}};
// wooden village gate, opens when its task is done
const oldGate=gateAt;
gateAt=function(g,w){
  if(!mine())return oldGate(g,w);
  const o=Object.assign({k:0,open:false},g);o.door=new THREE.Group();o.door.position.set(g.x,g.y,0);w.add(o.door);
  for(let z=-1.2;z<=1.21;z+=.4)add(box(.14,2.6,.3),'#9a6232',0,1.3,z,o.door);
  for(const z of[-1.6,1.6])put(box(.3,3.6,.3),mat('#b3361f','wood'),g.x,g.y+1.8,z);
  put(box(.7,.25,4.2),mat('#b3361f','wood'),g.x,g.y+3.7,0);return o};

function lantern1(parent,x,y,z,s=1){const m=add(ball(.24),'#ff5a2a',x,y,z,parent,'#c23a08');m.scale.set(s,s*.85,s);add(tube(.1,.1,.06),'#e0a92a',0,.24,0,m);add(tube(.1,.1,.06),'#e0a92a',0,-.24,0,m);return m}
const shine=(g,c,x,y,z,parent,o={})=>{const m=new THREE.Mesh(g,new THREE.MeshPhongMaterial(Object.assign({color:c,shininess:35},o)));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;parent.add(m);return m};
const tex=(base,draw)=>canvasTex(256,(g,s)=>{g.fillStyle=base;g.fillRect(0,0,s,s);draw(g,s)});
const plaster=tex('#ece0c4',(g,s)=>{for(let i=0;i<2500;i++){g.fillStyle=i&1?'#d5c4a0':'#fbf3df';g.fillRect(hash(i)*s,hash(i+.5)*s,3,3)}});
const tiles=tex('#8f3f28',(g,s)=>{for(let r=0;r<8;r++)for(let i=-1;i<9;i++){g.fillStyle=['#a94b2e','#93402a','#b65a36'][(r*5+i+9)%3];g.beginPath();g.roundRect(i*32+(r&1)*16+1,r*32,30,31,[0,0,14,14]);g.fill()}});
const weave=tex('#8a5a2a',(g,s)=>{for(let y=0;y<16;y++)for(let x=0;x<16;x++){g.fillStyle=(x+y)&1?'#c8944e':'#a8742f';g.fillRect(x*16+1,y*16+3,15,10)}});
function house(x,z){const h=group(x,0,z),wood='#5a3a22';
  shine(box(3.6,.35,2.6),'#8d8a82',0,.17,0,h);shine(box(3.4,2,2.4),'#fff',0,1.3,0,h,{map:plaster});
  const tri=new THREE.Shape([new THREE.Vector2(-1.7,0),new THREE.Vector2(1.7,0),new THREE.Vector2(0,1.3)]);
  shine(new THREE.ExtrudeGeometry(tri,{depth:2.4,bevelEnabled:false}),'#e0d2b0',0,2.3,-1.2,h);
  for(const d of[-1,1])shine(box(2.45,.16,2.9),'#fff',d*.98,2.95,0,h,{map:tiles}).rotation.z=-d*.653;
  for(const d of[-1.68,-.62,.62,1.68])shine(box(.13,2,.08),wood,d,1.3,1.23,h);shine(box(3.5,.14,.1),wood,0,2.3,1.23,h);
  shine(box(.85,1.4,.1),'#6b4226',0,1.05,1.23,h);shine(ball(.05),'#e0b84a',.27,1.05,1.32,h);
  for(const d of[-1.15,1.15]){shine(box(.75,.75,.08),wood,d,1.45,1.22,h);shine(box(.62,.62,.08),'#ffd98a',d,1.45,1.24,h,{emissive:'#6a4a10'});shine(box(.05,.62,.04),wood,d,1.45,1.29,h);shine(box(.62,.05,.04),wood,d,1.45,1.29,h);shine(box(.85,.14,.22),wood,d,1,1.3,h);
    for(let i=0;i<4;i++)shine(ball(.08),['#ff6f91','#ffd93a'][i&1],d-.27+i*.18,1.13,1.34,h)}
  shine(box(.4,1.1,.4),'#9a5a44',1,3.3,-.4,h)}
function apple(parent,x,y,z){const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);
  shine(ball(.15),'#c8161d',0,0,0,g,{shininess:90,specular:'#ffd0c0'}).scale.set(1,.92,1);shine(tube(.012,.012,.1),'#4a2e14',0,.17,0,g);
  const l=shine(ball(.06),'#3f8f24',.06,.18,0,g);l.scale.set(1.4,.25,.7);l.rotation.z=.4;return g}
function duck(x){const d=group(x,0,.7),P=(r,c,a,b,z,sx=1,sy=1,sz=1)=>{const m=shine(new THREE.SphereGeometry(r,20,16),c,a,b,z,d,{shininess:12});m.scale.set(sx,sy,sz);return m};
  P(.22,'#f2cf52',0,.27,0,1.35,.95,1);P(.15,'#ffe27a',.16,.29,0);P(.1,'#f2cf52',.2,.43,0,1,1.3,1);P(.14,'#f7d85e',.25,.56,0,1.05,1,.95);
  P(.1,'#8a6428',.21,.65,0,1.3,.45,.9);P(.13,'#a07a30',-.1,.4,0,1.5,.45,.8);P(.07,'#e8801c',.41,.52,0,1.5,.38,1.1);
  P(.08,'#e2b83e',-.31,.34,0,1.4,.55,.7).rotation.z=-.5;
  for(const k of[-1,1]){P(.14,'#d9ac38',-.05,.3,k*.18,1.4,.7,.32).rotation.z=.2;P(.027,'#140c06',.33,.59,k*.115);P(.008,'#fff',.345,.6,k*.138);
    shine(tube(.018,.018,.12),'#e8801c',0,.08,k*.09,d);P(.06,'#e8801c',.04,.025,k*.09,1.4,.3,1)}
  return d}
function basket(){const b=group(BASKET,0,.15),pts=[[0,0],[.34,0],[.45,.18],[.5,.45]].map(v=>new THREE.Vector2(...v));
  shine(new THREE.LatheGeometry(pts,28),'#fff',0,0,0,b,{map:weave,side:THREE.DoubleSide});
  shine(new THREE.TorusGeometry(.5,.045,8,32),'#9a6a2e',0,.45,0,b).rotation.x=Math.PI/2;
  shine(new THREE.TorusGeometry(.48,.035,8,32,Math.PI),'#9a6a2e',0,.45,0,b);
  return Array.from({length:5},(_,i)=>apple(b,[-.22,.2,0,-.1,.14][i],i<3?.4:.55,[.1,.08,-.15,0,.02][i]))}
function extras(){
  things={apples:[],ducks:[],sky:[],posts:[],tree:[],held:[],basket:basket()};
  house(5,-4.6);house(END+15,-4.8);house(DOCK-3,-5.2);
  for(let x=2;x<LEVELS[level].end;x+=7){if(x>DOCK&&x<DOCK+19)continue;put(tube(.05,.06,2.6),mat('#8e2a20','wood'),x,1.3,-2);lantern1(world,x,2.7,-2)}
  things.tree=TREES.flatMap(x=>SPOTS.map(([dx,y])=>apple(world,x+dx,y,-1)));
  for(let i=0;i<8;i++)things.apples.push(apple(world,0,-9,0));
  things.held=[apple(world,0,-9,.45),apple(world,0,-9,.45)];
  // duck pond with stones and reeds
  const pond=shine(new THREE.CircleGeometry(1.8,48),'#2f8fc4',DUCK_HOME,.03,-1.6,world,{shininess:120,specular:'#dff6ff',transparent:true,opacity:.9});pond.rotation.x=-Math.PI/2;
  for(let i=0;i<22;i++){const a=i*.2856;shine(lump(.17,1,.3,i%4+2),'#98a096',DUCK_HOME+Math.cos(a)*1.85,.05,-1.6+Math.sin(a)*1.85,world).scale.y=.6}
  for(let i=0;i<14;i++)shine(tube(.012,.025,.6+hash(i)*.5),'#4f8a2a',DUCK_HOME-1.5+hash(i+.2)*3,.35,-3.1-hash(i+.4)*.4,world);
  for(const x of DUCKS)things.ducks.push(duck(x));
  // lake edges, a rowing boat
  for(const x of[DOCK,DOCK+17])for(const z of[-1.3,1.3])add(tube(.14,.16,1.8),'#6e4c30',x,-.1,z);
  boat=plats.find(q=>q.t==='h');
  // festival posts
  for(const x of POSTS){add(tube(.55,.65,.25),'#9aa39c',x,.12,-.9);const l=lantern1(world,x,.9,-.9,1.8);l.material.emissive.set('#000');things.posts.push(l)}
  for(let i=0;i<45;i++){const l=lantern1(world,END+hash(i)*20,-20,-2-hash(i+.3)*14,1.2);things.sky.push(l)}}

// dragonflies instead of butterflies on this map
flies.forEach((b,i)=>{const old=[...b.children],d=new THREE.Group(),col=['#1fb5a8','#4a6fe0','#8a4fd0'][i%3];b.add(d);b.old=old;b.fly=d;d.wings=[];
  for(let k=0;k<6;k++)shine(ball(.028-k*.002),k&1?'#16323a':col,0,0,.02-k*.055,d,{shininess:100});
  shine(ball(.048),col,0,0,.08,d);for(const s of[-1,1])shine(ball(.03),'#7ad03a',s*.032,.012,.13,d,{shininess:120});
  for(let n=0;n<4;n++){const s=n<2?-1:1,w=new THREE.Group();d.add(w);d.wings.push(w);w.position.z=n&1?.07:.01;
    shine(ball(.1),'#d8f4ff',s*.15,0,0,w,{transparent:true,opacity:.55,shininess:150}).scale.set(1.5,.04,.34)}});
// checkpoints still save here, but nothing marks them
const oldPoint=checkpoint;
checkpoint=function(c,i,w){return mine()?{x:c.x,y:c.y,cloth:new THREE.Mesh(new THREE.PlaneGeometry(.95,.55,10,1),new THREE.MeshLambertMaterial()),fire:new THREE.Group()}:oldPoint(c,i,w)};
const oldReached=reached;
reached=function(i){if(!mine())return oldReached(i);cpi=i};
const oldHud=hud;
hud=function(){oldHud();if(mine())$('hud').textContent=$('hud').textContent.replace(/⚑ \d+\/\d+ · /,'')};
const oldBuild=build;
build=function(n){
  if(pending)pending();
  S1=fresh();fall=[];things=null;boat=null;cine=0;
  const on=LEVELS[n].theme==='village';
  if(on&&!LEVELS[n].p.some(q=>q.t==='h'))LEVELS[n].p.splice(-2,0,{a:DOCK+.1,b:DOCK+.1+BOAT,top:0,t:'h'});
  oldBuild(n);flies.forEach(b=>{b.old.forEach(o=>o.visible=!on);b.fly.visible=on});
  if(!on)return;
  river.position.set(0,-.75,-5);river.bed.position.y=-3;
  extras()};
const oldPlatform=platform;
platform=function(q,T,w){
  const o=oldPlatform(q.t==='h'?Object.assign({},q,{t:'none',key:'a'}):q,T,w);
  if(q.t!=='h')return o;
  // replace the placeholder with a wooden boat
  o.m.clear();o.t='h';const c=(q.a+q.b)/2;
  add(box(BOAT,.2,1.8),'#9a6232',c,-.1,0,o.m);
  for(const z of[-.95,.95])add(box(BOAT+.3,.35,.14),'#7a4a22',c,-.05,z,o.m);
  for(const d of[-1,1]){const oar=add(box(.09,.09,1.8),'#d9b071',c+d*.8,.1,-1.6,o.m);oar.rotation.x=-.35}
  return o};

// ---------- tasks. The host decides; the friend sends button presses ----------
const near=(p,x,r)=>Math.abs(p.x-x)<r&&p.y<1.5;
const aboard=p=>boat&&p.x>boat.a+boat.off-.25&&p.x<boat.b+boat.off+.25&&Math.abs(p.y)<.4;
function use(who){
  const p=who===me?P:F;
  const tree=TREES.findIndex(x=>near(p,x,1.5));
  if(tree>=0&&S1.apples<5){S1.shakes++;S1.tree=tree;S1.by=who;tone(160,.25,'triangle',.15,90)}
  else if(aboard(P)&&aboard(F)&&S1.row<1){
    if(S1.last===who)return;
    S1.last=who;S1.row=Math.min(1,S1.row+.125);tone(300,.3,'sine',.12,150)}
  else POSTS.forEach((x,i)=>{if(near(p,x,.9)){S1.lit[i]=performance.now();tone(660,.4,'sine',.12,880)}})}
const oldAct=act;
act=function(){
  if(!mine())return oldAct();
  if(!playing||freeze>0)return;
  if(host())use(me);else send({t:'use'})};
$('a').onpointerdown=()=>act();
const oldConnect=connect;
connect=function(...a){oldConnect(...a);ws.addEventListener('message',e=>{const m=JSON.parse(e.data);
  if(!mine())return;
  if(m.t==='use'&&host())use(1-me);
  if(m.t==='st'&&!host())S1=m.s})};
let shaken=0;
function tasks(dt,t){
  if(host()&&playing){
    // one shakes, the apple drops from its branch, the other catches it or picks it up, then takes it to the basket
    if(S1.shakes<shaken)shaken=0;
    if(S1.shakes>shaken){shaken=S1.shakes;const now=performance.now(),free=[0,1,2,3].map(i=>S1.tree*4+(i+shaken)%4).find(i=>!(S1.picked[i]>now));
      if(free!==undefined){S1.picked[free]=now+9000;const[dx,y]=SPOTS[free%4];S1.fall.push({x:TREES[S1.tree]+dx,y,v:0,z:-1,by:S1.by,age:0})}}
    for(const a of S1.fall){a.v=Math.min(2.2,a.v+dt*3);a.y=Math.max(.14,a.y-a.v*dt);a.z=Math.min(.2,a.z+dt*1.5);a.age+=dt;
      [me?F:P,me?P:F].forEach((p,i)=>{if(a.y>0&&i!==a.by&&!S1.hold[i]&&a.y<1.7&&near(p,a.x,.65)){a.y=-9;S1.hold[i]=1;sfx('coin')}})}
    S1.fall=S1.fall.filter(a=>a.y>0&&a.age<6);
    [me?F:P,me?P:F].forEach((p,i)=>{if(S1.hold[i]&&near(p,BASKET,.8)){S1.hold[i]=0;S1.apples++;sfx('button')}});
    // ducklings follow a child who is close, and stay once they reach the pond
    S1.ducks.forEach((x,i)=>{if(x===DUCK_HOME)return;
      const p=[P,F].filter(p=>Math.abs(p.x-x)<2.6).sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0];
      if(p){const d=p.x-x-.7-i*.35;S1.ducks[i]=x+Math.max(-dt*3.6,Math.min(dt*3.6,d))}
      if(Math.abs(S1.ducks[i]-DUCK_HOME)<1){S1.ducks[i]=DUCK_HOME;sfx('button')}});
    // festival: both lanterns lit within a few seconds of each other
    const now=performance.now(),win=solo?8000:2500;
    if(!S1.done&&S1.lit.every(v=>v&&now-v<win)){S1.done=true;finish(level+1)}
    if(now-sent1>100){sent1=now;send({t:'st',s:S1})}}
  const home=S1.ducks.filter(x=>x===DUCK_HOME).length;
  gates.forEach(g=>{if((g.keys[0]==='o'&&S1.apples>=5)||(g.keys[0]==='q'&&home===3))g.open=true});
  if(boat){const goal=S1.row*SAIL,off=boat.off+Math.max(-dt*2,Math.min(dt*2,goal-boat.off));boat.d=off-boat.off;if(Math.abs(boat.d)>.5)boat.d=0;boat.off=off;boat.m.position.x=off}}
const oldMove=moveWorld;
moveWorld=function(dt,t){oldMove(dt,t);if(mine())tasks(dt,t)};
// a fall after crossing keeps the boat on the far side
const oldRestart=restart;
restart=function(...a){oldRestart(...a);if(mine()&&boat){S1.row=LEVELS[level].checks[cpi].x>DOCK?1:0;S1.last=-1}};
const next0=next;
next=function(n){
  if(n!==1||!mine())return next0(n);
  playing=false;S1.done=true;cine=performance.now();
  [0,1,2,3,4].forEach(i=>tone([523,659,784,880,1047][i],1.2,'sine',.1,0,i*.5));
  pending=()=>{pending=null;clearTimeout(timer);next0(n)};timer=setTimeout(()=>pending&&pending(),8000)};
const dusk=canvasTex(256,(g,s)=>{const q=g.createLinearGradient(0,0,0,s);q.addColorStop(0,'#141a4a');q.addColorStop(.6,'#8a4a7a');q.addColorStop(1,'#ffb070');g.fillStyle=q;g.fillRect(0,0,s,s)});
const render=gl.render.bind(gl);
gl.render=(s,c)=>{
  if(s===scene&&mine()&&things){const t=performance.now()/1000,k=cine?(performance.now()-cine)/1000:0;
    things.apples.forEach((m,i)=>{const a=S1.fall[i];m.position.set(a?a.x:0,a?a.y:-9,a?a.z:0)});
    things.tree.forEach((m,i)=>m.visible=!(S1.picked[i]>performance.now()));things.basket.forEach((m,i)=>m.visible=i<S1.apples);
    things.held.forEach((m,i)=>{const p=i===me?P:F;m.position.set(p.x+.32,S1.hold[i]?p.y+.85:-9,.45)});
    flies.forEach((b,i)=>b.fly.wings.forEach((w,n)=>w.rotation.x=(n&1?1:-1)*Math.sin(t*38+i+(n>>1))*.45));
    things.ducks.forEach((d,i)=>{const x=S1.ducks[i],moved=x-d.position.x;d.rotation.x=Math.abs(moved)>.001?Math.sin(t*11+i)*.14:0;d.position.x=x;d.position.y=x===DUCK_HOME?.02:Math.abs(Math.sin(t*9+i))*(Math.abs(moved)>.001?.08:0);d.position.z=x===DUCK_HOME?-1.8+i*.45:.7;if(Math.abs(moved)>.001)d.rotation.y=moved>0?0:Math.PI});
    things.posts.forEach((l,i)=>l.material.emissive.set(cine||performance.now()-S1.lit[i]<(solo?8000:2500)?'#ff6a10':'#000'));
    things.sky.forEach((l,i)=>l.position.y=cine?Math.max(-2,(k-hash(i+.7)*3)*2.2)+Math.sin(t+i)*.2:-20);
    if(cine){scene.background=dusk;sun.intensity=Math.max(.35,.85-k*.1);c.position.set(camX,c.position.y,c.position.z+Math.min(k,4));c.lookAt(camX,1+Math.min(k,5),0)}
    else c.position.y+=1.2,c.lookAt(camX,camY+.8,0)}
  render(s,c)};
dusk.dispose=()=>{};
art[0]=(()=>{const c=document.createElement('canvas');c.width=480;c.height=300;const g=c.getContext('2d');
  const fill=(y0,y1,a,b)=>{const q=g.createLinearGradient(0,y0,0,y1);q.addColorStop(0,a);q.addColorStop(1,b);return q};
  const dot=(x,y,rx,ry,col)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill()},poly=(col,...p)=>{g.fillStyle=col;g.beginPath();p.forEach(v=>g.lineTo(...v));g.fill()};
  g.fillStyle=fill(0,190,'#4f8fcf','#ffe3b8');g.fillRect(0,0,480,300);
  dot(120,215,220,80,'#8fae8a');dot(400,220,200,70,'#769c70');g.fillStyle=fill(185,300,'#8cc23c','#3f6f1c');g.fillRect(0,190,480,110);
  for(const x of[55,135,215]){poly('#6a4630',[x-8,225],[x-4,150],[x+4,150],[x+8,225]);
    for(let i=0;i<420;i++){const a=hash(i+x)*6.28,r=Math.sqrt(hash(i+x+.3));dot(x+Math.cos(a)*r*46,130+Math.sin(a)*r*40,5,3,Math.sin(a)<-.2?'#86bd3a':['#3f7a24','#56952c'][i&1])}
    for(let i=0;i<8;i++){const a=hash(i*3+x)*6.28;dot(x+Math.cos(a)*30,135+Math.sin(a)*25,4.5,4.5,'#d0201c')}}
  poly('#ece0c4',[310,215],[310,145],[420,145],[420,215]);poly('#a3472c',[298,150],[365,88],[432,150]);
  for(const x of[322,386]){g.fillStyle='#ffd36a';g.fillRect(x,162,22,22)}g.fillStyle='#6b4226';g.fillRect(354,170,22,45);
  dot(300,265,150,28,fill(237,293,'#8fd0ea','#1f6f9c'));for(let i=0;i<30;i++)dot(190+hash(i)*220,248+hash(i+.5)*34,10,1,'#ffffff77');
  for(const x of[260,310]){dot(x,260,17,10,'#f2cf52');dot(x+13,247,9,9,'#f7d85e');dot(x+23,249,6,3,'#e8801c');dot(x+16,244,1.6,1.6,'#111')}
  for(let i=0;i<400;i++){const x=hash(i+9)*480,y=225+hash(i+9.5)*75;if(y<240||x<150||x>450)poly('#5f9a28',[x,y],[x+2,y-10],[x+4,y])}
  return c.toDataURL('image/jpeg',.9)})();
build(0);cards();
})();
