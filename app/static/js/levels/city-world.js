// Map 3: city street (environment only, tasks come next). Every wrapper passes other maps through.
(()=>{
const L=course('Bengaluru','city',k=>k.ground(128,0));
L.checks=[{x:-3,y:0},{x:19,y:0},{x:71,y:0}];LEVELS[2]=L;
THEMES.city=Object.assign({},THEMES.day,{top:'#4a6fb5',low:'#ffb985',fog:'#e8c4b4',sun:'#ffe6bd',power:.9,hemi:.66,under:'#6a6258',leaf:['#3f7f2e','#5b9a38','#7cb246']});
const mine=()=>LEVELS[level].theme==='city',ROADS=[26,78],PARK=[44,66],EXIT=L.door;
const onRoad=(x,m=0)=>ROADS.some(r=>Math.abs(x-r)<4+m),inPark=x=>x>PARK[0]&&x<PARK[1];
let cars=[],people=[],lamps=[],drones=[],train=null,flyers=[],bots=[],holos=[],steam=[],walk=[];

const B=(c,w,h,d,x,y,z,tex,glow,o={})=>put(geo('unit',()=>box(1,1,1)),mat(c,tex,glow),x,y,z,Object.assign({sx:w,sy:h,sz:d},o));
const C=(c,r,h,x,y,z,glow)=>put(geo('cyl',()=>tube(1,1,1)),mat(c,null,glow),x,y,z,{sx:r,sy:h,sz:r});
const M=(g,c,x,y,z,p=world)=>mesh(g,c,x,y,z,p);
function sign(text,w,x,y,z,bg,fg='#fff'){const c=document.createElement('canvas');c.width=256;c.height=64;const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,256,64);g.fillStyle=fg;g.font='bold 36px sans-serif';g.textAlign='center';g.fillText(text,128,45,240);
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,w/4),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}));m.position.set(x,y,z);world.add(m)}

// ---------- shops and homes: real doors, framed windows, sills, awnings, balconies ----------
const WALL=['#c9775a','#e3c9a0','#8fa9b8','#d9d2c4','#a8605a','#9db08a','#d8a05a'];
const SHOPS=['CAFE','BOOKS','BAKERY','PHARMACY','FLOWERS','NOODLES','ROBOTICS','MARKET','BANK','CYCLES'];
function building(x,w,i){const floors=1,h=2.6+floors*1.5,z=-9,f=z+1.52,wall=WALL[i%WALL.length],awn=['#d9483b','#2f7d6b','#3567b0','#e0a020'][i%4];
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
  for(const d of[-1,1]){B('#efe8da',.16,h,.14,x+d*(w/2-.08),h/2,f+.02,'stone');for(let y=3;y<h;y+=1.5)B('#31363f',.22,.08,.2,x+d*(w/2-.08),y,f+.08)}
  for(let a=-w/2+.3;a<w/2;a+=.35)B('#d8d0c0',.14,.14,.2,x+a,h-.1,f+.08);B('#31363f',1.35,.08,.6,x-w/2+.85,1.82,f+.3);
  B(['#ff4fd8','#39d8ff','#7dff6a'][i%3],.06,1.6,.06,x+w/2-.3,3.9,f+.14,null,['#a01880','#107090','#209010'][i%3]);
  if(i%2)for(let k=0;k<3;k++){B('#1d3458',.7,.05,.9,x-.9+k*.8,h+.55,z+.2,null,'#081428',{rx:.5});B('#8a9098',.05,.45,.05,x-.9+k*.8,h+.35,z)}
  else{C('#8a9098',.03,1.6,x,h+1,z-.6);B('#ff3b30',.1,.1,.1,x,h+1.8,z-.6,null,'#a01008')}
  C('#7a5a44',.45,.7,x+w/4,h+.6,z);C('#5a4a3e',.5,.1,x+w/4,h+1,z);B('#9aa0a6',.8,.4,.6,x-w/4,h+.4,z)}

// ---------- food shops: counter, steel pots, plates, menu board, tables ----------
const FOOD=[[10,'UDUPI HOTEL','#1f7a3d','#ffd23a','IDLI  VADA  DOSA'],[38,'CHAI POINT','#b5541f','#ffe2bd','TEA  COFFEE  BUN'],[56,'ROBO PIZZA','#c0283a','#fff','HOT PIZZA 2 MIN'],[94,'NOODLE BAR','#2b2f6e','#39d8ff','RAMEN  MOMOS'],[108,'JUICE HUB','#d9771a','#fff','MANGO  SUGARCANE']];
const nearFood=(x,m)=>FOOD.some(q=>Math.abs(x-q[0])<4+m);
function foodShop([x,name,col,fg,menu],i){const z=-6.6,udupi=!i;
  B('#f1e3c2',7.4,3.3,1.6,x,1.65,z-.6,'stone');B(col,7.8,.7,2,x,3.65,z-.4);B('#8a3a22',8,.18,2.6,x,4.1,z-.3,null,null,{rx:.12});
  sign(name,5.4,x,5,z+1,col,fg);for(const d of[-2.4,2.4])C('#9aa0a6',.05,.7,x+d,4.3,z+.95);sign(menu,2.6,x-1.8,2.65,z+.23,'#17201a','#ffe9a8');sign(udupi?'ಉಡುಪಿ ಹೋಟೆಲ್':'OPEN 24 H',2.2,x+1.9,2.65,z+.23,col,fg);
  B('#10151c',6.6,1.5,.06,x,1.45,z+.22);B('#ffd9a0',6,.08,.05,x,2.2,z+.27,null,'#c08030');
  B('#8a5a30',6.8,.85,.7,x,.42,z+.75,'wood');B('#d7dce0',7,.08,.85,x,.9,z+.75);
  for(let k=0;k<4;k++){const a=x-2.7+k*.75;C('#cfd6dc',.24,.34,a,1.12,z+.7);C('#eef2f5',.26,.05,a,1.31,z+.7);B('#31363f',.08,.08,.08,a,1.38,z+.7)}
  for(let k=0;k<4;k++){const a=x+.5+k*.7;C('#2f7d3f',.27,.03,a,.96,z+.85);for(let n=0;n<3;n++)C(['#fff8ee','#c9822f','#f2c230'][(k+n)%3],.08,.07,a-.12+n*.12,1.02,z+.85+(n%2)*.1)}
  for(const d of[-3.55,3.55]){C('#8a9098',.07,3.3,x+d,1.65,z+1);B('#ffcf6a',.22,.3,.22,x+d,2.7,z+1.1,null,'#a06010')}
  for(const d of[-2,2.2]){C('#cfd6dc',.5,.05,x+d,.62,-4.2);C('#59616c',.05,.62,x+d,.31,-4.2);C('#2f7d3f',.16,.02,x+d-.15,.66,-4.2);C('#cfd6dc',.07,.14,x+d+.2,.72,-4.1);for(const e of[-.75,.75]){C('#d9483b',.2,.08,x+d+e,.4,-4.2);C('#59616c',.04,.4,x+d+e,.2,-4.2)}}
  if(udupi){for(const d of[-4.1,4.1]){C('#7a9a3a',.09,1.3,x+d,.65,z+1.2);for(let k=0;k<6;k++)B('#3f9a3a',.2,1,.04,x+d+Math.cos(k)*.3,1.5,z+1.2+Math.sin(k)*.2,null,null,{rz:Math.cos(k)*.9,rx:Math.sin(k)*.6})}
    for(let k=0;k<16;k++)C('#f6f2e8',.05,.015,x+Math.cos(k*.39)*.8,.02,-3.4+Math.sin(k*.39)*.4);for(let k=0;k<22;k++)C(k%2?'#f29a1a':'#ffd23a',.09,.14,x-3.4+k*.325,3.15-Math.sin(k/21*Math.PI*4)**2*.18,z+1.05)}}
// low stalls on the camera side of the street, short enough not to hide anyone
function stall(x,i){const n=['#39e8ff','#ff4fd8','#7dff6a'][i%3],h=.5+(i%3)*.1;B('#2d6f96',4.9,h,2.2,x,h/2,6.8,null,'#0c2c44');
  for(let a=-2.4;a<=2.41;a+=.6)B('#e8eef4',.05,h,.04,x+a,h/2,7.92);for(let a=-2.4;a<=2.41;a+=.6)B('#e8eef4',.05,h,.04,x+a,h/2,5.68);B('#3b4d63',5.05,.12,2.4,x,h+.06,6.8);B(n,5.05,.04,.04,x,h+.06,5.6,null,n);
  B('#4d8a45',1.9,.14,1.4,x-1.3,h+.18,6.8,'leaf');for(let k=0;k<3;k++)B('#17364a',.6,.05,1.2,x+.4+k*.75,h+.2,6.8,null,'#0a1a38')}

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
  for(let x=-12,i=0;x<end+10;i++){const w=4+(i*5)%3;if(LAND.some(l=>Math.abs(x+w/2-l)<w/2+3.4)){x+=1;i--;continue}if(nearFood(x+w/2,w/2-.4)){x+=1;i--;continue}if(onRoad(x+w/2,w/2+.8)){x+=1;i--;continue}if(x+w>PARK[0]&&x<PARK[1]){x=PARK[1];continue}building(x+w/2,w-.12,i);x+=w}
  // park: lawn, hedge, trees, fountain
  const mid=(PARK[0]+PARK[1])/2,len=PARK[1]-PARK[0];B('#5f9a3c',len,.06,12,mid,.02,-10,'grass');for(let x=PARK[0]+1;x<PARK[1];x+=1.3)fern(x,.03,-8.5-hash(x)*5,T);
  B('#3f7a30',len,.6,.5,mid,.3,-15,'leaf');for(let x=PARK[0]+2;x<PARK[1];x+=4.5)broadleaf(x,0,-11-hash(x)*3,.7+hash(x+1)*.25,T,world);
  C('#b9b2a4',1.7,.45,mid,.22,-7);C('#5fc4e0',1.5,.05,mid,.46,-7,'#104050');C('#b9b2a4',.18,1.2,mid,.9,-7);C('#d8d4ca',.55,.14,mid,1.5,-7);
  for(const x of[PARK[0]+3,mid-4,mid+4,PARK[1]-3])bench(x);for(let x=PARK[0]+1;x<PARK[1];x+=2.7)stoneAt(x,.08,-5.2,.12,x|0);
  for(let x=-3,i=0;x<end;x+=7,i++){if(onRoad(x,1.5)||Math.abs(x-EXIT)<4)continue;if(!nearFood(x,0))lamp(x);for(const d of[0,3.5]){C('#4a505a',.09,.5,x+d,.25,4.4);C('#f2c230',.1,.08,x+d,.5,4.4)}C('#6f6a62',.45,.02,x+1.8,.01,1.9);if(i%2)bin(x+1.2);else planter(x+2.4);if(i%3===1)hydrant(x+3.5);if(!inPark(x)&&i%4===2)broadleaf(x+3,0,-6,.55,T,world)}
  FOOD.forEach(foodShop);for(let x=-14,i=0;x<end+14;x+=5.1,i++)if(!onRoad(x,2.6))stall(x,i);busStop(17);busStop(87);
  // park technology: solar charging benches, info screens, glowing path lights, vertical gardens
  for(const x of[47,63]){C('#59616c',.07,2.4,x,1.2,-6.5);B('#1d3458',1.6,.07,1,x,2.45,-6.5,null,'#0a1a38',{rx:.3});sign('SOLAR CHARGE',1.3,x,1.9,-6.4,'#0c2a2e','#7dffd0');B('#39ffd0',.1,.3,.05,x,1.2,-6.4,null,'#108060')}
  for(let x=PARK[0]+.5;x<PARK[1];x+=1.1){B('#39d8ff',.6,.03,.1,x,.06,-4.3,null,'#108090')}
  for(const x of[PARK[0]+1,PARK[1]-1]){B('#59616c',1.2,3.4,.5,x,1.7,-8);for(let n=0;n<40;n++)B(['#3f8a2c','#57a234','#72b540','#ff5c8a'][n%7%4],.22,.22,.16,x-.4+n%5*.2,.3+(n/5|0)*.4,-7.7,'leaf')}
  // metro entrance where the street ends
  for(const d of[-1.8,1.8]){B('#d8d4ca',.45,3.1,1.6,EXIT+d,1.55,-2.6,'stone')}B('#3567b0',4.6,.5,2,EXIT,3.35,-2.6);B('#141820',3.1,2.9,.1,EXIT,1.45,-3.3);for(let i=0;i<5;i++)B('#6c7078',3,.12,.3,EXIT,.06+i*.01,-3.1+i*.3);sign('M  METRO',3,EXIT,3.36,-1.55,'#3567b0');
  sign('NEXT TRAIN 2 MIN',2.8,EXIT,2.65,-3.2,'#101418','#ffb020');sign('LINE 1  CITY CENTRE  TECH PARK',4.2,EXIT-5,2.3,-5,'#12233f','#7ff6ff');
  for(const d of[-6.8,-3.2]){C('#8a9098',.08,2.6,EXIT+d,1.3,-5.1)}B('#9fd6e8',4.4,.08,1.8,EXIT-5,2.75,-4.8,null,'#163038',{rx:.14});
  for(let k=0;k<4;k++){const a=EXIT+2.9+k*.8;B('#c8ccd2',.22,.85,.8,a,.42,-3.2);B('#39ff6a',.12,.06,.12,a,.88,-2.9,null,'#108030');B('#9fd6e8',.5,.4,.05,a+.4,.6,-3.2,null,'#163038')}
  B('#59616c',9,.1,.5,EXIT+5,.05,-4.6);for(let k=0;k<9;k++)B('#2c3036',.35,1,.2,EXIT+2.6+k*.45,.2+k*.22,-6,null,null,{rz:-.45});B('#ffd23a',5,.06,.06,EXIT+4.4,2.2,-5.8,null,'#806010',{rz:.45});
  // far skyline
  const glassTex=(a,b,c)=>canvasTex(128,g=>{const v=g.createLinearGradient(0,0,128,128);v.addColorStop(0,a);v.addColorStop(.5,b);v.addColorStop(.62,c);v.addColorStop(1,a);g.fillStyle=v;g.fillRect(0,0,128,128);
    for(let y=0;y<128;y+=16){g.fillStyle='rgba(225,240,255,.55)';g.fillRect(0,y,128,1.5);for(let x=0;x<128;x+=16){g.fillStyle='rgba(255,255,255,.3)';g.fillRect(x,y,1,16);if(hash(x+y*3)<.1){g.fillStyle='rgba(255,220,150,.8)';g.fillRect(x+2,y+4,12,9)}}}});
  const skins=[['#1d4f86','#5fa8d8','#ffd2a6'],['#173a63','#3f7fb5','#bfe6ff'],['#245a70','#63c0c8','#ffe0b8'],['#2b3f74','#7b8fd0','#ffc4a0']].map(c=>glassTex(...c));
  const tower=(w,h,x,z,i)=>{const t=skins[i%4].clone();t.needsUpdate=true;const sides=[4,24,6][i%3];t.repeat.set(sides===24?4:sides,h/6);
    const m=new THREE.Mesh(new THREE.CylinderGeometry(w*(i%2?.36:.5),w*.6,h,sides),new THREE.MeshPhongMaterial({map:t,color:'#8a8a8a',emissive:'#8c8c8c',emissiveMap:t,specular:'#ffffff',shininess:120,fog:z<-25?false:true}));m.position.set(x,h/2,z);m.rotation.y=sides===4?.785:0;world.add(m);
    C('#eef3f7',w*(i%2?.4:.54),.3,x,h,z);C('#eef3f7',.06,2.5,x,h+1.3,z);if(i%2===0)for(const k of[.45,.75]){C('#eef3f7',w*.64,.2,x,h*k,z);B('#4d8a45',w*.9,.45,w*.9,x,h*k+.3,z,'leaf')}};
  for(let x=-60,i=0;x<end+70;x+=5.4,i++){if(!ROADS.some(r=>Math.abs(x-r)<5))tower(4.2,13+hash(i)*9,x,-17-(i%2)*2,i);tower(3.6,16+hash(i+5)*18,x+2.7,-32-hash(i+2)*8,i+1)}
  [['GLOBAL NEWS',6],['ENERGY STATUS',33],['AI CITY',62],['GLOBAL NEWS',99]].forEach(([t,x],i)=>{const b=plate(t,4.6,i%2?'#3a1d6e':'#0c3f7a','#dff6ff');b.position.set(x,7.3,-14.2);world.add(b)});
  // metro: smooth white deck, no pillars
  const Y=5.1,Z=-11.8;B('#eef2f6',end+220,.4,2.4,end/2,Y,Z);B('#39e8ff',end+220,.09,2.44,end/2,Y-.24,Z,null,'#1aa0c0');B('#aeb9c4',end+220,.25,1.6,end/2,Y-.4,Z);
  for(const d of[-1.15,1.15])B('#cfd9e2',end+220,.22,.08,end/2,Y+.3,Z+d);
  landmarks()};

const oldPut=put;put=function(g,m,x,y,z,o){if(mine()&&z>-2&&z<=-1&&y>.2&&Math.abs(x-EXIT)<2.2&&!o?.sx)return;oldPut(g,m,x,y,z,o)};
const oldLantern=lantern;lantern=function(x,y,w){if(!mine())oldLantern(x,y,w)};
const oldPoint=checkpoint;checkpoint=function(c,i,w){return mine()?{x:c.x,y:c.y,cloth:new THREE.Mesh(new THREE.PlaneGeometry(.9,.5,10,1),new THREE.MeshLambertMaterial()),fire:new THREE.Group()}:oldPoint(c,i,w)};
const oldHud=hud;hud=function(){oldHud();if(mine())$('hud').textContent='🪙 '+(S?S.coins:0)};

const paint=(c,o={})=>new THREE.MeshPhongMaterial(Object.assign({color:c,specular:'#ffffff',shininess:90},o));
const slab=(pts,width,mtl,parent)=>{const sh=new THREE.Shape();pts.forEach(([x,y],i)=>i?sh.quadraticCurveTo((x+pts[i-1][0])/2,Math.max(y,pts[i-1][1]),x,y):sh.moveTo(x,y));
  const g=new THREE.ExtrudeGeometry(sh,{depth:width-.16,bevelThickness:.08,bevelSize:.07,bevelOffset:-.07,bevelSegments:3});g.translate(0,0,-(width-.16)/2);g.rotateY(-Math.PI/2);const m=new THREE.Mesh(g,mtl);m.castShadow=true;parent.add(m);return m};
// front of the car faces +z
let brandNo=0;
function car(color,brand=['TESLA','BMW','BENZ'][brandNo++%3]){const g=new THREE.Group();world.add(g);const body=paint(color,{shininess:160}),glass=paint('#0d2233',{shininess:220,emissive:'#06121c'}),dark=paint('#101216'),glow=c=>paint(c,{emissive:c});
  slab([[-1.75,.3],[-1.72,.72],[-.9,.86],[.7,.82],[1.55,.6],[1.8,.34],[1.7,.24],[-1.7,.24],[-1.75,.3]],1.75,body,g);
  slab([[-1.3,.78],[-.55,1.34],[.25,1.32],[1.15,.74],[-1.3,.78]],1.45,glass,g);
  const P3=(w,h,d,m,x,y,z)=>{const q=new THREE.Mesh(box(w,h,d),m);q.position.set(x,y,z);g.add(q)};
  P3(1.6,.05,.05,glow('#dff8ff'),0,.58,1.72);P3(1.6,.06,.05,glow('#ff2d3a'),0,.66,-1.74);P3(1.7,.1,.14,dark,0,.26,1.72);
  for(const x of[-.89,.89]){P3(.02,.03,2.6,glow('#39e8ff'),x,.34,0);P3(.16,.07,.2,body,x*1.05,.9,.8)}
  for(const x of[-.82,.82])for(const z of[-1.15,1.15])for(const[r,d,m]of[[.36,.24,dark],[.25,.26,paint('#aab4bd')],[.17,.27,glow('#1590b0')],[.13,.28,dark]]){const t=new THREE.Mesh(new THREE.CylinderGeometry(r,r,d,24),m);t.position.set(x,.36,z);t.rotation.z=1.5708;g.add(t)}
  TwinTrekCharacter.weld(g);
  for(const[x,y,z,ry]of[[0,.45,1.81,0],[0,.46,-1.77,Math.PI],[.9,.55,0,1.5708],[-.9,.55,0,-1.5708]]){const n=plate(brand,.75);n.position.set(x,y,z);n.rotation.y=ry;g.add(n)}
  return g}
function plate(text,w,bg='#e9eef2',fg='#10151c'){const c=document.createElement('canvas');c.width=256;c.height=64;const q=c.getContext('2d');q.fillStyle=bg;q.fillRect(0,0,256,64);q.fillStyle=fg;q.font='bold 40px sans-serif';q.textAlign='center';q.fillText(text,128,46,240);return new THREE.Mesh(new THREE.PlaneGeometry(w,w/4),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}))}

// ---------- Bengaluru landmarks ----------
const LAND=[19,86];
function landmarks(){sign('NAMMA BENGALURU',7,55,4.6,-9,'#07131f','#5ff6ff');for(const d of[-3.6,3.6])B('#dfe6ea',.18,4.6,.18,55+d,2.3,-9.1);
  for(const[x,name]of[[19,'AI TECH LAB'],[86,'SPACE TECH LAB']]){B('#e8eef4',6.2,.5,3,x,.25,-8.5);B('#17364a',5.8,2.4,2.4,x,1.7,-8.6,null,'#0a2030');for(let a=-2.9;a<3;a+=.95)B('#e8eef4',.07,2.4,.08,x+a,1.7,-7.36);
    B('#e8eef4',6.4,.25,3.1,x,3,-8.5);sign(name,3.6,x,3.55,-7,'#07131f','#7dffd0');for(const a of[-1.8,0,1.8]){B('#39e8ff',.9,.55,.05,x+a,1.6,-7.3,null,'#1590b0');C('#c8ccd2',.1,.8,x+a,.9,-7.1);C('#39ffd0',.16,.16,x+a,1.38,-7.1,'#108060')}
    C('#e8eef4',1.1,.2,x,3.25,-8.8);C('#c8ccd2',.05,1.5,x,4,-8.8);B('#e8eef4',1.4,.08,.9,x,4.6,-8.8,null,null,{rx:.6})}
  // warrior statue and rocket monument in the park
  C('#8d877c',.8,.9,50,.45,-7);sign('STATUE OF PROGRESS',1.5,50,.5,-6.15,'#3a352c','#ffd98a');const br='#a8773a';for(const d of[-.18,.18])C(br,.11,.8,50+d,1.3,-7);B(br,.62,.8,.34,50,2.05,-7);C(br,.2,.34,50,2.65,-7);B(br,.12,1.1,.12,50.5,2.4,-7,null,null,{rz:-.5});C('#d8c48a',.04,1.9,50.8,2.6,-7);
  C('#8d877c',.7,.5,61,.25,-7);C('#eef0f2',.28,2.8,61,1.9,-7);C('#d9771a',.29,.3,61,2.4,-7);C('#d9483b',.15,.5,61,3.5,-7);for(const d of[-.36,.36])C('#d8d4ca',.13,1.6,61+d,1.3,-7)}

TwinTrekExtras.define('police',{size:1.45,speed:.9,skin:'#b9825e',hair:'#14100c',style:'short',shirt:'#b8a072',pants:'#8a7650',shoe:'#181410'});
let cops=[];const oldBuild=build;build=function(n){TwinTrekExtras.clear();leaves.forEach(l=>l.visible=true);cars=[];people=[];lamps=[];drones=[];train=null;oldBuild(n);if(!mine())return;
  river.visible=river.bed.visible=false;clouds.forEach(c=>c.visible=true);disc.material.color.set('#fff2c8');
  const COL=['#d9483b','#f2c230','#2f6fd0','#eef0f2','#1f9a7b','#8e44ad'];
  ROADS.forEach((r,j)=>[-1,1].forEach(dir=>[0,1,2].forEach(k=>{const m=car(COL[(j*3+k+(dir>0)*2)%6]);m.rotation.y=dir>0?0:Math.PI;cars.push({m,r,dir,k})})));
  walk=[];for(const r of ROADS)for(const d of[-4.5,4.5]){const lamp=M(box(.5,.22,.1),'#ff3b30',r+d,2.3,-4.85);walk.push({r,lamp})}
  flyers=[].map(i=>{const m=car(COL[i*2]);m.rotation.y=1.5708*(i%2?-1:1);m.scale.setScalar(.7);for(const x of[-.9,.9])for(const z of[-1.1,1.1]){const j=M(tube(.22,.12,.16),'#39d8ff',x,.2,z,m);j.material.emissive.set('#1590c0')}return m});
  bots=[PARK[0]+4,12,96].map((x,i)=>{const g=new THREE.Group();world.add(g);const W=paint('#eef3f7'),D=paint('#2a3038'),L=paint('#39e8ff',{emissive:'#20b0d0'});
    const add=(geo,m,x,y,z,p=g)=>M(geo,'#fff',x,y,z,p).material=m,part=(w,h,d,m,x,y,z,p)=>add(box(w,h,d),m,x,y,z,p);
    part(.5,.55,.3,W,0,1.02,0);part(.3,.16,.24,D,0,.66,0);add(ball(.09),L,0,1.08,.16);add(ball(.21),W,0,1.55,0);part(.3,.09,.1,L,0,1.56,.17);part(.62,.1,.2,D,0,1.3,0);
    const limb=(x,y,len)=>{const j=new THREE.Group();j.position.set(x,y,0);g.add(j);part(.12,len*.55,.14,D,0,-len*.25,0,j);part(.14,len*.45,.16,W,0,-len*.75,0,j);add(ball(.07),L,0,0,0,j);return j};
    return{g,x,i,limbs:[limb(-.14,.62,.62),limb(.14,.62,.62),limb(-.36,1.27,.58),limb(.36,1.27,.58)]}});
  holos=[[(PARK[0]+PARK[1])/2,2.7,-7,1],[33,5.6,-10,1.3],[87,5.6,-10,1.3]].map(([x,y,z,r])=>{const h=new THREE.Mesh(new THREE.IcosahedronGeometry(r*.8,1),new THREE.MeshBasicMaterial({color:'#39e8ff',wireframe:true,transparent:true,opacity:.7}));h.position.set(x,y,z);world.add(h);const ring=new THREE.Mesh(new THREE.TorusGeometry(r*1.15,.03,6,40),h.material);h.add(ring);ring.rotation.x=1.3;return h});
  steam=FOOD.flatMap(q=>Array.from({length:6},(_,i)=>{const p=M(ball(.09),'#ffffff',q[0]-2.7+(i%3)*.75,1.5,-5.9);p.material.transparent=true;p.material.opacity=.35;p.castShadow=false;return{p,i}}));
  const names=['man','woman','grandpa','girl','couple','grandma','boy','dog','woman'].map(n=>TwinTrekExtras.names().includes(n)?n:'man');
  for(let i=0;i<(LOW?5:9);i++){const c=TwinTrekExtras.spawn(names[i],world,{x:2+i*(LOW?23:13),z:i%2?-3.4:-4.5,range:1e9});c.dir=i%3?1:-1;people.push({c})}
  // patrol: two police cars parked with officers
  cops=[34,70].map(x=>{const m=car('#f4f6f8','BENZ');m.rotation.y=1.5708;m.position.set(x,0,-3);const t=plate('POLICE',1.4,'#12306b','#fff');t.position.set(.91,.72,0);t.rotation.y=1.5708;m.add(t);
    TwinTrekExtras.spawn('police',world,{x:x+2.6,z:-3});return['#ff2030','#2060ff'].map((c,i)=>{const l=M(box(.34,.14,.3),c,0,1.45,i?.22:-.22,m);return{l,c}})});
  for(let i=0;i<4;i++){const g=new THREE.Group();world.add(g);M(box(.6,.2,.4),'#eef0f2',0,0,0,g);for(const x of[-.45,.45])M(tube(.25,.25,.03),'#3a3e46',x,.14,0,g);M(ball(.07),'#39d8ff',0,-.15,0,g).material.emissive.set('#1080a0');drones.push(g)}
  train=new THREE.Group();world.add(train);const white=paint('#f4f7fa',{shininess:180}),glass=paint('#10263c',{shininess:220,emissive:'#0a2238'}),neon=paint('#39e8ff',{emissive:'#20b8e0'});
  for(let i=0;i<3;i++){const p=new THREE.Group();p.position.set(i*6.2,5.32,-11.8);train.add(p);const side=new THREE.Group();side.rotation.y=1.5708;p.add(side);
    slab([[-2.8,0],[-2.7,.75],[-1.7,1.2],[1.6,1.2],[2.8,.5],[2.85,.12],[2.3,0],[-2.8,0]],1.45,white,side);
    slab([[-2.45,.55],[-1.7,.98],[1.6,.98],[2.45,.55],[-2.45,.55]],1.52,glass,side);slab([[-2.75,.2],[-2.75,.32],[2.75,.32],[2.75,.2],[-2.75,.2]],1.54,neon,side);
    const n=plate('NAMMA METRO',1.7,'#f4f7fa','#12306b');n.position.set(0,.43,.8);p.add(n)}};

// ---------- the living street ----------
const phase=r=>(shared()/1000+(r===ROADS[0]?0:7))%14;   // 0-6 cars go, 6-8 amber, 8-14 walk
// distance along its lane: waits behind the stop line, drives through on green, then a new one rolls up
function lane(p,k){const stop=-8-k*5,go=k*1.8;if(p<go)return stop;const run=stop+8*(p-go);if(run<34)return run;
  const a=Math.max(0,Math.min(1,(p-8-k*.6)/3.4));return-34+(stop+34)*(1-(1-a)*(1-a))}
const oldMove=moveWorld;moveWorld=function(dt,t){oldMove(dt,t);if(!mine()||!train)return;
  const now=performance.now();let hit=false;
  for(const c of cars){const p=phase(c.r),x=c.r-c.dir*2,prev=c.dir*c.m.position.z,hold=-7.5-c.k*5;let run=lane(p,c.k);
    if(prev<=-7.4&&run>hold&&people.some(a=>Math.abs(a.c.root.position.x-c.r)<6))run=hold;if(run>prev)run=Math.min(run,prev+14*dt);
    const z=c.dir*run,moving=Math.abs(z-c.m.position.z)>.02;c.m.position.set(x,0,z);c.m.visible=Math.abs(z)<33;
    if(moving&&playing&&freeze<=0&&(solo?[P,F]:[P]).some(q=>Math.abs(q.x-x)<1.05&&q.y<1.45&&Math.abs(z)<1.8))hit=true}
  if(hit){toast('💥 A car hit you! Cross when the light says walk.');die()}
  for(const{c}of people){const x=c.root.position.x;if(x>L.end+4)c.dir=-1;if(x<-8)c.dir=1}TwinTrekExtras.update(dt)};
const render=gl.render.bind(gl);gl.render=(s,c)=>{
  if(s===scene&&mine()&&train){const t=shared()/1000%100000;flies.forEach(f=>f.visible=false);leaves.forEach(l=>l.visible=false);
    for(const w of walk){const c=phase(w.r)>=8?'#2ee06a':'#ff3b30';w.lamp.material.color.set(c);w.lamp.material.emissive.set(c)}
    flyers.forEach((m,i)=>m.position.set((i%2?-1:1)*((t*(5+i)+i*47)%170-85)+60,10.5+i*1.1+Math.sin(t+i)*.2,-14-i*2));
    bots.forEach(b=>{const u=t*.5+b.i*2;b.g.position.set(b.x+Math.sin(u)*3,0,-3.2);b.g.rotation.y=Math.cos(u)>0?1.57:-1.57;b.limbs.forEach((l,j)=>l.rotation.x=Math.sin(t*5)*(j===0||j===3?.5:-.5)*Math.abs(Math.cos(u)))});
    holos.forEach((h,i)=>h.rotation.y=t*.6+i);steam.forEach(({p,i})=>{const k=(t*.6+i*.17)%1;p.position.y=1.45+k*1.1;p.scale.setScalar(.5+k)});
    for(const l of lamps){const p=phase(l.r),on=p<7?2:p<8?1:0;l.at.forEach((x,i)=>x.m.material.emissive.set(i===on?x.c:'#000000'))}
    drones.forEach((d,i)=>d.position.set((t*(2+i%2)+i*37)%150-10,4.6+i%3*.7+Math.sin(t*2+i)*.15,-7-i%2*3));cops.forEach(c=>c.forEach(({l,c},i)=>l.material.emissive.set((t*4|0)%2===i?c:'#000000')));train.position.x=(t*14)%320-120}
  render(s,c)};

art[2]=(()=>{const c=document.createElement('canvas'),g=c.getContext('2d');c.width=480;c.height=300;g.fillStyle='#8fc0ea';g.fillRect(0,0,480,300);
  for(let i=0;i<9;i++){const x=i*55,h=90+hash(i)*130;g.fillStyle=['#c9775a','#e3c9a0','#8fa9b8','#9db08a'][i%4];g.fillRect(x,240-h,51,h);g.fillStyle='#41607e';for(let y=250-h;y<200;y+=28)for(let a=8;a<40;a+=18)g.fillRect(x+a,y,11,16)}
  g.fillStyle='#b7b2a8';g.fillRect(0,240,480,60);g.fillStyle='#3a3d44';g.fillRect(180,240,120,60);g.fillStyle='#fff';for(let y=246;y<300;y+=14)g.fillRect(188,y,104,6);return c.toDataURL('image/jpeg',.9)})();
cards();
})();
