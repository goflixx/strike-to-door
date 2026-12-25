// Map 1 only: village scenery and tasks. Loaded after game.js.
(()=>{
const L=LEVELS[0];L.theme='village';
const mine=()=>LEVELS[level].theme==='village',host=()=>solo||!me;
THEMES.village=Object.assign({},THEMES.day,{top:'#5d9fd6',low:'#e8f4fb',fog:'#cfe3ea',grass:'#7cbc2c',water:'#2f8fc4'});
// where things stand (same numbers on both devices)
const TREE=19,DUCK_HOME=47,DUCKS=[30,35,40],DOCK=57,BOAT=3.2,SAIL=17-BOAT-.2,END=81,POSTS=[END+5,END+10];
const fresh=()=>({shakes:0,apples:0,ducks:DUCKS.slice(),row:0,last:-1,lit:[0,0],done:false});
let S1=fresh(),fall=[],things=null,boat=null,sent1=0,cine=0,pending=null,timer=0;
const board=document.createElement('div');board.style.cssText='position:fixed;top:62px;left:50%;transform:translateX(-50%);z-index:3;padding:8px 16px;border-radius:20px;background:#fff3dcee;color:#5a2a12;font:700 14px sans-serif;text-align:center;max-width:80vw;pointer-events:none';board.hidden=true;document.body.append(board);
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
  grass(a,b,top,w,T.grass);
  for(let x=a+1;x<b;x+=3.4){const k=hash(x),z=-5-hash(x+1)*7;
    if(k<.6)broadleaf(x,top,z,.9+hash(x+2)*.5,T,w);else pine(x,top,z,1+hash(x+3)*.4,T,w);
    stoneAt(x+1.4,top+.05,-2.4-hash(x+4),.18+k*.2,x|0);
    for(let i=0;i<4;i++)flower(x+i*.35,top,-1.5-hash(x+i)*1.2,['#fff','#ffd93a','#ff7aa8'][i%3])}
  for(let x=a+.3;x<b;x+=1.1){put(box(.12,.8,.12),mat('#b3361f','wood'),x,top+.4,-3.6)}
  put(box(wide,.1,.1),mat('#b3361f','wood'),c,top+.72,-3.6)};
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
function house(x,z){const h=group(x,0,z);add(box(3.4,2,2.4),'#c9532f',0,1,0,h);add(box(.8,1.4,.1),'#5a3418',0,.7,1.25,h);
  for(const[y,r]of[[2.45,2.9],[3.25,1.9]]){const roof=add(new THREE.ConeGeometry(r,.9,4),'#d9b071',0,y,0,h);roof.rotation.y=Math.PI/4}
  for(const d of[-1.5,1.5])lantern1(h,d,1.7,1.45)}
function extras(){
  things={apples:[],ducks:[],sky:[],posts:[]};
  house(5,-4.6);house(END+15,-4.8);house(DOCK-3,-5.2);
  for(let x=2;x<LEVELS[level].end;x+=7){if(x>DOCK&&x<DOCK+19)continue;put(tube(.05,.06,2.6),mat('#8e2a20','wood'),x,1.3,-2);lantern1(world,x,2.7,-2)}
  // the apple tree
  add(tube(.3,.45,3),'#7a5a42',TREE,1.5,-1.6);
  for(const[a,b,r]of[[0,3.9,1.5],[-1.2,3.4,1],[1.2,3.5,1.1]])add(lump(r,2,.2,3),'#4f9a2c',TREE+a,b,-1.6);
  for(let i=0;i<9;i++)add(ball(.14),'#e0301e',TREE+Math.sin(i*2.4)*1.5,3.3+Math.cos(i*1.7)*.7,-.3);
  for(let i=0;i<8;i++){const m=add(ball(.2),'#e0301e',TREE,-9,0);things.apples.push(m)}
  // ducklings and their pond
  const pond=add(new THREE.CircleGeometry(1.8,24),'#2f8fc4',DUCK_HOME,.03,-1.6);pond.rotation.x=-Math.PI/2;
  for(const x of DUCKS){const d=group(x,0,.7);add(ball(.22),'#ffd83a',0,.24,0,d).scale.set(1.3,1,1);add(ball(.15),'#ffd83a',.22,.52,0,d);
    add(box(.14,.06,.12),'#ff8a1a',.38,.5,0,d);add(ball(.03),'#111',.3,.57,.12,d);things.ducks.push(d)}
  // lake edges, a rowing boat
  for(const x of[DOCK,DOCK+17])for(const z of[-1.3,1.3])add(tube(.14,.16,1.8),'#6e4c30',x,-.1,z);
  boat=plats.find(q=>q.t==='h');
  // festival posts
  for(const x of POSTS){add(tube(.55,.65,.25),'#9aa39c',x,.12,-.9);const l=lantern1(world,x,.9,-.9,1.8);l.material.emissive.set('#000');things.posts.push(l)}
  for(let i=0;i<45;i++){const l=lantern1(world,END+hash(i)*20,-20,-2-hash(i+.3)*14,1.2);things.sky.push(l)}}

const oldBuild=build;
build=function(n){
  if(pending)pending();
  S1=fresh();fall=[];things=null;boat=null;cine=0;
  const on=LEVELS[n].theme==='village';
  if(on&&!LEVELS[n].p.some(q=>q.t==='h'))LEVELS[n].p.splice(-2,0,{a:DOCK+.1,b:DOCK+.1+BOAT,top:0,t:'h'});
  oldBuild(n);board.hidden=!on;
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
  if(near(p,TREE,1.6)&&S1.apples<5){S1.shakes++;tone(160,.25,'triangle',.15,90)}
  else if(aboard(P)&&aboard(F)&&S1.row<1){
    if(S1.last===who)return toast('Take turns: now your friend rows');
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
    // apples: one shakes, the other stands under the falling fruit
    if(S1.shakes>shaken){shaken=S1.shakes;fall.push({x:TREE+2.2+hash(shaken*7.3)*4,y:4.2})}
    if(S1.shakes<shaken)shaken=0;
    for(const a of fall){a.y-=dt*1.1;if(a.y<1.6&&[P,F].some(p=>near(p,a.x,.6))){a.y=-9;S1.apples=Math.min(5,S1.apples+1);sfx('coin')}}
    fall=fall.filter(a=>a.y>.1);S1.fall=fall.map(a=>[a.x,a.y]);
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
  if(boat){const goal=S1.row*SAIL,off=boat.off+Math.max(-dt*2,Math.min(dt*2,goal-boat.off));boat.d=off-boat.off;if(Math.abs(boat.d)>.5)boat.d=0;boat.off=off;boat.m.position.x=off}
  board.textContent=S1.apples<5?`🍎 One shakes the tree (hand button), the other catches: ${S1.apples}/5`:home<3?`🦆 Walk close to the ducklings and lead them to the pond: ${home}/3`:
    S1.row<1?'🚣 Both get in the boat, then take turns pressing the hand button':'🏮 Stand at one lantern each and press the hand button together'}
const oldMove=moveWorld;
moveWorld=function(dt,t){oldMove(dt,t);if(mine())tasks(dt,t)};
// a fall after crossing keeps the boat on the far side
const oldRestart=restart;
restart=function(...a){oldRestart(...a);if(mine()&&boat){S1.row=LEVELS[level].checks[cpi].x>DOCK?1:0;S1.last=-1}};
const next0=next;
next=function(n){
  if(n!==1||!mine())return next0(n);
  playing=false;S1.done=true;cine=performance.now();board.hidden=true;
  [0,1,2,3,4].forEach(i=>tone([523,659,784,880,1047][i],1.2,'sine',.1,0,i*.5));
  pending=()=>{pending=null;clearTimeout(timer);next0(n)};timer=setTimeout(()=>pending&&pending(),8000)};
const dusk=canvasTex(256,(g,s)=>{const q=g.createLinearGradient(0,0,0,s);q.addColorStop(0,'#141a4a');q.addColorStop(.6,'#8a4a7a');q.addColorStop(1,'#ffb070');g.fillStyle=q;g.fillRect(0,0,s,s)});
const render=gl.render.bind(gl);
gl.render=(s,c)=>{
  if(s===scene&&mine()&&things){const t=performance.now()/1000,k=cine?(performance.now()-cine)/1000:0;
    const f=S1.fall||[];things.apples.forEach((m,i)=>m.position.set(f[i]?f[i][0]:0,f[i]?f[i][1]:-9,.2));
    things.ducks.forEach((d,i)=>{const x=S1.ducks[i],moved=x-d.position.x;d.position.x=x;d.position.y=x===DUCK_HOME?.02:Math.abs(Math.sin(t*9+i))*(Math.abs(moved)>.001?.08:0);d.position.z=x===DUCK_HOME?-1.8+i*.45:.7;if(Math.abs(moved)>.001)d.rotation.y=moved>0?0:Math.PI});
    things.posts.forEach((l,i)=>l.material.emissive.set(cine||performance.now()-S1.lit[i]<(solo?8000:2500)?'#ff6a10':'#000'));
    things.sky.forEach((l,i)=>l.position.y=cine?Math.max(-2,(k-hash(i+.7)*3)*2.2)+Math.sin(t+i)*.2:-20);
    if(cine){scene.background=dusk;sun.intensity=Math.max(.35,.85-k*.1);c.position.set(camX,c.position.y,c.position.z+Math.min(k,4));c.lookAt(camX,1+Math.min(k,5),0)}
    else c.position.y+=1.2,c.lookAt(camX,camY+.8,0)}
  render(s,c)};
dusk.dispose=()=>{};
art[0]=(()=>{const pic=canvasTex(480,(g,s)=>{g.fillStyle='#bfe0f2';g.fillRect(0,0,s,s);g.fillStyle='#6fae2e';g.beginPath();g.ellipse(140,300,300,110,0,0,7);g.fill();g.fillStyle='#2f8fc4';g.fillRect(0,330,s,150);
  g.fillStyle='#c9532f';g.fillRect(280,220,100,80);g.fillStyle='#d9b071';g.beginPath();g.moveTo(255,225);g.lineTo(330,165);g.lineTo(405,225);g.fill();
  g.fillStyle='#ff5a2a';for(const[x,y]of[[90,110],[170,70],[250,120],[420,90]]){g.beginPath();g.ellipse(x,y,16,20,0,0,7);g.fill()}});return pic.image.toDataURL('image/jpeg',.88)})();
build(0);cards();
})();
