// Map 2 only. Loaded after the other scripts; every wrapper passes other maps through.
(()=>{
const L=LEVELS[1];L.theme='jungle';
THEMES.jungle=Object.assign({},THEMES.dusk,{top:'#01030d',low:'#0d2040',fog:'#08131f',sun:'#88a8ff',power:.3,hemi:.32,under:'#050d09',grass:'#173a2c'});
const mine=()=>LEVELS[level].theme==='jungle',host=()=>solo||!me;
const G=L.gates.map(g=>g.x),A=G[0]-18.5,B=G[1]-16.5,C=G[2]-28.5,D=G[3]-24.5,E=G[4]-14.5,CAVE=G[5]-11;
const BOWLS=[A+4,A+10,A+15],AXES=[A+12.3,A+16.8],LOG=G[0],EACH=7,HITS=14,TURNS=8,LEVER=[G[1]-4.2,G[1]-2.1],LZ=[.8,-.8],WEBS=[C+5,C+11.5,C+18,C+24.5],ROCKS=WEBS.map(x=>x-2.4),STICKS=[D+4,D+18,D+22],PIT=D+11,TOTEMS=[E+5,E+8,E+11],SIGN=['☽','✦','☘','◉'];
const CATS=[[C-16.5,'lion'],[C-9.5,'lion'],[C-2.5,'lion']],BTN=[CAVE+8.4,CAVE+13.8],SPIKES=[CAVE+18.6,CAVE+20.8],PEBBLES=[CAVE+17.6,CAVE+19.7,CAVE+21.6],SLIDE=CAVE+22,DROP=3;
const FLOATS=L.p.filter(q=>q.float),RIVER=[FLOATS[0].a-2.1,FLOATS[FLOATS.length-1].b+2.1];
const slideY=x=>{const k=Math.max(0,Math.min(1,(x-SLIDE)/8));return -DROP*k*k*(3-2*k)};
// big cats: back turned, turning, then watching. Spiders: away, rushing back, on the road
const catPhase=(i,t)=>(t+i*1.7)%5.2,watching=(i,t)=>catPhase(i,t)>3.5;
const trail=x=>Math.sin(x*.34)*1.25+Math.sin(x*.13)*.45;
const fresh=()=>{const pool=[0,1,2,3],code=[0,1,2].map(()=>pool.splice(Math.random()*pool.length|0,1)[0]);
  return{bowl:[0,0,0],bowlBy:[-1,-1,-1],lit:false,axe:[-1,-1],hits:[0,0],sw:[0,0],turns:[0,0],own:[-1,-1],rolled:false,press:[0,0],sp:null,web:[-1,-1,-1,-1],burnt:false,got:[0,0,0],has:[0,0],laid:[],fire:false,code,tot:code.map(n=>(n+1+(Math.random()*3|0))%4),turned:[0,0]}};
let S1=fresh(),things=null,sent=0,nextCall=0,burnSeen=0,litSeen=0,rolled=false,chops=0,cause='',rides={},dawn=-1,sky=null;
const pounce=[null,null],attack=[null,null];
let lean=null,slowUntil=0,last=0,shakeAt=0,brokeAt=0;
const holding=[false,false];
const swung=[0,0],pending=[0,0],seenSw=[0,0],tired=[0,0],chips=[],hitsDone=()=>S1.hits[0]+S1.hits[1],axeOf=i=>S1.axe.indexOf(i);
const who=i=>i===me?P:F,near=(p,x,r)=>Math.abs(p.x-x)<r&&p.y<1.5,WINDOW=()=>solo?14000:8000,burning=v=>!!v&&Date.now()-v<WINDOW();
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
const axeModel=()=>{const g=new THREE.Group();add(tube(.035,.045,.8),'#8a6238',0,0,0,g);add(box(.3,.2,.06),'#c4ccd6',.13,.3,0,g,'#303840');return g};
const held=[0,1].map(()=>({stick:stickModel(),axe:axeModel()}));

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
    for(let i=0;i<p.count;i++){const x=p.getX(i),d=p.getZ(i)/18+.5,low=x+end/2>CAVE+28?.55:1;p.setY(i,low*Math.sin(Math.PI*Math.min(1,Math.max(0,d)))*high*(.7+.3*Math.sin(x*.11+z)+.18*Math.sin(x*.37)+.08*Math.sin(x*1.3+d*7))-(x+end/2>CAVE+23?DROP:0))}
    g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:col}));m.position.set(end/2,-1,z);world.add(m)}};

// ---------- every way through is an obstacle ----------
const tunnel=(x,z)=>{for(const d of[-1.7,1.7])rock(world,x+d,1.2,z-1.9,.9,1.9,.9);for(let i=-2;i<=2;i++)rock(world,x+i*.85,3.6-Math.abs(i)*.2,z-1.2,.8,.65,1.5)};
const oldGate=gateAt;
gateAt=function(g,w){
  if(!mine())return oldGate(g,w);
  const key=g.keys[0],o=Object.assign({k:0,open:false,half:{a:1.6,b:1.5,c:.5,d:.65,e:.75,f:.55}[key]},g),d=o.door=group(g.x,g.y,trail(g.x),w);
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
    for(const y of[.8,1.8,2.8]){add(new THREE.TorusGeometry(.27,.06,8,22),'#8a8c82',0,y,1.43,d).material.map=TEX.stone;add(ball(.13),'#6a6c64',0,y,1.41,d)}
    for(const y of[.15,1.3,2.3,3.45])add(box(.76,.14,2.86),'#6a707a',0,y,0,d)}
  return o};
const oldPut=put;let exit=null;
put=function(g,m,x,y,z,o){if(exit!==null&&z<=-1&&z>-2&&Math.abs(x-exit)<2)return;oldPut(g,m,x,y,z,o)};
const oldPoint=checkpoint;
checkpoint=function(c,i,w){return mine()?{x:c.x,y:c.y,cloth:new THREE.Mesh(new THREE.PlaneGeometry(.9,.5,10,1),new THREE.MeshLambertMaterial()),fire:new THREE.Group()}:oldPoint(c,i,w)};
const oldReached=reached;
reached=function(i){if(!mine())return oldReached(i);cpi=i};
const oldHud=hud;
hud=function(){oldHud();if(mine())$('hud').textContent=$('hud').textContent.replace(/⚑ \d+\/\d+ · /,'')};

// ---------- animal textures and wings ----------
const FUR=canvasTex(128,g=>{g.fillStyle='#e4dcd0';g.fillRect(0,0,128,128);for(let i=0;i<1600;i++){const x=hash(i)*128,y=hash(i+.3)*128;g.strokeStyle=['#ffffff','#a89880','#cfc2ae','#7a6a56'][i%4];g.globalAlpha=.55;g.lineWidth=1;g.beginPath();g.moveTo(x,y);g.lineTo(x+hash(i+.6)*3-1.5,y+4+hash(i+.9)*5);g.stroke()}});
const hairs=(parent,n,rx,ry,rz,len,color)=>{const pts=[];for(let i=0;i<n;i++){const u=hash(i+.2)*2-1,a=i*2.4,r=Math.sqrt(1-u*u),p=vec(Math.cos(a)*r*rx,u*ry,Math.sin(a)*r*rz);pts.push(p,p.clone().multiplyScalar(1+len))}parent.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color})))};
function wing(parent,d,span,color,bat){const s=new THREE.Shape();s.moveTo(.12,0);s.quadraticCurveTo(.2,d*span*.6,-.02,d*span);
  if(bat)for(const[x,y]of[[-.14,.72],[-.2,.45],[-.22,.2]])s.quadraticCurveTo(-.04,d*span*(y+.1),x,d*span*y);else s.quadraticCurveTo(-.24,d*span*.6,-.16,0);
  const m=new THREE.Mesh(new THREE.ShapeGeometry(s).rotateX(Math.PI/2),new THREE.MeshLambertMaterial({color,emissive:bat?'#0a0c14':'#404040',side:THREE.DoubleSide}));parent.add(m);return m}
function flier(bat){const g=group(0,6,-6),c=bat?'#1a1620':'#f4f0e8';add(ball(.11),c,0,0,0,g).scale.set(1.6,.8,.8);add(ball(.075),c,.19,.04,0,g);
  if(bat)for(const d of[-.045,.045]){add(new THREE.ConeGeometry(.025,.1,4),c,.2,.14,d,g);add(ball(.014),'#ff6040',.26,.06,d*.7,g,'#a02010')}
  else{add(new THREE.ConeGeometry(.025,.1,6),'#e8a030',.3,.03,0,g).rotation.z=-1.57;add(new THREE.ConeGeometry(.08,.22,3),c,-.25,0,0,g).rotation.z=1.57}
  g.wings=[-1,1].map(d=>wing(g,d,bat?.6:.55,c,bat));return g}
function owl(x){const z=trail(x)-2.7,g=group(x,2.3,z);tree(x+.75,z,1);limb(vec(1,-.36,-.05),vec(-.5,-.28,0),.09,'#3a2a20',g);
  const body=add(ball(.24),'#8a6a48',0,0,0,g);body.scale.set(.9,1.25,.8);body.material.map=FUR;add(ball(.17),'#d8c4a0',0,-.05,.12,g).scale.set(.85,1.2,.5);add(ball(.19),'#8a6a48',0,.34,0,g).material.map=FUR;
  for(const d of[-.12,.12])add(new THREE.ConeGeometry(.045,.13,4),'#6a4a30',d,.52,0,g).rotation.z=-d*2;
  g.eyes=[-.075,.075].map(d=>{add(ball(.075),'#e8d8b8',d,.35,.13,g).scale.z=.4;const e=add(ball(.042),'#ffc020',d,.35,.17,g,'#a06800');add(ball(.018),'#000000',0,0,.035,e);return e});
  add(new THREE.ConeGeometry(.028,.09,4),'#c89030',0,.29,.2,g).rotation.x=Math.PI;return g}
function frog(x,z){const g=group(x,-.45,z),pad=add(new THREE.CircleGeometry(.36,20,.4,5.7),'#2f7a3a',0,0,0,g,'#0c2410');pad.rotation.x=-Math.PI/2;
  add(ball(.13),'#5aa83a',0,.09,0,g,'#12300a').scale.set(1.2,.75,1);g.throat=add(ball(.06),'#e0e090',.13,.07,0,g);
  for(const d of[-.07,.07]){add(ball(.04),'#d8e840',.09,.19,d,g,'#506000');add(ball(.018),'#000000',.12,.2,d,g);add(ball(.06),'#4a9030',-.1,.04,d*2,g).scale.set(1.6,.5,.7)}return g}

// ---------- a real crocodile: the children stand on its back ----------
const scales=(base,line)=>picture(128,128,g=>{g.fillStyle=base;g.fillRect(0,0,128,128);g.strokeStyle=line;g.lineWidth=2.5;for(let y=0;y<9;y++)for(let x=0;x<9;x++){g.beginPath();g.ellipse(x*16+(y&1)*8,y*16,7.5,6.5,0,0,7);g.stroke()}});
function crocodile(cx,z,W,face){const hide=scales('#56703a','#1f2d14'),skin=new THREE.MeshPhongMaterial({map:hide,bumpMap:hide,bumpScale:.04,shininess:45,specular:'#4a6070',emissive:'#0a1406'}),belly=new THREE.MeshLambertMaterial({color:'#9a9a62'});
  const c=group(cx,0,z);c.scale.x=face;   // face -1 looks back toward the children
  const part=(g,m,x,y,z,p=c)=>{const e=new THREE.Mesh(g,m);e.position.set(x,y,z);e.castShadow=true;p.add(e);return e};
  const blob=(x,y,z,sx,sy,sz,m=skin,p=c)=>{const e=part(geo('croc',()=>lump(1,3,.05,3)),m,x,y,z,p);e.scale.set(sx,sy,sz);return e};
  blob(0,-.3,0,W*.62,.3,.56);blob(0,-.42,0,W*.55,.2,.5,belly);
  const ridge=(x,y,z,s,p=c)=>{const e=add(geo('scute',()=>new THREE.ConeGeometry(.07,.14,4)),'#2b3d1c',x,y,z,p);e.scale.set(s*1.3,s,s*.6);return e};
  for(let i=0;i<8;i++)for(const d of[-.17,.17])ridge(-W*.45+i*W*.128,-.03,d,.8);
  for(let i=0;i<7;i++)for(const d of[-.34,.34])ridge(-W*.4+i*W*.13,-.08,d,.55);
  // head, long jaws and teeth
  blob(W*.6,-.2,0,.36,.24,.34);const head=group(W*.6+.2,-.18,0,c);
  blob(.34,.02,0,.45,.1,.2,skin,head);blob(.72,.03,0,.14,.11,.17,skin,head);
  const jaw=group(0,-.08,0,head);blob(.36,-.05,0,.46,.07,.17,belly,jaw);
  for(let i=0;i<8;i++)for(const d of[-1,1]){const x=.14+i*.085,tz=d*(.17-i*.007);add(geo('fang',()=>new THREE.ConeGeometry(.018,.075,5)),'#f2ecd0',x,-.06,tz,head).rotation.x=Math.PI;add(geo('fang',()=>new THREE.ConeGeometry(.018,.075,5)),'#f2ecd0',x+.04,.01,tz*.94,jaw)}
  for(const d of[-.07,.07])add(ball(.035),'#1a240f',.82,.13,d,head);
  const eyes=[-.17,.17].map(d=>{blob(.03,.13,d,.11,.1,.09,skin,head);const e=add(ball(.06),'#e8d03a',.07,.18,d*1.12,head,'#8a7010');add(box(.018,.085,.02),'#050500',.04,0,d>0?.045:-.045,e);return e});
  // four splayed legs with claws
  const legs=[];for(const x of[-W*.33,W*.33])for(const d of[-1,1]){const l=group(x,-.32,d*.4,c);limb(vec(0,0,0),vec(.1,-.2,d*.28),.13,'#4a6232',l);limb(vec(.1,-.2,d*.28),vec(.25,-.28,d*.34),.08,'#4a6232',l);for(const k of[-.06,0,.06])add(geo('claw',()=>new THREE.ConeGeometry(.018,.09,4)),'#d8d0a8',.31,-.28,d*.34+k,l).rotation.z=-1.57;legs.push(l)}
  // tail: a chain of joints that swings
  const tail=[];let p=group(-W*.55,-.26,0,c);
  for(let i=0;i<8;i++){const s=1-i*.105;blob(-.1,0,0,.17,.23*s,.3*s,skin,p);ridge(-.1,.22*s,0,s*1.2,p);tail.push(p);p=group(-.19,-.012,0,p)}
  return{c,jaw,eyes,tail,legs}}

// ---------- spiders, snakes and falling stone: death, with a warning first ----------
function spider(x){const g=group(x,4.2,trail(x)),dark='#15101a';
  const belly=add(ball(.34),dark,0,.18,-.12,g,'#08040c');belly.scale.set(1,.95,1.15);add(ball(.2),'#221a28',0,-.05,.22,g);
  for(const[d,s]of[[1,.13],[-1,.09]])add(new THREE.ConeGeometry(.08,s,4),'#e02020',0,.2+d*.08,.27,g,'#901010').rotation.x=d>0?Math.PI:0;
  for(const[a,y,r]of[[-.08,0,.05],[.08,0,.05],[-.15,.06,.028],[.15,.06,.028]])add(ball(r),'#ff2a1a',a,y,.39,g,'#ff1000');
  for(const d of[-.07,.07])add(new THREE.ConeGeometry(.035,.17,5),'#d8d0c0',d,-.19,.36,g).rotation.x=Math.PI;
  g.legs=[];for(const d of[-1,1])for(let i=0;i<4;i++){const l=group(d*.12,0,.14-i*.11,g),knee=vec(d*(.42+i%3*.03),.36,.22-i*.15);limb(vec(0,0,0),knee,.045,dark,l);limb(knee,vec(d*(.72+i%2*.06),-.25,.35-i*.24),.032,dark,l);g.legs.push(l)}
  hairs(belly,220,.34,.34,.34,.3,'#6a5870');for(const l of g.legs)for(const m of l.children)hairs(m,24,.05,.2,.05,1.2,'#5a4a60');
  for(const d of[-1,1])limb(vec(d*.1,-.08,.34),vec(d*.19,-.27,.55),.035,dark,g);
  g.thread=new THREE.Line(new THREE.BufferGeometry().setFromPoints([vec(0,0,0),vec(0,1,0)]),new THREE.LineBasicMaterial({color:'#cfe0f0',transparent:true,opacity:.6}));g.thread.frustumCulled=false;g.add(g.thread);g.x0=x;return g}
function snake(x){const z=trail(x)-.1,g=group(x,0,z),skin=scales('#8a7a28','#20200c'),m=new THREE.MeshLambertMaterial({map:skin,emissive:'#141004'});
  for(let i=0;i<3;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(.34-i*.09,.1-i*.008,8,24),m);r.rotation.x=1.57;r.position.set(.1,.1+i*.14,0);g.add(r)}
  g.neck=Array.from({length:10},()=>{const e=new THREE.Mesh(ball(.09),m);g.add(e);return e});
  g.head=group(0,0,0,g);add(ball(.13),'#9a8a30',0,0,0,g.head).scale.set(1.5,.7,1);for(const d of[-.09,.09])add(ball(.03),'#ff3018',-.08,.06,d,g.head,'#ff1800');
  add(box(.2,.012,.03),'#e0304a',-.24,-.03,0,g.head);g.x0=x;g.hit=0;return g}
function spike(x,k){const g=group(x,4.4,trail(x)),m=add(new THREE.ConeGeometry(.26,1.2,7),'#8290a4',0,0,0,g,'#101828');m.rotation.x=Math.PI;m.material.map=TEX.stone;g.scale.setScalar(k);g.x0=x;return g}
function skinned(rings){const curve=new THREE.CatmullRomCurve3(rings.map(r=>vec(0,r[0],r[1]))),n=28,m=14,pos=[],uv=[],ix=[];
  for(let i=0;i<=n;i++){const t=i/n,c=curve.getPoint(t),f=t*(rings.length-1),k=Math.min(rings.length-2,f|0),u=f-k,rx=rings[k][2]+(rings[k+1][2]-rings[k][2])*u,rz=rings[k][3]+(rings[k+1][3]-rings[k][3])*u;
    for(let j=0;j<=m;j++){const q=j/m*Math.PI*2;pos.push(Math.cos(q)*rx,c.y,c.z+Math.sin(q)*rz);uv.push(j/m,t);if(i<n&&j<m){const p=i*(m+1)+j;ix.push(p,p+1,p+m+1,p+1,p+m+2,p+m+1)}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g}
function bigCat(x){const fur='#a98452',dk='#3c240e',pale='#cdb894',g=group(x,0,trail(x)-5.4);g.scale.setScalar(1.9);
  const oval=(c,px,py,pz,sx,sy,sz,p)=>{const m=add(geo('pelt',()=>new THREE.SphereGeometry(.3,18,14)),c,px,py,pz,p);m.scale.set(sx,sy,sz);return m};
  const body=g.body=group(0,0,0,g);
  add(geo('torso',()=>new THREE.LatheGeometry([[.01,-1.02],[.19,-.96],[.29,-.78],[.25,-.5],[.27,-.28],[.33,0],[.32,.18],[.23,.34],[.13,.46]].map(([r,y])=>new THREE.Vector2(r,y)),20).rotateX(Math.PI/2)),fur,0,.68,0,body).scale.set(.95,1.08,1);
  oval(pale,0,.52,-.2,.55,.45,1.4,body);oval(fur,0,.82,.3,.75,.9,.85,body).rotation.x=-.6;
  g.legs=[];for(const front of[true,false])for(const d of[-.19,.19]){const l=group(d,.66,front?.13:-.74,g);
    // one smooth skin from shoulder or hip to the paw: [y, z, half width, half depth]
    add(skinned(front?[[.14,0,.04,.07],[-.04,-.02,.095,.16],[-.17,-.05,.108,.15],[-.27,-.065,.085,.11],[-.34,-.045,.088,.104],[-.49,-.005,.064,.072],[-.6,.03,.078,.09]]
      :[[.14,0,.04,.09],[-.05,.04,.11,.21],[-.2,.11,.098,.145],[-.33,.01,.068,.086],[-.43,-.09,.058,.074],[-.53,-.055,.055,.064],[-.6,-.01,.074,.084]]),fur,0,0,0,l);
    // four separate fingers: knuckle, rounded tip and a curved claw on each
    const z=front?.07:.03;oval(fur,0,-.6,z-.01,.5,.27,.46,l);
    for(const k of[-.105,-.035,.035,.105]){const out=Math.abs(k)>.06,tz=z+(out?.12:.165),x=k*(out?1.08:1);
      oval(fur,x,-.61,tz-.03,.13,.19,.26,l);oval(pale,x,-.628,tz+.03,.15,.16,.3,l);add(new THREE.ConeGeometry(.012,.075,6),'#1c140c',x,-.622,tz+.1,l).rotation.x=1.95}
    for(const k of[-.072,0,.072])limb(vec(k,-.585,z+.07),vec(k*1.1,-.625,z+.2),.009,dk,l);g.legs.push(l)}
  const head=g.head=group(0,.98,.33,g);
  // mane: hundreds of hanging locks drawn in one go
  {const n=420,lock=new THREE.ConeGeometry(.058,.25,6).translate(0,.1,0),im=new THREE.InstancedMesh(lock,new THREE.MeshLambertMaterial({color:'#ffffff'}),n),o=new THREE.Object3D(),col=new THREE.Color(),up=vec(0,1,0);
    for(let i=0;i<n;i++){const bib=i>=300,a=i*2.4,k=hash(i+.5),r=.13+k*.13,px=Math.cos(a)*(bib?.2*hash(i+.2):r),py=bib?-.12-hash(i+.7)*.3:Math.sin(a)*r-.03,pz=bib?.02-hash(i+.9)*.18:.03-hash(i+.1)*.26;
      o.position.set(px,py,pz);o.quaternion.setFromUnitVectors(up,vec(px,(bib?-.5:py-.12*k),-.16).normalize());o.scale.setScalar(.8+hash(i+.3)*.7);o.updateMatrix();im.setMatrixAt(i,o.matrix);
      im.setColorAt(i,col.set(bib||k>.6?'#4a2a10':k>.25?'#6e4518':'#94672c'))}
    head.add(im)}
  oval('#5c3816',0,-.05,-.09,1.05,1.12,.6,head);
  oval(fur,0,.02,.04,.72,.7,.72,head);oval(fur,0,.03,.2,.34,.32,.8,head);
  for(const d of[-.055,.055])oval(pale,d,-.065,.31,.24,.21,.3,head);oval('#2a1610',0,-.005,.385,.17,.11,.1,head);
  g.jaw=group(0,-.12,.1,head);oval(pale,0,-.025,.14,.32,.17,.6,g.jaw);for(const d of[-.05,.05]){const f=add(new THREE.ConeGeometry(.014,.065,5),'#efe6cc',d,-.125,.32,head);f.rotation.x=Math.PI}
  for(const d of[-.15,.15]){oval(fur,d,.21,.02,.22,.24,.14,head);oval(dk,d,.205,.055,.11,.13,.08,head)}
  g.eyes=[-.095,.095].map(d=>{add(ball(.044),'#140c06',d,.085,.262,head).scale.set(1.15,.85,.6);return add(ball(.031),'#e8c030',d,.085,.284,head,'#6a5008')});
  g.tail=[];let q=group(0,.74,-1,g);for(let i=0;i<8;i++){const c=add(tube(.038,.045,.17),fur,0,0,-.08,q);c.rotation.x=1.57;g.tail.push(q);q=group(0,0,-.15,q)}oval(dk,0,0,0,.25,.25,.45,q);
  g.traverse(m=>{if(m.isMesh&&!m.isInstancedMesh&&!g.eyes.includes(m)){m.material.map=FUR;m.material.emissive.set('#120c06')}});
  g.eyes.forEach(e=>{add(ball(.014),'#000000',0,0,.025,e);add(ball(.005),'#ffffff',.008,.009,.038,e,'#ffffff')});
  for(const d of[-1,1])for(let k=0;k<6;k++){limb(vec(d*.085,-.05-(k%3)*.022,.39-(k>2?.035:0)),vec(d*(.29+k%3*.035),-.035-k*.028,.35-k*.012),.0045,'#fff6e0',head);add(ball(.008),'#2a1a0e',d*(.045+(k%3)*.022),-.048-(k>2?.025:0),.405,head)}
  const torso=g.body.children[0];torso.geometry=torso.geometry.clone();
  g.spine={torso,rest:torso.geometry.attributes.position.array.slice(),parts:[...g.body.children.slice(1),head,...g.legs.slice(0,2)].map(m=>{m.rotation.order='YXZ';return{m,x:m.position.x,z:m.position.z}})};
  g.home=vec(g.position.x,0,g.position.z);return g}
// twist the front half round the hips; the back half stays where it is
function twist(c,a){const s=c.spine,w=z=>{const k=Math.max(0,Math.min(1,(z+.6)/.75));return k*k*(3-2*k)},turn=(x,z)=>{const q=a*w(z),co=Math.cos(q),si=Math.sin(q),d=z+.55;return[x*co+d*si,d*co-x*si-.55,q]};
  const p=s.torso.geometry.attributes.position;for(let i=0;i<p.count;i++){const[x,z]=turn(s.rest[i*3]*.95,s.rest[i*3+2]);p.setXYZ(i,x/.95,s.rest[i*3+1],z)}p.needsUpdate=true;s.torso.geometry.computeVertexNormals();
  s.parts.forEach(o=>{const[x,z,q]=turn(o.x,o.z);o.m.position.x=x;o.m.position.z=z;o.m.rotation.y=q})}
function dangers(t,dt){const o=things;
  o.spiders.forEach((s,i)=>{if(!host()){const q=S1.sp&&S1.sp[i];if(q){const k=Math.min(1,dt*12),step=Math.hypot(q[0]-s.position.x,q[1]-s.position.z)*k;s.position.x+=(q[0]-s.position.x)*k;s.position.z+=(q[1]-s.position.z)*k;s.rotation.y=q[2];s.chasing=!!q[3];s.gait=(s.gait||0)+step*11;s.position.y=.35;s.visible=!S1.burnt;
      s.legs.forEach((l,n)=>l.rotation.y=Math.sin(s.gait+(n%2?Math.PI:0))*.28)}return}
    const home=WEBS[i]+1,z0=trail(s.position.x);
    // a child is noticed when close and not behind the rock
    const prey=[P,F].filter(p=>!S1.burnt&&playing&&freeze<=0&&Math.abs(p.x-s.position.x)<2.3&&p.x>WEBS[i]-3.2&&p.x<WEBS[i]+4&&Math.abs(p.x-ROCKS[i])>.8).sort((a,b)=>Math.abs(a.x-s.position.x)-Math.abs(b.x-s.position.x))[0];
    s.alert=prey?(s.alert||0)+dt:0;s.chasing=s.alert>.55;
    const tx=prey?prey.x:home+Math.sin(t*.55+i*2)*2.4+Math.sin(t*1.4+i)*.45,tz=prey?trail(prey.x):trail(tx)-1.5-Math.cos(t*.8+i)*1.1;
    const dx=tx-s.position.x,dz=tz-s.position.z,d=Math.hypot(dx,dz),step=Math.min(d,(prey?(s.chasing?3.1:0):1.7)*dt);
    if(d>.01){s.position.x+=dx/d*step;s.position.z+=dz/d*step;const turn=Math.atan2(dx,dz)-s.rotation.y;s.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*Math.min(1,dt*7)}
    s.gait=(s.gait||0)+step*11;s.position.y=.35+Math.abs(Math.sin(s.gait*2))*.025;s.rotation.x=prey&&!s.chasing?-.45:0;s.visible=!S1.burnt;
    s.legs.forEach((l,n)=>{const a=s.gait+(n%2?Math.PI:0);l.rotation.y=Math.sin(a)*(step>.001?.28:.03);l.rotation.z=Math.max(0,Math.cos(a))*(step>.001?.2:0)*(n<4?-1:1)})});
  if(host())S1.sp=o.spiders.map(s=>[s.position.x,s.position.z,s.rotation.y,s.chasing?1:0]);
  o.cats.forEach((c,i)=>{const k=catPhase(i,t),look=k<2.9?0:k<3.5?(k-2.9)/.6:k<4.7?1:(5.2-k)/.5,e=look*look*(3-2*look),pn=pounce.find(q=>q&&q.i===i),hit=pn?Math.min(1,(Date.now()-pn.at)/900):0;
    const step=4*e*(1-e);
    c.rotation.y=hit?Math.atan2(pn.p.x-c.home.x,trail(pn.p.x)-c.home.z):Math.PI*.78;
    const back=hit?0:e;twist(c,-1.1*back);
    c.position.set(c.home.x+(hit?(pn.p.x-c.home.x)*hit:0),c.home.y*(1-hit)+Math.sin(hit*Math.PI)*1.9,c.home.z+(hit?(trail(pn.p.x)-c.home.z)*hit:0));
    c.body.scale.y=1+Math.sin(t*2.2+i)*.025;c.head.rotation.x=hit?-.25:(1-e)*(.3+Math.sin(t*1.1+i)*.08);c.head.rotation.y+=hit?0:-1.25*e+(1-e)*Math.sin(t*.7+i*3)*.2;
    c.jaw.rotation.x=hit?.75:Math.max(0,Math.sin(t*.9+i*2))**8*.45;
    c.tail.forEach((q,n)=>{q.rotation.x=n?.14:-.75;q.rotation.y=Math.sin(t*(look?5:1.8)+i-n*.5)*.13});
    c.legs.forEach((l,n)=>l.rotation.x=hit?(n<2?-1.1:.9)*Math.sin(hit*Math.PI):Math.sin(t*11+(n===0||n===3?0:Math.PI))*.22*step);
    c.eyes.forEach(e=>{e.material.color.set(k>3.5?'#ff3a1a':'#e8c030');e.material.emissive.set(k>3.5?'#c01008':'#6a5008')})});
  [...o.spikes.map((s,i)=>[s,(t+i*1.6)%3.2]),...o.pebbles.map((s,i)=>[s,(t*1.25+i*1.1)%2.4+.6])].forEach(([s,k])=>{const fall=Math.max(0,k-2);s.drop=4.4-fall*fall*16;s.visible=s.drop>.2;
    s.position.set(s.x0+(k>1.3&&k<2?Math.sin(t*55)*.05:0),Math.max(.6,s.drop),trail(s.x0))})}
const oldHurts=hurts;
hurts=function(p){
  if(oldHurts(p))return true;
  if(!mine()||!things)return false;
  const i=p===P?me:1-me,now=Date.now(),t=(typeof shared==='function'?shared():performance.now())/1000;
  // fallen in the river: held in the water while a crocodile rushes in
  if(p.y<-.45&&p.x>RIVER[0]&&p.x<RIVER[1]){p.y=-.6+Math.sin(now*.012)*.06;p.vy=p.vx=0;if(!attack[i]){attack[i]={p,at:now};send({t:'fx',k:'water'})}
    return now-attack[i].at>2700}
  // a floating log rocks under your feet: lean the other way to stay on
  if(p===P){const dt=Math.min(.05,(now-last)/1000);last=now;const q=P.on&&P.on.float?P.on:null;
    if(!q)lean=null;else{const mid=(q.a+q.b)/2,side=Math.sign(P.x-mid)||1,dir=keys.r-keys.l;
      if(!lean||lean.q!==q||lean.side!==side||dir===-side)lean={q,side,at:now};
      P.x+=side*Math.min(1.6,.4+(now-lean.at)*.001)*dt}
    if(now<slowUntil)P.vx=Math.max(-1.1,Math.min(1.1,P.vx))
    // tired after seven blows: step back and let the other child chop
    if(tired[me]&&now-tired[me]<900&&P.x>LOG-4&&!keys.r)P.x-=1.8*dt}
  if(p.x>SLIDE&&p.x<SLIDE+8){const r=rides[i]||(rides[i]={x:p.x,at:now});const T=(now-r.at)/1000;p.x=Math.min(SLIDE+8.3,r.x+2.5*T+2.5*T*T);p.y=slideY(p.x);p.vy=0;p.on={t:'k',d:0,dy:0};return false}
  delete rides[i];
  const moving=p===P&&playing&&(keys.l||keys.r||Math.abs(P.vx)>.6||!P.on);
  const seen=CATS.findIndex(([x],n)=>watching(n,t)&&Math.abs(p.x-x)<2.4);
  if(!pounce[i]&&moving&&seen>=0){pounce[i]={i:seen,p,at:now};send({t:'fx',k:'lion',i:seen})}
  if(pounce[i]){p.vx=0;return now-pounce[i].at>950}
  if(!S1.burnt&&things.spiders.some((s,n)=>s.chasing&&Math.abs(p.x-s.position.x)<.55&&p.y<1&&Math.abs(p.x-ROCKS[n])>.8))return true;
  if(things.spikes.some(s=>Math.abs(p.x-s.x0)<.45&&s.drop>p.y&&s.drop<p.y+1.6))return true;
  return false};
function fell(){
  if(!S1.burnt)S1.web=[-1,-1,-1,-1];
  if(LEVELS[level].checks[cpi].x<G[4]){const f=fresh();S1.code=f.code;S1.tot=f.tot}}
function calm(){attack.fill(null);pounce.fill(null);lean=null;rides={};tired.fill(0);pending.fill(0);if(things)things.spiders.forEach((s,i)=>{s.position.x=WEBS[i]+3;s.alert=0;s.chasing=false})}
const oldDie=die;
die=function(){if(!mine())return oldDie();if(host())fell();calm();oldDie();toast('')};

const signArt=(n,i)=>picture(128,164,g=>{g.fillStyle='#1c120c';g.beginPath();g.ellipse(64,82,56,76,0,0,7);g.fill();g.textAlign='center';g.textBaseline='middle';g.fillStyle='#b9a878';g.font='900 70px sans-serif';g.fillText(SIGN[n],64,68);g.font='900 26px sans-serif';g.fillText('•'.repeat(i+1),64,128)});

// ---------- the scenery and tasks ----------
function extras(){
  const t=things={crocs:[],fires:[],sticks:[],totems:[],flies:[],bats:[],mist:[],crystals:[],birds:[]};
  ribbon({a:-18,b:-6,top:0});
  {const z=trail(-6);
    for(let x=-16;x<-6;x+=1.3){for(let y=.6;y<6;y+=1.4)rock(world,x+hash(x+y)*.4,y,z-2.8-hash(y)*.5,1.1,1,.9,['#22262e','#2c313b'][(y|0)%2]);rock(world,x,5,z-1,1.1,.9,2,'#1c2028');
      if(x<-8){const h=.5+hash(x)*.8;add(new THREE.ConeGeometry(.15,h,6),'#39414f',x,4.4-h/2,z-.6).rotation.x=Math.PI}}
    for(let i=0;i<=8;i++){const a=i*Math.PI/8;rock(world,-6.2,.3+Math.sin(a)*4.1,z+Math.cos(a)*2.3,.75,.7,.75,'#3a404c')}
    for(let i=0;i<5;i++){const x=-14+i*1.7,y=1+hash(i+2)*2;for(const d of[-.11,.11])add(ball(.05),'#ff3a20',x+d,y,z-2,world,'#ff2000')}}
  for(const[x,y,w]of[[-2.6,0,1],[1.5,0,-1]]){const zz=trail(x)-3.6;for(let i=0;i<7;i++){const a=i*Math.PI/6;rock(world,x+Math.cos(a)*1.3,y+Math.sin(a)*1.5,zz,.6,.55,.7,'#30353f')}add(new THREE.CircleGeometry(1.15,18),'#030305',x,.5,zz-.2);for(const d of[-.12,.12])add(ball(.045),'#ffd020',x+d+w*.2,.7,zz,world,'#c09000')}
  const earth=(x,z,r)=>{put(geo('mound',()=>lump(1,2,.18,4)),mat('#5a4028','dirt'),x,.02,z,{sx:r,sy:r*.28,sz:r*.8});for(let i=0;i<8;i++)stoneAt(x+Math.cos(i*.785)*r,.05,z+Math.sin(i*.785)*r*.8,.1,i)};
  // 1: three cold stone lamps on mounds of earth
  t.bowls=BOWLS.map(x=>{const z=trail(x)-1.35;earth(x,z,.75);put(tube(.14,.24,.9),mat('#5a6066','stone'),x,.55,z);put(tube(.42,.2,.28),mat('#6a7076','stone'),x,1.1,z);put(tube(.34,.34,.04),mat('#14100c'),x,1.25,z);
    const f=fire(world,x,1.25,z,.7);f.pool=flat(4,3,GOLD,x,.09,z+.6,world,{blending:THREE.AdditiveBlending});f.pool.rotation.x=-Math.PI/2;return f});
  // 2: crocodiles
  let n=0;plats.forEach(q=>{if(q.t!=='s')return;const cx=(q.a+q.b)/2;if(!(q.croc>=0)){q.m.position.z=trail(cx);return}
    q.m.visible=false;t.crocs.push(Object.assign(crocodile(cx,trail(cx),q.b-q.a,n++%2?1:-1),{q}))});
  // two axes that drop from the tree once the lamps burn, and chop marks on the fallen trunk
  t.axes=AXES.map(x=>{const g=group(x,5,trail(x)-.3),a=axeModel();a.rotation.z=.6;g.add(a);g.visible=false;return g});
  t.notches=Array.from({length:HITS},(_,i)=>{const n=add(box(.16+i*.014,.08,.3),'#e8c88a',LOG-.15+(i%3)*.15,1.14,trail(LOG)-.55+(i%7)*.18,world,'#4a3418');n.visible=false;return n});
  t.chunks=Array.from({length:22},(_,i)=>{const big=i<8,m=big?add(tube(.46-hash(i)*.14,.5-hash(i+1)*.14,.42+hash(i+2)*.2),'#6a4c34',0,-9,0):add(box(.3+hash(i)*.25,.08,.1),'#d8ae72',0,-9,0);
    if(big)m.material.map=TEX.bark;const side=i%2?1:-1;m.d={z0:(big?(i-3.5)*.5:hash(i+3)*3-1.5),vx:(hash(i+4)-.5)*3,z1:side*(1.9+hash(i+5)*1.3),up:2+hash(i+6)*2.5,rest:big?.24:.06,big};m.visible=false;return m});
  // a crank wheel on each side of the road; eight turns each rolls the boulder
  t.levers=LEVER.map((x,i)=>{const z=trail(x)+LZ[i];put(box(.25,.8,.25),mat('#5a6066','stone'),x,.4,z-.14);const g=group(x,.9,z);
    add(new THREE.TorusGeometry(.42,.055,8,22),'#8a6238',0,0,0,g);for(let k=0;k<4;k++)add(box(.84,.055,.055),'#8a6238',0,0,0,g).rotation.z=k*.785;add(ball(.1),'#e8503a',.42,0,.07,g,'#601008');
    g.pips=Array.from({length:TURNS},(_,k)=>add(ball(.04),'#3a3f44',x-.38+k*.108,1.55,z));return g});
  t.chips=Array.from({length:30},()=>{const c=add(box(.09,.035,.05),'#e0bc80',0,-9,0);return c});
  // 4: four silk knots, four spiders on the ground, four rocks to hide behind
  t.knots=WEBS.map(x=>{const z=trail(x)-1.1;put(tube(.12,.18,1.6),mat('#4a3424','bark'),x,.8,z);add(ball(.3),'#e8f0f8',x,1.7,z,world,'#506878').scale.y=1.3;
    const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints([vec(x,1.8,z),vec(G[2],3.4,trail(G[2])-.6)]),new THREE.LineBasicMaterial({color:'#dbe8f4'}));world.add(line);
    return{line,flame:fire(world,x,1.8,z+.2,.65)}});
  ROCKS.forEach(x=>rock(world,x,.45,trail(x)+.85,.8,.75,.35,'#6a747a'));
  t.spiders=WEBS.map(x=>{const g=spider(x+.6);g.thread.visible=false;return g});
  // lions and tigers beside their trees
  t.cats=CATS.map(([x,kind])=>{tree(x+3,trail(x)-9,1);return bigCat(x)});
  t.spikes=SPIKES.map(x=>spike(x,1));t.pebbles=PEBBLES.map(x=>spike(x,.34));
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
  // the totem order: faint signs inside three trunks, the dots give the order
  t.shown='';t.signs=[D+2.5,D+12.5,D+24].map((x,i)=>{const z=trail(x)-2.9;put(tube(.42,.6,5),mat('#3a2a20','bark'),x,2.4,z);crown(x,5.3,z,1.4,'#163d24',60);
    const m=flat(.62,.8,signArt(S1.code[i],i),x,1.35,z+.62,world,{opacity:.8});m.visible=false;return m});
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
  for(const x of[CAVE+3.5,CAVE+22])tunnel(x,trail(x));
  // two carved stone buttons set into standing stones
  t.btns=BTN.map(x=>{const z=trail(x)-1.05;rock(world,x,.7,z-.3,.62,1.05,.35,'#6d716c');put(box(1,.18,.6),mat('#7a7e76','stone'),x,.09,z-.12);
    const ring=add(new THREE.TorusGeometry(.27,.07,10,28),'#8d9088',x,1.02,z+.06);ring.material.map=TEX.stone;
    const cap=add(tube(.2,.23,.16),'#a09a8c',x,1.02,z+.1);cap.rotation.x=1.57;cap.material.map=TEX.stone;
    for(let k=0;k<8;k++)add(ball(.025),'#5c5e58',x+Math.cos(k*.785)*.27,1.02+Math.sin(k*.785)*.27,z+.14);return{cap,z:z+.1}});
  // the slide out of the cave, down to the morning road
  {const pos=[],uv=[],ix=[];for(let i=0;i<=48;i++){const x=SLIDE+i/6,z=trail(x),y=slideY(x)+.04;pos.push(x,y,z-.95,x,y,z+.95);uv.push(x/4,0,x/4,1);if(i<48){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
    world.add(new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:'#6a5436',side:THREE.DoubleSide})));
    const top=new THREE.Mesh(g,new THREE.MeshLambertMaterial({map:pathTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}));world.add(top);
    const at=(x,d,h)=>vec(x,slideY(x)+h,trail(x)+d);
    for(const d of[-1.05,1.05]){for(let x=SLIDE;x<SLIDE+7.9;x+=.5){limb(at(x,d,.34),at(x+.5,d,.34),.07,'#8a6238',world);limb(at(x,d,.03),at(x+.5,d,.03),.09,'#5a3e24',world)}
      for(let x=SLIDE;x<=SLIDE+8;x+=1)limb(at(x,d,-.5),at(x,d,.42),.08,'#6a4a2c',world)}
    for(let i=0;i<40;i++){const x=SLIDE+hash(i)*8,d=(i%2?1:-1)*(1.3+hash(i+1)*.7);rock(world,x,slideY(x)-.25,trail(x)+d,.25,.2,.25,'#5a625a')}
    t.dust=Array.from({length:12},()=>sprite(MIST,world));
    add(box(8.6,4,32),'#1a2e1e',SLIDE+4,-DROP-2.1,3);add(box(8.6,.08,32),'#173a2c',SLIDE+4,-DROP-.08,3);
    for(let x=SLIDE+.5;x<SLIDE+8;x+=1.1)for(const d of[-1.4,1.4])rock(world,x,slideY(x)-.6,trail(x)+d,.6,.8,.45,'#4a5258')}
  // morning on the far side: lake, waterfall, mountains, flowers and birds
  const V=CAVE+36;
  t.lake=picture(128,128,g=>{g.fillStyle='#3a8ab8';g.fillRect(0,0,128,128);for(let i=0;i<70;i++){g.globalAlpha=.2+hash(i)*.45;g.strokeStyle='#cfefff';g.lineWidth=1+hash(i+1);const x=hash(i+2)*128,y=hash(i+3)*128;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+7,y-2,x+14+hash(i)*9,y);g.stroke()}});t.lake.wrapS=t.lake.wrapT=THREE.RepeatWrapping;t.lake.repeat.set(.14,.14);
  {const x0=SLIDE+8.5,x1=LEVELS[level].end+16,shore=(grow,m,h)=>{const q=new THREE.Shape(),near=x=>trail(x)-2.35+grow+Math.sin(x*1.3)*.18;q.moveTo(x0-grow,23);for(let x=x0;x<=x1;x+=.5)q.lineTo(x,-near(x));q.lineTo(x1+grow,23);
      const e=new THREE.Mesh(new THREE.ShapeGeometry(q),m);e.rotation.x=-Math.PI/2;e.position.y=h-DROP;world.add(e)};
    shore(.45,new THREE.MeshLambertMaterial({color:'#c2a878'}),.015);shore(0,new THREE.MeshPhongMaterial({map:t.lake,shininess:80,specular:'#dff4ff'}),.035);
    for(let x=x0;x<x1;x+=.8){const z=trail(x)-2.3+Math.sin(x*1.3)*.18;rock(world,x,.05-DROP,z+.2,.14+hash(x)*.1,.1,.14,'#8a8f84');if(hash(x+2)<.4)for(let i=0;i<4;i++)add(new THREE.ConeGeometry(.03,.6,3),'#4a8a3a',x+i*.07,.3-DROP,z-.15).rotation.z=(i-1.5)*.2}}
  for(const[dx,h,z]of[[-6,11,-40],[5,16,-44],[17,10,-38]]){add(new THREE.ConeGeometry(h*.85,h,7),'#5a6e9a',V+dx,h/2-1-DROP,z);add(new THREE.ConeGeometry(h*.21,h*.25,7),'#f4f8ff',V+dx,h-1-h*.123-DROP,z,world,'#404858')}
  // ground all the way to the mountains, so no sky shows between the road and the lake
  {const x0=SLIDE-16,x1=LEVELS[level].end+60;add(box(x1-x0,4,60),THEMES.jungle.grass,(x0+x1)/2,-DROP-2,-42).material.map=TEX.grass}
  // waterfall: a rock cliff, three sheets of water at different speeds, foam, spray and mist
  {const X=V+8,Z=-19,base=-DROP;
    for(let i=0;i<60;i++){const side=i%2?1:-1,h=hash(i)*6.2,x=X+side*(1.25+hash(i+1)*(2.8-h*.3));rock(world,x,base+h,Z-.4-hash(i+2),.8+hash(i+3)*.5,.7+hash(i+4)*.6,.9,['#4a5650','#5d685e','#39443e'][i%3])}
    for(let i=0;i<6;i++)rock(world,X-1.6+i*.65,base+6,Z-1,.6,.4,.9,'#46504a');
    add(box(2.6,6,.4),'#2a3a40',X,base+3,Z-.5);
    t.sheets=[0,1,2].map(n=>{const tex=picture(64,256,g=>{if(!n){g.fillStyle='#7ab8e4';g.fillRect(0,0,64,256)}for(let i=0;i<90;i++){g.globalAlpha=.2+hash(i+n*91)*.6;g.fillStyle=i%5?'#e8f8ff':'#ffffff';g.beginPath();g.ellipse(hash(i+1+n*7)*64,hash(i+2+n*13)*256,.7+hash(i)*1.8,8+hash(i+3)*26,0,0,7);g.fill()}});
      tex.wrapT=THREE.RepeatWrapping;flat(2.3-n*.35,6,tex,X+(n-1)*.14,base+3,Z-.2+n*.14);return tex});
    t.foam=Array.from({length:26},(_,i)=>add(ball(.16+hash(i)*.2),'#f4fcff',X-1.6+hash(i+5)*3.2,base+.1,Z+.3+hash(i+6)*.9,world,'#506878'));
    t.spray=Array.from({length:30},()=>add(ball(.045),'#ffffff',X,base,Z,world,'#8090a0'));
    for(let i=0;i<5;i++){const m=sprite(MIST,world);m.position.set(X-2+i,base+.6,Z+1);m.scale.set(2.8,1.8,1)}
    t.X=X;t.Z=Z}
  // a high-tech city across the water
  {const glass=['#1d5f8a','#2a4a7a','#3a7a86','#4a5a80'].map((c,n)=>{const tex=picture(64,256,g=>{g.fillStyle=c;g.fillRect(0,0,64,256);for(let y=6;y<250;y+=10)for(let x=5;x<60;x+=11){g.fillStyle=hash(x*y+n)<.3?'#fff2a8':hash(x+y+n)<.5?'#8fe8ff':'#c8e8f8';g.globalAlpha=.55+hash(x+y*3)*.45;g.fillRect(x,y,7,6)}});return new THREE.MeshBasicMaterial({map:tex})});
    const part=(geom,m,x,y,z)=>{const e=new THREE.Mesh(geom,m);e.position.set(x,y,z);world.add(e);return e},glow=new THREE.MeshBasicMaterial({color:'#6ff4ff'}),steel=new THREE.MeshLambertMaterial({color:'#dfe8f2',emissive:'#303a48'});
    for(let i=0;i<22;i++){const x=V-6+i*2.5+hash(i)*1.2,h=6+hash(i+4)*6,w=1.1+hash(i+2)*1.1,z=-24-hash(i+7)*5,y=-DROP+h/2,round=i%3===1;
      part(round?new THREE.CylinderGeometry(w*.42,w*.55,h,14):new THREE.BoxGeometry(w,h,w),glass[i%4],x,y,z);
      part(round?new THREE.SphereGeometry(w*.42,14,8,0,7,0,1.6):new THREE.BoxGeometry(w*.65,.7,w*.65),steel,x,y+h/2+(round?0:.35),z);
      if(i%2){part(new THREE.CylinderGeometry(.03,.07,2.2,6),steel,x,y+h/2+1.6,z);part(new THREE.SphereGeometry(.11,8,8),glow,x,y+h/2+2.75,z)}
      if(i%4===1)part(new THREE.TorusGeometry(w*.85,.09,8,30),glow,x,y+h*.28,z).rotation.x=1.45}
    part(new THREE.BoxGeometry(52,.22,.5),steel,V+22,-DROP+4.2,-23);part(new THREE.BoxGeometry(52,.06,.55),glow,V+22,-DROP+4.36,-23);
    t.cars=Array.from({length:6},(_,i)=>{const c=group(V,2+i%3,-22-i%2);add(ball(.3),['#ff6a5a','#ffffff','#ffd23a'][i%3],0,0,0,c,'#303030').scale.set(1.8,.6,.8);add(box(.5,.05,.1),'#6ff4ff',-.65,0,0,c,'#30c0d0');return c});t.V=V}
  for(let i=0;i<320;i++){const x=CAVE+31+hash(i)*24,z=hash(i+.3)*11-7;if(Math.abs(z-trail(x))>1.1)if(z>trail(x)-2)flower(x,-DROP,z,['#ffffff','#ffd93a','#ff7aa8','#8fb6ff','#ff8a3a'][i%5])}
  for(let i=0;i<7;i++)t.birds.push(flier(false));
  // the road finishes in a stone circle by the lake, under a flower arch
  {const x=LEVELS[level].door-2.5,y=-DROP,z=trail(x+2.5),disc=(r,c,h)=>{add(new THREE.CircleGeometry(r,40),c,x+2.5,y+h,z).rotation.x=-Math.PI/2};
    disc(2.6,'#7d7668',.05);disc(2.15,'#b9ab8c',.06);disc(.8,'#8f7650',.07);
    for(let i=0;i<28;i++){const a=i*Math.PI/14;rock(world,x+2.5+Math.cos(a)*2.6,y+.08,z+Math.sin(a)*2.6,.22,.16,.22,'#8a8f88')}
    const arch=group(x+.4,y,trail(x+.4));arch.rotation.y=.62;
    for(const d of[-1.4,1.4]){add(tube(.12,.15,2.5),'#7a5434',0,1.25,d,arch).material.map=TEX.bark;add(box(.42,.2,.42),'#8a8f88',0,.1,d,arch);for(let k=0;k<6;k++)add(ball(.15),'#2f6a3a',.05,.4+k*.4,d,arch)}
    for(let i=0;i<=24;i++){const a=i*Math.PI/24,py=2.45+Math.sin(a)*1.05,pz=Math.cos(a)*1.4;add(ball(.19),'#2f6a3a',0,py,pz,arch);add(ball(.075),['#ffffff','#ff7aa8','#ffd93a'][i%3],-.17,py+.07,pz,arch,'#302020')}
    for(let i=0;i<9;i++){const fx=x+4.6+Math.sin(i/8*Math.PI)*.9,fz=z-3+i*.75;put(box(.14,.9,.14),mat('#8a6238','wood'),fx,y+.45,fz);if(i<8)limb(vec(fx,y+.7,fz),vec(x+4.6+Math.sin((i+1)/8*Math.PI)*.9,y+.7,fz+.75),.04,'#8a6238',world)}}
  // moon halo, river with floating logs, rock banks at both ends
  t.halo=flat(18,18,soft(['#dce8ffaa','#8ab0ff33','#8ab0ff00']),0,0,0,world,{fog:false});
  const[a,b2]=RIVER;
  t.rafts=plats.filter(q=>q.t==='s').map(q=>{const cx=(q.a+q.b)/2,w=q.b-q.a,g=group(cx,0,trail(cx));q.m.visible=false;
    for(const z of[-.45,0,.45]){const l=add(tube(.23,.23,w),'#7a5434',0,-.23,z,g);l.rotation.z=1.57;l.material.map=TEX.bark}
    for(const x of[-w*.3,w*.3])add(box(.09,.07,1.35),'#c9a063',x,.0,0,g);return g});
  t.crocs=[0,1,2].map(i=>{const x=a+(b2-a)*(i+.5)/3,c=crocodile(x,-4.4-i%2,2.3,i%2?1:-1);return Object.assign(c,{x0:x,z0:-4.4-i%2})});
  add(box(b2-a,.2,11),'#06181c',(a+b2)/2,-1.2,-1.5);
  for(const[z,d]of[[11,14],[-12,10]]){add(box(b2-a,4,d),'#1a3426',(a+b2)/2,-2.04,z).material.map=TEX.grass}
  t.water=picture(128,128,g=>{g.fillStyle='#0a2830';g.fillRect(0,0,128,128);for(let i=0;i<60;i++){g.strokeStyle=i%4?'#2a6a74':'#b8e0ff';g.globalAlpha=.25+hash(i)*.5;g.lineWidth=1+hash(i+1);const x=hash(i+2)*128,y=hash(i+3)*128;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+8,y-3,x+16+hash(i)*10,y);g.stroke()}});
  t.water.wrapS=t.water.wrapT=THREE.RepeatWrapping;t.water.repeat.set((b2-a)/4,2.6);const wm=flat(b2-a,11,t.water,(a+b2)/2,-.48,-1.5,world,{opacity:.88});wm.rotation.x=-Math.PI/2;
  for(let x=a;x<b2;x+=.7)for(const z of[-7,4])rock(world,x,-.15,z,.45,.35,.4,'#3a483a');
  for(const[x,d]of[[a,-1],[b2,1]])for(let z=-6.6;z<4;z+=.55){const near=Math.abs(z-trail(x))<1;rock(world,x+d*.1,near?-.3:-.1,z,.45,near?.3:.45,.4,['#4a5650','#5a665c'][(z*2&1)]);
    if(!near)for(let i=0;i<4;i++)add(new THREE.ConeGeometry(.04,.9,3),'#3a7a44',x+d*(.35+i*.08),.4,z+i*.09).rotation.z=(i-1.5)*.18}
  for(let x=a;x<b2;x+=2.6){const s=sprite(MIST,world);s.position.set(x,.1,-3-hash(x));s.scale.set(5,1.4,1);t.mist.push(s)}
  for(const x of[-27,LEVELS[level].end+21]){add(box(42,4,32),'#173a2c',x,x<0?-2.04:-2.04-DROP,3).material.map=TEX.grass;if(x<0)for(let i=0;i<14;i++)tree(x-20+i*3,-5-hash(i)*8,.9+hash(i+x)*.4)}
  add(new THREE.PlaneGeometry(CAVE+114,36).rotateX(-Math.PI/2),'#10261c',(CAVE+24-90)/2,-.07,-30);
  for(let i=0;i<18;i++)t.flies.push(Object.assign(add(ball(.032),'#c8ff70',0,1,0,world,'#a0e040'),{x0:hash(i)*(CAVE+3),z0:-2-hash(i+.5)*5}));
  for(let i=0;i<5;i++)t.bats.push(flier(true));
  t.owls=[4,B+9,E+2].map(owl);t.frogs=[.12,.38,.62,.88].map(k=>frog(a+(b2-a)*k,3.3));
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
  S1=fresh();things=null;burnSeen=0;litSeen=0;rolled=false;chops=0;cause='';calm();shakeAt=0;brokeAt=0;holding.fill(false);seenSw.fill(0);chips.length=0;dawn=-1;
  torches.concat(...held.map(h=>[h.stick,h.axe])).forEach(g=>g.parent&&g.parent.remove(g));
  disc.scale.setScalar(1);exit=LEVELS[n].theme==='jungle'?LEVELS[n].door:null;oldBuild(n);exit=null;
  if(!mine())return;
  leaves.forEach(l=>l.visible=false);flies.forEach(b=>{b.old.forEach(o=>o.visible=false);b.fly.visible=false});
  river.visible=river.bed.visible=false;clouds.forEach(c=>c.visible=false);disc.visible=true;
  extras();
  scene.background.dispose();sky=picture(256,256,()=>{});scene.background=sky;daylight(0)};

// ---------- the hand button ----------
const lastUse=[0,0];
function use(i){
  const p=who(i),bowl=BOWLS.findIndex(x=>near(p,x,1.2)),tot=TOTEMS.findIndex(x=>near(p,x,.9)),knot=WEBS.findIndex(x=>near(p,x,1.1)),lever=LEVER.findIndex(x=>near(p,x,.8)),stick=STICKS.findIndex((x,j)=>!S1.got[j]&&near(p,x,.9)),axe=AXES.findIndex((x,j)=>S1.axe[j]<0&&near(p,x,.9));
  if(Date.now()-lastUse[i]<150)return;lastUse[i]=Date.now();
  if(S1.lit&&axe>=0&&axeOf(i)<0){S1.axe[axe]=i;sfx('box')}
  else if(axeOf(i)>=0&&hitsDone()<HITS&&near(p,LOG,2.6)){
    // one child chops at a time; after seven blows that child is worn out
    const busy=S1.hits[1-i]>0&&S1.hits[1-i]<EACH||pending[1-i];
    if(S1.hits[i]<EACH&&!busy&&!pending[i]){pending[i]=Date.now();S1.sw[i]++}}
  else if(bowl>=0){if(S1.lit)return;S1.bowl[bowl]=Date.now();S1.bowlBy[bowl]=i;tone(200,.8,'sawtooth',.08,480)}
  else if(lever>=0){const mineToo=S1.own.indexOf(i);if(S1.rolled||S1.turns[lever]>=TURNS||Date.now()-swung[i]<500||(S1.own[lever]>=0&&S1.own[lever]!==i)||(mineToo>=0&&mineToo!==lever))return;
    swung[i]=Date.now();S1.own[lever]=i;S1.turns[lever]++}
  else if(tot>=0){S1.tot[tot]=(S1.tot[tot]+1)%4;S1.turned[i]=1;sfx('box')}
  else if(knot>=0){if(S1.burnt||S1.web[knot]>=0||S1.web.filter(k=>k===i).length>=3)return;S1.web[knot]=i;tone(200,1,'sawtooth',.08,500)}
  // at most two sticks each, counting the one in hand, so no stick can get stuck with one child
  else if(stick>=0&&!S1.has[i]&&S1.laid.filter(k=>k===i).length<2){S1.got[stick]=1;S1.has[i]=1;sfx('box')}
  else if(near(p,PIT,1.4)){
    if(S1.has[i]){S1.has[i]=0;S1.laid.push(i);sfx('button')}
    else if(S1.laid.length>=3&&!S1.fire){S1.fire=true;tone(160,1.5,'sawtooth',.1,420)}}}
// holding the hand button: on two phones it lasts while pressed; in solo the child left there keeps holding
const hold=v=>{if(!mine()||solo)return;holding[me]=v;send({t:'hd',v:v?1:0})};
for(const e of['pointerup','pointercancel','pointerleave'])$('a').addEventListener(e,()=>hold(false));
addEventListener('keydown',e=>{if(e.key==='e'&&!e.repeat)hold(true)});addEventListener('keyup',e=>{if(e.key==='e')hold(false)});addEventListener('blur',()=>hold(false));
const atButton=p=>BTN.findIndex(x=>near(p,x,.75));
const oldAct=act;
act=function(){
  if(!mine())return oldAct();
  if(!playing||freeze>0)return;
  if(atButton(P)>=0){if(solo)holding[me]=!holding[me];else hold(true);sfx('button');return}
  if(host())use(me);else send({t:'ju'})};
$('a').onpointerdown=()=>act();
const oldConnect=connect;
connect=function(...a){oldConnect(...a);ws.addEventListener('message',e=>{const m=JSON.parse(e.data);
  if(!mine())return;
  if(m.t==='ju'&&host())use(1-me);
  if(m.t==='die'){if(host())fell();calm()}
  if(m.t==='fx'&&m.k==='water')attack[1-me]={p:F,at:Date.now()};
  if(m.t==='fx'&&m.k==='lion')pounce[1-me]={i:m.i,p:F,at:Date.now()};
  if(m.t==='push'&&m.level===level&&playing&&Math.abs(m.x-P.x)<1.2&&(m.x-P.x)*m.dir>0){P.x=m.x;P.vx=0;slowUntil=Date.now()+350}
  if(m.t==='hd')holding[1-me]=!!m.v;
  if(m.t==='js'&&!host())S1=m.s})};

const oldMove=moveWorld;
moveWorld=function(dt,t){
  const slow=mine()?gates.map(g=>g.k):[];
  oldMove(dt,t);if(!mine()||!things)return;
  // fallen trunk, boulder and cave door all move slowly
  gates.forEach((g,i)=>{const key=g.keys[0],rate={a:.45,b:.2,f:.55}[key];if(rate)g.k=Math.max(0,Math.min(1,slow[i]+(key==='f'?(S1.press.some(Boolean)?dt*.4:-dt*.7):(g.open?dt*rate:0))))});
  for(const q of plats)if(q.float)q.solid=true;
  dangers(t,dt);
  if(host()&&playing){
    if(S1.bowl.every(burning)&&new Set(S1.bowlBy).size>1)S1.lit=true;
    if(S1.turns.every(n=>n>=TURNS))S1.rolled=true;
    S1.press=BTN.map((x,n)=>[0,1].some(i=>holding[i]&&atButton(who(i))===n)?1:0);
    for(const i of[0,1])if(pending[i]&&Date.now()-pending[i]>=620){pending[i]=0;S1.hits[i]++}
    if(S1.web.every(k=>k>=0))S1.burnt=true;
    if(Date.now()-sent>100){sent=Date.now();send({t:'js',s:S1})}}
  if(solo)for(const i of[0,1])if(atButton(who(i))<0)holding[i]=false;
  if(S1.lit&&!litSeen)litSeen=Date.now();
  for(const i of[0,1]){if(S1.sw[i]>seenSw[i])swung[i]=Date.now();seenSw[i]=S1.sw[i]}
  if(hitsDone()>chops){tone(150,.18,'square',.16,60);grit(.2,.3,'bandpass',700,.8,0,500);shakeAt=Date.now();
    for(const i of[0,1])if(S1.hits[i]===EACH&&!tired[i])tired[i]=Date.now();
    for(let n=0;n<10;n++)chips.push({x:LOG-.3,y:1.1,z:trail(LOG)+(Math.random()-.5),vx:-Math.random()*3,vy:1+Math.random()*3,vz:(Math.random()-.5)*2,at:Date.now()})}
  chops=hitsDone();
  if(chops>=HITS&&!brokeAt){brokeAt=Date.now();grit(.7,.5,'bandpass',500,.8,0,900);tone(90,.6,'sawtooth',.18,35)}
  if(S1.burnt&&!burnSeen){burnSeen=Date.now();grit(1.6,.4,'bandpass',900,.8,0,2400)}
  const open={a:hitsDone()>=HITS,b:S1.rolled,c:S1.burnt&&Date.now()-burnSeen>1900,d:S1.fire,e:S1.code.every((n,i)=>S1.tot[i]===n)};
  gates.forEach(g=>{if(g.keys[0]!=='f')g.open=!!open[g.keys[0]]});
  if(S1.rolled&&!rolled)tone(60,1.2,'sawtooth',.14,40);rolled=S1.rolled;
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
      const wheel=LEVER.findIndex((x,n)=>Math.abs(p.x-x)<.8&&S1.own[n]===i&&!S1.rolled);
      k.position.z=trail(p.x)+(wheel>=0?LZ[wheel]*.6:(i?.22:-.18));
      arm.rotation.set(-.75,0,0);arm.joint.rotation.set(-.95,0,0);
      if(g.parent!==arm.joint)arm.joint.add(g);g.position.set(0,-.3,.02);g.rotation.set(1.7,0,0);
      g.fire.visible=dawn<.6;flicker(g.fire,t+i*3);g.light.intensity=(2.2+Math.sin(t*15+i*2)*.18+Math.sin(t*37)*.1)*(1-dawn);
      const stick=!!S1.has[i],axe=axeOf(i)>=0&&hitsDone()<HITS;h.stick.visible=stick;h.axe.visible=axe;
      if(stick||axe){other.rotation.set(-.9,0,(front===2?1:-1)*.35);other.joint.rotation.set(-.7,0,0);
        for(const item of[h.stick,h.axe]){if(item.parent!==other.joint)other.joint.add(item);item.position.set(0,-.3,.05);item.rotation.set(1.2,0,0)}}
      // wind up high, then strike hard; a tired child stoops and pants
      k.rotation.x=0;k.rotation.z=0;const w=(Date.now()-swung[i])/1000;
      if(axe&&w<1){const lift=w<.5?-.7-2.1*Math.sin(w/.5*1.57):w<.64?-2.8+(w-.5)/.14*2.3:-.5-(w-.64)*.6;
        for(const a of[arm,other]){a.rotation.set(lift,0,0);a.joint.rotation.set(-.35,0,0)}k.rotation.x=w<.5?-.14:.28}
      else if(tired[i]&&Date.now()-tired[i]<7000&&hitsDone()<HITS){k.rotation.x=.3+Math.sin(t*7)*.05;for(const a of[arm,other]){a.rotation.set(-.15,0,0);a.joint.rotation.set(-.1,0,0)}}
      // turn to face the wheel or button and put both hands on it
      const bn=holding[i]?atButton(p):-1,still=Math.abs(k.vx||0)<.4;
      if((wheel>=0&&still)||bn>=0){k.rotation.y=bn>=0||LZ[wheel]<0?Math.PI:0;if(bn>=0)k.position.z=trail(p.x)-.55;
        const turn=wheel>=0&&Date.now()-swung[i]<450?Math.sin((Date.now()-swung[i])/72):0;
        [arm,other].forEach((a,n)=>{a.rotation.set(-1.45+turn*(n?-.5:.5),0,0);a.joint.rotation.set(-.15,0,0)})}
      // sitting on the slide
      if(p.x>SLIDE&&p.x<SLIDE+8){k.position.y-=.28;for(const n of[0,1]){k.limbs[n].rotation.set(-1.5,0,0);if(k.limbs[n].joint)k.limbs[n].joint.rotation.set(.15,0,0)}}});
    mark.position.z=trail(P.x);
    o.bowls.forEach((f,i)=>{f.visible=!!(S1.lit||burning(S1.bowl[i]));f.pool.visible=f.visible;flicker(f,t+i)});
    o.knots.forEach((k,i)=>{const age=burnSeen?(Date.now()-burnSeen)/1000:0;k.flame.visible=S1.web[i]>=0&&(!S1.burnt||age<1);k.line.visible=!S1.burnt||age<.6;flicker(k.flame,t+i*2)});
    o.fire.visible=S1.fire;flicker(o.fire,t);o.glow.intensity=S1.fire?2+Math.sin(t*11)*.3:0;
    gates.forEach(g=>{const k=g.k,d=g.door,key=g.keys[0],z=trail(g.x);d.position.set(g.x,g.y,z);d.visible=k<.98;
      if(key==='a'){d.visible=!brokeAt;d.position.z=z;d.rotation.z=Date.now()-shakeAt<250?Math.sin(t*60)*.035:0}
      else if(key==='b'){d.position.set(g.x,g.y-k*.4,z-k*6);d.stone.rotation.x=-k*6}
      else if(key==='c'){const age=burnSeen?(Date.now()-burnSeen)/1000:0;d.visible=age<2.6;burnWeb(d,age);d.burn.forEach((f,i)=>flicker(f,t+i))}
      else if(key==='d')d.scale.setScalar(1-k*.9);
      else if(key==='f'){d.position.y=g.y+k*3.6}
      else d.position.y=g.y-k*3.2});
    // crocodiles cruise slowly; one swims over, then lunges
    // crocodiles turn their heads to where they are going and swim in head first
    const hunters=new Map();attack.forEach(a=>{if(!a)return;const free=o.crocs.filter(k=>!hunters.has(k)).sort((x,y)=>Math.abs(x.c.position.x-a.p.x)-Math.abs(y.c.position.x-a.p.x))[0];hunters.set(free,a)});
    o.crocs.forEach((k,i)=>{const a=hunters.get(k),c=k.c.position;let m=0,tx,tz;
      if(a){if(!k.from)k.from=c.clone();m=Math.min(1,(Date.now()-a.at)/2700);const e=m*m*(3-2*m),px=a.p.x,pz=trail(px),dx=px-k.from.x,dz=pz-k.from.z,d=Math.hypot(dx,dz)||1,reach=Math.min(2.1,d);
        tx=k.from.x+(px-dx/d*reach-k.from.x)*e;tz=k.from.z+(pz-dz/d*reach-k.from.z)*e;k.aim=Math.atan2(-dz,dx)}
      else{k.from=null;const u=t*.22+i*2.1,gx=k.x0+Math.cos(u)*2,gz=k.z0+Math.sin(u)*1.1;tx=c.x+(gx-c.x)*.03;tz=c.z+(gz-c.z)*.03;k.aim=Math.atan2(-Math.cos(u)*1.1,-Math.sin(u)*2)}
      c.x=tx;c.z=tz;k.c.scale.x=1;const turn=k.aim-(k.yaw||0);k.yaw=(k.yaw||0)+Math.atan2(Math.sin(turn),Math.cos(turn))*.09;
      const beat=t*(a?9:3)+i;k.c.rotation.order='YZX';k.c.rotation.y=k.yaw+Math.sin(beat)*.07;k.c.rotation.z=(m>.8?(m-.8)*1.2:0);
      c.y=-.36+Math.sin(t*1.6+i)*.03+(m>.8?(m-.8)*1.8:0);
      k.tail.forEach((s,n)=>s.rotation.y=Math.sin(beat-n*.6)*(.08+n*.025));
      k.legs.forEach((l,n)=>{l.rotation.z=Math.sin(beat+(n===0||n===3?0:Math.PI))*(a?.7:.25)});
      k.jaw.rotation.z=-(m>.8?.8:Math.max(0,Math.sin(t*.5+i*2))**6*.25);
      k.eyes.forEach(e=>{e.material.color.set(a?'#ff2a1a':'#e8d03a');e.material.emissive.set(a?'#c01008':'#8a7010')})});
    // floating logs sink a little and tilt under a child
    o.rafts.forEach((r,i)=>{const q=FLOATS[i],on=[P,F].some(p=>p.x>q.a-.25&&p.x<q.b+.25&&Math.abs(p.y-q.top)<.1),tilt=[P,F].reduce((n,p)=>p.x>q.a-.25&&p.x<q.b+.25&&Math.abs(p.y-q.top)<.1?n+p.x-(q.a+q.b)/2:n,0);
      r.position.y+=((on?-.09:0)+Math.sin(t*2.2+i*1.3)*.04-r.position.y)*.12;r.rotation.z+=(-tilt*.24+Math.sin(t*1.7+i)*.02-r.rotation.z)*.15;r.rotation.x=Math.sin(t*1.9+i*2)*(on?.07:.025)});
    for(let n=chips.length-1;n>=0;n--)if(Date.now()-chips[n].at>900)chips.splice(n,1);
    o.chips.forEach((m,n)=>{const c=chips[n];m.visible=!!c;if(!c)return;const a=(Date.now()-c.at)/1000;m.position.set(c.x+c.vx*a,Math.max(.05,c.y+c.vy*a-6*a*a),c.z+c.vz*a);m.rotation.set(a*9+n,a*7,n)});
    // axes drop from the branches, tumble, bounce and come to rest flat
    o.axes.forEach((g,i)=>{const a=litSeen?Math.max(0,(Date.now()-litSeen)/1000-i*.35):0;g.visible=S1.lit&&S1.axe[i]<0&&a>0;const hitT=.77,b=a-hitT;
      g.position.y=b<0?.18+4.8*(1-a*a/(hitT*hitT)):.18+(b<.34?b*(.34-b)*16:b<.52?(b-.34)*(.52-b)*14:0);
      g.rotation.z=b<0?1.57+(hitT-a)*9:1.57+(b<.5?Math.sin(b*22)*.25*(1-b*2):0);g.rotation.x=b<0?(hitT-a)*2:0});
    if(brokeAt){const a=(Date.now()-brokeAt)/1000,z=trail(LOG);o.chunks.forEach((m,i)=>{const d=m.d,air=(d.up+Math.sqrt(d.up*d.up+19.6*(.55-d.rest)))/9.8,T=Math.min(a,air),k=T/air;
      m.visible=true;m.position.set(LOG+d.vx*T*.6,Math.max(d.rest,.55+d.up*T-4.9*T*T),z+d.z0+(d.z1-d.z0)*k);
      m.rotation.set(d.big?1.57+k*(i%3):k*7+i,k*5*d.vx,k*(i%2?3.14:-3.14))})}
    o.notches.forEach((n,i)=>n.visible=i<hitsDone()&&!brokeAt);
    o.levers.forEach((g,i)=>{g.rotation.z+=(-S1.turns[i]*6.283-g.rotation.z)*.08;g.pips.forEach((m,n)=>{m.material.color.set(n<S1.turns[i]?'#6affb0':'#3a3f44');m.material.emissive.set(n<S1.turns[i]?'#1a9a60':'#000000')})});
    const order=S1.code.join('');if(o.shown!==order){o.shown=order;o.signs.forEach((m,i)=>{m.material.map.dispose();m.material.map=signArt(S1.code[i],i)})}
    o.signs.forEach(m=>m.visible=S1.fire);
    o.btns.forEach((b,n)=>b.cap.position.z=b.z-(S1.press[n]?.1:0));
    const gy=.35+Math.sin(t*4)*.1;
    o.sticks.forEach((g,i)=>{g.visible=!S1.got[i];g.glint.position.y=gy;g.glint.scale.setScalar(.6+Math.sin(t*5+i)*.15)});
    o.laid.forEach((g,i)=>g.visible=S1.laid.length>i);
    o.totems.forEach((a,i)=>a.forEach((m,n)=>m.visible=S1.tot[i]===n));
    o.water.offset.x=t*.03%1;o.water.offset.y=Math.sin(t*.4)*.05;o.sheets.forEach((x,n)=>x.offset.y=t*(.7+n*.45)%1);
    o.lake.offset.x=t*.012%1;
    o.cars.forEach((c,i)=>{c.visible=dawn>.3;c.position.x=o.V-10+(t*(2+i%3*.7)+i*9)%58;c.position.y=1.8+i%3*1.3+Math.sin(t*2+i)*.1});
    o.foam.forEach((f,i)=>f.scale.setScalar(.75+Math.abs(Math.sin(t*4+i*1.7))*.5));
    o.spray.forEach((d,i)=>{const k=(t*1.3+i*.137)%1;d.position.set(o.X+Math.sin(i*7.3)*(.4+k*1.6),-DROP+.2+Math.sin(k*Math.PI)*(.5+hash(i)*.8),o.Z+.4+Math.cos(i*3.1)*k*.8)});
    const sl=[P,F].find(p=>p.x>SLIDE&&p.x<SLIDE+8);o.dust.forEach((d,i)=>{d.visible=!!sl;if(!sl)return;const k=(t*2.5+i/12)%1,x=sl.x-.3-k*1.4;d.position.set(x,slideY(x)+.15+k*.5,trail(x)+Math.sin(i*4)*.5);d.scale.setScalar(.4+k*.9)});
    o.mist.forEach((s,i)=>s.position.x+=Math.sin(t*.3+i)*.004);
    o.flies.forEach((f,i)=>{f.visible=dawn<.5;f.position.set(f.x0+Math.sin(t*.5+i)*.25,1+hash(i+.2)*2+Math.sin(t+i)*.15,f.z0)});
    o.bats.forEach((b,i)=>{b.visible=dawn<.3;b.position.set(camX-20+(t*3+i*9)%40,5+i%3+Math.sin(t*2+i)*.4,-6);b.wings.forEach((w,j)=>w.rotation.x=Math.sin(t*14+i)*.7*(j?1:-1))});
    o.owls.forEach((g,i)=>{const s=(t+i*1.9)%4<.15?.1:1;g.eyes.forEach(e=>e.scale.y=s)});
    o.frogs.forEach((f,i)=>{f.throat.scale.setScalar(.8+Math.max(0,Math.sin(t*5+i*2))*.7);f.position.y=-.45+Math.sin(t*1.6+i)*.02});
    o.birds.forEach((b,i)=>{b.visible=dawn>.4;b.position.set(CAVE+20+(t*1.8+i*3.7)%30,3.6+i%3*.7+Math.sin(t*1.5+i)*.3,-8-i%2);b.wings.forEach((w,j)=>w.rotation.x=Math.sin(t*9+i)*.8*(j?1:-1))})}
  render(s,c)};

// the end: stay a few seconds with the sunrise before the menu comes
const oldNext=next;
next=function(n){
  if(!mine())return oldNext(n);
  playing=false;toast('🌅 Morning! You made it through together.');sfx('win');kids.forEach(k=>k.cheer=performance.now()+5500);
  setTimeout(()=>{if(mine()&&$('menu').hidden)oldNext(n)},5500)};

art[1]=(()=>{const c=document.createElement('canvas'),g=c.getContext('2d');c.width=480;c.height=300;
  const grad=(y0,y1,cols)=>{const q=g.createLinearGradient(0,y0,0,y1);cols.forEach((k,i)=>q.addColorStop(i/(cols.length-1),k));return q};
  const glow=(x,y,r,col)=>{const h=g.createRadialGradient(x,y,0,x,y,r);h.addColorStop(0,col);h.addColorStop(1,col.slice(0,7)+'00');g.fillStyle=h;g.fillRect(x-r,y-r,r*2,r*2)};
  const oval=(x,y,rx,ry,col,rot=0)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,y,rx,ry,rot,0,7);g.fill()},dot=(x,y,r,col)=>oval(x,y,r,r,col);
  const line=(col,w,pts)=>{g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(pts[0],pts[1]);if(pts.length>6)g.bezierCurveTo(...pts.slice(2));else g.quadraticCurveTo(...pts.slice(2));g.stroke()};
  g.fillStyle=grad(0,210,['#0b0b2e','#1b2f66','#2f6f86','#7fc4b0']);g.fillRect(0,0,480,300);
  for(let i=0;i<110;i++)dot(hash(i)*480,hash(i+.3)*130,.3+hash(i+.6),'#ffffffbb');
  glow(262,92,150,'#bfe8ff88');dot(262,92,48,'#f6fbff');for(const[x,y,r]of[[246,80,9],[278,106,13],[272,74,5]])dot(x,y,r,'#d6e6f4');
  [[176,34,'#2c5a7a'],[196,24,'#1c4460'],[212,16,'#123144']].forEach(([base,amp,col],n)=>{g.fillStyle=col;g.beginPath();g.moveTo(0,300);for(let x=0;x<=480;x+=6)g.lineTo(x,base-amp*Math.abs(Math.sin(x*.013+n*2))-hash(x+base)*6);g.lineTo(480,300);g.fill();glow(240,base+12,200,'#9fe0d028')});
  // river with the moon on it
  g.fillStyle=grad(212,300,['#1d5a6e','#07202c']);g.fillRect(0,212,480,88);for(let i=0;i<34;i++){const y=216+i*2.4,w=8+hash(i)*30;g.fillStyle='#d8f4ff';g.globalAlpha=.55-i*.012;g.fillRect(262-w/2+Math.sin(i*2)*10,y,w,1.5)}g.globalAlpha=1;
  // banks and the torch-lit path
  g.fillStyle='#08201c';g.beginPath();g.moveTo(0,300);g.lineTo(0,224);g.bezierCurveTo(130,206,220,236,210,300);g.fill();g.beginPath();g.moveTo(480,300);g.lineTo(480,210);g.bezierCurveTo(380,204,310,240,330,300);g.fill();
  line('#6a4a2a',34,[60,320,30,262,190,262,170,236]);line('#b88a50',14,[60,320,30,262,190,262,170,236]);
  // the lion watching from the far bank
  glow(392,196,80,'#ffb04030');const L='#17100c';line(L,8,[446,214,476,196,462,176]);dot(463,174,7,L);oval(418,214,36,20,L);for(const x of[388,402,430,444])line(L,9,[x,218,x,232,x-2,244]);
  for(let i=0;i<22;i++){const a=i*.29;oval(386+Math.cos(a)*19,196+Math.sin(a)*21,12,5,i%2?'#3a220e':'#241408',a)}dot(386,197,19,'#241408');oval(386,205,9,8,'#4a3018');dot(375,181,5,L);dot(397,181,5,L);
  for(const x of[379,393]){glow(x,193,8,'#ffc830cc');dot(x,193,2.2,'#fff2a0')}oval(386,202,3.5,2.5,'#0a0604');
  // two friends with torches
  glow(150,222,110,'#ff9a3c88');for(const[x,s,shirt,hair]of[[132,1,'#2f7de1',0],[172,.94,'#e5517a',1]]){g.save();g.translate(x,262);g.scale(s,s);
    line('#14100f',7,[-5,-18,-7,-8,-8,2]);line('#14100f',7,[5,-18,7,-8,9,1]);if(hair)oval(0,-52,15,21,'#26160f');g.fillStyle=shirt;g.beginPath();g.moveTo(-9,-46);g.lineTo(9,-46);g.lineTo(hair?16:11,-17);g.lineTo(hair?-16:-11,-17);g.fill();
    dot(0,-59,12.5,'#e8a878');oval(0,-67,14,8,'#26160f');dot(-4,-58,1.6,'#20120c');dot(5,-58,1.6,'#20120c');line(shirt,5,[6,-40,14,-34,19,-42]);line('#7a5030',4,[18,-36,21,-52,25,-68]);
    glow(26,-78,26,'#ffb030ee');oval(26,-77,5,9,'#ff9a20');oval(26,-74,2.5,5,'#fff4c0');g.restore()}
  // framing trunks, leaves, vines and fireflies
  for(const[x,w]of[[14,34],[58,12],[470,30]]){g.fillStyle='#04100f';g.fillRect(x-w/2,0,w,300)}
  for(let i=0;i<190;i++){const left=i%2,x=left?hash(i)*150:330+hash(i)*150,y=hash(i+.4)*62*(Math.abs(x-240)/240)*1.5-6;oval(x,y,13,5,['#04140f','#0a2a1c','#12402a'][i%3],hash(i+.8)*6)}
  for(const[x,len]of[[96,104],[124,60],[398,86],[432,128]]){line('#0c2a1e',2,[x,0,x+14,len/2,x-2,len]);for(let y=14;y<len;y+=14)oval(x+Math.sin(y/len*3)*6,y,6,2.5,'#14452c',y)}
  for(let i=0;i<22;i++){const x=20+i*21+hash(i)*14;for(let k=-2;k<=2;k++)line('#051712',4,[x,302,x+k*6,282,x+k*13,270+hash(i+k)*16])}
  for(let i=0;i<40;i++){const x=hash(i+7)*480,y=110+hash(i+9)*170;glow(x,y,8,'#d8ff8088');dot(x,y,1.3,'#f4ffc8')}
  glow(0,300,170,'#000000aa');glow(480,300,150,'#000000aa');
  return c.toDataURL('image/jpeg',.94)})();
cards();
})();
