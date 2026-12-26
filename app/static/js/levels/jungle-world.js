// Map 2 only. Loaded after the other scripts; every wrapper passes other maps through.
(()=>{
const L=LEVELS[1];L.theme='jungle';
THEMES.jungle=Object.assign({},THEMES.dusk,{top:'#0c1c46',low:'#3b6a92',fog:'#24455f',sun:'#c4d8ff',power:.85,hemi:.8,under:'#1c3826',grass:'#3f7a40'});
const mine=()=>LEVELS[level].theme==='jungle',host=()=>solo||!me;
// positions along the path come from the layout, so they stay right if a section is resized
const G=L.gates.map(g=>g.x),END1=G[0],A=END1-18.5,B=G[1]-16.5,C=G[2]-20.5,D=G[3]-24.5,E=G[4]-14.5;
const OWLS=[B+4,B+8,B+12],SONG=[2,0,1],NOTE=[330,440,587],ELDER=B+15;
const WEBS=[C+8,C+15];
const STICKS=[D+4,D+17,D+22],PIT=D+11,TOTEMS=[E+5,E+8,E+11],CODE=[2,0,3],SIGN=['☽','✦','☘','◉'];
const fresh=()=>({wolf:A+9,song:0,sing:0,web:[0,0],burnt:false,got:[0,0,0],has:[0,0],sticks:0,fire:false,tot:[0,1,1]});
let S1=fresh(),things=null,sent=0,nextCall=0;
const who=i=>i===me?P:F,near=(p,x,r)=>Math.abs(p.x-x)<r&&p.y<1.5;
const lit=x=>Math.min(Math.abs(P.x-x),Math.abs(F.x-x))<4.5,WINDOW=()=>solo?10000:3500;
const dive=n=>(Date.now()/1000+n*1.7)%5;   // 3s up, 1s red eyes, 1s under
const add=(g,c,x,y,z,parent=world,glow)=>{const m=mesh(g,c,x,y,z,parent);if(glow)m.material.emissive.set(glow);return m};
const group=(x,y,z)=>{const g=new THREE.Group();g.position.set(x,y,z);world.add(g);return g};
const lamp=(c,x,y,z,r=.1)=>{const m=new THREE.Mesh(ball(r),new THREE.MeshBasicMaterial({color:c,fog:false}));m.position.set(x,y,z);world.add(m);return m};
const sign=(text,color,x,y,z,s=.8)=>{const t=canvasTex(128,g=>{g.font='900 90px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle=color;g.fillText(text,64,70)});
  const m=new THREE.Mesh(new THREE.PlaneGeometry(s,s),new THREE.MeshBasicMaterial({map:t,transparent:true}));m.position.set(x,y,z);world.add(m);return m};

function tree(x,z,s){
  put(tube(.2,.42,5),mat('#3a2a20','bark'),x,2.4*s,z,{sx:s,sy:s,sz:s,rz:(hash(x)-.5)*.16});
  for(const[a,b,r]of[[0,5.3,1.5],[-1.2,4.6,1],[1.2,4.8,1.1]])crown(x+a*s,b*s,z,r*s,['#0f2f1c','#163d24','#1d4a2a'][(x+b|0)%3],60);
  put(tube(.025,.025,2.4),mat('#24482a'),x+.9*s,3.4*s,z+.3,{rz:.08})}
const trail=x=>Math.sin(x*.42)*.38+Math.sin(x*.17)*.16;
const oldLand=land;
land=function(a,b,top,T,w){
  if(T!==THEMES.jungle)return oldLand(a,b,top,T,w);
  const wide=b-a,c=(a+b)/2;
  put(box(wide,4,32),mat('#2f4a2a','dirt'),c,top-2.06,3);
  put(box(wide,.08,32),mat(T.grass,'grass'),c,top-.04,3);
  for(let x=a+.3;x<b-.2;x+=.4){
    put(geo('trail',()=>new THREE.CircleGeometry(.9,10).rotateX(-Math.PI/2)),mat('#8a7050','dirt'),x,top+.012+hash(x)*.006,trail(x),{ry:x*5});
    if(hash(x+9)<.6)for(const d of[-1,1])stoneAt(x,top+.03,trail(x)+d*(.95+hash(x+d)*.25),.07+hash(x*d)*.08,x*7|0)}
  grass(a,b,top,w,T.grass);
  for(let x=a+.5;x<b;x+=1.3){
    const z=hash(x)<.5?-1.8-hash(x+1)*2:2.2+hash(x+2)*5;
    fern(x,top,z,T);
    if(hash(x+3)<.45)put(geo('bush',()=>lump(1,2,.3,7)),mat('#2c5c32','grass'),x+.5,top+.2,z-1,{sx:.6,sy:.45,sz:.6});
    if(hash(x+4)<.25){put(tube(.04,.06,.22),mat('#e8dcc0'),x,top+.11,-1.5);put(ball(.11),mat('#5fe0d0',null,'#1a7a70'),x,top+.24,-1.5,{sy:.55})}}
  for(let x=a+1;x<b;x+=2.6)tree(x,-4.5-hash(x+1)*8,.8+hash(x+2)*.5)};
const oldHorizon=horizon;
horizon=function(end,T){
  if(T!==THEMES.jungle)return oldHorizon(end,T);
  for(let x=-25,i=0;x<end+30;x+=3.5,i++)tree(x,-14-(i%3)*3,1.1+hash(i)*.6);
  // two ridges of real terrain behind the forest
  for(const[z,high,col]of[[-30,7,'#24472f'],[-48,13,'#2b4660']]){
    const g=new THREE.PlaneGeometry(end+180,18,Math.round((end+180)/2),10).rotateX(-Math.PI/2),p=g.attributes.position;
    for(let i=0;i<p.count;i++){const x=p.getX(i),d=p.getZ(i)/18+.5,env=Math.sin(Math.PI*Math.min(1,Math.max(0,d)));
      p.setY(i,env*high*(.7+.3*Math.sin(x*.11+z)+.18*Math.sin(x*.37)+.08*Math.sin(x*1.3+d*7)))}
    g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:col}));m.position.set(end/2,-1,z);world.add(m)}};
// every way through is a natural obstacle, not a door
const rock=(parent,x,y,z,sx,sy,sz,c='#59636a')=>{const m=add(geo('boulder',()=>lump(1,2,.28,6)),c,x,y,z,parent);m.scale.set(sx,sy,sz);m.material.map=TEX.stone;return m};
const tunnel=x=>{for(const d of[-1.6,1.6])rock(world,x+d,1.2,-1.9,.9,1.9,.9);for(let i=-2;i<=2;i++)rock(world,x+i*.85,3.5-Math.abs(i)*.2,-1.2,.8,.65,1.5,i%2?'#59636a':'#4c565e')};
const oldGate=gateAt;
gateAt=function(g,w){
  if(!mine())return oldGate(g,w);
  const o=Object.assign({k:0,open:false},g),d=o.door=new THREE.Group(),key=g.keys[0];d.position.set(g.x,g.y,0);w.add(d);
  if(key==='a'){const log=add(tube(.55,.65,5),'#6a4c34',0,.55,0,d);log.rotation.x=1.57;log.material.map=TEX.bark;
    for(const z of[-1.4,.2,1.6])add(tube(.08,.18,1.3),'#5a402c',0,1.2,z,d).rotation.z=hash(z)-.5}
  else if(key==='c'){const silk=new THREE.LineBasicMaterial({color:'#e8f4ff',transparent:true,opacity:.85}),pts=[],at=(a,r)=>new THREE.Vector3(Math.sin(a)*r*.25,1.6+Math.sin(a)*r,Math.cos(a)*r);
    for(let i=0;i<12;i++){const a=i*Math.PI/6;pts.push(at(0,0),at(a,1.9));for(let r=.35;r<1.9;r+=.3)pts.push(at(a,r),at(a+Math.PI/6,r))}
    d.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts),silk))}
  else if(key==='d')for(let i=0;i<26;i++){const v=add(new THREE.TorusGeometry(.35+hash(i)*.3,.05,5,10),'#4a5a28',hash(i+1)*.5-.25,.25+hash(i+2)*2,hash(i+3)*2.8-1.4,d);v.rotation.set(i,i*2,i*3);
    add(new THREE.ConeGeometry(.05,.28,4),'#c8b890',0,.45,0,v)}
  else for(let i=0;i<3;i++)rock(d,0,.5+i*.95,0,.45,.55,1.5,'#6a737a');
  if(key==='b'||key==='e')tunnel(g.x);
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
  const t=things={eyes:[],crocs:[],owls:[],sticks:[],totems:[],flies:[],bats:[]};
    // the village you are leaving
  for(const x of[-3,1]){put(box(2.2,1.6,2),mat('#5a3a28','wood'),x,.8,-3.6);put(new THREE.ConeGeometry(1.8,1,4),mat('#5a2a20'),x,2.1,-3.6,{ry:.79});lamp('#ffb040',x,1,-2.55,.18)}
  t.torch=[0,1].map(()=>{const g=group(0,0,0),stick=add(tube(.035,.05,.6),'#7a4a24',0,0,0,g);add(tube(.075,.06,.16),'#3a2a1c',0,.36,0,g);
    g.flame=[['#ff7a18',.13,.42],['#ffe060',.07,.26]].map(([c,r,h])=>{const m=new THREE.Mesh(new THREE.ConeGeometry(r,h,8),new THREE.MeshBasicMaterial({color:c,fog:false,transparent:true,opacity:.92}));m.position.y=.44+h/2;g.add(m);return m});
    g.light=new THREE.PointLight('#ffa040',1.5,10,1.3);g.light.position.set(0,.8,.5);g.add(g.light);return g});
  // the forest carries on past both ends of the trail
  for(const x of[-27,LEVELS[level].end+21]){add(box(42,4,32),'#3f7a40',x,-2.04,3).material.map=TEX.grass;for(let i=0;i<14;i++)tree(x-20+i*3,-5-hash(i)*8,.9+hash(i+x)*.4)}
  // the way out is a cave mouth
  const X=LEVELS[level].door;add(new THREE.CircleGeometry(1.5,24),'#020406',X,1.2,-1.9);tunnel(X);
  // the moon's halo
  t.halo=new THREE.Mesh(new THREE.PlaneGeometry(16,16),new THREE.MeshBasicMaterial({map:canvasTex(128,g=>{const h=g.createRadialGradient(64,64,6,64,64,64);h.addColorStop(0,'#e8f0ffcc');h.addColorStop(1,'#a0c0ff00');g.fillStyle=h;g.fillRect(0,0,128,128)}),transparent:true,fog:false,depthWrite:false}));world.add(t.halo);
  // the swamp is one small pool with land all round it
  const stones=plats.filter(q=>q.croc!==undefined),a=stones[0].a-1.2,b=stones[stones.length-1].b+1.2;
  for(const[z,d]of[[10.5,15],[-8,11]]){const m=add(box(b-a,4,d),'#3f7a40',(a+b)/2,-2.04,z);m.material.map=TEX.grass}
  add(new THREE.PlaneGeometry(b-a,5).rotateX(-Math.PI/2),'#1c3a24',(a+b)/2,-.55,0,world,'#0a1c10');
  for(let x=a;x<b;x+=.7)for(const z of[-2.6,2.6])rock(world,x,-.15,z,.4,.3,.35,'#4a5a48');
  // 1: eyes, and their den
  for(let i=0;i<3;i++){const e=group(S1.wolf,.5+i*.25,-.6+i*.6);for(const d of[-.13,.13]){const m=lamp('#ffe14a',0,0,d,.06);e.add(m);m.position.set(0,0,d)}
    add(ball(.35),'#070a0c',.2,-.1,0,e);t.eyes.push(e)}
  put(geo('den',()=>lump(1,2,.3,4)),mat('#20262a','stone'),END1-1.5,1,-2.4,{sx:2.2,sy:1.8,sz:1.4});
  // 2: crocodiles wear the stepping stones' places
  plats.forEach(q=>{if(!(q.croc>=0))return;q.m.visible=false;const c=group((q.a+q.b)/2,0,0),W=q.b-q.a;
    add(box(W,.35,1.1),'#2f4a24',0,-.18,0,c);add(box(.6,.22,.7),'#38562a',W/2-.2,.02,0,c);
    for(let i=0;i<6;i++)add(new THREE.ConeGeometry(.09,.14,4),'#25381c',-W/2+.2+i*.22,.04,-.4,c);
    const eyes=[-.2,.2].map(z=>{const m=lamp('#b8e04a',0,0,0,.06);c.add(m);m.position.set(W/2-.1,.17,z);return m});t.crocs.push({q,c,eyes})});
  // 3: owls, and the elder who sings their order
  [...OWLS,ELDER].forEach((x,i)=>{const s=i<3?1:1.6,o=group(x,0,-1.5);put(tube(.2,.3,1.6*s),mat('#3a2a20','bark'),x,.8*s,-1.5);
    add(ball(.32*s),['#8a6a48','#9a9aa6','#a85a38','#d8d0b8'][i],0,1.9*s,0,o);
    o.eyes=[-.11,.11].map(d=>{const m=lamp('#ffcc33',0,0,0,.07*s);o.add(m);m.position.set(d*s,2*s,.3*s);return m});t.owls.push(o)});
  // 4: the two silk knots that hold the web
  t.knots=WEBS.map(x=>{put(tube(.12,.18,1.6),mat('#4a3424','bark'),x,.8,-1);add(ball(.28),'#e8f0f8',x,1.7,-1,world,'#405060');const f=lamp('#ff7a18',x,2,-.9,.28);return f});
  for(const x of WEBS)add(tube(.015,.015,C+20.5-x),'#dbe8f4',(x+C+20.5)/2,2.5,-1.2,world,'#506070').rotation.z=1.5708;
  // 5: the abandoned camp
  put(new THREE.ConeGeometry(2,2.4,4),mat('#6a6248'),D+15,1.2,-3,{ry:.79,rz:.08});
  for(const[x,y]of[[D+7,.35],[D+7.7,.35],[D+7.3,1]])put(box(.65,.65,.65),mat('#6a4a2a','wood'),x,y,-2.2,{ry:x});
  put(box(1.6,.12,.8),mat('#5a3a20','wood'),D+19,.7,-2,{rz:.2});
  for(let i=0;i<8;i++)stoneAt(PIT+Math.cos(i*.79)*.7,.08,-.9+Math.sin(i*.79)*.5,.18,i);
  t.sticks=STICKS.map(x=>{const g=group(x,.12,-.4);for(let i=0;i<3;i++)add(tube(.04,.05,.8),'#a0784a',0,i*.05,i*.1,g).rotation.z=1.4+i*.2;return g});
  t.pile=group(PIT,.2,-.9);for(let i=0;i<6;i++){const s=add(tube(.05,.06,.9),'#8a6238',0,.2,0,t.pile);s.rotation.set(Math.cos(i),0,Math.sin(i))}
  t.fire=lamp('#ff7a18',PIT,.7,-.9,.35);t.glow=new THREE.PointLight('#ff8a30',0,16,1.3);t.glow.position.set(PIT,2,0);world.add(t.glow);
  t.code=CODE.map((n,i)=>sign(SIGN[n],'#e8d8a0',D+14.3+i*.7,1.2,-1.55,.6));
  // 6: totems
  t.totems=TOTEMS.map(x=>{put(box(.8,1.9,.6),mat('#4a4036','stone'),x,.95,-1.3);return SIGN.map(c=>sign(c,'#8fe8d0',x,1.4,-.98))});
  for(let i=0;i<70;i++)t.flies.push(lamp('#c8ff70',hash(i)*L.end,0,-hash(i+.5)*7,.03));
  for(let i=0;i<5;i++){const b=group(0,6,-6);b.wings=[-1,1].map(d=>{const m=add(new THREE.ConeGeometry(.14,.6,3),'#05080c',d*.3,0,0,b);m.rotation.z=d*-1.57;return m});t.bats.push(b)}
  // flush the batched scenery added above (houses, camp, rocks, edge trees), or it stays invisible
  add(new THREE.PlaneGeometry(LEVELS[level].end+180,36).rotateX(-Math.PI/2),'#24472f',LEVELS[level].end/2,-.06,-30);
  weld(world);sprout(world)}

const oldBuild=build;
build=function(n){
  S1=fresh();things=null;disc.scale.setScalar(1);exit=LEVELS[n].theme==='jungle'?LEVELS[n].door:null;oldBuild(n);exit=null;
  if(!mine())return;
  leaves.forEach(l=>l.visible=false);flies.forEach(b=>{b.old.forEach(o=>o.visible=false);b.fly.visible=false});
  river.visible=river.bed.visible=false;clouds.forEach(c=>c.visible=false);disc.visible=true;disc.material.color.set('#f2f6ff');
  extras()};

// ---------- the hand button ----------
function use(i){
  const p=who(i),owl=OWLS.findIndex(x=>near(p,x,1)),tot=TOTEMS.findIndex(x=>near(p,x,.9)),knot=WEBS.findIndex(x=>near(p,x,1.2)),stick=STICKS.findIndex((x,j)=>!S1.got[j]&&near(p,x,.8));
  if(owl>=0){tone(NOTE[owl],.6,'sine',.2,NOTE[owl]*.8);S1.song=owl===SONG[S1.song]?S1.song+1:0}
  else if(near(p,ELDER,1))S1.sing=Date.now();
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
const oldHurts=hurts;
hurts=function(p){return oldHurts(p)||(mine()&&S1.wolf<END1-3&&p.x>S1.wolf-1.4&&p.x<END1)};
const oldRestart=restart;
restart=function(...a){oldRestart(...a);if(mine()){S1.web=[0,0];if(S1.wolf<END1-3)S1.wolf=A+9}};
const oldMove=moveWorld;
moveWorld=function(dt,t){
  oldMove(dt,t);if(!mine()||!things)return;
  for(const{q}of things.crocs){const d=dive(q.croc);q.solid=d<4;q.top=d<4?q.base:q.base-1}
  if(host()&&playing){
    // the eyes only give way to two flames together
    if(S1.wolf<END1-3&&Math.min(P.x,F.x)>S1.wolf-6.5)S1.wolf+=dt*1.8;
    if(S1.web.every(v=>v&&Date.now()-v<WINDOW()))S1.burnt=true;
    if(Date.now()-sent>100){sent=Date.now();send({t:'js',s:S1})}}
  const open={a:S1.wolf>=END1-3,b:S1.song>=3,c:S1.burnt,d:S1.fire,e:CODE.every((n,i)=>S1.tot[i]===n)};
  gates.forEach(g=>g.open=open[g.keys[0]]);
  if(playing&&Date.now()>nextCall){nextCall=Date.now()+900+Math.random()*2200;   // the jungle never goes quiet
    const r=Math.random();if(r<.5)tone(3800,.12,'sine',.025,3600);else if(r<.7){tone(380,.35,'sine',.06,300);tone(320,.5,'sine',.05,260,.45)}else if(r<.85)tone(140,.18,'square',.04,90);else tone(1500,.25,'triangle',.04,2400)}
};
const render=gl.render.bind(gl);
gl.render=(s,c)=>{
  if(s===scene&&mine()&&things){const t=performance.now()/1000,o=things;
    scene.fog.near=24+zoom;scene.fog.far=85+zoom;
    disc.position.set(camX-9,9.5,-55);disc.scale.setScalar(1.7);o.halo.position.copy(disc.position);o.halo.position.z-=.2;
    o.torch.forEach((g,i)=>{const p=i?F:P;g.position.set(p.x+p.face*.23,p.y+.55,.4);g.rotation.z=-p.face*.22;
      g.flame.forEach((m,j)=>m.scale.set(1,1+Math.sin(t*19+i*3+j)*.2,1));g.light.intensity=1.45+Math.sin(t*15+i*2)*.15});
    gates.forEach(g=>{const k=g.k,d=g.door,key=g.keys[0];d.position.set(g.x,g.y,0);d.visible=k<.98;
      if(key==='a'){d.position.z=-k*6}else if(key==='c'||key==='d'){d.scale.setScalar(1-k*.9)}else d.position.y=g.y-k*3.2});
    o.knots.forEach((f,i)=>{f.visible=S1.burnt?false:Date.now()-S1.web[i]<WINDOW();f.scale.set(1,1.5+Math.sin(t*20)*.3,1)});
    o.eyes.forEach((e,i)=>{e.position.x=S1.wolf+i*.5;e.visible=S1.wolf<END1-3&&(t+i*1.3)%4>.2});
    o.crocs.forEach(k=>{const d=dive(k.q.croc);k.c.position.y+=((d<4?0:-1.1)-k.c.position.y)*.2;k.eyes.forEach(m=>m.material.color.set(d>3?'#ff2a1a':'#b8e04a'))});
    const beat=(Date.now()-S1.sing)/700;o.owls.forEach((w,i)=>{const on=i<3?(beat<3&&SONG[beat|0]===i&&beat%1<.7):true;w.eyes.forEach(m=>m.scale.setScalar(on&&i<3?2:1));w.position.y=on&&i<3?Math.sin(t*20)*.06:0});
    if(beat<3&&(beat|0)!==o.note){o.note=beat|0;const n=NOTE[SONG[o.note]];tone(n,.5,'sine',.18,n*.8)}if(beat>=3)o.note=-1;
        o.sticks.forEach((g,i)=>g.visible=!S1.got[i]&&lit(STICKS[i]));o.pile.visible=S1.sticks>=3;
    o.fire.visible=S1.fire;o.fire.scale.set(1,1.6+Math.sin(t*13)*.3,1);o.glow.intensity=S1.fire?1.8:0;o.code.forEach(m=>m.visible=S1.fire);
    o.totems.forEach((a,i)=>a.forEach((m,n)=>m.visible=S1.tot[i]===n));
    o.flies.forEach((f,i)=>{f.position.y=.6+hash(i+.2)*3+Math.sin(t+i)*.3;f.position.x=hash(i)*L.end+Math.sin(t*.5+i)});
    o.bats.forEach((b,i)=>{b.position.set(camX-20+(t*3+i*9)%40,5+i%3+Math.sin(t*2+i)*.4,-6);b.wings.forEach((w,j)=>w.rotation.x=Math.sin(t*14+i)*.7*(j?1:-1))})}
  render(s,c)};
art[1]=(()=>{const c=document.createElement('canvas'),g=c.getContext('2d');c.width=480;c.height=300;
  const q=g.createLinearGradient(0,0,0,300);q.addColorStop(0,'#030a16');q.addColorStop(1,'#10343a');g.fillStyle=q;g.fillRect(0,0,480,300);
  const glow=(x,y,r,col)=>{const h=g.createRadialGradient(x,y,0,x,y,r);h.addColorStop(0,col);h.addColorStop(1,'#0000');g.fillStyle=h;g.fillRect(x-r,y-r,r*2,r*2)};
  glow(350,70,80,'#c8d8ffaa');
  for(let i=0;i<16;i++){const x=i*33+hash(i)*20;g.fillStyle=i%2?'#06140e':'#0a2016';g.fillRect(x,60,9+hash(i+1)*9,240);for(let j=0;j<5;j++){g.beginPath();g.arc(x+hash(i+j)*60-25,40+hash(i*j+.3)*60,22+hash(j+i*.7)*20,0,7);g.fill()}}
  g.fillStyle='#152018';g.fillRect(0,250,480,50);glow(220,225,110,'#ff9a3ccc');g.fillStyle='#000';g.fillRect(200,215,9,38);g.fillRect(232,220,8,33);g.beginPath();g.arc(204,208,9,0,7);g.arc(236,213,8,0,7);g.fill();g.fillStyle='#ffd060';g.beginPath();g.ellipse(218,207,5,11,0,0,7);g.fill();
  g.fillStyle='#ffe14a';for(const[x,y]of[[390,215],[406,215],[80,190],[93,190]]){g.beginPath();g.arc(x,y,3,0,7);g.fill()}return c.toDataURL('image/jpeg',.9)})();
cards();
})();
