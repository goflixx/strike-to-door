// Map 2 only. Loaded after the other scripts; every wrapper passes other maps through.
(()=>{
const L=LEVELS[1];L.theme='jungle';
THEMES.jungle=Object.assign({},THEMES.dusk,{top:'#02060f',low:'#0b2030',fog:'#071520',sun:'#8fb4ff',power:.22,hemi:.3,under:'#06140c',grass:'#1f4a28'});
const mine=()=>LEVELS[level].theme==='jungle',host=()=>solo||!me;
// positions along the path come from the layout, so they stay right if a section is resized
const G=L.gates.map(g=>g.x),END1=G[0],A=END1-18.5,B=G[1]-16.5,C=G[2]-20.5,D=G[3]-24.5,E=G[4]-14.5;
const OWLS=[B+4,B+8,B+12],SONG=[2,0,1],NOTE=[330,440,587],ELDER=B+15;
const ROCKS=[C+6,C+11,C+16],LAMP=C+2,BOWL=C+19;
const STICKS=[D+4,D+17,D+22],PIT=D+11,TOTEMS=[E+5,E+8,E+11],CODE=[2,0,3],SIGN=['☽','✦','☘','◉'];
const fresh=()=>({holder:-1,tx:3,lit:true,wolf:A+6,song:0,sing:0,bowl:false,got:[0,0,0],has:[0,0],sticks:0,fire:false,tot:[0,1,1]});
let S1=fresh(),things=null,sent=0,nextCall=0;
const who=i=>i===me?P:F,near=(p,x,r)=>Math.abs(p.x-x)<r&&p.y<1.5;
const torchX=()=>S1.holder<0?S1.tx:who(S1.holder).x;
const wind4=()=>Date.now()/1000%6;   // 0-4 calm, 4-5 warning, 5-6 gust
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
const oldLand=land;
land=function(a,b,top,T,w){
  if(T!==THEMES.jungle)return oldLand(a,b,top,T,w);
  const wide=b-a,c=(a+b)/2;
  put(box(wide,4,20),mat('#1b2a18','dirt'),c,top-2.02,-3);
  put(box(wide,.04,1.6),mat('#4a3a26','dirt'),c,top,0);
  grass(a,b,top,w,T.grass);
  for(let x=a+1;x<b;x+=2.6){tree(x,-4-hash(x+1)*7,.8+hash(x+2)*.5);
    fern(x+1.2,top,-2-hash(x+3),T);stoneAt(x+.4,top+.04,2.2+hash(x+4),.2,x|0)}};
const oldHorizon=horizon;
horizon=function(end,T){
  if(T!==THEMES.jungle)return oldHorizon(end,T);
  for(let x=-25,i=0;x<end+30;x+=4,i++)tree(x,-15-(i%3)*4,1.2+hash(i)*.6)};
const oldGate=gateAt;
gateAt=function(g,w){
  if(!mine())return oldGate(g,w);
  const o=Object.assign({k:0,open:false},g);o.door=new THREE.Group();o.door.position.set(g.x,g.y,0);w.add(o.door);
  for(let z=-1.4;z<=1.41;z+=.35){const v=add(tube(.07,.1,3),'#2f5a2a',0,1.5,z,o.door);v.rotation.x=(hash(z)-.5)*.3;add(ball(.14),'#3f7a34',0,.5+hash(z+1)*2,z,o.door)}
  for(const z of[-1.8,1.8])put(tube(.22,.34,3.8),mat('#3a2a20','bark'),g.x,g.y+1.9,z);return o};
const oldPoint=checkpoint;
checkpoint=function(c,i,w){return mine()?{x:c.x,y:c.y,cloth:new THREE.Mesh(new THREE.PlaneGeometry(.9,.5,10,1),new THREE.MeshLambertMaterial()),fire:new THREE.Group()}:oldPoint(c,i,w)};
const oldReached=reached;
reached=function(i){if(!mine())return oldReached(i);cpi=i};
const oldHud=hud;
hud=function(){oldHud();if(mine())$('hud').textContent=$('hud').textContent.replace(/⚑ \d+\/\d+ · /,'')};

function extras(){
  const t=things={eyes:[],crocs:[],owls:[],sticks:[],totems:[],flies:[],bats:[]};
  const water=add(new THREE.PlaneGeometry(260,60).rotateX(-Math.PI/2),'#0a2b30',60,-.75,-10,world,'#03171c');
  // the village you are leaving
  for(const x of[-3,1]){put(box(2.2,1.6,2),mat('#5a3a28','wood'),x,.8,-3.6);put(new THREE.ConeGeometry(1.8,1,4),mat('#5a2a20'),x,2.1,-3.6,{ry:.79});lamp('#ffb040',x,1,-2.55,.18)}
  // the torch
  t.torch=group(0,0,0);add(tube(.05,.07,.8),'#6a4020',0,0,0,t.torch);
  t.flame=new THREE.Mesh(new THREE.ConeGeometry(.16,.45,8),new THREE.MeshBasicMaterial({color:'#ffa020',fog:false}));t.flame.position.y=.6;t.torch.add(t.flame);
  t.light=new THREE.PointLight('#ff9a3c',1.7,11,1.4);t.light.position.set(0,.9,.6);t.torch.add(t.light);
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
  // 4: sheltering rocks and two braziers
  for(const x of ROCKS)put(geo('shelter',()=>lump(1,2,.25,6)),mat('#4a5258','stone'),x,.8,-1.2,{sx:.9,sy:1.3,sz:.6});
  for(const x of[LAMP,BOWL])put(tube(.45,.2,.8),mat('#5a5048','stone'),x,.4,-1);
  t.lampF=lamp('#ff8a20',LAMP,1,-1,.22);t.bowlF=lamp('#ff8a20',BOWL,1,-1,.22);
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
  for(let i=0;i<5;i++){const b=group(0,6,-6);b.wings=[-1,1].map(d=>{const m=add(new THREE.ConeGeometry(.14,.6,3),'#05080c',d*.3,0,0,b);m.rotation.z=d*-1.57;return m});t.bats.push(b)}}

const oldBuild=build;
build=function(n){
  S1=fresh();things=null;oldBuild(n);
  if(!mine())return;
  leaves.forEach(l=>l.visible=false);flies.forEach(b=>{b.old.forEach(o=>o.visible=false);b.fly.visible=false});
  river.visible=river.bed.visible=false;clouds.forEach(c=>c.visible=false);disc.visible=true;disc.material.color.set('#8fa0b8');
  extras()};

// ---------- the hand button ----------
function use(i){
  const p=who(i),carry=S1.holder===i,lit=carry&&S1.lit;
  const owl=OWLS.findIndex(x=>near(p,x,1)),tot=TOTEMS.findIndex(x=>near(p,x,.9)),stick=STICKS.findIndex((x,j)=>!S1.got[j]&&near(p,x,.8));
  if(owl>=0){tone(NOTE[owl],.6,'sine',.2,NOTE[owl]*.8);S1.song=owl===SONG[S1.song]?S1.song+1:0}
  else if(near(p,ELDER,1))S1.sing=Date.now();
  else if(tot>=0){S1.tot[tot]=(S1.tot[tot]+1)%4;sfx('box')}
  else if(!carry&&stick>=0&&!S1.has[i]&&Math.abs(torchX()-STICKS[stick])<4.5&&S1.lit){S1.got[stick]=1;S1.has[i]=1;sfx('box')}
  else if(S1.has[i]&&near(p,PIT,1.2)){S1.has[i]=0;S1.sticks++;sfx('button')}
  else if(lit&&near(p,BOWL,1.2)){S1.bowl=true;tone(200,1,'sawtooth',.08,500)}
  else if(lit&&near(p,PIT,1.2)&&S1.sticks>=3){S1.fire=true;tone(160,1.5,'sawtooth',.1,420)}
  else if(carry&&!S1.lit&&near(p,LAMP,1.2))S1.lit=true;
  else if(carry){S1.holder=-1;S1.tx=p.x}
  else if(S1.holder<0?near(p,S1.tx,1.1):Math.abs(who(S1.holder).x-p.x)<1.1){S1.holder=i;sfx('button')}}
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
hurts=function(p){
  if(oldHurts(p))return true;if(!mine())return false;
  const carry=S1.holder>=0&&who(S1.holder)===p;
  return S1.wolf<END1-3&&p.x>S1.wolf-1.2&&p.x<END1&&!(S1.lit&&(carry||Math.abs(p.x-torchX())<3))};
const oldRestart=restart;
restart=function(...a){oldRestart(...a);if(mine()){S1.lit=true;const c=LEVELS[level].checks[cpi].x;if(cpi&&S1.holder<0)S1.tx=c+1;if(S1.wolf<END1-3)S1.wolf=A+6}};
const oldMove=moveWorld;
moveWorld=function(dt,t){
  oldMove(dt,t);if(!mine()||!things)return;
  for(const{q}of things.crocs){const d=dive(q.croc);q.solid=d<4;q.top=d<4?q.base:q.base-1}
  if(host()&&playing){
    if(S1.lit&&S1.wolf<END1-3&&torchX()>S1.wolf-3.8)S1.wolf+=dt*1.8;
    if(!S1.bowl&&S1.lit&&S1.holder>=0&&wind4()>5){const x=torchX();if(x>C+4&&x<BOWL-1.5&&!ROCKS.some(r=>Math.abs(x-r)<.9)){S1.lit=false;tone(500,.6,'sawtooth',.08,80)}}
    if(Date.now()-sent>100){sent=Date.now();send({t:'js',s:S1})}}
  const open={a:S1.wolf>=END1-3,b:S1.song>=3,c:S1.bowl,d:S1.fire,e:CODE.every((n,i)=>S1.tot[i]===n)};
  gates.forEach(g=>g.open=open[g.keys[0]]);
  if(playing&&Date.now()>nextCall){nextCall=Date.now()+900+Math.random()*2200;   // the jungle never goes quiet
    const r=Math.random();if(r<.5)tone(3800,.12,'sine',.025,3600);else if(r<.7){tone(380,.35,'sine',.06,300);tone(320,.5,'sine',.05,260,.45)}else if(r<.85)tone(140,.18,'square',.04,90);else tone(1500,.25,'triangle',.04,2400)}
  const x=torchX();if(!S1.bowl&&x>C&&x<BOWL&&wind4()>4&&wind4()<4.1)tone(90,1.8,'sawtooth',.07,260)};
const render=gl.render.bind(gl);
gl.render=(s,c)=>{
  if(s===scene&&mine()&&things){const t=performance.now()/1000,o=things,p=S1.holder<0?null:who(S1.holder);
    scene.fog.near=14+zoom;scene.fog.far=52+zoom;
    o.torch.position.set(p?p.x+p.face*.35:S1.tx,(p?p.y:0)+(p?.75:.4),.45);o.flame.visible=S1.lit;o.flame.scale.setScalar(1+Math.sin(t*23)*.12);o.light.intensity=S1.lit?1.6+Math.sin(t*17)*.2:0;
    o.eyes.forEach((e,i)=>{e.position.x=S1.wolf+i*.5;e.visible=S1.wolf<END1-3&&(t+i*1.3)%4>.2});
    o.crocs.forEach(k=>{const d=dive(k.q.croc);k.c.position.y+=((d<4?0:-1.1)-k.c.position.y)*.2;k.eyes.forEach(m=>m.material.color.set(d>3?'#ff2a1a':'#b8e04a'))});
    const beat=(Date.now()-S1.sing)/700;o.owls.forEach((w,i)=>{const on=i<3?(beat<3&&SONG[beat|0]===i&&beat%1<.7):true;w.eyes.forEach(m=>m.scale.setScalar(on&&i<3?2:1));w.position.y=on&&i<3?Math.sin(t*20)*.06:0});
    if(beat<3&&(beat|0)!==o.note){o.note=beat|0;const n=NOTE[SONG[o.note]];tone(n,.5,'sine',.18,n*.8)}if(beat>=3)o.note=-1;
    o.lampF.scale.setScalar(1+Math.sin(t*11)*.15);o.bowlF.visible=S1.bowl;
    o.sticks.forEach((g,i)=>g.visible=!S1.got[i]&&S1.lit&&Math.abs(torchX()-STICKS[i])<4.5);o.pile.visible=S1.sticks>=3;
    o.fire.visible=S1.fire;o.fire.scale.set(1,1.6+Math.sin(t*13)*.3,1);o.glow.intensity=S1.fire?1.8:0;o.code.forEach(m=>m.visible=S1.fire);
    o.totems.forEach((a,i)=>a.forEach((m,n)=>m.visible=S1.tot[i]===n));
    const gust=!S1.bowl&&wind4()>4;o.flies.forEach((f,i)=>{f.position.y=.6+hash(i+.2)*3+Math.sin(t+i)*.3;f.position.x=(hash(i)*L.end+(gust&&hash(i)*L.end>C&&hash(i)*L.end<BOWL?-t*9%4:Math.sin(t*.5+i)))});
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
