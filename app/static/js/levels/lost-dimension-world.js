// Map 1 only: realm swapping, puppet stones, sky rivers and the Eye. Loaded after game.js.
(()=>{
const mine=()=>LEVELS[level].theme==='eclipse';
LEVELS[0].theme='eclipse';
THEMES.eclipse={top:'#000',low:'#000',fog:'#f2b48a',sun:'#fff0d0',power:.85,hemi:.75,under:'#5a3050',hill:'#000',near:'#000',water:'#000',deep:'#000',leaf:['#000','#000','#000'],grass:'#000'};
const REALM=[{sky:['#2b6f9e','#f2b48a','#ffe3b0'],fog:'#f2b48a',glow:'#ffb020',sun:'#fff0d0'},
             {sky:['#01060f','#06343f','#0d5a5c'],fog:'#06343f',glow:'#38ffd8',sun:'#8fd8ff'}];
const skies=REALM.map((r,n)=>{const t=canvasTex(512,(g,s)=>{const q=g.createLinearGradient(0,0,0,s);r.sky.forEach((c,i)=>q.addColorStop(i/2,c));g.fillStyle=q;g.fillRect(0,0,s,s);
  g.fillStyle=n?'#dffcff':'#fff4c0';g.beginPath();g.arc(380,110,44,0,7);g.fill();
  if(n){g.fillStyle=r.sky[0];g.beginPath();g.arc(398,98,40,0,7);g.fill();g.fillStyle='#fff';for(let i=0;i<220;i++)g.fillRect(hash(i)*s,hash(i+.5)*s*.7,1.5,1.5)}});t.dispose=()=>{};return t});
let shifts=0,cool=0,rings=[],motes=[],arrows=[],cine=0,pending=null,timer=0;
const realm=()=>shifts%2;
const basic=(c,o=1)=>new THREE.MeshBasicMaterial({color:c,transparent:o<1,opacity:o});
const add=(geom,m,x,y,z,parent=world)=>{const e=new THREE.Mesh(geom,m);e.position.set(x,y,z);parent.add(e);return e};
const hex=(r1,r2,h)=>new THREE.CylinderGeometry(r1,r2,h,6);
function apply(){
  const r=REALM[realm()];scene.background=skies[realm()];scene.fog.color.set(r.fog);sun.color.set(r.sun);
  plats.forEach(q=>{if(q.realm===undefined)return;q.solid=q.realm===realm();q.fade.forEach(m=>m.opacity=q.solid?1:.16)})}
// every piece of this map is built from hexagonal monoliths
const oldPlatform=platform;
platform=function(q,T,w){
  if(T!==THEMES.eclipse)return oldPlatform(q,T,w);
  const m=new THREE.Group(),wide=q.b-q.a,c=(q.a+q.b)/2,o=Object.assign({amp:0,vy:0,ph:0},q,{m,base:q.top,off:0,d:0,dy:0,fell:0,solid:true,timer:0,fade:[],p:0,dy0:q.dy});w.add(m);
  const tint=q.ferry?'#ff5fa2':q.realm===0?'#ffb020':q.realm===1?'#38ffd8':'#e8dccb';
  const lam=col=>{const k=new THREE.MeshLambertMaterial({color:col,transparent:true});o.fade.push(k);return k};
  if(q.t==='g'){
    const n=Math.ceil(wide/2.2),s=wide/n;
    add(new THREE.BoxGeometry(wide,.3,3.4),lam(tint),c,q.top-.15,0,m);
    for(let i=0;i<n;i++){const x=q.a+s*(i+.5),h=1.5+hash(x)*4;
      add(hex(s*.58,s*.3,h),lam(i%2?'#8c5a78':'#74486a'),x,q.top-.3-h/2,0,m);
      add(new THREE.OctahedronGeometry(.22),basic('#fff2c8'),x,q.top-.7-h,0,m)}}
  else{
    add(hex(wide/2,wide/2,.28),lam(tint),c,q.top-.14,0,m);
    add(hex(wide/2.3,.05,1.3),lam(tint),c,q.top-.93,0,m);
    const ring=add(new THREE.TorusGeometry(wide/2+.18,.035,6,6),basic(tint),c,q.top-.5,0,m);ring.rotation.x=Math.PI/2;o.fade.push(ring.material);ring.material.transparent=true}
  return o}
const oldHorizon=horizon;
horizon=function(end,T){
  if(T!==THEMES.eclipse)return oldHorizon(end,T);
  for(let x=-30,i=0;x<end+40;x+=7,i++){const h=5+hash(i)*14;
    put(hex(1.6,.2,h),mat(i%2?'#4a3560':'#365068'),x,-9+h/2+hash(i+2)*5,-24-(i%3)*8,{ry:i});
    if(i%4===0)put(new THREE.TorusGeometry(5,.3,6,6),mat('#e8b978',null,'#503018'),x,9,-44,{rz:i})}};
const oldPut=put;let door=null;
put=function(g,m,x,y,z,o){if(door!==null&&z<=-1&&Math.abs(x-door)<2)return;oldPut(g,m,x,y,z,o)};   // leave out the old exit arch
const oldBuild=build;
build=function(n){
  if(pending)pending();
  shifts=0;cine=0;rings=[];motes=[];arrows=[];door=LEVELS[n].theme==='eclipse'?LEVELS[n].door:null;
  oldBuild(n);door=null;
  [...flies,...leaves].forEach(o=>mine()?scene.remove(o):scene.add(o));
  $('a').innerHTML=mine()?'◐':$('a').dataset.old;$('a').style.fontSize=mine()?'38px':'';
  if(!mine())return;
  river.visible=river.bed.visible=disc.visible=false;clouds.forEach(c=>c.visible=false);
  const L=LEVELS[n];
  for(const d of L.dials){const w=d.b-d.a;
    add(new THREE.BoxGeometry(w,.05,1.5),basic('#ff5fa2',.55),(d.a+d.b)/2,d.y+.04,0);
    for(let i=0;i<=4;i++)add(new THREE.BoxGeometry(.07,.07,1.6),basic('#fff'),d.a+w*i/4,d.y+.07,0);
    arrows.push({d,m:add(new THREE.OctahedronGeometry(.25),basic('#ff5fa2'),d.a,d.y+2.4,-.6)})}
  for(const v of L.winds)for(let i=0;i<40;i++)motes.push({v,i,m:add(new THREE.OctahedronGeometry(.09),basic(REALM[v.realm].glow,.9),v.a+hash(i+v.a)*(v.b-v.a),0,hash(i*3+v.a)*2-1)});
  const top=L.p[L.p.length-1].top;
  for(let i=0;i<4;i++)rings.push(add(new THREE.TorusGeometry(3.4-i*.6,.16,8,i%2?6:40),basic(['#ffb020','#38ffd8','#ff5fa2','#fff'][i]),L.door,top+3.2,-1.3-i*.05));
  rings.iris=add(new THREE.CircleGeometry(1.5,40),basic('#05010c'),L.door,top+3.2,-1.6);rings.y=top+3.2;rings.x=L.door;
  apply()};
// the ◐ button (or E) swaps the sky for both players
function swapSky(n){shifts=n;apply();sfx('button');tone(realm()?220:440,.35,'sine',.12,realm()?110:880)}
const oldAct=act;
act=function(){
  if(!mine())return oldAct();
  if(!playing||freeze>0||performance.now()<cool)return;cool=performance.now()+300;
  swapSky(shifts+1);send({t:'sky',n:shifts})};
$('a').dataset.old=$('a').innerHTML;$('a').onpointerdown=()=>act();
const oldConnect=connect;
connect=function(...a){oldConnect(...a);ws.addEventListener('message',e=>{const m=JSON.parse(e.data);
  if(m.t==='sky'&&mine()&&m.n>shifts)swapSky(m.n);
  if(m.t==='back'&&mine())send({t:'sky',n:shifts})})};
const oldMove=moveWorld;
moveWorld=function(dt,t){
  oldMove(dt,t);
  if(!mine())return;
  const L=LEVELS[level],two=[P,F],on=(p,d)=>p.x>=d.a-.1&&p.x<=d.b+.1&&Math.abs(p.y-d.y)<.25;
  for(const q of plats){if(!q.ferry)continue;
    // whoever stands on a matching dial steers: left end is home, right end is the far side
    for(const d of L.dials)if(d.key===q.key)for(const p of two)if(on(p,d))q.goal=Math.max(0,Math.min(1,(p.x-d.a-.5)/(d.b-d.a-1)));
    const step=dt*2.4/(q.dx||q.dy0);q.p+=Math.max(-step,Math.min(step,(q.goal||0)-q.p));
    if(q.dx){const off=q.p*q.dx;q.d=off-q.off;q.off=off;q.m.position.x=off}
    else{const y=q.base+q.p*q.dy0;q.dy=y-q.top;q.top=y;q.m.position.y=y-q.base}}
  for(const v of L.winds)if(v.realm===realm())for(const p of two)if(p.x>v.a-.2&&p.x<v.b+.2&&p.y<v.top&&p.y>-4)p.vy=Math.max(p.vy||0,p.y>v.top-1?2:5.5)};
// ---------- ending: the rings of the Eye line up and it opens onto another world ----------
const next0=next;
next=function(n){
  if(n!==1||!mine()||!rings.length)return next0(n);
  playing=false;cine=performance.now();
  [0,1,2,3].forEach(i=>tone(196*(1+i*.33),2,'triangle',.12,0,i*.7));
  pending=()=>{pending=null;clearTimeout(timer);next0(n)};timer=setTimeout(()=>pending&&pending(),7000)};
const world2=canvasTex(256,(g,s)=>{const q=g.createLinearGradient(0,0,0,s);q.addColorStop(0,'#ff4f7a');q.addColorStop(1,'#2a0a4a');g.fillStyle=q;g.fillRect(0,0,s,s);
  g.fillStyle='#ffe9a0';g.beginPath();g.arc(128,120,52,0,7);g.fill();g.strokeStyle='#14042a';g.lineWidth=7;for(let i=0;i<7;i++){g.beginPath();g.ellipse(128,250-i*3,20+i*22,8+i*9,0,3.14,6.28);g.stroke()}});
const render=gl.render.bind(gl);
gl.render=(s,c)=>{
  if(s===scene&&mine()&&rings.length){const t=performance.now()/1000,k=cine?(performance.now()-cine)/1000:0,open=Math.max(0,Math.min(1,(k-2.5)/2.5));
    rings.forEach((r,i)=>{r.rotation.z=t*(i%2?-1:1)*(.3+i*.15)*(1-Math.min(1,k/2.5));r.rotation.y=Math.sin(t+i)*.5*(1-Math.min(1,k/2))});
    const iris=rings.iris;iris.scale.setScalar(1+open*.9);if(open>0&&!iris.material.map){iris.material.map=world2;iris.material.color.set('#fff');iris.material.needsUpdate=true}
    for(const a of arrows){const q=plats.find(q=>q.key===a.d.key);a.m.position.x=a.d.a+.5+(q.goal||0)*(a.d.b-a.d.a-1);a.m.rotation.y=t*2}
    for(const o of motes){const h=(t*(o.v.realm===realm()?3:.3)+o.i*.7)%(o.v.top+3);o.m.position.y=h-3;o.m.visible=o.v.realm===realm()||o.i%5===0}
    if(cine)c.position.lerp(V.set(rings.x,rings.y,c.aspect>1?11:20),Math.min(.9,k/2.5)),c.lookAt(rings.x,rings.y,0)}
  render(s,c)};
const pic=canvasTex(480,(g,s)=>{g.drawImage(skies[1].image,0,0,s,s);g.drawImage(skies[0].image,0,0,256,512,0,0,s/2,s);
  g.lineWidth=12;['#ffb020','#38ffd8','#ff5fa2'].forEach((c,i)=>{g.strokeStyle=c;g.beginPath();g.arc(240,220,120-i*30,0,7);g.stroke()})});
art[0]=pic.image.toDataURL('image/jpeg',.88);
build(0);cards();
})();
