// Map 3: city street (environment only, tasks come next). Every wrapper passes other maps through.
(()=>{
const L=course('Neon Core','city',k=>k.ground(128,0));
LEVELS[2]=L;
THEMES.city=Object.assign({},THEMES.day,{top:'#4f95d8',low:'#ffe2bd',fog:'#d6dfe6',sun:'#ffe6bd',power:.9,hemi:.66,under:'#6a6258',leaf:['#3f7f2e','#5b9a38','#7cb246']});
const mine=()=>LEVELS[level].theme==='city',ROADS=[26,78],PARK=[44,66],EXIT=L.door;
const onRoad=(x,m=0)=>ROADS.some(r=>Math.abs(x-r)<4+m),inPark=x=>x>PARK[0]&&x<PARK[1];
let cars=[],people=[],lamps=[],drones=[],train=null;

const B=(c,w,h,d,x,y,z,tex,glow,o={})=>put(geo('unit',()=>box(1,1,1)),mat(c,tex,glow),x,y,z,Object.assign({sx:w,sy:h,sz:d},o));
const C=(c,r,h,x,y,z,glow)=>put(geo('cyl',()=>tube(1,1,1)),mat(c,null,glow),x,y,z,{sx:r,sy:h,sz:r});
const M=(g,c,x,y,z,p=world)=>mesh(g,c,x,y,z,p);
function sign(text,w,x,y,z,bg,fg='#fff'){const c=document.createElement('canvas');c.width=256;c.height=64;const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,256,64);g.fillStyle=fg;g.font='bold 36px sans-serif';g.textAlign='center';g.fillText(text,128,45);
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,w/4),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}));m.position.set(x,y,z);world.add(m)}

// ---------- shops and homes: real doors, framed windows, sills, awnings, balconies ----------
const WALL=['#c9775a','#e3c9a0','#8fa9b8','#d9d2c4','#a8605a','#9db08a','#d8a05a'];
const SHOPS=['CAFE','BOOKS','BAKERY','PHARMACY','FLOWERS','NOODLES','ROBOTICS','MARKET','BANK','CYCLES'];
function building(x,w,i){const floors=2+(i*7)%3,h=2.6+floors*1.5,z=-9,f=z+1.52,wall=WALL[i%WALL.length],awn=['#d9483b','#2f7d6b','#3567b0','#e0a020'][i%4];
  B(wall,w,h,3,x,h/2,z,i%2?'stone':null);B('#efe8da',w+.25,.22,3.3,x,h+.1,z);B('#efe8da',w+.1,.14,3.1,x,2.55,z);
  B('#2f3540',1,1.7,.08,x-w/2+.85,.85,f);B('#d8b46a',.07,.25,.06,x-w/2+1.15,.85,f+.07);B('#b9b2a4',1.3,.12,.5,x-w/2+.85,.06,f+.2);
  const gw=w-2.2,gx=x+.65;B('#3d434d',gw+.15,1.55,.06,gx,1.05,f);B('#9fd6e8',gw,1.4,.08,gx,1.05,f+.02,null,'#16323a');
  for(let a=-gw/2+.9;a<gw/2;a+=.9)B('#3d434d',.05,1.4,.04,gx+a,1.05,f+.08);
  for(let n=0;n<gw*3;n++)B(WALL[(n+i)%7],.2,.18+hash(n+i)*.25,.05,gx-gw/2+.2+n*.33,.55,f+.07);
  for(let n=0;n<w/.42;n++)B(n%2?'#f6f0e6':awn,.42,.06,.85,x-w/2+.21+n*.42,1.98,f+.38,null,null,{rx:.34});
  sign(SHOPS[i%SHOPS.length],Math.min(w-.6,2.8),x,2.3,f+.04,awn);
  for(let r=0;r<floors;r++)for(let a=-w/2+.85;a<w/2-.4;a+=1.3){const y=3.35+r*1.5,lit=hash(i*31+r*7+a)<.25;
    B('#efe8da',.82,1.02,.08,x+a,y,f);B(lit?'#ffe09a':'#5f87a8',.66,.86,.1,x+a,y,f,null,lit?'#6a4a10':'#101c28');B('#efe8da',.05,.86,.12,x+a,y,f);B('#d8d0c0',1,.09,.24,x+a,y-.56,f+.08);
    if(hash(a+r+i)<.22)B('#c8ccd0',.5,.3,.28,x+a,y-.75,f+.14);
    else if(hash(a*3+i+r)<.3){B('#8a7f72',1.15,.08,.55,x+a,y-.62,f+.28);for(let k=-2;k<=2;k++)B('#2c3036',.03,.4,.03,x+a+k*.26,y-.4,f+.52);B('#2c3036',1.15,.04,.04,x+a,y-.2,f+.52);B('#5b9a38',.25,.2,.2,x+a+.3,y-.45,f+.4)}}
  C('#7a5a44',.45,.7,x+w/4,h+.6,z);C('#5a4a3e',.5,.1,x+w/4,h+1,z);B('#9aa0a6',.8,.4,.6,x-w/4,h+.4,z)}

// ---------- street furniture ----------
function lamp(x){C('#31363f',.07,3.6,x,1.8,-1.9);B('#31363f',.1,.08,.8,x,3.55,-1.55);B('#fff0c0',.3,.14,.4,x,3.48,-1.2,null,'#8a7030')}
function bench(x){for(const d of[-.6,.6])B('#31363f',.1,.45,.5,x+d,.22,-2.5);for(let i=0;i<3;i++){B('#a9713f',1.6,.07,.14,x,.47,-2.68+i*.17,'wood');B('#a9713f',1.6,.12,.06,x,.68+i*.16,-2.75,'wood')}}
function bin(x){C('#3f6b52',.22,.6,x,.3,-2.3);C('#2b4a39',.25,.07,x,.63,-2.3)}
function hydrant(x){C('#d23b2f',.14,.45,x,.22,2.6);C('#d23b2f',.18,.08,x,.45,2.6);B('#d23b2f',.46,.1,.1,x,.3,2.6)}
function planter(x){B('#b9b2a4',.9,.35,.5,x,.17,-2.6,'stone');for(let i=0;i<7;i++)flower(x-.36+i*.12,.2,-2.6+(i%2)*.14,['#ff5c8a','#ffd23a','#ffffff'][i%3])}
function busStop(x){for(const d of[-1.4,1.4])C('#59616c',.06,2.3,x+d,1.15,-4.9);B('#3567b0',3.2,.12,1.4,x,2.35,-4.5);B('#bfe4ee',2.7,1.5,.05,x,1.3,-5.1,null,'#163038');B('#a9713f',2,.1,.4,x,.5,-4.8,'wood');sign('BUS 12',1,x,2.62,-3.8,'#1d2a44')}

const oldPlatform=platform;platform=function(q,T,w){if(T!==THEMES.city)return oldPlatform(q,T,w);
  return Object.assign({amp:0,vy:0,ph:0},q,{m:new THREE.Group(),base:q.top,off:0,d:0,dy:0,fell:0,solid:true,timer:0})};
const oldHorizon=horizon;horizon=function(end,T){if(T!==THEMES.city)return oldHorizon(end,T);
  // one solid ground: pavement, curbs and roads, reaching past the camera so nothing floats
  let from=-40;for(const r of[...ROADS,end+44]){const to=Math.min(r-4,end+40);B('#b7b2a8',to-from,3,72,(from+to)/2,-1.5,0,'stone');
    for(let x=from+1;x<to;x+=1.6)if(x>-12&&x<end+8)B('#918c83',.04,.02,9,x,.006,.5);
    for(const z of[-5.6,3.4])B('#d8d4ca',to-from,.04,.18,(from+to)/2,.015,z);from=r+4}
  for(const r of ROADS){B('#3a3d44',8,3,72,r,-1.53,0);for(let z=-30;z<30;z+=2.4)if(z<-7||z>6)B('#f2c230',.14,.02,1.2,r,0,z);
    for(let z=-4.6;z<=3;z+=.95)B('#eef0f2',6.4,.02,.5,r,0,z);
    for(const s of[-1,1]){B('#eef0f2',1.8,.02,.3,r+s*2,0,s*6);B('#cfccc4',.25,.12,72,r+s*4,-.02,0)}
    for(const s of[-1,1]){C('#2c3038',.08,3.2,r+s*4.5,1.6,-5);B('#22252b',.34,.95,.3,r+s*4.5,3.4,-5);
      lamps.push({r,at:['#ff3b30','#ffc21a','#2ee06a'].map((c,i)=>{const m=M(ball(.11),c,r+s*4.5,3.7-i*.29,-4.82);return{m,c}})})}}
  // street fronts
  for(let x=-12,i=0;x<end+10;i++){const w=4+(i*5)%3;if(onRoad(x+w/2,w/2+.8)){x+=1;i--;continue}if(x+w>PARK[0]&&x<PARK[1]){x=PARK[1];continue}building(x+w/2,w-.12,i);x+=w}
  // park: lawn, hedge, trees, fountain
  const mid=(PARK[0]+PARK[1])/2,len=PARK[1]-PARK[0];B('#5f9a3c',len,.06,12,mid,.02,-10,'grass');for(let x=PARK[0]+1;x<PARK[1];x+=1.3)fern(x,.03,-8.5-hash(x)*5,T);
  B('#3f7a30',len,.6,.5,mid,.3,-15,'leaf');for(let x=PARK[0]+2;x<PARK[1];x+=4.5)broadleaf(x,0,-11-hash(x)*3,.7+hash(x+1)*.25,T,world);
  C('#b9b2a4',1.7,.45,mid,.22,-7);C('#5fc4e0',1.5,.05,mid,.46,-7,'#104050');C('#b9b2a4',.18,1.2,mid,.9,-7);C('#d8d4ca',.55,.14,mid,1.5,-7);
  for(const x of[PARK[0]+3,mid-4,mid+4,PARK[1]-3])bench(x);for(let x=PARK[0]+1;x<PARK[1];x+=2.7)stoneAt(x,.08,-5.2,.12,x|0);
  for(let x=-3,i=0;x<end;x+=7,i++){if(onRoad(x,1.5)||Math.abs(x-EXIT)<4)continue;lamp(x);for(const d of[0,3.5]){C('#4a505a',.09,.5,x+d,.25,4.4);C('#f2c230',.1,.08,x+d,.5,4.4)}C('#6f6a62',.45,.02,x+1.8,.01,1.9);if(i%2)bin(x+1.2);else planter(x+2.4);if(i%3===1)hydrant(x+3.5);if(!inPark(x)&&i%4===2)broadleaf(x+3,0,-6,.55,T,world)}
  busStop(14);busStop(94);bench(8);bench(100);
  // metro entrance where the street ends
  for(const d of[-1.8,1.8]){B('#d8d4ca',.45,3.1,1.6,EXIT+d,1.55,-2.6,'stone')}B('#3567b0',4.6,.5,2,EXIT,3.35,-2.6);B('#141820',3.1,2.9,.1,EXIT,1.45,-3.3);for(let i=0;i<5;i++)B('#6c7078',3,.12,.3,EXIT,.06+i*.01,-3.1+i*.3);sign('M  METRO',3,EXIT,3.36,-1.55,'#3567b0');
  // glass towers far behind, and the elevated rail
  for(let x=-30,i=0;x<end+40;x+=7,i++){const h=14+hash(i)*20,c=['#7f9fbe','#9fb4c4','#6d88a8'][i%3],z=-24-hash(i+3)*12;B(c,4.5,h,4,x,h/2,z);for(let y=2;y<h;y+=1.3)B('#dcebf5',4.55,.14,4.05,x,y,z);C('#56606c',.08,3,x,h+1.5,z)}
  B('#c3c7cc',end+60,.5,1.6,end/2,6.6,-18);for(let x=-20;x<end+30;x+=9)B('#aeb2b8',.7,6.4,.9,x,3.2,-18)};

const oldPut=put;put=function(g,m,x,y,z,o){if(mine()&&z>-2&&z<=-1&&y>.2&&Math.abs(x-EXIT)<2.2&&!o?.sx)return;oldPut(g,m,x,y,z,o)};
const oldLantern=lantern;lantern=function(x,y,w){if(!mine())oldLantern(x,y,w)};
const oldPoint=checkpoint;checkpoint=function(c,i,w){return mine()?{x:c.x,y:c.y,cloth:new THREE.Mesh(new THREE.PlaneGeometry(.9,.5,10,1),new THREE.MeshLambertMaterial()),fire:new THREE.Group()}:oldPoint(c,i,w)};
const oldHud=hud;hud=function(){oldHud();if(mine())$('hud').textContent='🪙 '+(S?S.coins:0)};

function car(color,i){const g=new THREE.Group();world.add(g);M(box(1.7,.55,3.3),color,0,.6,0,g);M(box(1.55,.55,1.8),color,0,1.12,-.2,g);M(box(1.58,.38,1.5),'#9fd6e8',0,1.15,-.2,g);M(box(1.3,.4,1.82),'#9fd6e8',0,1.14,-.2,g);
  for(const x of[-.85,.85])for(const z of[-1.05,1.05]){const t=M(tube(.36,.36,.22),'#1a1c20',x,.36,z,g);t.rotation.z=1.57;M(tube(.16,.16,.24),'#c8ccd2',x,.36,z,g).rotation.z=1.57}
  for(const x of[-.55,.55]){M(box(.35,.18,.05),'#fff6c0',x,.65,1.66,g).material.emissive.set('#8a7a30');M(box(.35,.16,.05),'#ff3b30',x,.65,-1.66,g).material.emissive.set('#801008')}
  return g}

const oldBuild=build;build=function(n){cars=[];people=[];lamps=[];drones=[];train=null;oldBuild(n);if(!mine())return;
  river.visible=river.bed.visible=false;clouds.forEach(c=>c.visible=true);disc.material.color.set('#fff2c8');
  ROADS.forEach((r,j)=>[-1,1].forEach(dir=>[0,1].forEach(k=>{const m=car(['#d9483b','#f2c230','#3567b0','#eef0f2','#2f7d6b','#8e44ad'][(j*4+k*2+(dir>0))%6],k);m.rotation.y=dir>0?0:Math.PI;m.position.set(r-dir*2,0,-dir*(12+k*9));cars.push({m,r,dir,v:5})})));
  const looks=[['#5b6470','#2b2b2b'],['#e0a020','#3a4a66'],['#2f7d6b','#6a4a3a'],['#d9608a','#2f3540'],['#f4f4f4','#3567b0'],['#8e44ad','#222'],['#c8553a','#4a5a3a']];
  for(let i=0;i<(LOW?5:9);i++){const[shirt,pants]=looks[i%7],k=TwinTrekCharacter.createKid(i%2===1,{shirt,pants},world);k.scale.setScalar(.82+i%3*.04);
    k.position.set(2+i*(LOW?23:13),0,i%2?-3.4:-4.5);people.push({k,dir:i%3?1:-1,speed:1+i%4*.18})}
  for(let i=0;i<4;i++){const g=new THREE.Group();world.add(g);M(box(.6,.2,.4),'#eef0f2',0,0,0,g);for(const x of[-.45,.45])M(tube(.25,.25,.03),'#3a3e46',x,.14,0,g);M(ball(.07),'#39d8ff',0,-.15,0,g).material.emissive.set('#1080a0');drones.push(g)}
  train=new THREE.Group();world.add(train);for(let i=0;i<4;i++){M(box(4,1.3,1.4),'#eef0f2',i*4.3,7.55,-18,train);M(box(3.6,.5,1.45),'#2d4a68',i*4.3,7.7,-18,train);M(box(4.02,.14,1.46),'#d9483b',i*4.3,7.15,-18,train)}};

// ---------- the living street ----------
const phase=r=>(shared()/1000+(r===ROADS[0]?0:5))%14;   // 0-7 cars go, 7-8 amber, 8-14 people walk
const oldMove=moveWorld;let stamp=0;moveWorld=function(dt,t){oldMove(dt,t);if(!mine()||!train)return;
  const now=performance.now();
  for(const c of cars){const p=c.m.position,s=p.z*c.dir,busy=[P,F].some(q=>Math.abs(q.x-c.r)<4.2),ahead=cars.filter(o=>o!==c&&o.r===c.r&&o.dir===c.dir).map(o=>o.m.position.z*c.dir-s).filter(d=>d>0);
    let stop=(phase(c.r)>7||busy)&&s<=-7.4&&s>-10.5;if(ahead.length&&Math.min(...ahead)<4.6)stop=true;
    c.v+=((stop?0:6)-c.v)*Math.min(1,dt*(stop?9:2));p.z+=c.dir*c.v*dt;if(p.z*c.dir>30)p.z-=c.dir*60}
  people.forEach((a,i)=>{const k=a.k,p=k.position,nx=p.x+a.dir*a.speed*dt,wait=ROADS.some(r=>phase(r)<8&&Math.abs(p.x-r)>=4.1&&Math.abs(nx-r)<4.1);
    if(!wait)p.x=nx;if(p.x>L.end+4)a.dir=-1;if(p.x<-8)a.dir=1;
    k.vx=wait?0:a.dir*a.speed;k.phase+=wait?0:a.speed*dt*3.4;const s=wait?0:Math.sin(k.phase)*.45;
    k.rotation.y+=((wait?0:a.dir*1.55)-k.rotation.y)*Math.min(1,dt*6);pose(k,i,now,!wait,false,false,s,Math.cos(k.phase),0)})};
const render=gl.render.bind(gl);gl.render=(s,c)=>{
  if(s===scene&&mine()&&train){const t=shared()/1000%100000;flies.forEach(f=>f.visible=false);
    for(const l of lamps){const p=phase(l.r),on=p<7?2:p<8?1:0;l.at.forEach((x,i)=>x.m.material.emissive.set(i===on?x.c:'#000000'))}
    drones.forEach((d,i)=>d.position.set((t*(2+i%2)+i*37)%150-10,4.6+i%3*.7+Math.sin(t*2+i)*.15,-7-i%2*3));train.position.x=(t*9)%230-50}
  render(s,c)};

art[2]=(()=>{const c=document.createElement('canvas'),g=c.getContext('2d');c.width=480;c.height=300;g.fillStyle='#8fc0ea';g.fillRect(0,0,480,300);
  for(let i=0;i<9;i++){const x=i*55,h=90+hash(i)*130;g.fillStyle=['#c9775a','#e3c9a0','#8fa9b8','#9db08a'][i%4];g.fillRect(x,240-h,51,h);g.fillStyle='#41607e';for(let y=250-h;y<200;y+=28)for(let a=8;a<40;a+=18)g.fillRect(x+a,y,11,16)}
  g.fillStyle='#b7b2a8';g.fillRect(0,240,480,60);g.fillStyle='#3a3d44';g.fillRect(180,240,120,60);g.fillStyle='#fff';for(let y=246;y<300;y+=14)g.fillRect(188,y,104,6);return c.toDataURL('image/jpeg',.9)})();
cards();
})();
