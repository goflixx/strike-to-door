// Map 1 only. Loaded after game.js; every wrapper does nothing special on other maps.
(()=>{
const lost=()=>LEVELS[level].theme==='lost',SEALS=['u','v','w'];
THEMES.lost={top:'#0b0524',low:'#5b2f8f',fog:'#2c1a55',sun:'#d9c2ff',power:.8,hemi:.75,under:'#1d4a7a',hill:'#3b2a68',near:'#2a1d4f',water:'#1a0b3a',deep:'#0b0524',leaf:['#4b2c86','#6a3fb0','#2f6fb5'],grass:'#6650a8'};
LEVELS[0].theme='lost';   // 'night' until now, so game.js can do its first build
Object.assign(KEYCOL,{u:'#ffc94a',v:'#4ac8ff',w:'#c46bff'});
const rock='#6a5f8c',gold=()=>mat('#ffd36a',null,'#b87a10'),blue=()=>mat('#7fd8ff',null,'#1676b0'),violet=()=>mat('#c58bff',null,'#6a22b0');
const shard=()=>geo('ld-shard',()=>new THREE.OctahedronGeometry(1));
const cone=()=>geo('ld-under',()=>new THREE.ConeGeometry(1,1,7,3).rotateX(Math.PI));
function island(x,y,z,r,depth){
  put(cone(),mat(rock,'stone'),x,y-depth/2,z,{sx:r,sy:depth,sz:r*.7,ry:x});
  put(geo('ld-cap',()=>new THREE.CylinderGeometry(1,1,.3,9)),mat('#6650a8','grass'),x,y,z,{sx:r,sz:r*.7})}

const oldLand=land;
land=function(a,b,top,T,w){
  if(T!==THEMES.lost)return oldLand(a,b,top,T,w);
  const wide=b-a,c=(a+b)/2;
  // the top slab is exactly as wide as the collision, so what you see is what you stand on
  put(new THREE.BoxGeometry(wide,.3,4),mat('#6650a8','grass'),c,top-.15,0);
  put(new THREE.BoxGeometry(wide,.9,3.9),mat(rock,'stone'),c,top-.75,0);
  put(new THREE.BoxGeometry(wide,.07,.05),violet(),c,top-.45,1.98);
  const n=Math.max(1,Math.round(wide/4)),s=wide/n;
  for(let i=0;i<n;i++){const x=a+s*(i+.5),d=2.2+hash(x)*2.8;
    put(cone(),mat(rock,'stone'),x,top-1.1-d/2,0,{sx:s*.56,sy:d,sz:1.9,ry:x});
    put(geo('ld-rune',()=>new THREE.TorusGeometry(.2,.035,6,3+3)),gold(),x,top-.8,1.97,{rz:x});
    put(shard(),i%2?blue():violet(),x+s*.3,top+.5,-1.7,{sx:.16,sy:.55,sz:.16,rz:hash(x+1)-.5});
    if(hash(x+2)<.5){put(box(.45,2+hash(x+3)*2,.45),mat('#8b80ad','stone'),x-s*.2,top+1.2,-1.75,{rz:(hash(x+4)-.5)*.25});
      put(box(.62,.16,.62),gold(),x-s*.2,top+2.6+hash(x+3),-1.75,{ry:x})}}};

const oldHorizon=horizon;
horizon=function(end,T){
  if(T!==THEMES.lost)return oldHorizon(end,T);
  for(let x=-30,i=0;x<end+40;x+=13,i++){
    const y=-3+(i*7)%11,z=-18-(i%3)*9,r=2+i%3;
    island(x,y,z,r,4+i%4);
    for(let j=0;j<4;j++)put(box(.9,.35,1),mat('#8b80ad','stone'),x-1.5+j*.8,y+.5+j*.55,z,{ry:j*.3});   // stairs to nowhere
    put(box(.7,3+i%4,.7),mat('#4d3d7d','stone'),x+r*.5,y+2,z-1,{rz:(i%2?.2:-.2)});
    put(shard(),[gold(),blue(),violet()][i%3],x-r*.4,y+5,z,{sx:.4,sy:1.1,sz:.4});
    if(i%3===1){put(geo('ld-ring',()=>new THREE.TorusGeometry(6,.45,8,40)),mat('#4d3d7d','stone'),x,8,-46,{ry:.4,rz:i});
      put(geo('ld-ring2',()=>new THREE.TorusGeometry(4.8,.08,6,40)),violet(),x,8,-46,{ry:-.5})}}};

const sky=canvasTex(512,(g,s)=>{const q=g.createLinearGradient(0,0,0,s);q.addColorStop(0,'#070318');q.addColorStop(.6,'#3a1c6e');q.addColorStop(1,'#2c1a55');g.fillStyle=q;g.fillRect(0,0,s,s);
  for(const[x,y,r,c]of[[130,150,170,'#8a3cc866'],[390,100,140,'#2a78d066'],[330,270,110,'#e0a03a40']]){const n=g.createRadialGradient(x,y,0,x,y,r);n.addColorStop(0,c);n.addColorStop(1,'#0000');g.fillStyle=n;g.fillRect(0,0,s,s)}
  for(let i=0;i<260;i++){g.globalAlpha=.2+hash(i)*.8;g.fillStyle='#fff';g.fillRect(hash(i+.3)*s,hash(i+.7)*s*.75,1.5,1.5)}g.globalAlpha=1});
// the world beyond the last door: a glimpse only
const beyond=canvasTex(256,(g,s)=>{const q=g.createLinearGradient(0,0,0,s);q.addColorStop(0,'#0f8f8a');q.addColorStop(.6,'#ffd9a0');q.addColorStop(.62,'#0c5560');q.addColorStop(1,'#04222c');g.fillStyle=q;g.fillRect(0,0,s,s);
  g.fillStyle='#fff6dc';for(const[x,y,r]of[[80,60,30],[178,92,12]]){g.beginPath();g.arc(x,y,r,0,7);g.fill()}
  g.fillStyle='#123a44';for(const[x,h]of[[40,50],[105,90],[130,120],[158,70],[215,45]]){g.beginPath();g.moveTo(x-9,158);g.lineTo(x,158-h);g.lineTo(x+9,158);g.fill();g.fillRect(x-.5,162,1,h/3)}});

let fx=null,cine=0,pending=null,timer=0,sealed={};
function extras(){
  const L=LEVELS[level],D=L.door,y=L.p[L.p.length-1].top;
  fx={D,y,crystals:[],orbs:[],doors:[],sealAt:[]};
  const add=(geom,color,x,yy,z,basic)=>{const m=new THREE.Mesh(geom,basic?new THREE.MeshBasicMaterial({color}):new THREE.MeshLambertMaterial({color}));m.position.set(x,yy,z);world.add(m);return m};
  for(let x=4,i=0;x<L.end;x+=9,i++){const c=add(shard(),['#ffd36a','#7fd8ff','#c58bff'][i%3],x,6+i%4,-5-i%3,true);c.scale.set(.3,.8,.3);fx.crystals.push(c)}
  // a rune on each fork stone, so it vanishes together with the stone
  plats.forEach(q=>{if(!q.rune)return;q.hit=0;const t=canvasTex(128,g=>{g.font='900 88px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle=q.rune==='◯'?'#ffd36a':'#8fd8ff';g.fillText(q.rune,64,70)});
    const m=new THREE.Mesh(new THREE.PlaneGeometry(.8,.8),new THREE.MeshBasicMaterial({map:t,transparent:true}));m.position.set((q.a+q.b)/2,q.top-.5,1.15);q.m.add(m)});
  // the three seals glow where you find them
  plates.filter(p=>SEALS.includes(p.key)).forEach(p=>{const c=add(shard(),'#55506a',p.x,p.y+2.3,-.6,true);c.scale.set(.25,.6,.25);fx.sealAt.push({key:p.key,m:c})});
  // the giant door stands just in front of the engine's small arch
  add(new THREE.PlaneGeometry(4.6,6.4),'#fff',D,y+3.2,-.83,true).material.map=beyond;
  for(const d of[-1,1]){const s=add(box(2.3,6.4,.14),'#2d2150',D+d*1.15,y+3.2,-.72);const r=new THREE.Mesh(new THREE.TorusGeometry(.6,.07,6,6),gold());r.position.set(-d*.3,0,.09);s.add(r);fx.doors.push({m:s,x:D+d*1.15,d});
    add(box(.8,7.4,.8),'#8b80ad',D+d*2.75,y+3.7,-.9)}
  add(box(6.3,.8,.9),'#8b80ad',D,y+7,-.9);
  SEALS.forEach((k,i)=>fx.orbs.push(add(ball(.28),'#3a3358',D+(i-1)*1.4,y+7.8,-.7,true)))}

const oldBuild=build;
build=function(n){
  if(pending)pending();
  cine=0;sealed={};fx=null;
  oldBuild(n);
  const on=lost();
  [...flies,...leaves].forEach(o=>on?scene.remove(o):scene.add(o));
  if(on){scene.background=sky;river.visible=river.bed.visible=false;clouds.forEach(c=>c.visible=false);disc.material.color.set('#c9a8ff');extras()}};
// skyTex results are disposed on rebuild; keep ours alive for the next visit
sky.dispose=()=>{};

const oldMove=moveWorld;
moveWorld=function(dt,t){
  oldMove(dt,t);
  if(!lost())return;
  for(const q of plats){if(!q.rune||q.rune==='◯')continue;
    if(!q.hit&&playing&&[P,F].some(p=>p.x>q.a-.25&&p.x<q.b+.25&&Math.abs(p.y-q.top)<.08)){q.hit=t;sfx('fall')}
    const e=q.hit?t-q.hit:0;if(e>3)q.hit=0;q.solid=!(q.hit&&e>.2&&e<=3);q.m.visible=q.solid}
  for(const p of plates)if(SEALS.includes(p.key)&&p.on&&playing&&!sealed[p.key]){sealed[p.key]=true;tone(520,.8,'sine',.15,1040);toast(`Ancient seal awakened (${Object.keys(sealed).length}/3)`)}
  if(SEALS.every(k=>sealed[k]))gates.forEach(g=>{if(g.keys.includes('u'))g.open=true})};

// ---------- ending: seals light one by one, the door parts, then the level completes ----------
const oldNext=next;
next=function(n){
  if(n!==1||!lost()||!fx)return oldNext(n);
  playing=false;cine=performance.now();
  [0,1,2].forEach(i=>tone(262*(1+i*.25),1.4,'triangle',.14,0,i*.8));tone(60,3,'sawtooth',.08,180,2.4);
  pending=()=>{pending=null;clearTimeout(timer);oldNext(n)};
  timer=setTimeout(()=>pending&&pending(),7000)};

const render=gl.render.bind(gl);
gl.render=(s,c)=>{
  if(fx&&s===scene){const t=performance.now()/1000,k=cine?(performance.now()-cine)/1000:0;
    fx.crystals.forEach((m,i)=>{m.rotation.y=t+i;m.position.y=6+i%4+Math.sin(t+i)*.5});
    fx.sealAt.forEach(o=>{o.m.rotation.y=t;o.m.material.color.set(sealed[o.key]?KEYCOL[o.key]:'#55506a')});
    fx.orbs.forEach((m,i)=>{const lit=cine?k>i*.8:sealed[SEALS[i]];m.material.color.set(lit?KEYCOL[SEALS[i]]:'#3a3358');m.scale.setScalar(cine&&lit?1.3+Math.sin(t*6+i)*.15:1)});
    const open=Math.max(0,Math.min(1,(k-2.6)/3));
    fx.doors.forEach(o=>{o.m.position.x=o.x+o.d*open*2.2});
    if(cine){hemi.intensity=.75+open*.8;const e=Math.min(1,k/2);
      c.position.lerp(V.set(fx.D,fx.y+3.6,c.aspect>1?12-open*3:20-open*3),e*.9);c.lookAt(fx.D,fx.y+3.4,0)}}
  render(s,c)};

const pic=canvasTex(480,(g,s)=>{g.drawImage(sky.image,0,0,s,s);
  for(const[x,y,w]of[[90,330,150],[300,260,190],[210,150,80]]){g.fillStyle='#4a3d70';g.beginPath();g.moveTo(x-w/2,y);g.lineTo(x+w/2,y);g.lineTo(x,y+w*.7);g.fill();g.fillStyle='#8a6fd0';g.fillRect(x-w/2,y-8,w,12)}
  g.drawImage(beyond.image,268,150,64,105);g.strokeStyle='#ffd36a';g.lineWidth=7;g.strokeRect(268,150,64,105)});
art[0]=pic.image.toDataURL('image/jpeg',.88);
build(0);cards();
})();
