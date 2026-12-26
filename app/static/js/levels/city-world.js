// Map 3: High-Tech City. Loaded after jungle-world.js; every wrapper passes other maps through.
(()=>{
const W=26,X=i=>-6+i*W,KEY='abcdefghi';
const L=course('Neon Core','city',k=>{for(const[w,h,gap]of[[8,0],[12,0,1],[16,0],[10,0,1],[65,0],[4,0,1],[3,0],[4,0,1],[78,0],[46,4]])gap?k.gap(w):k.ground(w,h)});
L.checks=Array.from({length:10},(_,i)=>({x:X(i)+3,y:i>7?4:0}));
L.gates=[...KEY].map((c,i)=>({x:X(i)+25,y:i>6?4:0,keys:[c]}));
L.door=L.end-4;LEVELS[2]=L;
THEMES.city=Object.assign({},THEMES.night,{top:'#070318',low:'#3b1f6e',fog:'#1a1440',sun:'#9fd8ff',power:.7,hemi:.75,under:'#241a44'});
const mine=()=>LEVELS[level].theme==='city',host=()=>solo||!me,who=i=>i===me?P:F,pick3=n=>Math.random()*n|0;
const NAMES=['MAG-RAIL RELAY','DRONE TETHER','TRAFFIC LOCKSTEP','LASER MIRROR','HOLO-BRIDGE','FIREWALL KEY-SPLIT','CRYO-VENT','GRAV-LIFT','CORE PURGE SWAP'];
const HELP=['One rides the pod (✋ go/stop). The other: ✋ GATE before the pod reaches it, set TRACK to the lamp colour, BRAKE near the dock.',
'One holds PILOT. The other keeps cable tension between 12 and 88 with REEL and SLACK.',
'One presses the EMP that matches the taxi colour, then the other presses DISPATCH within 4 s.',
'Turn the prisms until all beams light. Hold STABILIZE while your friend walks to the CORE.',
'Hold an emitter to make your friend’s path. Left → middle → far side.',
'One stands at SCOPE and ✋ reads the code. The other throws the breakers in that order.',
'Hold VALVE to cool the plates (watch power). Your friend crosses and presses LOCK.',
'One rides the lift. The other sets MASS to the number shown, then ENGAGE.',
'One holds CLAMP while the other fixes glowing conduits. Jump the shockwaves. After 3, SWAP roles.'];
const fresh=i=>({p:0,go:0,open:0,sw:0,sig:pick3(2),brake:0,ten:50,k:0,emp:-1,t:0,by:-1,fly:0,pr:[0,0,0],want:[1+pick3(2),1+pick3(2),1+pick3(2)],
  code:[0,1,2,3].sort(()=>Math.random()-.5),pow:1,mass:1,need:[1+pick3(3),1+pick3(3)],stage:0,y:0,n:0,first:-1,dose:[0,0],idle:0,time:90,seq:Array.from({length:6},()=>pick3(3)),done:false,lane:[pick3(3),pick3(3),pick3(3),pick3(3)]});
let Z=KEY.split('').map((c,i)=>fresh(i)),holding=[false,false],ST=[],V={},sent=0,shown=-1,info=null,cool=[0,0];

// ---------- scenery helpers ----------
const M=(g,c,x,y,z,glow,parent=world)=>{const m=mesh(g,c,x,y,z,parent);if(glow){m.material.emissive.set(c);m.castShadow=false}return m};
const label=(text,x,y,z,col='#7ff6ff',w=2)=>{const c=document.createElement('canvas');c.width=256;c.height=64;const g=c.getContext('2d');g.font='bold 34px sans-serif';g.textAlign='center';g.fillStyle='#061020cc';g.fillRect(0,0,256,64);g.fillStyle=col;g.fillText(text,128,44);
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthWrite:false}));s.scale.set(w,w/4,1);s.position.set(x,y,z);world.add(s);return s};
function station(z,id,x,y,text,hold){const s={z,id,x:X(z)+x,y,hold};ST.push(s);
  M(box(.7,.8,.4),'#2a3252',s.x,y+.4,-1.1);s.lamp=M(box(.55,.3,.08),'#39d8ff',s.x,y+.75,-.87,1);label(text,s.x,y+1.7+(ST.length%2)*.35,-1,'#7ff6ff',1.7);return s}
function deck(a,b,top,col){const g=new THREE.Group();world.add(g);M(box(b-a,.25,3),col,(a+b)/2,top-.125,0,1,g);M(box(b-a,.08,3.1),'#bff8ff',(a+b)/2,top-.27,0,1,g);
  const q={a,b,top,t:'p',m:g,base:top,off:0,d:0,dy:0,fell:0,solid:true,timer:0};plats.push(q);return q}
const solid=(q,on)=>{q.solid=on;q.m.visible=on};
function move(q,off,top){q.d=off-q.off;q.off=off;q.dy=top-q.top;q.top=top;q.m.position.set(off,top-q.base,0)}
const car=(col,x,y,z,s=1)=>{const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);world.add(g);M(box(1.6,.4,.8),col,0,0,0,0,g);M(box(.8,.3,.7),'#bff0ff',.1,.32,0,1,g);M(box(.2,.12,.82),'#ff3b6b',-.8,0,0,1,g);return g};

const oldPlatform=platform;platform=function(q,T,w){if(T!==THEMES.city)return oldPlatform(q,T,w);
  const g=new THREE.Group();w.add(g);const n=q.b-q.a,c=(q.a+q.b)/2;M(box(n,5,6),'#232a44',c,q.top-2.5,-1,0,g);M(box(n,.06,.12),'#22e0ff',c,q.top-.05,2.02,1,g);
  for(let x=q.a+1;x<q.b;x+=2)M(box(.08,.02,5.9),'#3a4570',x,q.top+.012,-1,0,g);
  return Object.assign({amp:0,vy:0,ph:0},q,{m:g,base:q.top,off:0,d:0,dy:0,fell:0,solid:true,timer:0})};
const oldGate=gateAt;gateAt=function(g,w){if(!mine())return oldGate(g,w);const o=Object.assign({k:0,open:false},g),d=o.door=new THREE.Group();d.position.set(g.x,g.y,0);w.add(d);
  for(const z of[-1.6,1.6])M(box(.4,4,.4),'#56607e',g.x,g.y+2,z,0,w);
  for(let y=.3;y<3.6;y+=.45)M(box(.12,.1,3),'#ff3bd0',0,y,0,1,d);return o};
const oldHorizon=horizon;horizon=function(end,T){if(T!==THEMES.city)return oldHorizon(end,T);
  const win=canvasTex(64,g=>{g.fillStyle='#10142c';g.fillRect(0,0,64,64);for(let i=0;i<64;i+=8)for(let j=0;j<64;j+=8){g.fillStyle=hash(i*7+j)<.45?['#7ff6ff','#ffd46a','#ff6ad5'][(i+j)/8%3]:'#1b2244';g.fillRect(i+2,j+2,4,4)}});
  for(let x=-20,i=0;x<end+20;x+=5,i++){const h=10+hash(i)*22,z=-16-hash(i+2)*14,t=win.clone();t.needsUpdate=true;t.repeat.set(1,h/5);
    const m=new THREE.Mesh(new THREE.BoxGeometry(3.5,h,3.5),new THREE.MeshBasicMaterial({map:t}));m.position.set(x,h/2-9,z);world.add(m);M(box(.15,2,.15),'#ff3b6b',x,h-8,z,1)}
  for(const[y,z]of[[4,-11],[9,-14]]){M(box(end+40,.35,2),'#39406a',end/2,y,z);M(box(end+40,.08,.1),'#22e0ff',end/2,y+.35,z+1,1);for(let x=0;x<end;x+=12)M(box(.5,y+9,.5),'#2b3050',x,(y-9)/2,z)}};
const oldLantern=lantern;lantern=function(x,y,w){if(!mine())oldLantern(x,y,w)};

// ---------- build the nine puzzles ----------
const oldBuild=build;build=function(n){oldBuild(n);if(info)info.textContent='';if(!mine())return;
  Z=Z.map((z,i)=>fresh(i));ST=[];V={};holding=[false,false];shown=-1;river.visible=river.bed.visible=false;disc.visible=false;
  // 1 mag-rail
  V.pod=deck(X(0)+8,X(0)+10.6,0,'#3b6cff');V.b1=deck(X(0)+8,X(0)+20,0,'#1fa88a');M(box(14,.15,.2),'#8a93b8',X(0)+14,3,-.5);V.hang=M(box(.15,3,.15),'#8a93b8',X(0)+9.3,1.5,-1.3);
  V.eg=M(box(.15,2.6,3),'#ff3b6b',X(0)+13.5,1.3,0,1);V.sig=M(ball(.3),'#ffd46a',X(0)+16,3.5,0,1);
  station(0,'gate',2,0,'GATE');station(0,'sw',4.5,0,'TRACK');station(0,'brake',7,0,'BRAKE');V.ride=station(0,'ride',9.3,0,'POD');
  // 2 drone
  V.b2=deck(X(1)+10,X(1)+20,0,'#1fa88a');V.drone=car('#e8ecff',X(1)+10,4,-2);V.cell=M(tube(.3,.3,.6),'#7dff6a',0,-1,0,1,V.drone);V.rope=M(box(.05,1,.05),'#ddd',0,0,-2,1);
  station(1,'slack',2,0,'SLACK');station(1,'pilot',5,0,'PILOT',1);station(1,'reel',8,0,'REEL');
  // 3 traffic
  const COL=['#ff4d4d','#4dff88','#4d9dff'];V.col=COL;station(2,'go',5,0,'DISPATCH');V.emp=COL.map((c,j)=>{const s=station(2,'e'+j,10+j*3.5,0,'EMP '+(j+1));M(box(.8,.15,.5),c,s.x,.9,-1,1);M(box(12,.08,.3),c,X(2)+14,2.2+j*.9,-3-j,1);return s});
  V.taxi=car('#fff',X(2)+8,2.2,-3,1.3);V.cross=COL.map((c,j)=>car(c,X(2)+14,2.2+j*.9,-3-j));
  // 4 laser
  V.prism=[0,1,2].map(j=>{station(3,'p'+j,4.5+j*2.5,0,'PRISM '+(j+1));return M(new THREE.ConeGeometry(.5,.9,3),'#c9b8ff',X(3)+4.5+j*2.5,3.2,-1,1)});
  V.beam=[0,1,2].map(j=>M(box(2.5,.08,.08),'#ff2a6d',X(3)+5.75+j*2.5,3.2,-1,1));
  V.fence=[0,1,2].map(j=>{const g=new THREE.Group();world.add(g);for(let y=.25;y<3;y+=.4)M(box(.07,.07,3),'#ff2a2a',X(3)+14+j*2,y,0,1,g);return g});
  station(3,'stab',12,0,'STABILIZE',1);station(3,'core',21,0,'CORE');
  // 5 holo bridge
  V.h1=deck(X(4)+7,X(4)+11,0,'#22b8ff');V.h2=deck(X(4)+14,X(4)+18,0,'#ff5ad0');
  station(4,'h0',5.5,0,'EMITTER A',1);station(4,'h1',12.5,0,'EMITTER B',1);station(4,'h2',20,0,'EMITTER C',1);
  // 6 firewall
  station(5,'scope',4,0,'SCOPE');V.br=[0,1,2,3].map(j=>station(5,'b'+j,10+j*3,0,'BREAKER '+(j+1)));
  for(let j=0;j<6;j++){M(box(1.6,3.4,.8),'#141a30',X(5)+10+j*2.2,1.7,-3);for(let y=.4;y<3.2;y+=.35)M(box(1.2,.06,.02),'#39ff9a',X(5)+10+j*2.2,y,-2.58,1)}
  // 7 cryo
  station(6,'valve',4,0,'VALVE',1);station(6,'lock',22,0,'LOCK');
  V.hot=[7,11.5,16].map(a=>{for(let j=0;j<3;j++)M(tube(.18,.18,1.5),'#8a93b8',X(6)+a+.5+j,.75,-3.2);return M(box(3,.05,3),'#ff6a1a',X(6)+a+1.5,.04,0,1)});
  // 8 grav lift
  V.lift=deck(X(7)+15,X(7)+18,.08,'#a070ff');for(const x of[15,18])M(box(.15,8,.15),'#8a93b8',X(7)+x,4,-1.7);
  station(7,'mass',6,0,'MASS');station(7,'engage',10,0,'ENGAGE');V.need=[1,2,3].map(j=>label('NEED MASS '+j,X(7)+12,3.4,-1,'#ffd46a',2.6));
  // 9 core purge
  station(8,'clamp',4,4,'CLAMP',1);V.pipe=[0,1,2].map(j=>{const s=station(8,'c'+j,11+j*4,4,'CONDUIT '+(j+1));s.tube=M(tube(.2,.2,3),'#335',s.x,5.5,-2,1);return s});
  V.core=M(new THREE.IcosahedronGeometry(2,1),'#39ffd0',X(8)+13,9,-7,1);V.rings=[2.8,3.6].map(r=>M(new THREE.TorusGeometry(r,.15,8,40),'#ff3bd0',X(8)+13,9,-7,1));
  V.wave=M(box(.25,.6,4),'#ffef5a',X(8)+23,4.3,0,1);
  V.sky=Array.from({length:8},(_,i)=>car(['#ffb03a','#39d8ff','#ff5ad0'][i%3],0,6+i%4,-8-i%3*2));
  V.gear=[0,1,2,3,4,5].map(i=>M(new THREE.TorusGeometry(1.2,.3,6,9),'#7a6a8a',X(i<3?1:6)+4+i%3*7,2,-6));
  label('REACTOR EXIT',L.door,8,-1,'#7dff6a',3.5)};

// ---------- puzzle rules (run on the host only) ----------
const at=(i,s)=>s&&Math.abs(who(i).x-s.x)<(s.id==='ride'?1.3:.8)&&Math.abs(who(i).y-s.y)<.5;
const stationOf=i=>ST.find(s=>s.z===cpi&&at(i,s));
const held=id=>[0,1].find(i=>holding[i]&&at(i,ST.find(s=>s.id===id&&s.z===cpi)));
function fail(msg){toast('✖ '+msg);if(mine()&&playing){send({t:'cf',m:msg});die()}}
const win=z=>{z.done=true;sfx('win');toast('✔ '+NAMES[cpi]+' complete')};
function use(i,id){const z=Z[cpi];if(z.done||Date.now()-cool[i]<250)return;cool[i]=Date.now();sfx('button');const n=+id.slice(1);
  if(id==='ride')z.go^=1;else if(id==='gate')z.open=3.5;else if(id==='sw')z.sw^=1;else if(id==='brake'){if(z.p>.78)z.brake=1;else fail('Braked too early')}
  else if(id==='reel')z.ten+=15;else if(id==='slack')z.ten-=15;
  else if(cpi===2&&id[0]==='e'){if(n!==z.lane[z.k])return fail('Wrong EMP');z.emp=n;z.t=4;z.by=i}
  else if(id==='go'){if(z.emp<0||z.by===i)return fail('Lane blocked');z.emp=-1;z.fly=1;if(++z.k>=4)win(z)}
  else if(cpi===3&&id[0]==='p')z.pr[n]=(z.pr[n]+1)%3;
  else if(id==='core'){const h=held('stab');if(h!==undefined&&h!==i&&z.pr.every((v,j)=>v===z.want[j]))win(z)}
  else if(cpi===5&&id[0]==='b'){if(!at(1-i,ST.find(s=>s.id==='scope')))return toast('Your friend must be at SCOPE');if(n!==z.code[z.k])return fail('Firewall reset');if(++z.k===4)win(z)}
  else if(id==='lock')win(z);
  else if(id==='mass')z.mass=z.mass%3+1;
  else if(id==='engage'){const r=who(1-i);if(z.stage>1||Math.abs(z.y-z.stage*2)>.05)return;if(!(r.x>X(7)+15&&r.x<X(7)+18&&Math.abs(r.y-z.y)<.4))return toast('Friend must stand on the lift');if(z.mass!==z.need[z.stage])return fail('Wrong mass');z.stage++}
  else if(cpi===8&&id[0]==='c'){const h=held('clamp');if(h===undefined||h===i)return toast('Someone must hold the CLAMP');if(z.n>=3&&i!==z.first)return toast('SWAP: trade places');if(n!==z.seq[z.n])return fail('Wrong conduit');if(++z.n===6)win(z)}}
function rules(dt){const z=Z[cpi],b=X(cpi);if(z.done){if(cpi===7)z.t+=dt;return}
  if(cpi===0){z.open=Math.max(0,z.open-dt);const old=z.p;if(z.go&&!z.brake)z.p+=dt*.11;
    if(old<.42&&z.p>=.42&&!z.open)fail('Hit the energy gate');else if(old<.72&&z.p>=.72&&z.sw!==z.sig)fail('Wrong track');else if(z.p>=1)fail('Overshot the dock');else if(z.brake)win(z)}
  if(cpi===1){const fly=held('pilot')!==undefined;if(fly)z.p+=dt*.07;if(z.p>0)z.ten+=dt*(fly?8:-4);
    if(z.ten<12)fail('Battery dropped');else if(z.ten>88)fail('Cable snapped');else if(z.p>=1)win(z)}
  if(cpi===2){z.fly=Math.max(0,z.fly-dt);if(z.emp>=0&&(z.t-=dt)<=0)fail('Too slow')}
  if(cpi===4&&[0,1].every(i=>who(i).x>b+18.3))win(z);
  if(cpi===6)z.pow=Math.max(0,Math.min(1,z.pow+dt*(held('valve')!==undefined?-.26:.4)));
  if(cpi===7){const t=z.stage*2;z.y+=Math.max(-dt,Math.min(dt,t-z.y));if(z.y>=3.99){z.y=4;z.t=0;win(z)}}
  if(cpi===8){const h=held('clamp');if(h!==undefined){if(z.first<0)z.first=h;if(z.n>=3&&h===z.first)z.idle+=dt;else z.idle=0;z.dose[h]+=dt/16}else if(z.first>=0)z.idle+=dt;
    for(const i of[0,1])if(i!==h)z.dose[i]=Math.max(0,z.dose[i]-dt/25);
    if(z.first>=0&&(z.time-=dt)<=0)fail('Core overload');else if(z.idle>(z.n>=3?7:4))fail('Containment lost');else if(Math.max(...z.dose)>=1)fail('Radiation limit')}}

// ---------- controls and network ----------
const hold=v=>{if(!mine()||solo)return;holding[me]=v;send({t:'ch',v:v?1:0})};
for(const e of['pointerup','pointercancel','pointerleave'])$('a').addEventListener(e,()=>hold(false));
addEventListener('keyup',e=>{if(e.key==='e')hold(false)});addEventListener('blur',()=>hold(false));
const oldAct=act;act=function(){if(!mine())return oldAct();if(!playing||freeze>0)return;const s=stationOf(me);if(!s)return;
  if(s.id==='scope'){const z=Z[cpi];return toast('Waveform: '+z.code.map(n=>n+1).join(' → ')+'   (done '+z.k+')')}
  if(s.hold){if(solo)holding[me]=!holding[me];else hold(true);sfx('button');return}
  if(host())use(me,s.id);else send({t:'cu',id:s.id,cp:cpi})};
$('a').onpointerdown=()=>act();
const oldConnect=connect;connect=function(...a){oldConnect(...a);ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(!mine())return;
  if(m.t==='cu'&&host()&&m.cp===cpi)use(1-me,m.id);if(m.t==='ch')holding[1-me]=!!m.v;if(m.t==='cf')toast('✖ '+m.m);
  if(m.t==='cs'&&!host()&&m.cp===cpi&&m.d===deaths)Z[cpi]=m.z})};
const oldRestart=restart;restart=function(show){oldRestart(show);if(!mine())return;if(cpi<9){Z[cpi]=fresh(cpi);holding=[false,false]}};

// ---------- every frame ----------
const oldMove=moveWorld;moveWorld=function(dt,t){
  if(mine())gates.forEach((g,i)=>g.open=i<cpi||!!Z[i].done);
  oldMove(dt,t);if(!mine()||!V.pod)return;
  if(playing&&cpi<9){if(solo)for(const i of[0,1])if(holding[i]&&!stationOf(i)?.hold)holding[i]=false;
    if(host()&&freeze<=0){rules(dt);if(Date.now()-sent>100){sent=Date.now();send({t:'cs',cp:cpi,d:deaths,z:Z[cpi]})}}}
  const past=i=>cpi>i,z=i=>Z[i];
  // platforms
  const p=past(0)||z(0).done?1:Math.min(1,z(0).p);move(V.pod,p*9.4,0);V.ride.x=X(0)+9.3+p*9.4;V.ride.lamp.position.x=V.hang.position.x=V.ride.x;
  solid(V.b1,past(0)||z(0).done);solid(V.pod,!V.b1.solid);solid(V.b2,past(1)||z(1).done);
  const h=cpi===4?[0,1,2].map(j=>held('h'+j)!==undefined):[],done=past(4)||z(4).done;
  solid(V.h1,done||!!(h[0]||h[1]));solid(V.h2,done||!!(h[1]||h[2]));
  const k=(z(7).t%10)/10,ly=past(7)?4:z(7).done?4*Math.max(0,Math.min(1,Math.abs(k-.5)*4-.5)):z(7).y;move(V.lift,0,.08+ly*.98);
  // deadly things, checked for the child on this phone
  if(!playing||freeze>0||cpi>8)return;const c=Z[cpi],b=X(cpi),wave=b+23-((t%4)/4)*16;
  const hit=q=>{if(c.done)return false;
    if(cpi===3){let ok=held('stab')!==undefined;return[0,1,2].some(j=>{ok=ok&&c.pr[j]===c.want[j];return!ok&&Math.abs(q.x-(b+14+j*2))<.3&&q.y<3})}
    if(cpi===6)return(held('valve')===undefined||c.pow<=0)&&q.y<.3&&[7,11.5,16].some(a=>q.x>b+a+.15&&q.x<b+a+2.85);
    return cpi===8&&c.first>=0&&q.x>b+8&&Math.abs(q.x-wave)<.35&&q.y<4.6};
  if(hit(P)||(solo&&cpi!==8&&hit(F)))die()};

const render=gl.render.bind(gl);gl.render=(s,c)=>{
  if(!info){info=document.createElement('div');info.style.cssText='position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:3;color:#dff;background:#061020cc;padding:6px 12px;border-radius:10px;font:600 13px sans-serif;text-align:center;max-width:56vw;pointer-events:none';document.body.append(info)}
  info.hidden=!(mine()&&playing);
  if(s===scene&&mine()&&V.pod){const t=performance.now()/1000,z=Z;leaves.forEach(l=>l.visible=false);flies.forEach(f=>f.visible=false);clouds.forEach(f=>f.visible=false);mark.position.z=.2;
    V.sky.forEach((m,i)=>m.position.x=camX-30+(t*(3+i%3)+i*8)%60);V.gear.forEach((m,i)=>m.rotation.z=t*(i%2?1:-1));
    V.eg.visible=!z[0].open&&cpi===0;V.sig.material.color.set(z[0].sig?'#4d9dff':'#ffd46a');V.sig.material.emissive.copy(V.sig.material.color);
    ST.find(q=>q.id==='sw').lamp.material.emissive.set(z[0].sw?'#4d9dff':'#ffd46a');
    const dx=X(1)+10+Math.min(1,z[1].p)*10;V.drone.position.set(dx,4+Math.sin(t*3)*.1,-2);const ax=X(1)+8,len=Math.hypot(dx-ax,3);V.rope.position.set((dx+ax)/2,2.5,-2);V.rope.scale.y=len;V.rope.rotation.z=-Math.atan2(dx-ax,3);
    const lane=z[2].lane[Math.min(3,z[2].k)];V.taxi.children[0].material.color.set(V.col[lane]);V.taxi.position.set(X(2)+8+(1-z[2].fly)*(z[2].fly>0?12:0),2.2+lane*.9,-3-lane);
    V.cross.forEach((m,j)=>{m.visible=z[2].emp!==j&&cpi<=2;m.position.x=X(2)+9+(t*(4+j)+j*3)%11});
    V.prism.forEach((m,j)=>m.rotation.y=z[3].pr[j]*2.09);let ok=true;V.beam.forEach((m,j)=>{ok=ok&&z[3].pr[j]===z[3].want[j];m.visible=cpi>3||ok});
    V.fence.forEach((f,j)=>f.visible=!(cpi>3||z[3].done||(held('stab')!==undefined&&[0,1,2].slice(0,j+1).every(i=>z[3].pr[i]===z[3].want[i]))));
    V.br.forEach((q,j)=>q.lamp.material.emissive.set(cpi>5||z[5].code.indexOf(j)<z[5].k?'#39ff6a':'#aa2244'));
    V.hot.forEach(m=>m.material.emissive.set(cpi>6||z[6].done||(cpi===6&&held('valve')!==undefined&&z[6].pow>0)?'#2ab8ff':'#ff5a10'));
    V.need.forEach((m,j)=>m.visible=cpi===7&&z[7].stage<2&&z[7].need[z[7].stage]===j+1);
    V.pipe.forEach((q,j)=>q.tube.material.emissive.set(cpi===8&&z[8].seq[z[8].n]===j?'#39ffd0':'#223'));
    V.core.rotation.y=t;V.rings.forEach((m,i)=>m.rotation.set(t*(i+1),t*.7,0));V.wave.visible=cpi===8&&z[8].first>=0&&!z[8].done;V.wave.position.x=X(8)+23-((shared()/1000%4)/4)*16;
    if(cpi<9){const q=z[cpi],pc=v=>Math.round(v*100)+'%';
      info.innerHTML=`<b>${cpi+1}/9 ${NAMES[cpi]}</b><br>${HELP[cpi]}<br>`+[`pod ${pc(q.p)} · gate ${q.open>0?'open':'shut'}`,`drone ${pc(q.p)} · tension ${Math.round(q.ten)}`,`taxi ${q.k}/4`,'','',`breakers ${q.k}/4`,`power ${pc(q.pow)}`,`mass ${q.mass} · floor ${q.stage}/2`,`conduits ${q.n}/6 · dose ${pc(q.dose[me])} · ${Math.ceil(q.time)}s${q.n===3?' · SWAP NOW':''}`][cpi]}
    else info.textContent='Walk to the REACTOR EXIT together.'}
  render(s,c)};

art[2]=(()=>{const c=document.createElement('canvas'),g=c.getContext('2d');c.width=480;c.height=300;g.fillStyle='#140b34';g.fillRect(0,0,480,300);
  for(let i=0;i<16;i++){const x=i*31,h=80+hash(i)*180;g.fillStyle='#222a55';g.fillRect(x,300-h,27,h);g.fillStyle=['#7ff6ff','#ffd46a','#ff6ad5'][i%3];for(let y=310-h;y<290;y+=14)g.fillRect(x+5+hash(y+i)*12,y,6,5)}
  g.fillStyle='#22e0ff';g.fillRect(0,230,480,6);return c.toDataURL('image/jpeg',.9)})();
cards();
})();
