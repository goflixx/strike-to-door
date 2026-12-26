// Map 2 only. Loaded after the other scripts; every wrapper passes other maps through.
(()=>{
const L=LEVELS[1];L.theme='jungle';
THEMES.jungle=Object.assign({},THEMES.dusk,{top:'#01030d',low:'#0d2040',fog:'#08131f',sun:'#88a8ff',power:.3,hemi:.32,under:'#050d09',grass:'#173a2c'});
const mine=()=>LEVELS[level].theme==='jungle',host=()=>solo||!me;
const G=L.gates.map(g=>g.x),A=G[0]-18.5,B=G[1]-16.5,C=G[2]-20.5,D=G[3]-24.5,E=G[4]-14.5,CAVE=G[5]-11;
const BOWLS=[A+4,A+10,A+15],POLE=B+6,LEVER=[G[1]-3.6,G[1]-1.3],WEBS=[C+8,C+15],STICKS=[D+4,D+18,D+22],PIT=D+11,TOTEMS=[E+5,E+8,E+11],SIGN=['☽','✦','☘','◉'],PUSHES=3;
const SPIDERS=[C+5,C+11.5,C+18],SNAKES=[B+9,E+12.8],SPIKES=[CAVE+19.3,CAVE+21.3];
const trail=x=>Math.sin(x*.34)*1.25+Math.sin(x*.13)*.45;
const fresh=()=>{const pool=[0,1,2,3],code=[0,1,2].map(()=>pool.splice(Math.random()*pool.length|0,1)[0]);
  return{bowl:[0,0,0],bowlBy:[-1,-1,-1],lit:false,pole:0,push:0,web:[0,0],webBy:[-1,-1],burnt:false,got:[0,0,0],has:[0,0],laid:[],fire:false,code,tot:code.map(n=>(n+1+(Math.random()*3|0))%4),turned:[0,0],msg:['',-1,0]}};
let S1=fresh(),things=null,sent=0,nextCall=0,pushed=0,heard=0,burnSeen=0,cause='',hinted={},up=[0,0],dawn=-1,sky=null,snapped=0;
const who=i=>i===me?P:F,near=(p,x,r)=>Math.abs(p.x-x)<r&&p.y<1.5,WINDOW=()=>solo?14000:8000,burning=v=>!!v&&Date.now()-v<WINDOW();
const dive=n=>(Date.now()/1000+n*1.7)%5;
const say=(i,text)=>{if(S1.msg[0]!==text||Date.now()-S1.msg[2]>3000)S1.msg=[text,i,Date.now()]};
const add=(g,c,x,y,z,parent=world,glow)=>{const m=mesh(g,c,x,y,z,parent);if(glow)m.material.emissive.set(glow);return m};
const group=(x,y,z,parent=world)=>{const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);return g};
const rock=(parent,x,y,z,sx,sy,sz,c='#59636a')=>{const m=add(geo('boulder',()=>lump(1,3,.22,6)),c,x,y,z,parent);m.scale.set(sx,sy,sz);m.material.map=TEX.stone;return m};
const limb=(a,b,r,c,parent)=>{const d=b.clone().sub(a),m=add(tube(r*.7,r,d.length()),c,0,0,0,parent);m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return m};
const vec=(x,y,z)=>new THREE.Vector3(x,y,z);
const picture=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);return new THREE.CanvasTexture(c)};
const flat=(w,h,map,x,y,z,parent=world,o={})=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial(Object.assign({map,transparent:true,depthWrite:false},o)));m.position.set(x,y,z);parent.add(m);return m};

// ---------- fire: soft glowing sprites that lick upward ----------
const soft=stops=>canvasTex(64,g=>{const q=g.createRadialGradient(32,40,1,32,34,30);stops.forEach((c,i)=>q.addColorStop(i/(stops.length-1),c));g.fillStyle=q;g.fillRect(0,0,64,64)});
const TONGUE=[soft(['#ffffff','#ffd050','#ff7a10cc','#ff300000']),soft(['#ffd060','#ff6a10bb','#c0200000'])],HALO=soft(['#ff9a3055','#ff6a1022','#ff500000']),GOLD=soft(['#fff2b0cc','#ffc83a44','#ffc00000']),MIST=soft(['#bfd8ff30','#9ab8ff14','#80a0ff00']);
const sprite=(map,parent)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,fog:false}));parent.add(s);return s};
function fire(parent,x,y,z,size){const f=group(x,y,z,parent);f.size=size;f.halo=sprite(HALO,f);f.parts=Array.from({length:9},(_,i)=>sprite(TONGUE[i<4?0:1],f));f.sparks=Array.from({length:6},()=>sprite(TONGUE[0],f));return f}
function flicker(f,t){if(!f.visible)return;const s=f.size;f.halo.scale.setScalar(s*3.2+Math.sin(t*13)*s*.2);f.halo.position.y=s*.4;
  f.parts.forEach((p,i)=>{const k=(t*(1.6+i%3*.3)+i*.37)%1,w=s*(.62-k*.45);p.position.set(Math.sin(t*7+i*2)*s*.1*k,k*s*1.15,0);p.scale.set(w,w*1.7,1);p.material.opacity=1-k*.85});
  f.sparks.forEach((p,i)=>{const k=(t*.7+i*.17)%1;p.position.set(Math.sin(t*3+i*4)*s*.45*k,s*.5+k*s*2.6,0);p.scale.setScalar(s*.07*(1-k))})}

// ---------- things held in the hands ----------
const stickModel=()=>{const g=new THREE.Group();add(tube(.035,.045,.75),'#b0895a',0,0,0,g);add(tube(.018,.025,.25),'#b0895a',.07,.14,0,g).rotation.z=-.8;return g};
const poleModel=()=>{const g=new THREE.Group();add(tube(.07,.09,1.9),'#8a6238',0,0,0,g).material.map=TEX.bark;for(const y of[-.6,.6])add(new THREE.TorusGeometry(.09,.02,6,12),'#c9a063',0,y,0,g).rotation.x=1.57;return g};
const torches=[0,1].map(()=>{const g=new THREE.Group();
  add(tube(.04,.055,.75),'#6a4224',0,.14,0,g).material.map=TEX.bark;
  add(tube(.085,.065,.2),'#2e2016',0,.58,0,g);for(const y of[.5,.57,.64])add(new THREE.TorusGeometry(.082,.014,6,14),'#8a6a40',0,y,0,g).rotation.x=1.57;
  g.fire=fire(g,0,.72,0,.42);g.light=new THREE.PointLight('#ff9438',2.3,11,1.5);g.light.position.set(0,1,.4);g.add(g.light);return g});
const held=[0,1].map(()=>({stick:stickModel(),pole:poleModel()}));

// ---------- the ground: a soft earth path that winds, and rolling waves instead of steps ----------
const pathTex=picture(256,128,(g,w,h)=>{let n=5;const R=()=>(n=(n*16807)%2147483647)/2147483647;
  const q=g.createLinearGradient(0,0,0,h);[[0,'#4a3a2400'],[.18,'#54432acc'],[.35,'#806845'],[.5,'#8f7650'],[.65,'#806845'],[.82,'#54432acc'],[1,'#4a3a2400']].forEach(([a,c])=>q.addColorStop(a,c));g.fillStyle=q;g.fillRect(0,0,w,h);
  g.globalCompositeOperation='source-atop';for(let i=0;i<900;i++){g.fillStyle=['#2e2314','#b49a70','#5d4a2e','#a08a66'][i%4];g.globalAlpha=.2+R()*.5;g.beginPath();g.ellipse(R()*w,h*.12+R()*h*.76,.6+R()*2.6,.6+R()*1.6,0,0,7);g.fill()}});
pathTex.wrapS=THREE.RepeatWrapping;
function ribbon(q){const n=Math.max(2,Math.ceil((q.b-q.a)/.25)),pos=[],uv=[],ix=[];
  for(let i=0;i<=n;i++){const x=q.a+(q.b-q.a)*i/n,y=surf(q,x)+.035,w=.92+Math.sin(x*2.1)*.07+Math.sin(x*5.3)*.04;pos.push(x,y,trail(x)-w,x,y,trail(x)+w);uv.push(x/4,0,x/4,1);if(i<n){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
  const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({map:pathTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));m.receiveShadow=true;world.add(m)}
function tree(x,z,s){
  put(tube(.2,.42,5),mat('#3a2a20','bark'),x,2.4*s,z,{sx:s,sy:s,sz:s,rz:(hash(x)-.5)*.16});
  for(const a of[-1,1,2])put(tube(.02,.12,.9),mat('#3a2a20','bark'),x+a*.2*s,.3*s,z+(a===2?.3:0),{rz:a===2?0:a*.9,rx:a===2?.9:0,sx:s,sy:s,sz:s});
  for(const[a,b,r]of[[0,5.3,1.5],[-1.2,4.6,1],[1.2,4.8,1.1]])crown(x+a*s,b*s,z,r*s,['#0f2f1c','#163d24','#1d4a2a'][Math.abs((x+b|0)%3)],60);
  put(tube(.025,.025,2.4),mat('#24482a'),x+.9*s,3.4*s,z+.3,{rz:.08})}
const inCave=x=>x>CAVE+3&&x<CAVE+23;
function greenery(q){const y=x=>surf(q,x);
  for(let x=q.a+.4;x<q.b;x+=.55){const side=hash(x)<.5?-1:1,z=trail(x)+side*(1.25+hash(x+1)*(side<0?2:4.5));
    for(let i=0;i<5;i++)put(geo('blade',()=>new THREE.ConeGeometry(.035,.55,3).translate(0,.27,0)),mat('#2a6244'),x+i*.05,y(x),z+i%2*.07,{rz:(i-2)*.3,sy:.6+hash(x+i)});
    if(hash(x+3)<.3&&!inCave(x))fern(x,y(x),z-side*.2,THEMES.jungle);
    if(hash(x+4)<.1){put(tube(.04,.06,.22),mat('#e8dcc0'),x,y(x)+.11,z);put(ball(.11),mat('#5fe0d0',null,'#1a8a80'),x,y(x)+.24,z,{sy:.55})}
    if(hash(x+7)<.25)stoneAt(x,y(x)+.04,trail(x)+side*(.95+hash(x)*.15),.07+hash(x*3)*.07,x*7|0)}
  for(let x=q.a+1;x<q.b;x+=2.4)if(x<CAVE+3)tree(x,-4.5-hash(x+1)*8,.8+hash(x+2)*.5)}
const oldLand=land;
land=function(a,b,top,T,w){
  if(T!==THEMES.jungle)return oldLand(a,b,top,T,w);
  put(box(b-a,4,32),mat('#1a2e1e','dirt'),(a+b)/2,top-2.06,3);put(box(b-a,.08,32),mat(T.grass,'grass'),(a+b)/2,top-.04,3);
  const q={a,b,top};ribbon(q);greenery(q)};
const oldPlatform=platform;
platform=function(q,T,w){
  if(!q.wave||T!==THEMES.jungle)return oldPlatform(q,T,w);
  const o=Object.assign({amp:0,vy:0,ph:0},q,{m:new THREE.Group(),base:q.top,off:0,d:0,dy:0,fell:0,solid:true,timer:0});w.add(o.m);
  const s=new THREE.Shape();s.moveTo(q.a,-4);for(let i=0;i<=32;i++){const x=q.a+(q.b-q.a)*i/32;s.lineTo(x,surf(q,x))}s.lineTo(q.b,-4);
  const g=new THREE.ExtrudeGeometry(s,{depth:32,bevelEnabled:false,UVGenerator:{generateTopUV:(G,v,a,b,c)=>[a,b,c].map(i=>new THREE.Vector2(v[i*3]/2,v[i*3+1]/2)),generateSideWallUV:(G,v,a,b,c,d)=>[a,b,c,d].map(i=>new THREE.Vector2(v[i*3]/1.4,v[i*3+2]/1.4))}});
  const m=new THREE.Mesh(g,[mat('#1a2e1e','dirt'),mat(T.grass,'grass')]);m.position.z=-13;m.receiveShadow=true;w.add(m);ribbon(o);greenery(o);return o};
const oldHorizon=horizon;
horizon=function(end,T){
  if(T!==THEMES.jungle)return oldHorizon(end,T);
  for(let x=-25,i=0;x<CAVE+24;x+=3.3,i++)tree(x,-14-(i%3)*3,1.1+hash(i)*.6);
  for(const[z,high,col]of[[-30,7,'#1a3a30'],[-48,13,'#243858']]){
    const g=new THREE.PlaneGeometry(end+180,18,Math.round((end+180)/2),10).rotateX(-Math.PI/2),p=g.attributes.position;
    for(let i=0;i<p.count;i++){const x=p.getX(i),d=p.getZ(i)/18+.5,low=x+end/2>CAVE+28?.55:1;p.setY(i,low*Math.sin(Math.PI*Math.min(1,Math.max(0,d)))*high*(.7+.3*Math.sin(x*.11+z)+.18*Math.sin(x*.37)+.08*Math.sin(x*1.3+d*7)))}
    g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:col}));m.position.set(end/2,-1,z);world.add(m)}};

// ---------- every way through is an obstacle ----------
const tunnel=(x,z)=>{for(const d of[-1.7,1.7])rock(world,x+d,1.2,z-1.9,.9,1.9,.9);for(let i=-2;i<=2;i++)rock(world,x+i*.85,3.6-Math.abs(i)*.2,z-1.2,.8,.65,1.5)};
const oldGate=gateAt;
gateAt=function(g,w){
  if(!mine())return oldGate(g,w);
  const key=g.keys[0],o=Object.assign({k:0,open:false,half:{a:.8,b:1.5,c:.5,d:.65,e:.75,f:.55}[key]},g),d=o.door=group(g.x,g.y,trail(g.x),w);
  if(key==='a'){const log=add(tube(.55,.65,4.4),'#6a4c34',0,.55,0,d);log.rotation.x=1.57;log.material.map=TEX.bark;
    for(const z of[-1.4,.2,1.6])add(tube(.08,.18,1.3),'#5a402c',0,1.2,z,d).rotation.z=hash(z)-.5}
  else if(key==='b'){d.stone=group(0,1.2,0,d);rock(d.stone,0,0,0,1.15,1.35,1.35,'#6a747a');for(let i=0;i<9;i++)add(ball(.2),'#2f5a34',-.5+hash(i+4),-.9+hash(i)*2,.9+hash(i+1)*.35,d.stone).scale.set(.9,.6,.5)}
  else if(key==='c'){const pts=[],at=(a,r)=>vec(Math.sin(a*3)*r*.06,1.7+Math.sin(a)*r,Math.cos(a)*r);
    for(let i=0;i<16;i++){const a=i*Math.PI/8,b=a+Math.PI/8;for(let r=0;r<2.2;r+=.22)pts.push(at(a,r),at(a,r+.22));for(let r=.3;r<2.2;r+=.27){const m=at(a+Math.PI/16,r*.93);pts.push(at(a,r),m,m,at(b,r))}}
    const geom=new THREE.BufferGeometry().setFromPoints(pts);geom.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(pts.length*3).fill(.9),3));
    d.web=new THREE.LineSegments(geom,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.92}));d.web.base=pts;d.web.frustumCulled=false;d.add(d.web);
    d.burn=Array.from({length:7},(_,i)=>{const f=fire(d,0,0,0,.55);f.visible=false;return f})}
  else if(key==='d')for(let i=0;i<26;i++){const v=add(new THREE.TorusGeometry(.35+hash(i)*.3,.05,5,10),'#4a5a28',hash(i+1)*.5-.25,.25+hash(i+2)*2,hash(i+3)*2.8-1.4,d);v.rotation.set(i,i*2,i*3);add(new THREE.ConeGeometry(.05,.28,4),'#c8b890',0,.45,0,v)}
  else if(key==='e'){for(let i=0;i<3;i++)rock(d,0,.5+i*.95,0,.45,.55,1.5,'#6a737a');tunnel(g.x,trail(g.x))}
  else{const slab=add(box(.7,3.6,2.8),'#55606e',0,1.8,0,d);slab.material.map=TEX.stone;
    for(const y of[.8,1.8,2.8]){add(new THREE.TorusGeometry(.26,.045,6,20),'#38d6a0',0,y,1.43,d,'#1a9a70');add(box(.07,.4,.04),'#38d6a0',0,y,1.43,d,'#1a9a70')}}
  return o};
const oldPut=put;let exit=null;
put=function(g,m,x,y,z,o){if(exit!==null&&z<=-1&&z>-2&&Math.abs(x-exit)<2)return;oldPut(g,m,x,y,z,o)};
const oldPoint=checkpoint;
checkpoint=function(c,i,w){return mine()?{x:c.x,y:c.y,cloth:new THREE.Mesh(new THREE.PlaneGeometry(.9,.5,10,1),new THREE.MeshLambertMaterial()),fire:new THREE.Group()}:oldPoint(c,i,w)};
const oldReached=reached;
reached=function(i){if(!mine())return oldReached(i);cpi=i};
const oldHud=hud;
hud=function(){oldHud();if(mine())$('hud').textContent=$('hud').textContent.replace(/⚑ \d+\/\d+ · /,'')};

// ---------- a real crocodile: the children stand on its back ----------
const scales=(base,line)=>picture(128,128,g=>{g.fillStyle=base;g.fillRect(0,0,128,128);g.strokeStyle=line;g.lineWidth=2.5;for(let y=0;y<9;y++)for(let x=0;x<9;x++){g.beginPath();g.ellipse(x*16+(y&1)*8,y*16,7.5,6.5,0,0,7);g.stroke()}});
function crocodile(cx,z,W,face){const skin=new THREE.MeshLambertMaterial({map:scales('#56703a','#1f2d14'),emissive:'#0a1406'}),belly=new THREE.MeshLambertMaterial({color:'#9a9a62'});
  const c=group(cx,0,z);c.scale.x=face;   // face -1 looks back toward the children
  const part=(g,m,x,y,z,p=c)=>{const e=new THREE.Mesh(g,m);e.position.set(x,y,z);e.castShadow=true;p.add(e);return e};
  const blob=(x,y,z,sx,sy,sz,m=skin,p=c)=>{const e=part(geo('croc',()=>lump(1,3,.05,3)),m,x,y,z,p);e.scale.set(sx,sy,sz);return e};
  blob(0,-.3,0,W*.62,.3,.56);blob(0,-.42,0,W*.55,.2,.5,belly);
  const ridge=(x,y,z,s,p=c)=>{const e=add(geo('scute',()=>new THREE.ConeGeometry(.07,.14,4)),'#2b3d1c',x,y,z,p);e.scale.set(s*1.3,s,s*.6);return e};
  for(let i=0;i<8;i++)for(const d of[-.17,.17])ridge(-W*.45+i*W*.128,-.03,d,.8);
  // head, long jaws and teeth
  blob(W*.6,-.2,0,.36,.24,.34);const head=group(W*.6+.2,-.18,0,c);
  blob(.34,.02,0,.45,.1,.2,skin,head);blob(.72,.03,0,.14,.11,.17,skin,head);
  const jaw=group(0,-.08,0,head);blob(.36,-.05,0,.46,.07,.17,belly,jaw);
  for(let i=0;i<8;i++)for(const d of[-1,1]){const x=.14+i*.085,tz=d*(.17-i*.007);add(geo('fang',()=>new THREE.ConeGeometry(.018,.075,5)),'#f2ecd0',x,-.06,tz,head).rotation.x=Math.PI;add(geo('fang',()=>new THREE.ConeGeometry(.018,.075,5)),'#f2ecd0',x+.04,.01,tz*.94,jaw)}
  for(const d of[-.07,.07])add(ball(.035),'#1a240f',.82,.13,d,head);
  const eyes=[-.17,.17].map(d=>{blob(.03,.13,d,.11,.1,.09,skin,head);const e=add(ball(.06),'#e8d03a',.07,.18,d*1.12,head,'#8a7010');add(box(.018,.085,.02),'#050500',.04,0,d>0?.045:-.045,e);return e});
  // four splayed legs with claws
  for(const x of[-W*.33,W*.33])for(const d of[-1,1]){limb(vec(x,-.32,d*.4),vec(x+.1,-.52,d*.68),.13,'#4a6232',c);limb(vec(x+.1,-.52,d*.68),vec(x+.25,-.6,d*.74),.08,'#4a6232',c);for(const k of[-.06,0,.06])add(geo('claw',()=>new THREE.ConeGeometry(.018,.09,4)),'#d8d0a8',x+.31,-.6,d*.74+k,c).rotation.z=-1.57}
  // tail: a chain of joints that swings
  const tail=[];let p=group(-W*.55,-.26,0,c);
  for(let i=0;i<8;i++){const s=1-i*.105;blob(-.1,0,0,.17,.23*s,.3*s,skin,p);ridge(-.1,.22*s,0,s*1.2,p);tail.push(p);p=group(-.19,-.012,0,p)}
  return{c,jaw,eyes,tail}}

// ---------- spiders, snakes and falling stone: death, with a warning first ----------
function spider(x){const g=group(x,4.2,trail(x)),dark='#15101a';
  const belly=add(ball(.34),dark,0,.18,-.12,g,'#08040c');belly.scale.set(1,.95,1.15);add(ball(.2),'#221a28',0,-.05,.22,g);
  for(const[d,s]of[[1,.13],[-1,.09]])add(new THREE.ConeGeometry(.08,s,4),'#e02020',0,.2+d*.08,.27,g,'#901010').rotation.x=d>0?Math.PI:0;
  for(const[a,y,r]of[[-.08,0,.05],[.08,0,.05],[-.15,.06,.028],[.15,.06,.028]])add(ball(r),'#ff2a1a',a,y,.39,g,'#ff1000');
  for(const d of[-.07,.07])add(new THREE.ConeGeometry(.035,.17,5),'#d8d0c0',d,-.19,.36,g).rotation.x=Math.PI;
  g.legs=[];for(const d of[-1,1])for(let i=0;i<4;i++){const l=group(d*.12,0,.14-i*.11,g),knee=vec(d*(.42+i%3*.03),.36,.22-i*.15);limb(vec(0,0,0),knee,.045,dark,l);limb(knee,vec(d*(.72+i%2*.06),-.25,.35-i*.24),.032,dark,l);g.legs.push(l)}
  g.thread=new THREE.Line(new THREE.BufferGeometry().setFromPoints([vec(0,0,0),vec(0,1,0)]),new THREE.LineBasicMaterial({color:'#cfe0f0',transparent:true,opacity:.6}));g.thread.frustumCulled=false;g.add(g.thread);g.x0=x;return g}
function snake(x){const z=trail(x)-.1,g=group(x,0,z),skin=scales('#8a7a28','#20200c'),m=new THREE.MeshLambertMaterial({map:skin,emissive:'#141004'});
  for(let i=0;i<3;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(.34-i*.09,.1-i*.008,8,24),m);r.rotation.x=1.57;r.position.set(.1,.1+i*.14,0);g.add(r)}
  g.neck=Array.from({length:10},()=>{const e=new THREE.Mesh(ball(.09),m);g.add(e);return e});
  g.head=group(0,0,0,g);add(ball(.13),'#9a8a30',0,0,0,g.head).scale.set(1.5,.7,1);for(const d of[-.09,.09])add(ball(.03),'#ff3018',-.08,.06,d,g.head,'#ff1800');
  add(box(.2,.012,.03),'#e0304a',-.24,-.03,0,g.head);g.x0=x;g.hit=0;return g}
function spike(x){const z=trail(x),g=group(x,4.4,z),m=add(new THREE.ConeGeometry(.26,1.2,7),'#8290a4',0,0,0,g,'#101828');m.rotation.x=Math.PI;m.material.map=TEX.stone;
  const sh=new THREE.Mesh(new THREE.CircleGeometry(.5,18),new THREE.MeshBasicMaterial({color:'#ff3a20',transparent:true,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.set(x,.06,z);world.add(sh);g.mark=sh;g.x0=x;return g}
function dangers(t){const o=things;
  o.spiders.forEach((s,i)=>{const k=(t+i*1.3)%3.8,low=.85;let y=4.3;
    if(k>=1.9&&k<2.1)y=4.3-(k-1.9)/.2*(4.3-low);else if(k>=2.1&&k<2.7)y=low;else if(k>=2.7)y=low+(k-2.7)/1.1*(4.3-low);
    s.safe=S1.burnt;s.gone=S1.burnt?Math.min(8,(s.gone||0)+.05):0;s.position.set(s.x0+(k>1.4&&k<1.9?Math.sin(t*60)*.05:0),y+s.gone,trail(s.x0));s.visible=s.gone<7.9;
    s.legs.forEach((l,n)=>l.rotation.z=Math.sin(t*(k<1.9?4:14)+n*1.7)*.14);s.thread.scale.y=7-y})
  o.snakes.forEach((s,i)=>{const k=(t+i*1.7)%3.4,strike=k>2.4&&k<2.95,warn=k>1.8&&k<=2.4;
    s.hit+=((strike?1:0)-s.hit)*.35;const hx=-s.hit*1.25+(warn?.18:0),hy=.85-s.hit*.45+(warn?.15:0);
    s.head.position.set(hx+Math.sin(t*2+i)*.05,hy,0);s.neck.forEach((e,n)=>{const q=n/10;e.position.set(hx*q,.3+(hy-.3)*q+Math.sin(q*Math.PI)*.2,Math.sin(q*6+t*5)*.05)});s.live=strike})
  o.spikes.forEach((s,i)=>{const k=(t+i*1.6)%3.2,fall=Math.max(0,k-2);s.drop=4.4-fall*fall*16;s.visible=s.drop>.2;
    s.position.set(s.x0+(k>1.3&&k<2?Math.sin(t*55)*.05:0),Math.max(.6,s.drop),trail(s.x0));s.mark.material.opacity=k>.9&&fall<.55?.45:0})}
const oldHurts=hurts;
hurts=function(p){
  if(oldHurts(p))return true;
  if(!mine()||!things)return false;
  if(things.spiders.some(s=>!s.safe&&Math.abs(p.x-s.x0)<.55&&Math.abs(p.y+.8-s.position.y)<.6))return !!(cause='The death spider caught you. Watch it shake, then run under.');
  if(things.snakes.some(s=>s.live&&p.x>s.x0-1.45&&p.x<s.x0-.1&&p.y<.7))return !!(cause='Snake bite! Jump over its strike.');
  if(things.spikes.some(s=>Math.abs(p.x-s.x0)<.45&&s.drop>p.y&&s.drop<p.y+1.6))return !!(cause='Falling stone! Wait for the red mark to clear.');
  return false};
const oldDie=die;
die=function(){if(!mine())return oldDie();const why=cause||(P.y<0||F.y<0?'The crocodiles got you!':'The jungle got you.');cause='';up=[0,0];oldDie();toast('💀 '+why)};

// ---------- the scenery and tasks ----------
function extras(){
  const t=things={crocs:[],fires:[],sticks:[],totems:[],flies:[],bats:[],mist:[],crystals:[],birds:[]};
  for(const x of[-3,1]){const z=trail(x)-3.4;put(box(2.2,1.6,2),mat('#5a3a28','wood'),x,.8,z);put(new THREE.ConeGeometry(1.8,1,4),mat('#5a2a20'),x,2.1,z,{ry:.79});add(box(.4,.5,.05),'#ffb040',x,.9,z+1.02,world,'#ff8a20')}
  const earth=(x,z,r)=>{put(geo('mound',()=>lump(1,2,.18,4)),mat('#5a4028','dirt'),x,.02,z,{sx:r,sy:r*.28,sz:r*.8});for(let i=0;i<8;i++)stoneAt(x+Math.cos(i*.785)*r,.05,z+Math.sin(i*.785)*r*.8,.1,i)};
  // 1: three cold stone lamps on mounds of earth
  t.bowls=BOWLS.map(x=>{const z=trail(x)-1.35;earth(x,z,.75);put(tube(.14,.24,.9),mat('#5a6066','stone'),x,.55,z);put(tube(.42,.2,.28),mat('#6a7076','stone'),x,1.1,z);put(tube(.34,.34,.04),mat('#14100c'),x,1.25,z);
    const f=fire(world,x,1.25,z,.7);f.pool=flat(4,3,GOLD,x,.09,z+.6,world,{blending:THREE.AdditiveBlending});f.pool.rotation.x=-Math.PI/2;return f});
  // 2: crocodiles
  let n=0;plats.forEach(q=>{if(q.t!=='s')return;const cx=(q.a+q.b)/2;if(!(q.croc>=0)){q.m.position.z=trail(cx);return}
    q.m.visible=false;t.crocs.push(Object.assign(crocodile(cx,trail(cx),q.b-q.a,n++%2?1:-1),{q}))});
  // the lever: a long branch, a groove under the boulder
  t.pole=poleModel();t.pole.rotation.z=1.57;t.pole.position.set(POLE,.14,trail(POLE));world.add(t.pole);
  t.glint=sprite(GOLD,world);t.lever=group(G[1]-2.2,.14,trail(G[1])-.1);const lv=poleModel();lv.rotation.z=1.4;lv.scale.set(1.2,1.25,1.2);t.lever.add(lv);
  t.slot=flat(2.4,1.2,GOLD,(LEVER[0]+LEVER[1])/2,.08,trail(G[1])+.1,world,{blending:THREE.AdditiveBlending});t.slot.rotation.x=-Math.PI/2;
  // 4: two silk knots that hold the web
  t.knots=WEBS.map(x=>{const z=trail(x)-1.2;put(tube(.12,.18,1.6),mat('#4a3424','bark'),x,.8,z);add(ball(.28),'#e8f0f8',x,1.7,z,world,'#506878').scale.y=1.3;
    const from=vec(x,1.8,z),to=vec(G[2],3.4,trail(G[2])-.6),line=new THREE.Line(new THREE.BufferGeometry().setFromPoints([from,to]),new THREE.LineBasicMaterial({color:'#dbe8f4'}));world.add(line);
    return{from,to,line,flame:fire(world,x,1.8,z+.2,.65),run:fire(world,x,1.8,z,.4)}});
  t.spiders=SPIDERS.map(spider);t.snakes=SNAKES.map(snake);t.spikes=SPIKES.map(spike);
  // 5: the abandoned camp
  const cz=trail(PIT)-1.5;earth(PIT,cz,1.1);
  const tent=D+15.5,tz=trail(tent)-3.6;put(new THREE.ConeGeometry(2,2.6,4),mat('#8a7450'),tent,1.3,tz,{ry:.79});add(new THREE.ConeGeometry(.75,1.7,3),'#2a1c10',tent,.85,tz+1.15,world,'#3a1e08');put(tube(.04,.04,.9),mat('#5a3a20','wood'),tent,2.9,tz);
  for(const d of[-1,1]){const x=PIT+d*2,z=trail(x)-1.7;put(tube(.24,.26,1.5),mat('#7a5434','bark'),x,.26,z,{rz:1.57,ry:d*.3})}
  for(const d of[-.75,.75])limb(vec(PIT+d,0,cz),vec(PIT,1.9,cz),.045,'#4a3018',world);
  add(ball(.3),'#22262c',PIT,1.15,cz).scale.y=.8;add(new THREE.TorusGeometry(.27,.035,6,18),'#3a4048',PIT,1.32,cz).rotation.x=1.57;
  for(const[x,y]of[[D+7,.35],[D+7.7,.35],[D+7.3,1]])put(box(.65,.65,.65),mat('#6a4a2a','wood'),x,y,trail(x)-2.3,{ry:x});
  for(const x of[D+8.5,D+19.5]){const z=trail(x)-2.2;put(tube(.05,.07,2.2),mat('#5a3a20','wood'),x,1.1,z);add(box(.24,.3,.24),'#ffc860',x,2.05,z,world,'#ff9a20');sprite(HALO,world).position.set(x,2.05,z+.2)}
  for(let i=0;i<14;i++){const x=D+8.5+i*11/13,z=trail(x)-2.2;add(new THREE.ConeGeometry(.12,.24,3),['#e8503a','#ffc23a','#38b6d6'][i%3],x,2.35-Math.sin(i/13*Math.PI)*.35,z,world,'#181008').rotation.x=Math.PI}
  t.sticks=STICKS.map((x,i)=>{const z=trail(x)-.35,g=group(x,.14,z);const s=stickModel();s.rotation.z=1.45;g.add(s);const s2=stickModel();s2.rotation.set(0,.7,1.6);s2.position.z=.1;g.add(s2);g.glint=sprite(GOLD,g);g.glint.position.y=.35;return g});
  t.laid=[0,1,2].map(i=>{const g=group(PIT,.3,cz),s=stickModel();s.rotation.set(0,i*1.05,1.15);s.scale.setScalar(1.3);g.add(s);return g});
  t.fire=fire(world,PIT,.3,cz+.15,1.3);t.glow=new THREE.PointLight('#ff8a30',0,18,1.4);t.glow.position.set(PIT,2,cz+1);world.add(t.glow);
  // the hint: a lit banner with the three signs in order
  const bx=D+17,bz=trail(bx)-1.9,b=t.board=group(bx,2.3,bz);
  for(const d of[-1.55,1.55])put(tube(.07,.09,3),mat('#5a3a20','wood'),bx+d,1.5,bz-.05);
  b.halo=flat(5.4,2.8,GOLD,0,0,-.05,b,{blending:THREE.AdditiveBlending,fog:false});b.face=flat(3,1.15,null,0,0,.04,b,{fog:false});b.face.material.color.set('#fff');
  b.arrow=group(0,1,.1,b);add(new THREE.ConeGeometry(.24,.42,4),'#ffd21a',0,0,0,b.arrow,'#c08a00').rotation.x=Math.PI;add(box(.12,.32,.12),'#ffd21a',0,.34,0,b.arrow,'#c08a00');
  b.stars=Array.from({length:10},()=>sprite(GOLD,b));t.shown='';
  // 6: totems, numbered to match the banner
  t.totems=TOTEMS.map((x,n)=>{const z=trail(x)-1.3;put(box(.8,1.9,.6),mat('#4a4036','stone'),x,.95,z);put(box(1,.2,.75),mat('#5a5046','stone'),x,2,z);
    for(let i=0;i<=n;i++)add(ball(.06),'#ffd45a',x-n*.09+i*.18,.55,z+.33,world,'#c08a00');
    return SIGN.map(c=>flat(.8,.8,picture(128,128,g=>{g.font='900 92px sans-serif';g.textAlign='center';g.textBaseline='middle';g.shadowColor='#3affc8';g.shadowBlur=14;g.fillStyle='#b0ffe8';g.fillText(c,64,70)}),x,1.35,z+.32))});
  // 7: the cave
  for(let x=CAVE+4,i=0;x<CAVE+23;x+=1.15,i++){const z=trail(x);
    for(let y=.6;y<6;y+=1.45)rock(world,x+hash(x+y)*.5,y,z-3.2-hash(y+i)*.5,1,1,.8,['#333a48','#3c4454','#2c323e'][(i+(y|0))%3]);
    rock(world,x,5.5+hash(i)*.4,z-1.6,1,.8,2.2,'#2a303c');rock(world,x,6.8,z-3,1.2,1.1,2,'#222832');
    if(i%2){const h=.4+hash(i+2)*.7;add(new THREE.ConeGeometry(.16,h,6),'#39414f',x,4.9-h/2,z-1.3).rotation.x=Math.PI}
    if(i%3===1){const col=['#38d6ff','#b47cff','#38d6a0'][(i/3|0)%3];for(let k=0;k<3;k++){const c=add(new THREE.ConeGeometry(.1,.55-k*.1,5),col,x+k*.17,.3-k*.05,z-2.2,world,col);c.rotation.z=(k-1)*.35;t.crystals.push(c)}const s=sprite(MIST,world);s.position.set(x+.2,.6,z-2);s.scale.setScalar(2.4);s.material.color.set(col)}}
  for(const x of[CAVE+3.5,CAVE+23.5])tunnel(x,trail(x));
  // morning on the far side: lake, waterfall, mountains, flowers and birds
  const V=CAVE+36;
  const lake=add(new THREE.CircleGeometry(9,40),'#2a6a98',V+4,.05,-13,world,'#04121e');lake.rotation.x=-Math.PI/2;lake.scale.y=.6;
  for(const[dx,h,z]of[[-6,11,-40],[5,16,-44],[17,10,-38]]){add(new THREE.ConeGeometry(h*.85,h,7),'#5a6e9a',V+dx,h/2-1,z);add(new THREE.ConeGeometry(h*.21,h*.25,7),'#f4f8ff',V+dx,h-1-h*.123,z,world,'#404858')}
  add(box(2.6,5,1),'#4a5a58',V+8,2.4,-19).material.map=TEX.stone;
  t.fall=picture(64,256,g=>{g.fillStyle='#8fc8ee';g.fillRect(0,0,64,256);for(let i=0;i<140;i++){g.fillStyle='#ffffff';g.globalAlpha=.25+hash(i)*.6;g.fillRect(hash(i+1)*62,hash(i+2)*256,2,14+hash(i+3)*30)}});t.fall.wrapT=THREE.RepeatWrapping;flat(1.5,5,t.fall,V+8,2.4,-18.45);
  for(let i=0;i<220;i++){const x=CAVE+25+hash(i)*20,z=hash(i+.3)*11-7;if(Math.abs(z-trail(x))>1.1)flower(x,0,z,['#ffffff','#ffd93a','#ff7aa8','#8fb6ff','#ff8a3a'][i%5])}
  for(let i=0;i<7;i++){const bird=group(0,4,-9);bird.wings=[-1,1].map(d=>{const w=add(new THREE.ConeGeometry(.09,.55,3),'#f8f4ee',d*.26,0,0,bird,'#605850');w.rotation.z=d*-1.57;return w});t.birds.push(bird)}
  // moon halo, swamp water, forest beyond both ends
  t.halo=flat(18,18,soft(['#dce8ffaa','#8ab0ff33','#8ab0ff00']),0,0,0,world,{fog:false});
  const st=plats.filter(q=>q.croc!==undefined),a=st[0].a-1.2,b2=st[st.length-1].b+1.2;
  for(const[z,d]of[[11,14],[-8,10]]){add(box(b2-a,4,d),'#1a3426',(a+b2)/2,-2.04,z).material.map=TEX.grass}
  t.water=picture(128,128,g=>{g.fillStyle='#0a2830';g.fillRect(0,0,128,128);for(let i=0;i<60;i++){g.strokeStyle=i%4?'#2a6a74':'#b8e0ff';g.globalAlpha=.25+hash(i)*.5;g.lineWidth=1+hash(i+1);const x=hash(i+2)*128,y=hash(i+3)*128;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+8,y-3,x+16+hash(i)*10,y);g.stroke()}});
  t.water.wrapS=t.water.wrapT=THREE.RepeatWrapping;t.water.repeat.set((b2-a)/4,2);const wm=flat(b2-a,7,t.water,(a+b2)/2,-.48,.5,world,{opacity:.88});wm.rotation.x=-Math.PI/2;
  for(let x=a;x<b2;x+=.7)for(const z of[-3,4])rock(world,x,-.15,z,.4,.3,.35,'#3a483a');
  for(let x=a;x<b2;x+=1.3){const z=hash(x)*5-3;add(new THREE.CircleGeometry(.28,12,0,5.6),'#2f6a3a',x,-.45,z).rotation.x=-Math.PI/2}
  for(let x=a;x<b2;x+=2.6){const s=sprite(MIST,world);s.position.set(x,.1,-1.5-hash(x));s.scale.set(5,1.4,1);t.mist.push(s)}
  for(const x of[-27,LEVELS[level].end+21]){add(box(42,4,32),'#173a2c',x,-2.04,3).material.map=TEX.grass;if(x<0)for(let i=0;i<14;i++)tree(x-20+i*3,-5-hash(i)*8,.9+hash(i+x)*.4)}
  add(new THREE.PlaneGeometry(LEVELS[level].end+180,36).rotateX(-Math.PI/2),'#10261c',LEVELS[level].end/2,-.07,-30);
  for(let i=0;i<70;i++)t.flies.push(add(ball(.035),'#c8ff70',0,1,0,world,'#a0e040'));
  for(let i=0;i<5;i++){const bt=group(0,6,-6);bt.wings=[-1,1].map(d=>{const m=add(new THREE.ConeGeometry(.14,.6,3),'#05080c',d*.3,0,0,bt);m.rotation.z=d*-1.57;return m});t.bats.push(bt)}
  coins.forEach(c=>c.position.z=trail(c.position.x));
  weld(world);sprout(world)}

// ---------- the sky, from deep night to morning ----------
const mix=(a,b,m)=>new THREE.Color(a).lerp(new THREE.Color(b),m);
function paintSky(m){const g=sky.image.getContext('2d'),q=g.createLinearGradient(0,0,0,256);
  [[0,'#01030d','#4a82d4'],[.55,'#0b1c3c','#f2a8a0'],[.8,'#132e4a','#ffd690'],[1,'#08131f','#f2c8a0']].forEach(([s,a,b])=>q.addColorStop(s,'#'+mix(a,b,m).getHexString()));
  g.fillStyle=q;g.fillRect(0,0,256,256);g.fillStyle='#fff';for(let i=0;i<190;i++){g.globalAlpha=(.3+hash(i+.1)*.7)*Math.max(0,1-m*2);const r=hash(i+.7)<.08?1.6:.8;g.fillRect(hash(i)*256,hash(i+.4)*150,r,r)}g.globalAlpha=1;sky.needsUpdate=true}
function daylight(m){const T=THEMES.jungle;if(Math.abs(m-dawn)<.01&&!(m===0&&dawn<0||m===1&&dawn!==1))return;dawn=m;paintSky(m);
  scene.fog.color.copy(mix(T.fog,'#eec4a8',m));sun.color.copy(mix(T.sun,'#ffd09a',m));sun.intensity=T.power+m*.65;hemi.intensity=T.hemi+m*.45;hemi.groundColor.copy(mix(T.under,'#5a6a38',m));
  disc.material.color.copy(mix('#eef4ff','#ffc860',m));things.halo.material.color.copy(mix('#ffffff','#ff9a40',m))}

const oldBuild=build;
build=function(n){
  S1=fresh();things=null;pushed=0;heard=0;burnSeen=0;cause='';hinted={};up=[0,0];dawn=-1;
  torches.concat(...held.map(h=>[h.stick,h.pole])).forEach(g=>g.parent&&g.parent.remove(g));
  disc.scale.setScalar(1);exit=LEVELS[n].theme==='jungle'?LEVELS[n].door:null;oldBuild(n);exit=null;
  if(!mine())return;
  leaves.forEach(l=>l.visible=false);flies.forEach(b=>{b.old.forEach(o=>o.visible=false);b.fly.visible=false});
  river.visible=river.bed.visible=false;clouds.forEach(c=>c.visible=false);disc.visible=true;
  extras();
  scene.background.dispose();sky=picture(256,256,()=>{});scene.background=sky;daylight(0)};

// ---------- the hand button ----------
const lastUse=[0,0];
function use(i){
  const p=who(i),bowl=BOWLS.findIndex(x=>near(p,x,1.2)),tot=TOTEMS.findIndex(x=>near(p,x,.9)),knot=WEBS.findIndex(x=>near(p,x,1.2)),stick=STICKS.findIndex((x,j)=>!S1.got[j]&&near(p,x,.9));
  if(Date.now()-lastUse[i]<150)return;lastUse[i]=Date.now();
  if(bowl>=0){if(S1.lit)return;S1.bowl[bowl]=Date.now();S1.bowlBy[bowl]=i;tone(200,.8,'sawtooth',.08,480)}
  else if(!S1.pole&&near(p,POLE,1.3)){S1.pole=i+1;say(i,'A strong branch. Take it to the boulder.');sfx('box')}
  else if(S1.pole===i+1&&near(p,G[1]-2,2)){S1.pole=3;say(-1,'Lever set! One stands on the glowing spot, the other jumps down beside them.');sfx('button')}
  else if(S1.pole<3&&near(p,G[1]-1.8,1.6))say(i,'Too heavy to push. Find a long branch to use as a lever.');
  else if(tot>=0){S1.tot[tot]=(S1.tot[tot]+1)%4;S1.turned[i]=1;sfx('box')}
  else if(knot>=0){if(S1.burnt)return;S1.web[knot]=Date.now();S1.webBy[knot]=i;tone(200,1,'sawtooth',.08,500)}
  else if(stick>=0&&!S1.has[i]){S1.got[stick]=1;S1.has[i]=1;sfx('box')}
  else if(near(p,PIT,1.4)){
    if(S1.has[i]){if(S1.laid.filter(k=>k===i).length>=2&&!S1.laid.includes(1-i))return say(i,'Your friend must lay a stick too.');S1.has[i]=0;S1.laid.push(i);sfx('button');if(S1.laid.length>=3)say(-1,'The wood is ready. Press the hand button to light the camp fire.')}
    else if(S1.laid.length>=3){if(!S1.fire){S1.fire=true;tone(160,1.5,'sawtooth',.1,420);say(-1,'Look at the banner. The signs show the totem order.')}}
    else say(i,`The fire needs ${3-S1.laid.length} more stick${S1.laid.length===2?'':'s'}. Each of you must add one.`)}}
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
  if(m.t==='die')toast('💀 Your friend was caught. Back to the last safe spot.');
  if(m.t==='js'&&!host())S1=m.s})};

const HINTS=[[A+1,'Three cold lamps. Light all of them before any goes out. You must both light one.'],[B-2,'Crocodiles dive when their eyes turn red. Jump while they are up.'],[B+3,'Snakes pull back before they strike. Jump over them.'],[C+1,'Set both silk knots alight, one child each. Beware the death spider.'],[D+2,'Gather sticks for the camp fire. Each of you must carry at least one.'],[E+1,'Turn the totems to match the camp banner. Both of you must turn one.'],[CAVE+4,'Stone door: one holds a plate while the other goes through, then swap.']];
const oldMove=moveWorld;
moveWorld=function(dt,t){
  oldMove(dt,t);if(!mine()||!things)return;
  for(const{q}of things.crocs){const d=dive(q.croc);q.solid=d<4;q.top=d<4?q.base:q.base-1}
  dangers(t);
  if(host()&&playing){
    if(S1.bowl.every(burning)){if(new Set(S1.bowlBy).size>1)S1.lit=true;else say(-1,'You must both light at least one lamp.')}
    if(S1.web.every(burning)){if(S1.webBy[0]!==S1.webBy[1])S1.burnt=true;else say(-1,'Each of you must light one knot.')}
    // lever: one child stands on the spot, the other lands beside them
    if(S1.pole===3&&S1.push<PUSHES)for(const i of[0,1]){const p=who(i),o=who(1-i),on=q=>q.x>LEVER[0]&&q.x<LEVER[1];
      if(on(p)&&p.y>.7)up[i]=1;else if(p.y<.15){if(up[i]&&on(p)&&on(o)&&o.y<.15){S1.push++;say(-1,['','Heave! It moved. Again!','Heave! One more!','The boulder rolls away!'][S1.push])}up[i]=0}}
    if(Date.now()-sent>100){sent=Date.now();send({t:'js',s:S1})}}
  if(S1.msg[2]!==heard){heard=S1.msg[2];if(heard&&(solo||S1.msg[1]<0||S1.msg[1]===me))toast(S1.msg[0])}
  if(playing){const h=HINTS.findIndex(([x],i)=>!hinted[i]&&P.x>x&&P.x<x+3);if(h>=0){hinted[h]=1;toast(HINTS[h][1])}}
  if(S1.burnt&&!burnSeen){burnSeen=Date.now();grit(1.6,.4,'bandpass',900,.8,0,2400)}
  const open={a:S1.lit,b:S1.push>=PUSHES,c:S1.burnt&&Date.now()-burnSeen>1900,d:S1.fire,e:S1.turned[0]&&S1.turned[1]&&S1.code.every((n,i)=>S1.tot[i]===n)};
  gates.forEach(g=>{if(g.keys[0]!=='f')g.open=!!open[g.keys[0]]});
  if(S1.push>pushed)tone(60,.5,'sawtooth',.14,40);pushed=S1.push;
  if(playing&&dawn<.5&&Date.now()>nextCall){nextCall=Date.now()+900+Math.random()*2200;
    const r=Math.random();if(r<.5)tone(3800,.12,'sine',.025,3600);else if(r<.7){tone(380,.35,'sine',.06,300);tone(320,.5,'sine',.05,260,.45)}else if(r<.85)tone(140,.18,'square',.04,90);else tone(500,1.4,'sine',.035,320)}
  else if(playing&&dawn>=.5&&Date.now()>nextCall){nextCall=Date.now()+300+Math.random()*700;const f=2200+Math.random()*1400;tone(f,.09,'sine',.05,f*1.3);tone(f*1.2,.08,'sine',.04,f,.12)}};

function burnWeb(d,age){const w=d.web,p=w.geometry.attributes.position,c=w.geometry.attributes.color,front=age*1.9;
  for(let i=0;i<w.base.length;i+=2){const a=w.base[i],dist=Math.hypot(a.y-.2,Math.abs(a.z)-2),gone=age&&dist<front-.45,hot=age&&dist<front;
    for(const k of[i,i+1]){const v=gone?a:w.base[k];p.setXYZ(k,v.x,v.y,v.z);if(hot)c.setXYZ(k,1,.45+Math.random()*.3,.05);else c.setXYZ(k,.88,.93,1)}}
  p.needsUpdate=c.needsUpdate=true;w.visible=front<4.4;
  d.burn.forEach((f,i)=>{const side=i%2?1:-1,z=side*Math.max(0,2-front*.5-i*.12),y=.2+Math.min(3.4,front*(.3+i*.1));f.visible=age>0&&front<4.2;f.position.set(0,y,z)})}

const render=gl.render.bind(gl);
gl.render=(s,c)=>{
  if(s===scene&&mine()&&things){const t=performance.now()/1000,o=things;
    const m=Math.max(0,Math.min(1,(camX-(CAVE+17))/13));daylight(m*m*(3-2*m));
    scene.fog.near=18+zoom+dawn*14;scene.fog.far=70+zoom+dawn*40;
    disc.position.set(camX-9+dawn*13,9.5*(1-dawn)+(2+dawn*5)*dawn,-55);disc.scale.setScalar(1.7+dawn*.6);o.halo.position.copy(disc.position);o.halo.position.z-=.2;
    kids.forEach((k,i)=>{const p=i===me?P:F,front=p.face>0?2:3,arm=k.limbs[front],other=k.limbs[5-front],g=torches[i],h=held[i];
      k.position.z=trail(p.x)+(i?.22:-.18);
      arm.rotation.set(-.75,0,0);arm.joint.rotation.set(-.95,0,0);
      if(g.parent!==arm.joint)arm.joint.add(g);g.position.set(0,-.3,.02);g.rotation.set(1.7,0,0);
      g.fire.visible=dawn<.6;flicker(g.fire,t+i*3);g.light.intensity=(2.2+Math.sin(t*15+i*2)*.18+Math.sin(t*37)*.1)*(1-dawn);
      const stick=!!S1.has[i],pole=S1.pole===i+1;h.stick.visible=stick;h.pole.visible=pole;
      if(stick||pole){other.rotation.set(-.9,0,(front===2?1:-1)*.35);other.joint.rotation.set(-.7,0,0);
        for(const item of[h.stick,h.pole]){if(item.parent!==other.joint)other.joint.add(item);item.position.set(0,-.3,.05);item.rotation.set(1.2,0,0)}}});
    mark.position.z=trail(P.x);
    o.bowls.forEach((f,i)=>{f.visible=!!(S1.lit||burning(S1.bowl[i]));f.pool.visible=f.visible;flicker(f,t+i)});
    o.knots.forEach((k,i)=>{const lit=!S1.burnt&&burning(S1.web[i]),age=burnSeen?(Date.now()-burnSeen)/1000:0;k.flame.visible=lit;k.run.visible=lit||(age>0&&age<.6);k.line.visible=!S1.burnt||age<.6;
      k.run.position.lerpVectors(k.from,k.to,lit?Math.min(.92,(Date.now()-S1.web[i])/WINDOW()):.95);flicker(k.flame,t+i*2);flicker(k.run,t+i)});
    o.fire.visible=S1.fire;flicker(o.fire,t);o.glow.intensity=S1.fire?2+Math.sin(t*11)*.3:0;
    gates.forEach(g=>{const k=g.k,d=g.door,key=g.keys[0],z=trail(g.x);d.position.set(g.x,g.y,z);d.visible=k<.98;
      if(key==='a')d.position.z=z-k*6;
      else if(key==='b'){const roll=S1.push*.14+k*5;d.position.set(g.x+S1.push*.1,g.y-k*.4,z-k*6);d.stone.rotation.x=-roll}
      else if(key==='c'){const age=burnSeen?(Date.now()-burnSeen)/1000:0;d.visible=age<2.6;burnWeb(d,age);d.burn.forEach((f,i)=>flicker(f,t+i))}
      else if(key==='d')d.scale.setScalar(1-k*.9);
      else if(key==='f')d.position.y=g.y+k*3.6;
      else d.position.y=g.y-k*3.2});
    o.crocs.forEach((k,i)=>{const d=dive(k.q.croc),angry=d>3;
      k.c.position.y+=((d<4?Math.sin(t*2+i)*.02:-1.1)-k.c.position.y)*.2;
      k.tail.forEach((s,n)=>{s.rotation.y=Math.sin(t*(angry?7:2.6)+i-n*.65)*(.09+n*.02)+.09});
      k.jaw.rotation.z=-(angry?.25+Math.abs(Math.sin(t*9))*.35:Math.max(0,Math.sin(t*.9+i*2))*.16);
      k.eyes.forEach(e=>{e.material.color.set(angry?'#ff2a1a':'#e8d03a');e.material.emissive.set(angry?'#c01008':'#8a7010')})});
    const gy=.35+Math.sin(t*4)*.1;
    o.pole.visible=!S1.pole;o.glint.visible=!S1.pole;o.glint.position.set(POLE,gy+.3,trail(POLE));o.glint.scale.setScalar(.8);
    o.lever.visible=S1.pole===3&&S1.push<PUSHES;o.lever.rotation.z=up[0]||up[1]?.05:0;o.slot.visible=o.lever.visible;o.slot.material.opacity=.55+Math.sin(t*6)*.35;
    o.sticks.forEach((g,i)=>{g.visible=!S1.got[i];g.glint.position.y=gy;g.glint.scale.setScalar(.6+Math.sin(t*5+i)*.15)});
    o.laid.forEach((g,i)=>g.visible=S1.laid.length>i);
    const b=o.board,key=S1.code.join('')+S1.fire;b.visible=true;b.halo.visible=b.arrow.visible=S1.fire;
    if(o.shown!==key){o.shown=key;if(b.face.material.map)b.face.material.map.dispose();b.face.material.map=picture(600,230,g=>{g.fillStyle=S1.fire?'#3a1a08':'#1a2028';g.fillRect(0,0,600,230);g.strokeStyle=S1.fire?'#ffd21a':'#4a5666';g.lineWidth=10;g.strokeRect(8,8,584,214);
      g.textAlign='center';g.textBaseline='middle';S1.code.forEach((n,i)=>{const x=110+i*190;g.shadowColor='#ffb000';g.shadowBlur=S1.fire?26:0;g.fillStyle=S1.fire?'#fff0b0':'#6a7686';g.font='900 112px sans-serif';g.fillText(S1.fire?SIGN[n]:'?',x,100);g.shadowBlur=0;
        g.font='800 34px sans-serif';g.fillStyle=S1.fire?'#ffc23a':'#566072';g.fillText(i+1,x,188);if(i<2)g.fillText('➜',x+95,105)})});b.face.material.needsUpdate=true}
    b.scale.setScalar(S1.fire?1+Math.sin(t*3)*.035:.85);b.halo.material.opacity=.55+Math.sin(t*3)*.25;b.arrow.position.set(Math.floor(t*1.2)%3*.95-.95,1.05+Math.abs(Math.sin(t*5))*.2,.1);
    b.stars.forEach((s,i)=>{const a=t*.8+i*.63;s.visible=S1.fire;s.position.set(Math.cos(a)*1.8,Math.sin(a)*.8,.15);s.scale.setScalar(.16+Math.sin(t*7+i*2)*.1)});
    o.totems.forEach((a,i)=>a.forEach((m,n)=>m.visible=S1.tot[i]===n));
    o.water.offset.x=t*.03%1;o.water.offset.y=Math.sin(t*.4)*.05;o.fall.offset.y=t*.8%1;
    o.mist.forEach((s,i)=>s.position.x+=Math.sin(t*.3+i)*.004);
    o.flies.forEach((f,i)=>{f.visible=dawn<.5;f.position.set(camX+((hash(i)*36+Math.sin(t*.5+i))%36)-18,.6+hash(i+.2)*3+Math.sin(t+i)*.3,-hash(i+.5)*7+2)});
    o.bats.forEach((b,i)=>{b.visible=dawn<.3;b.position.set(camX-20+(t*3+i*9)%40,5+i%3+Math.sin(t*2+i)*.4,-6);b.wings.forEach((w,j)=>w.rotation.x=Math.sin(t*14+i)*.7*(j?1:-1))});
    o.birds.forEach((b,i)=>{b.visible=dawn>.4;b.position.set(CAVE+20+(t*1.8+i*3.7)%30,3.6+i%3*.7+Math.sin(t*1.5+i)*.3,-8-i%2);b.wings.forEach((w,j)=>w.rotation.x=Math.sin(t*9+i)*.8*(j?1:-1))})}
  render(s,c)};

// the end: stay a few seconds with the sunrise before the menu comes
const oldNext=next;
next=function(n){
  if(!mine())return oldNext(n);
  playing=false;toast('🌅 Morning! You made it through together.');sfx('win');kids.forEach(k=>k.cheer=performance.now()+5500);
  setTimeout(()=>{if(mine()&&$('menu').hidden)oldNext(n)},5500)};

art[1]=(()=>{const c=document.createElement('canvas'),g=c.getContext('2d');c.width=480;c.height=300;
  const q=g.createLinearGradient(0,0,0,300);[[0,'#050b26'],[.55,'#14406a'],[1,'#06181c']].forEach(([a,b])=>q.addColorStop(a,b));g.fillStyle=q;g.fillRect(0,0,480,300);
  const glow=(x,y,r,col)=>{const h=g.createRadialGradient(x,y,0,x,y,r);h.addColorStop(0,col);h.addColorStop(1,col.slice(0,7)+'00');g.fillStyle=h;g.fillRect(x-r,y-r,r*2,r*2)};
  const dot=(x,y,r,col)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
  for(let i=0;i<90;i++)dot(hash(i)*480,hash(i+.3)*150,hash(i+.6)*1.3,'#ffffffcc');
  glow(330,78,130,'#a8c8ff88');dot(330,78,44,'#f4f8ff');for(const[x,y,r]of[[316,66,9],[344,90,12],[338,62,5]])dot(x,y,r,'#d4e0f4');
  for(const[base,amp,col]of[[170,26,'#163a58'],[196,20,'#0e2a3c']]){g.fillStyle=col;g.beginPath();g.moveTo(0,300);for(let x=0;x<=480;x+=8)g.lineTo(x,base-amp*Math.abs(Math.sin(x*.021+base))-hash(x+base)*9);g.lineTo(480,300);g.fill()}
  // framing trees with leafy crowns and hanging vines
  for(const[x,w]of[[18,34],[66,14],[420,16],[462,38]]){g.fillStyle='#030c0c';g.fillRect(x-w/2,0,w,300);for(let j=0;j<26;j++)dot(x+hash(x+j)*96-48,hash(x*j+.2)*70-6,12+hash(j+x)*20,j%3?'#04140f':'#0a241a');
    g.strokeStyle='#08201a';g.lineWidth=3;g.beginPath();g.moveTo(x+w,20);g.quadraticCurveTo(x+w+22,90,x+w+4,140);g.stroke()}
  g.fillStyle='#0b2420';g.fillRect(0,212,480,88);
  g.strokeStyle='#6a5436';g.lineWidth=46;g.lineCap='round';g.beginPath();g.moveTo(150,330);g.bezierCurveTo(40,262,330,268,318,214);g.stroke();g.strokeStyle='#8f7650';g.lineWidth=22;g.stroke();
  // crocodile eyes in the water
  g.fillStyle='#0d3040';g.beginPath();g.ellipse(384,262,70,20,0,0,7);g.fill();g.fillStyle='#24401c';g.beginPath();g.ellipse(390,262,42,8,0,0,7);g.fill();for(const x of[360,374]){glow(x,253,9,'#ffd83acc');dot(x,253,3,'#fff0a0')}
  // the two children and their torches
  glow(196,226,100,'#ff9a3c99');for(const[x,s,col]of[[172,1,'#2f7de1'],[214,.94,'#e5517a']]){const y=262;g.save();g.translate(x,y);g.scale(s,s);
    g.strokeStyle='#161014';g.lineWidth=7;g.beginPath();g.moveTo(-6,-20);g.lineTo(-9,2);g.moveTo(6,-20);g.lineTo(10,0);g.stroke();g.fillStyle=col;g.beginPath();g.roundRect?g.roundRect(-11,-46,22,28,8):g.rect(-11,-46,22,28);g.fill();dot(0,-59,13,'#e8a878');dot(0,-65,13,'#2a1a14');
    g.strokeStyle='#7a5030';g.lineWidth=4;g.beginPath();g.moveTo(12,-30);g.lineTo(24,-70);g.stroke();glow(25,-78,24,'#ffb030ee');dot(25,-76,6,'#fff0b0');g.restore()}
  for(let i=0;i<34;i++){const x=hash(i+7)*480,y=130+hash(i+9)*150;glow(x,y,7,'#c8ff7099');dot(x,y,1.4,'#f0ffc0')}
  return c.toDataURL('image/jpeg',.92)})();
cards();
})();
