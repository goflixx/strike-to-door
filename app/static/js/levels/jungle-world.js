// Map 2 only. Loaded after the other scripts; every wrapper passes other maps through.
(()=>{
const L=LEVELS[1];L.theme='jungle';
THEMES.jungle=Object.assign({},THEMES.dusk,{top:'#020716',low:'#163456',fog:'#0b1b2e',sun:'#8fb0ff',power:.36,hemi:.38,under:'#08140f',grass:'#1d4636'});
const mine=()=>LEVELS[level].theme==='jungle',host=()=>solo||!me;
const G=L.gates.map(g=>g.x),A=G[0]-18.5,B=G[1]-16.5,C=G[2]-20.5,D=G[3]-24.5,E=G[4]-14.5;
const BOWLS=[A+4,A+10,A+15],WEBS=[C+8,C+15],STICKS=[D+4,D+17,D+22],PIT=D+11,TOTEMS=[E+5,E+8,E+11],CODE=[2,0,3],SIGN=['☽','✦','☘','◉'],PUSHES=8;
// the winding trail; children, props and coins all follow it
const trail=x=>Math.sin(x*.34)*1.25+Math.sin(x*.13)*.45;
const fresh=()=>({bowl:[0,0,0],lit:false,push:0,web:[0,0],burnt:false,got:[0,0,0],has:[0,0],sticks:0,fire:false,tot:[0,1,1]});
let S1=fresh(),things=null,sent=0,nextCall=0,pushed=0;
const who=i=>i===me?P:F,near=(p,x,r)=>Math.abs(p.x-x)<r&&p.y<1.5,WINDOW=()=>solo?12000:6000,burning=v=>v&&Date.now()-v<WINDOW();
const dive=n=>(Date.now()/1000+n*1.7)%5;   // 3s up, 1s red eyes, 1s under
const add=(g,c,x,y,z,parent=world,glow)=>{const m=mesh(g,c,x,y,z,parent);if(glow)m.material.emissive.set(glow);return m};
const group=(x,y,z,parent=world)=>{const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);return g};
const rock=(parent,x,y,z,sx,sy,sz,c='#59636a')=>{const m=add(geo('boulder',()=>lump(1,3,.22,6)),c,x,y,z,parent);m.scale.set(sx,sy,sz);m.material.map=TEX.stone;return m};

// ---------- real-looking fire: soft glowing sprites that lick upward ----------
const soft=stops=>canvasTex(64,g=>{const q=g.createRadialGradient(32,40,1,32,34,30);stops.forEach((c,i)=>q.addColorStop(i/(stops.length-1),c));g.fillStyle=q;g.fillRect(0,0,64,64)});
const TONGUE=[soft(['#ffffff','#ffd050','#ff7a10cc','#ff300000']),soft(['#ffd060','#ff6a10bb','#c0200000'])],HALO=soft(['#ff9a3055','#ff6a1022','#ff500000']);
const sprite=(map,parent)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,fog:false}));parent.add(s);return s};
function fire(parent,x,y,z,size){const f=group(x,y,z,parent);f.size=size;f.halo=sprite(HALO,f);f.parts=Array.from({length:9},(_,i)=>sprite(TONGUE[i<4?0:1],f));f.sparks=Array.from({length:6},()=>sprite(TONGUE[0],f));return f}
function flicker(f,t){const s=f.size;f.halo.scale.setScalar(s*3.2+Math.sin(t*13)*s*.2);f.halo.position.y=s*.4;
  f.parts.forEach((p,i)=>{const k=(t*(1.6+i%3*.3)+i*.37)%1,w=s*(.62-k*.45);p.position.set(Math.sin(t*7+i*2)*s*.1*k,k*s*1.15,0);p.scale.set(w,w*1.7,1);p.material.opacity=1-k*.85});
  f.sparks.forEach((p,i)=>{const k=(t*.7+i*.17)%1;p.position.set(Math.sin(t*3+i*4)*s*.45*k,s*.5+k*s*2.6,0);p.scale.setScalar(s*.07*(1-k))})}
// one wooden torch for each child, held in the hand
const torches=[0,1].map(()=>{const g=new THREE.Group();
  add(tube(.04,.055,.75),'#6a4224',0,.14,0,g).material.map=TEX.bark;
  add(tube(.085,.065,.2),'#2e2016',0,.58,0,g);for(const y of[.5,.57,.64])add(new THREE.TorusGeometry(.082,.014,6,14),'#8a6a40',0,y,0,g).rotation.x=1.57;
  g.fire=fire(g,0,.72,0,.42);g.light=new THREE.PointLight('#ff9438',2.3,12,1.5);g.light.position.set(0,1,.4);g.add(g.light);return g});

function tree(x,z,s){
  put(tube(.2,.42,5),mat('#3a2a20','bark'),x,2.4*s,z,{sx:s,sy:s,sz:s,rz:(hash(x)-.5)*.16});
  for(const a of[-1,1,2])put(tube(.02,.12,.9),mat('#3a2a20','bark'),x+a*.2*s,.3*s,z+(a===2?.3:0),{rz:a===2?0:a*.9,rx:a===2?.9:0,sx:s,sy:s,sz:s});
  for(const[a,b,r]of[[0,5.3,1.5],[-1.2,4.6,1],[1.2,4.8,1.1]])crown(x+a*s,b*s,z,r*s,['#0f2f1c','#163d24','#1d4a2a'][(x+b|0)%3],60);
  put(tube(.025,.025,2.4),mat('#24482a'),x+.9*s,3.4*s,z+.3,{rz:.08})}
const oldLand=land;
land=function(a,b,top,T,w){
  if(T!==THEMES.jungle)return oldLand(a,b,top,T,w);
  const wide=b-a,c=(a+b)/2;
  put(box(wide,4,32),mat('#1e3222','dirt'),c,top-2.06,3);
  put(box(wide,.08,32),mat(T.grass,'grass'),c,top-.04,3);
  for(let x=a+.3;x<b-.1;x+=.28){
    put(geo('trail',()=>new THREE.CircleGeometry(.72,12).rotateX(-Math.PI/2)),mat('#6e5a40','dirt'),x,top+.012+hash(x)*.008,trail(x),{ry:x*5});
    for(const d of[-1,1])if(hash(x*d+9)<.4)stoneAt(x,top+.03,trail(x)+d*(.76+hash(x+d)*.2),.06+hash(x*d)*.09,x*7|0)}
  for(let x=a+.4;x<b;x+=.55){
    const side=hash(x)<.5?-1:1,z=trail(x)+side*(1.2+hash(x+1)*(side<0?2:4.5));
    for(let i=0;i<5;i++)put(geo('blade',()=>new THREE.ConeGeometry(.035,.55,3).translate(0,.27,0)),mat('#2f6a48'),x+i*.05,top,z+i%2*.07,{rz:(i-2)*.3,sy:.6+hash(x+i)});
    if(hash(x+3)<.3)fern(x,top,z-side*.2,T);
    if(hash(x+4)<.1){put(tube(.04,.06,.22),mat('#e8dcc0'),x,top+.11,z);put(ball(.11),mat('#5fe0d0',null,'#1a8a80'),x,top+.24,z,{sy:.55})}}
  for(let x=a+1;x<b;x+=2.4)tree(x,-4.5-hash(x+1)*8,.8+hash(x+2)*.5)};
const oldHorizon=horizon;
horizon=function(end,T){
  if(T!==THEMES.jungle)return oldHorizon(end,T);
  for(let x=-25,i=0;x<end+30;x+=3.3,i++)tree(x,-14-(i%3)*3,1.1+hash(i)*.6);
  for(const[z,high,col]of[[-30,7,'#132a24'],[-48,13,'#18283e']]){
    const g=new THREE.PlaneGeometry(end+180,18,Math.round((end+180)/2),10).rotateX(-Math.PI/2),p=g.attributes.position;
    for(let i=0;i<p.count;i++){const x=p.getX(i),d=p.getZ(i)/18+.5;p.setY(i,Math.sin(Math.PI*Math.min(1,Math.max(0,d)))*high*(.7+.3*Math.sin(x*.11+z)+.18*Math.sin(x*.37)+.08*Math.sin(x*1.3+d*7)))}
    g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:col}));m.position.set(end/2,-1,z);world.add(m)}};
// every way through is a natural obstacle
const tunnel=(x,z)=>{for(const d of[-1.7,1.7])rock(world,x+d,1.2,z-1.9,.9,1.9,.9);for(let i=-2;i<=2;i++)rock(world,x+i*.85,3.6-Math.abs(i)*.2,z-1.2,.8,.65,1.5)};
const oldGate=gateAt;
gateAt=function(g,w){
  if(!mine())return oldGate(g,w);
  const o=Object.assign({k:0,open:false},g),d=o.door=group(g.x,g.y,trail(g.x),w),key=g.keys[0];
  if(key==='a'){const log=add(tube(.55,.65,4.4),'#6a4c34',0,.55,0,d);log.rotation.x=1.57;log.material.map=TEX.bark;
    for(const z of[-1.4,.2,1.6])add(tube(.08,.18,1.3),'#5a402c',0,1.2,z,d).rotation.z=hash(z)-.5}
  else if(key==='b'){d.stone=rock(d,0,1.2,0,1.05,1.35,1.3,'#6a747a');for(let i=0;i<9;i++)add(ball(.2),'#2f5a34',-.3,.3+hash(i)*2,hash(i+1)*2-1,d.stone).scale.set(.5,.3,.8)}
  else if(key==='c'){const silk=new THREE.LineBasicMaterial({color:'#e8f4ff',transparent:true,opacity:.85}),pts=[],at=(a,r)=>new THREE.Vector3(Math.sin(a)*r*.25,1.6+Math.sin(a)*r,Math.cos(a)*r);
    for(let i=0;i<12;i++){const a=i*Math.PI/6;pts.push(at(0,0),at(a,1.9));for(let r=.35;r<1.9;r+=.3)pts.push(at(a,r),at(a+Math.PI/6,r))}
    d.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts),silk))}
  else if(key==='d')for(let i=0;i<26;i++){const v=add(new THREE.TorusGeometry(.35+hash(i)*.3,.05,5,10),'#4a5a28',hash(i+1)*.5-.25,.25+hash(i+2)*2,hash(i+3)*2.8-1.4,d);v.rotation.set(i,i*2,i*3);add(new THREE.ConeGeometry(.05,.28,4),'#c8b890',0,.45,0,v)}
  else{for(let i=0;i<3;i++)rock(d,0,.5+i*.95,0,.45,.55,1.5,'#6a737a');tunnel(g.x,trail(g.x))}
  return o};
const oldPut=put;let exit=null;
put=function(g,m,x,y,z,o){if(exit!==null&&z<=-1&&z>-2&&Math.abs(x-exit)<2)return;oldPut(g,m,x,y,z,o)};
const oldPoint=checkpoint;
checkpoint=function(c,i,w){return mine()?{x:c.x,y:c.y,cloth:new THREE.Mesh(new THREE.PlaneGeometry(.9,.5,10,1),new THREE.MeshLambertMaterial()),fire:new THREE.Group()}:oldPoint(c,i,w)};
const oldReached=reached;
reached=function(i){if(!mine())return oldReached(i);cpi=i};
const oldHud=hud;
hud=function(){oldHud();if(mine())$('hud').textContent=$('hud').textContent.replace(/⚑ \d+\/\d+ · /,'')};

function extras(){
  const t=things={crocs:[],fires:[],sticks:[],totems:[],flies:[],bats:[]};
  for(const x of[-3,1]){const z=trail(x)-3.4;put(box(2.2,1.6,2),mat('#5a3a28','wood'),x,.8,z);put(new THREE.ConeGeometry(1.8,1,4),mat('#5a2a20'),x,2.1,z,{ry:.79});add(box(.4,.5,.05),'#ffb040',x,.9,z+1.02,world,'#ff8a20')}
  // 1: three stone fire bowls
  t.bowls=BOWLS.map(x=>{const z=trail(x)-1.15;put(tube(.14,.22,.9),mat('#5a6066','stone'),x,.45,z);put(tube(.42,.2,.28),mat('#6a7076','stone'),x,1,z);return fire(world,x,1.15,z,.65)});
  // 2: crocodiles
  plats.forEach(q=>{if(q.t!=='s')return;const cx=(q.a+q.b)/2;if(!(q.croc>=0)){q.m.position.z=trail(cx);return}
    q.m.visible=false;const c=group(cx,0,trail(cx)),W=q.b-q.a;add(box(W,.35,1.1),'#2f4a24',0,-.18,0,c);add(box(.6,.22,.7),'#38562a',W/2-.2,.02,0,c);
    for(let i=0;i<6;i++)add(new THREE.ConeGeometry(.09,.14,4),'#25381c',-W/2+.2+i*.22,.04,-.4,c);
    const eyes=[-.2,.2].map(z=>{const m=add(ball(.07),'#b8e04a',W/2-.1,.17,z,c,'#789a20');return m});t.crocs.push({q,c,eyes})});
  // 4: the silk knots
  t.knots=WEBS.map(x=>{const z=trail(x)-1.1;put(tube(.12,.18,1.6),mat('#4a3424','bark'),x,.8,z);add(ball(.28),'#e8f0f8',x,1.7,z,world,'#506878');
    const end=new THREE.Vector3(G[2],2.6,trail(G[2])-1),from=new THREE.Vector3(x,1.8,z);world.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([from,end]),new THREE.LineBasicMaterial({color:'#dbe8f4'})));return fire(world,x,1.8,z+.2,.6)});
  // 5: the abandoned camp
  put(new THREE.ConeGeometry(2,2.4,4),mat('#6a6248'),D+15,1.2,trail(D+15)-3.2,{ry:.79,rz:.08});
  for(const[x,y]of[[D+7,.35],[D+7.7,.35],[D+7.3,1]])put(box(.65,.65,.65),mat('#6a4a2a','wood'),x,y,trail(x)-2.3,{ry:x});
  const pz=trail(PIT)-1.3;for(let i=0;i<8;i++)stoneAt(PIT+Math.cos(i*.79)*.7,.08,pz+Math.sin(i*.79)*.5,.18,i);
  t.sticks=STICKS.map(x=>{const g=group(x,.12,trail(x)-.3);for(let i=0;i<3;i++)add(tube(.04,.05,.8),'#a0784a',0,i*.05,i*.1,g).rotation.z=1.4+i*.2;return g});
  t.pile=group(PIT,.2,pz);for(let i=0;i<6;i++)add(tube(.05,.06,.9),'#8a6238',0,.2,0,t.pile).rotation.set(Math.cos(i),0,Math.sin(i));
  t.fire=fire(world,PIT,.2,pz+.2,1.3);t.glow=new THREE.PointLight('#ff8a30',0,18,1.4);t.glow.position.set(PIT,2,pz+1);world.add(t.glow);
  const tz=trail(D+15)-1.7;t.code=CODE.map((n,i)=>{const s=canvasTex(128,g=>{g.font='900 90px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#ffe8a0';g.fillText(SIGN[n],64,70)});return add(new THREE.PlaneGeometry(.6,.6),'#fff',D+14.3+i*.7,1.2,tz,world)&&world.children[world.children.length-1]});
  t.code.forEach((m,i)=>{m.material=new THREE.MeshBasicMaterial({map:canvasTex(128,g=>{g.font='900 90px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#ffe8a0';g.fillText(SIGN[CODE[i]],64,70)}),transparent:true})});
  // 6: totems
  t.totems=TOTEMS.map(x=>{const z=trail(x)-1.3;put(box(.8,1.9,.6),mat('#4a4036','stone'),x,.95,z);return SIGN.map(c=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(.8,.8),new THREE.MeshBasicMaterial({transparent:true,map:canvasTex(128,g=>{g.font='900 90px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#8fe8d0';g.fillText(c,64,70)})}));m.position.set(x,1.4,z+.32);world.add(m);return m})});
  // cave exit, moon halo, swamp pool, forest beyond both ends
  const X=LEVELS[level].door;add(new THREE.CircleGeometry(1.5,24),'#010204',X,1.2,trail(X)-1.9);tunnel(X,trail(X));
  t.halo=new THREE.Mesh(new THREE.PlaneGeometry(18,18),new THREE.MeshBasicMaterial({map:soft(['#dce8ffaa','#8ab0ff33','#8ab0ff00']),transparent:true,fog:false,depthWrite:false}));world.add(t.halo);
  const st=plats.filter(q=>q.croc!==undefined),a=st[0].a-1.2,b=st[st.length-1].b+1.2;
  for(const[z,d]of[[11,14],[-8,10]]){add(box(b-a,4,d),'#1d4636',(a+b)/2,-2.04,z).material.map=TEX.grass}
  add(new THREE.PlaneGeometry(b-a,7).rotateX(-Math.PI/2),'#0c241c',(a+b)/2,-.55,.5,world,'#04100a');
  for(let x=a;x<b;x+=.7)for(const z of[-3,4])rock(world,x,-.15,z,.4,.3,.35,'#3a483a');
  for(const x of[-27,LEVELS[level].end+21]){add(box(42,4,32),'#1d4636',x,-2.04,3).material.map=TEX.grass;for(let i=0;i<14;i++)tree(x-20+i*3,-5-hash(i)*8,.9+hash(i+x)*.4)}
  add(new THREE.PlaneGeometry(LEVELS[level].end+180,36).rotateX(-Math.PI/2),'#10261c',LEVELS[level].end/2,-.07,-30);
  for(let i=0;i<60;i++)t.flies.push(add(ball(.035),'#c8ff70',hash(i)*L.end,1,-hash(i+.5)*7,world,'#a0e040'));
  for(let i=0;i<5;i++){const bt=group(0,6,-6);bt.wings=[-1,1].map(d=>{const m=add(new THREE.ConeGeometry(.14,.6,3),'#05080c',d*.3,0,0,bt);m.rotation.z=d*-1.57;return m});t.bats.push(bt)}
  coins.forEach(c=>c.position.z=trail(c.position.x));
  weld(world);sprout(world)}

const oldBuild=build;
build=function(n){
  S1=fresh();things=null;pushed=0;torches.forEach(g=>g.parent&&g.parent.remove(g));
  disc.scale.setScalar(1);exit=LEVELS[n].theme==='jungle'?LEVELS[n].door:null;oldBuild(n);exit=null;
  if(!mine())return;
  leaves.forEach(l=>l.visible=false);flies.forEach(b=>{b.old.forEach(o=>o.visible=false);b.fly.visible=false});
  river.visible=river.bed.visible=false;clouds.forEach(c=>c.visible=false);disc.visible=true;disc.material.color.set('#eef4ff');
  extras()};

// ---------- the hand button ----------
let lastPush=0;
function use(i){
  const p=who(i),bowl=BOWLS.findIndex(x=>near(p,x,1.2)),tot=TOTEMS.findIndex(x=>near(p,x,.9)),knot=WEBS.findIndex(x=>near(p,x,1.2)),stick=STICKS.findIndex((x,j)=>!S1.got[j]&&near(p,x,.8));
  if(bowl>=0){S1.bowl[bowl]=Date.now();tone(200,.8,'sawtooth',.08,480)}
  else if(S1.push<PUSHES&&near(p,G[1]-1,2.6)){
    if(![P,F].every(q=>near(q,G[1]-1,2.6))){tone(70,.3,'square',.08,55);return}
    if(Date.now()-lastPush<350)return;lastPush=Date.now();S1.push++}
  else if(tot>=0){S1.tot[tot]=(S1.tot[tot]+1)%4;sfx('box')}
  else if(knot>=0){S1.web[knot]=Date.now();tone(200,1,'sawtooth',.08,500)}
  else if(stick>=0&&!S1.has[i]){S1.got[stick]=1;S1.has[i]=1;sfx('box')}
  else if(S1.has[i]&&near(p,PIT,1.2)){S1.has[i]=0;S1.sticks++;sfx('button')}
  else if(near(p,PIT,1.2)&&S1.sticks>=3){S1.fire=true;tone(160,1.5,'sawtooth',.1,420)}}
const oldAct=act;
act=function(){
  if(!mine())return oldAct();
  if(!playing||freeze>0)return;
  if(host())use(me);else send({t:'ju'})};
$('a').onpointerdown=()=>act();
const oldConnect=connect;
connect=function(...a){oldConnect(...a);ws.addEventListener('message',e=>{const m=JSON.parse(e.data);
  if(!mine())return;
  if(m.t==='ju'&&host())use(1-me);
  if(m.t==='js'&&!host())S1=m.s})};
const oldMove=moveWorld;
moveWorld=function(dt,t){
  oldMove(dt,t);if(!mine()||!things)return;
  for(const{q}of things.crocs){const d=dive(q.croc);q.solid=d<4;q.top=d<4?q.base:q.base-1}
  if(host()&&playing){
    if(S1.bowl.every(burning))S1.lit=true;
    if(S1.web.every(burning))S1.burnt=true;
    if(Date.now()-sent>100){sent=Date.now();send({t:'js',s:S1})}}
  const open={a:S1.lit,b:S1.push>=PUSHES,c:S1.burnt,d:S1.fire,e:CODE.every((n,i)=>S1.tot[i]===n)};
  gates.forEach(g=>g.open=open[g.keys[0]]);
  if(S1.push>pushed)tone(60,.5,'sawtooth',.14,40);pushed=S1.push;
  if(playing&&Date.now()>nextCall){nextCall=Date.now()+900+Math.random()*2200;   // the jungle never goes quiet
    const r=Math.random();if(r<.5)tone(3800,.12,'sine',.025,3600);else if(r<.7){tone(380,.35,'sine',.06,300);tone(320,.5,'sine',.05,260,.45)}else if(r<.85)tone(140,.18,'square',.04,90);else tone(1500,.25,'triangle',.04,2400)}};
const render=gl.render.bind(gl);
gl.render=(s,c)=>{
  if(s===scene&&mine()&&things){const t=performance.now()/1000,o=things;
    scene.fog.near=18+zoom;scene.fog.far=70+zoom;
    disc.position.set(camX-9,9.5,-55);disc.scale.setScalar(1.7);o.halo.position.copy(disc.position);o.halo.position.z-=.2;
    // walk along the winding trail, torch held up in the hand nearer the camera
    kids.forEach((k,i)=>{const p=i===me?P:F,arm=k.limbs[p.face>0?2:3],g=torches[i];
      k.position.z=trail(p.x)+(i?.22:-.18);
      arm.rotation.set(-.75,0,0);arm.joint.rotation.set(-.95,0,0);
      if(g.parent!==arm.joint)arm.joint.add(g);g.position.set(0,-.3,.02);g.rotation.set(1.7,0,0);
      flicker(g.fire,t+i*3);g.light.intensity=2.2+Math.sin(t*15+i*2)*.18+Math.sin(t*37)*.1});
    mark.position.z=trail(P.x);
    o.bowls.forEach((f,i)=>{f.visible=S1.lit||burning(S1.bowl[i]);flicker(f,t+i)});
    o.knots.forEach((f,i)=>{f.visible=!S1.burnt&&burning(S1.web[i]);flicker(f,t+i*2)});
    o.fire.visible=S1.fire;flicker(o.fire,t);o.glow.intensity=S1.fire?2+Math.sin(t*11)*.3:0;
    gates.forEach(g=>{const k=g.k,d=g.door,key=g.keys[0],z=trail(g.x);d.position.set(g.x,g.y,z);d.visible=k<.98;
      if(key==='a')d.position.z=z-k*6;
      else if(key==='b'){d.position.set(g.x+S1.push*.04,g.y,z-S1.push*.09-k*6);d.stone.rotation.x=-S1.push*.22-k*5}
      else if(key==='c'||key==='d')d.scale.setScalar(1-k*.9);else d.position.y=g.y-k*3.2});
    o.crocs.forEach(k=>{const d=dive(k.q.croc);k.c.position.y+=((d<4?0:-1.1)-k.c.position.y)*.2;k.eyes.forEach(m=>{m.material.color.set(d>3?'#ff2a1a':'#b8e04a');m.material.emissive.set(d>3?'#c01008':'#789a20')})});
    o.sticks.forEach((g,i)=>g.visible=!S1.got[i]);o.pile.visible=S1.sticks>=3;o.code.forEach(m=>m.visible=S1.fire);
    o.totems.forEach((a,i)=>a.forEach((m,n)=>m.visible=S1.tot[i]===n));
    o.flies.forEach((f,i)=>f.position.set(hash(i)*L.end+Math.sin(t*.5+i),.6+hash(i+.2)*3+Math.sin(t+i)*.3,-hash(i+.5)*7+2));
    o.bats.forEach((b,i)=>{b.position.set(camX-20+(t*3+i*9)%40,5+i%3+Math.sin(t*2+i)*.4,-6);b.wings.forEach((w,j)=>w.rotation.x=Math.sin(t*14+i)*.7*(j?1:-1))})}
  render(s,c)};
art[1]=(()=>{const c=document.createElement('canvas'),g=c.getContext('2d');c.width=480;c.height=300;
  const q=g.createLinearGradient(0,0,0,300);q.addColorStop(0,'#030a16');q.addColorStop(1,'#10343a');g.fillStyle=q;g.fillRect(0,0,480,300);
  const glow=(x,y,r,col)=>{const h=g.createRadialGradient(x,y,0,x,y,r);h.addColorStop(0,col);h.addColorStop(1,'#0000');g.fillStyle=h;g.fillRect(x-r,y-r,r*2,r*2)};
  glow(350,70,80,'#c8d8ffaa');
  for(let i=0;i<16;i++){const x=i*33+hash(i)*20;g.fillStyle=i%2?'#06140e':'#0a2016';g.fillRect(x,60,9+hash(i+1)*9,240);for(let j=0;j<5;j++){g.beginPath();g.arc(x+hash(i+j)*60-25,40+hash(i*j+.3)*60,22+hash(j+i*.7)*20,0,7);g.fill()}}
  g.strokeStyle='#5a4430';g.lineWidth=34;g.beginPath();g.moveTo(240,310);g.bezierCurveTo(100,270,380,240,230,200);g.stroke();glow(220,225,110,'#ff9a3ccc');return c.toDataURL('image/jpeg',.9)})();
cards();
})();
