// Map 1 only: village scenery and tasks. Loaded after game.js.
(()=>{
const L=LEVELS[0];L.theme='village';
const mine=()=>LEVELS[level].theme==='village',host=()=>solo||!me;
THEMES.village=Object.assign({},THEMES.day,{top:'#5d9fd6',low:'#e8f4fb',fog:'#cfe3ea',grass:'#7cbc2c',water:'#2f8fc4'});
// where things stand (same numbers on both devices)
const TREES=[14,18,22],BASKET=25,SPOTS=[[-.85,3],[-.25,2.75],[.35,3.25],[.9,2.85]],DUCK_HOME=47,DUCKS=[30,35,40],DOCK=57,BOAT=3.2,SAIL=17-BOAT-.2,END=139,BELLS=[85,89,93],SIZE=[1,2,0],PUMP=106,NEST=121,EGGS=134,SNAKES=[43],PADDY=[[31,41],[100,110],[141,151]],ROOST=129.5,POSTS=[END+5,END+10];
const fresh=()=>({shakes:0,apples:0,hold:[0,0],fall:[],picked:{},ducks:DUCKS.slice(),row:0,last:-1,lit:[0,0],bell:0,rang:[0,0,0],water:0,full:false,pumper:-1,egg:[0,0],eggs:0,done:false});
let S1=fresh(),saved=fresh(),things=null,boat=null,sent1=0,cine=0,pending=null,timer=0;
const add=(g,c,x,y,z,parent=world,glow)=>{const m=mesh(g,c,x,y,z,parent);if(glow)m.material.emissive.set(glow);return m};
const group=(x,y,z)=>{const g=new THREE.Group();g.position.set(x,y,z);world.add(g);return g};

// ---------- scenery: one wide meadow, a dirt path, big trees, a lake ----------
const wetMat=(c,k)=>{const m=new THREE.MeshPhongMaterial({color:c,specular:k,shininess:90});m.userData.size=1;return m};
const soft=(base,cols,n,rx,ry)=>canvasTex(256,g=>{g.fillStyle=base;g.fillRect(0,0,256,256);for(let i=0;i<n;i++){g.globalAlpha=.1+hash(i*3.3)*.25;g.fillStyle=cols[i%cols.length];const x=hash(i)*256,y=hash(i+.5)*256;for(const d of[-256,0,256]){g.beginPath();g.ellipse(x+d,y,rx*(.4+hash(i+.2)),ry,0,0,7);g.fill()}}g.globalAlpha=1});
const field=wetMat('#ffffff','#e8f6ff'),road=wetMat('#ffffff','#000000');
field.map=soft('#6f8f7a',['#cfe6ee','#a9ccd6','#56684a','#e8f4f6'],190,30,2.5);field.userData.size=5;
road.map=soft('#c29a6c',['#d8b78a','#a98055','#cfa877','#b48d62'],900,5,3);road.userData.size=3;
const sway=(m,code)=>{m.onBeforeCompile=sh=>{sh.uniforms.uT=wind;sh.vertexShader='uniform float uT;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+code)};return m};
const leafy=sway(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,emissive:'#0c2206'}),
  'float r=length(position.xz);transformed.y+=sin(uT*1.7+modelMatrix[3][0]+atan(position.z,position.x)*3.)*r*.07+sin(uT*5.+r*6.+position.x*4.)*r*.018;transformed.x+=sin(uT*1.1+modelMatrix[3][0])*r*.05;');
const riceMat=sway(new THREE.MeshLambertMaterial({color:'#ffffff',side:THREE.DoubleSide,emissive:'#14280a'}),
  'transformed.x+=sin(uT*2.+instanceMatrix[3][0]*.8+instanceMatrix[3][2])*position.y*position.y*.5;');
const coco=()=>geo('cocoCrown',()=>{const v=[],col=[],c=new THREE.Color();
  for(let f=0;f<20;f++){const tier=f%3,yaw=f*2.39996,len=2.3-tier*.22,lift=[.35,.85,1.45][tier];
    const P=(t,side=0,drop=0)=>{const x=t*len*(1-tier*.12),y=lift*Math.sin(t*2.2)-t*t*(1.35-tier*.3)-drop;return[x*Math.cos(yaw)-side*Math.sin(yaw),y,x*Math.sin(yaw)+side*Math.cos(yaw)]};
    const add=(shade,...p)=>{c.set(['#2e7d2c','#48a032','#7cc23c'][tier]).multiplyScalar(shade);p.forEach(q=>{v.push(...q);col.push(c.r,c.g,c.b)})};
    for(let i=1;i<21;i++){const t=i/22,w=.58*Math.sin(Math.PI*(t*.85+.12));for(const k of[-1,1])add(k>0?1.12:.88,P(t),P(t+.04),P(t+.13,k*w,w*.5))}
    for(let i=0;i<10;i++){const t=i/10;add(1.35,P(t,-.022),P(t,.022),P(t+.1))}}
  const g=tris(v);g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));return g});
const tris=a=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));g.computeVertexNormals();return g};
const green=c=>{const m=mat(c);m.side=THREE.DoubleSide;return m};
const frond=()=>geo('palmleaf',()=>{const a=[],P=t=>[t*2.1,.7*Math.sin(t*2.4)-t*t*.9,0];
  for(let i=0;i<15;i++){const t=i/16,u=P(t),v=P(t+.07),e=P(t+.14),len=.6*(1-t*.6);for(const k of[-1,1])a.push(...u,...v,e[0]+.06,e[1]-.2,k*len)}return tris(a)});
const broad=()=>geo('banleaf',()=>{const a=[],P=(t,k)=>[t*1.5,.9*t-.75*t*t,k*.34*Math.sin(Math.PI*Math.min(.97,t+.03))];
  for(let i=0;i<9;i++)for(const k of[-1,1]){const t=i/9,u=(i+.93)/9;a.push(...P(t,0),...P(u,0),...P(t,k),...P(u,0),...P(u,k),...P(t,k))}return tris(a)});
function palm(x,y,z,s,w=world){const lean=(hash(x+z)-.5)*1.6,H=4.2*s;
  for(let i=0;i<9;i++){const q=(i+.5)/9;put(geo('ptrunk',()=>new THREE.CylinderGeometry(.11,.14,.52,8)),mat(i&1?'#7d6248':'#8f7456','bark'),x+lean*q*q,y+H*q,z,{rz:-Math.atan(2*lean*q/H),sx:s,sy:s,sz:s})}
  const top=new THREE.Mesh(coco(),leafy);top.position.set(x+lean,y+H+.05,z);top.scale.setScalar(s);top.rotation.y=x*7;top.castShadow=z>-12;w.add(top);
  for(let i=0;i<4;i++)put(ball(.13),mat('#7a8a2a'),x+lean+Math.cos(i*1.6)*.18,y+H-.18,z+Math.sin(i*1.6)*.18)}
function banana(x,y,z){put(tube(.08,.13,1.3),mat('#7f9a4a'),x,y+.65,z);for(let i=0;i<7;i++)put(broad(),green(['#3f9a38','#62b23e'][i&1]),x,y+1.2+(i%3)*.12,z,{ry:i*.9+x,rz:.15+(i%3)*.25})}
function bamboo(x,y,z){for(let i=0;i<8;i++){const d=(i-3.5)*.13,h=2.6+hash(x+i)*1.1;put(tube(.03,.045,h),mat('#8a9a3c'),x+d*1.8,y+h/2,z+hash(i)*.3,{rz:-d*.5});
  for(let j=0;j<4;j++)put(frond(),green('#4c9632'),x+d*(2.2+j*.2),y+h-j*.35,z,{ry:i*2+j*1.7,sx:.45,sy:.5,sz:.45})}}
function paddy(a,b,top,w){const spots=[];
  for(const[z0,z1]of[[-14,-6.5],[4.5,11.5]]){const m=(a+b)/2,zc=(z0+z1)/2,wide=b-a;
    put(box(wide,.02,z1-z0),field,m,top+.012,zc);
    for(const z of[z0,zc,z1]){put(box(wide,.13,.34),mat('#8a6a45','dirt'),m,top+.05,z);put(box(wide,.05,.24),mat('#66b430','grass'),m,top+.135,z)}
    const n=Math.max(1,Math.round(wide/6));for(let i=0;i<=n;i++){const x=a+.17+(wide-.34)*i/n;put(box(.34,.13,z1-z0),mat('#8a6a45','dirt'),x,top+.052,zc);put(box(.24,.05,z1-z0),mat('#66b430','grass'),x,top+.138,zc)}
    for(let x=a+.55;x<b-.4;x+=.48)for(let z=z0+.45;z<z1-.3;z+=.52)if(Math.abs(z-zc)>.3)spots.push([x+hash(x*z)*.07,z+hash(x+z)*.07])}
  const tuft=geo('tuft',()=>{const v=[];for(let i=0;i<9;i++){const q=i*.7,c=Math.cos(q),d=Math.sin(q),h=.3+(i%3)*.08,r=.05+(i%4)*.028,l=[-d*.016,0,c*.016],R=[d*.016,0,-c*.016],m=[c*r,h*.75,d*r];v.push(...l,...R,...m,...m,c*r*2.6,h,d*r*2.6,c*r+.012,h*.72,d*r)}return tris(v)});
  const im=new THREE.InstancedMesh(tuft.clone(),riceMat,spots.length),o=new THREE.Object3D(),tint=new THREE.Color();
  spots.forEach(([x,z],i)=>{o.position.set(x,top,z);o.rotation.y=hash(x)*6;o.scale.setScalar(.75+hash(z)*.5);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,tint.set(['#74c23a','#93d43c','#aede4a'][(hash(x*3+z)*3)|0]))});
  im.geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3((a+b)/2,top,-1),(b-a)/2+15);w.add(im)}
const oldLand=land;
land=function(a,b,top,T,w){
  if(T!==THEMES.village)return oldLand(a,b,top,T,w);
  const wide=b-a,c=(a+b)/2;
  put(box(wide,6,26),mat('#7a9a3a','dirt'),c,top-3.05,-1);
  put(box(wide,.1,26),mat(T.grass,'grass'),c,top-.05,-1);
  put(box(wide,.04,2),road,c,top+.005,0);
  for(const d of[-1,1]){put(box(wide,.05,.16),mat('#9c774f','dirt'),c,top+.018,d*1.04);put(box(wide,.05,.22),mat('#63ad2e','grass'),c,top+.02,d*1.22);
    for(let x=a+.35;x<b-.2;x+=.75)stoneAt(x,top+.03,d*1.06,.085,(x*3|0)&3)}
  for(const[edge,out]of[[a,-1],[b,1]])for(let i=0;i<26;i++){const z=-11+i*.82+hash(edge+i)*.5,k=hash(edge*.7+i),back=Math.abs(z)>1.5;
    put(geo('sand',()=>lump(1,2,.25,3)),mat('#cdb482','dirt'),edge,-.72,z,{sx:.25+k*.45,sy:.14,sz:.6});
    stoneAt(edge+out*(k*.4),-.62+(back?k*.3:0),z,back?.2+k*.25:.12,i);
    if(back&&i%3===0)for(let n=0;n<7;n++)put(geo('reed',()=>new THREE.ConeGeometry(.03,1,4).translate(0,.5,0)),mat('#5f8f2c'),edge+out*(.35+n*.05),-.75,z+n*.08,{rz:(n-3)*.07,sy:.7+hash(n+i)*.6});
    if(i%5===2){const x=edge+out*(.9+k);put(geo('pad',()=>new THREE.CylinderGeometry(.28,.28,.02,14,1,false,.4,5.6)),mat('#4f9a3a'),x,-.73,z,{ry:k*6});if(k>.5)flower(x,-.85,z,'#ff8fc0')}}
  const wet=x=>PADDY.some(([l,r])=>x>l-1&&x<r+1);
  // flower beds and blossom trees
  for(let x=a+.6;x<b-.4;x+=1.1){const k=hash(x*3.1);flower(x,top,2.3+k*1.8,['#fff','#ffd93a','#ff6fa0','#b98cff','#ff7a3a'][(x*9|0)%5]);flower(x+.2,top,-3+k*.9,['#ff6fa0','#fff','#ffd93a'][(x*7|0)%3])}
  for(let x=a+4;x<b-1;x+=31){if(wet(x))continue;const z=-5,col=['#fff6ea','#ffd23a','#ff8a5c'][(x|0)%3];broadleaf(x,top,z,.72,T,w);
    for(let i=0;i<70;i++){const u=hash(x+i)*6.283,q=Math.sqrt(hash(x+i+.4));put(geo('petal',()=>new THREE.IcosahedronGeometry(.07,0)),mat(col,null,'#222'),x+Math.cos(u)*q*1.25,top+3.1+Math.sin(u)*q*.9,z+1.05-q*.4+hash(i)*.2)}}
  for(const z of[-2.95,2.95]){const g=new THREE.Group();g.position.z=z;w.add(g);grass(a,b,top,g,T.grass)}
  paddy(a,b,top,w);
  for(const x of TREES)if(x>=a&&x<b)broadleaf(x,top,-2.3,.85,T,w);
  for(let x=a+2,i=0;x<b-1;x+=4.6,i++){const k=hash(x);
    if(i%4===0)banana(x,top,-5.6-k*.5);else if(i%4===2)broadleaf(x,top,-6.3,.8+k*.25,T,w);else if(i%4===3)bamboo(x,top,-14.3);else palm(x,top,-6.3,.9+k*.3,w);
    if(i%3===0)palm(x+2.2,top,-14.2-k,1.1+k*.3,w);else if(i%3===1)broadleaf(x+2.2,top,-14.3,.95+k*.3,T,w);else pine(x+2.2,top,-14.4,1.1+k*.3,T,w)}
  for(let x=a+.3;x<b;x+=1.1){put(box(.12,.8,.12),mat('#8a6238','wood'),x,top+.4,-3.6)}
  put(box(wide,.1,.1),mat('#8a6238','wood'),c,top+.72,-3.6)};
const oldHorizon=horizon;
horizon=function(end,T){
  if(T!==THEMES.village)return oldHorizon(end,T);
  const peak=k=>geo('mount'+k,()=>{const g=new THREE.ConeGeometry(1,1,28,9),p=g.attributes.position;
    for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x),f=1+(Math.sin(a*5+k+y*7)*.13+Math.sin(a*11+y*19+k*2)*.07)*(.5-y)*1.6;p.setXYZ(i,x*f,y+(y<.45?Math.sin(a*7+y*23)*.025:0),z*f)}g.computeVertexNormals();return g});
  put(box(end+90,.6,14),mat(T.grass,'grass'),end/2,-.35,-21);
  for(let x=-30,i=0;x<end+45;x+=8,i++){const h=4.5+hash(i)*2.5;
    put(peak(i%3),mat(['#3f8a34','#4c9a38','#377c30'][i%3],'leaf'),x,h/2-.6,-31-(i%3)*1.5,{sx:8.5,sy:h,sz:6,ry:i});
    put(peak((i+1)%3),mat(i&1?'#6f9f80':'#629478'),x+4,3.4+hash(i+.5)*1.4,-45,{sx:11,sy:8+hash(i+.5)*2.8,sz:6,ry:i*2});
    broadleaf(x+2,.2,-22-(i%3),.6,T,world);palm(x-2,0,-24,.75)}};

// wooden village gate, opens when its task is done
const oldGate=gateAt;
gateAt=function(g,w){
  if(!mine())return oldGate(g,w);
  const o=Object.assign({k:0,open:false},g);o.door=new THREE.Group();o.door.position.set(g.x,g.y,0);w.add(o.door);
  o.leaves=[-1,1].map(d=>{const h=new THREE.Group();h.position.z=d*1.25;o.door.add(h);
    for(let i=0;i<5;i++){const z=-d*(.12+i*.25),top=2.35+Math.sin((i+.5)/10*Math.PI)*.5;add(box(.14,top,.235),i&1?'#8a5126':'#9c6030',0,top/2,z,h).material.map=TEX.wood}
    for(const y of[.45,1.85]){add(box(.19,.11,1.2),'#33353a',0,y,-d*.62,h);for(let i=0;i<4;i++)add(ball(.035),'#c9a648',-.11,y,-d*(.15+i*.3),h)}
    add(new THREE.TorusGeometry(.11,.025,8,18),'#e0b84a',-.13,1.2,-d*1.05,h).rotation.y=Math.PI/2;return h});
  for(const z of[-1.6,1.6]){for(let i=0;i<7;i++)put(box(.62-(i&1)*.06,.46,.62),mat(i&1?'#a9a49a':'#bdb8ac','stone'),g.x,g.y+.23+i*.47,z);
    put(box(.8,.16,.8),mat('#8d8a82','stone'),g.x,g.y+3.36,z);put(ball(.2),mat('#ffd36a',null,'#a86a00'),g.x,g.y+3.62,z)}
  for(let i=0;i<=12;i++){const a=i*Math.PI/12,z=Math.cos(a)*1.6,y=g.y+3.2+Math.sin(a)*.75;put(box(.5,.3,.48),mat(i&1?'#8f3f28':'#a94b2e'),g.x,y,z,{rx:a-1.571});
    for(let j=0;j<4;j++)put(geo('bloom',()=>new THREE.IcosahedronGeometry(.13,0)),mat(['#ff6fa0','#fff2f6','#4f9a2c','#ffc4da'][j]),g.x-.3,y-.2+hash(i+j)*.15,z+(hash(i*4+j)-.5)*.35)}
  return o};

function lantern1(parent,x,y,z,s=1){const m=add(ball(.24),'#ff5a2a',x,y,z,parent,'#c23a08');m.scale.set(s,s*.85,s);add(tube(.1,.1,.06),'#e0a92a',0,.24,0,m);add(tube(.1,.1,.06),'#e0a92a',0,-.24,0,m);return m}
const shine=(g,c,x,y,z,parent,o={})=>{const m=new THREE.Mesh(g,new THREE.MeshPhongMaterial(Object.assign({color:c,shininess:35},o)));m.position.set(x,y,z);g.computeBoundingSphere();m.castShadow=g.boundingSphere.radius>.35;m.receiveShadow=true;parent.add(m);return m};
const tex=(base,draw)=>canvasTex(256,(g,s)=>{g.fillStyle=base;g.fillRect(0,0,s,s);draw(g,s)});
const plaster=tex('#ece0c4',(g,s)=>{for(let i=0;i<2500;i++){g.fillStyle=i&1?'#d5c4a0':'#fbf3df';g.fillRect(hash(i)*s,hash(i+.5)*s,3,3)}});
const tiles=tex('#8f3f28',(g,s)=>{for(let r=0;r<8;r++)for(let i=-1;i<9;i++){g.fillStyle=['#a94b2e','#93402a','#b65a36'][(r*5+i+9)%3];g.beginPath();g.roundRect(i*32+(r&1)*16+1,r*32,30,31,[0,0,14,14]);g.fill()}});
const weave=tex('#8a5a2a',(g,s)=>{for(let y=0;y<16;y++)for(let x=0;x<16;x++){g.fillStyle=(x+y)&1?'#c8944e':'#a8742f';g.fillRect(x*16+1,y*16+3,15,10)}});
function house(x,z){const h=group(x,0,z),wood='#5a3a22';
  shine(box(3.6,.35,2.6),'#8d8a82',0,.17,0,h);shine(box(3.4,2,2.4),'#fff',0,1.3,0,h,{map:plaster});
  const tri=new THREE.Shape([new THREE.Vector2(-1.7,0),new THREE.Vector2(1.7,0),new THREE.Vector2(0,1.3)]);
  shine(new THREE.ExtrudeGeometry(tri,{depth:2.4,bevelEnabled:false}),'#e0d2b0',0,2.3,-1.2,h);
  for(const d of[-1,1])shine(box(2.45,.16,2.9),'#fff',d*.98,2.95,0,h,{map:tiles}).rotation.z=-d*.653;
  for(const d of[-1.68,-.62,.62,1.68])shine(box(.13,2,.08),wood,d,1.3,1.23,h);shine(box(3.5,.14,.1),wood,0,2.3,1.23,h);
  shine(box(.85,1.4,.1),'#6b4226',0,1.05,1.23,h);shine(ball(.05),'#e0b84a',.27,1.05,1.32,h);
  for(const d of[-1.15,1.15]){shine(box(.75,.75,.08),wood,d,1.45,1.22,h);shine(box(.62,.62,.08),'#ffd98a',d,1.45,1.24,h,{emissive:'#6a4a10'});shine(box(.05,.62,.04),wood,d,1.45,1.29,h);shine(box(.62,.05,.04),wood,d,1.45,1.29,h);shine(box(.85,.14,.22),wood,d,1,1.3,h);
    for(let i=0;i<4;i++)shine(ball(.08),['#ff6f91','#ffd93a'][i&1],d-.27+i*.18,1.13,1.34,h)}
  shine(box(.4,1.1,.4),'#9a5a44',1,3.3,-.4,h);
  shine(new THREE.CircleGeometry(.24,20),'#ffe29a',0,2.85,1.22,h,{emissive:'#6a4a10'});shine(new THREE.TorusGeometry(.25,.04,8,24),wood,0,2.85,1.23,h);
  shine(box(1.3,.1,.7),'#fff',0,1.98,1.55,h,{map:tiles}).rotation.x=.3;lantern1(h,.72,1.55,1.45,.6);
  for(let i=0;i<60;i++)shine(ball(.07+hash(i)*.05),i%5?'#3f8a2c':'#ff6fa0',-1.72+hash(i+.2)*.3,.3+i*.034,1.27,h);
  for(let i=0;i<22;i++){const x=-3+i*.29;if(Math.abs(x)>.7){shine(box(.1,.6,.06),'#fbf6ea',x,.3,2.3,h);shine(ball(.14),['#ff5c8a','#ffd93a','#b98cff'][i%3],x,.16,1.9,h);shine(ball(.18),'#4f9a2c',x,.04,1.9,h)}}}
function apple(parent,x,y,z){const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);
  shine(ball(.15),'#c8161d',0,0,0,g,{shininess:90,specular:'#ffd0c0'}).scale.set(1,.92,1);shine(tube(.012,.012,.1),'#4a2e14',0,.17,0,g);
  const l=shine(ball(.06),'#3f8f24',.06,.18,0,g);l.scale.set(1.4,.25,.7);l.rotation.z=.4;return g}
function duck(x){const d=group(x,0,.7),P=(r,c,a,b,z,sx=1,sy=1,sz=1)=>{const m=shine(new THREE.SphereGeometry(r,20,16),c,a,b,z,d,{shininess:12});m.scale.set(sx,sy,sz);return m};
  P(.22,'#f2cf52',0,.27,0,1.35,.95,1);P(.15,'#ffe27a',.16,.29,0);P(.1,'#f2cf52',.2,.43,0,1,1.3,1);P(.14,'#f7d85e',.25,.56,0,1.05,1,.95);
  P(.1,'#8a6428',.21,.65,0,1.3,.45,.9);P(.13,'#a07a30',-.1,.4,0,1.5,.45,.8);P(.07,'#e8801c',.41,.52,0,1.5,.38,1.1);
  P(.08,'#e2b83e',-.31,.34,0,1.4,.55,.7).rotation.z=-.5;
  for(const k of[-1,1]){P(.14,'#d9ac38',-.05,.3,k*.18,1.4,.7,.32).rotation.z=.2;P(.027,'#140c06',.33,.59,k*.115);P(.008,'#fff',.345,.6,k*.138);
    shine(tube(.018,.018,.12),'#e8801c',0,.08,k*.09,d);P(.06,'#e8801c',.04,.025,k*.09,1.4,.3,1)}
  return d}
function basket(){const b=group(BASKET,0,.15),pts=[[0,0],[.34,0],[.45,.18],[.5,.45]].map(v=>new THREE.Vector2(...v));
  shine(new THREE.LatheGeometry(pts,28),'#fff',0,0,0,b,{map:weave,side:THREE.DoubleSide});
  shine(new THREE.TorusGeometry(.5,.045,8,32),'#9a6a2e',0,.45,0,b).rotation.x=Math.PI/2;
  shine(new THREE.TorusGeometry(.48,.035,8,32,Math.PI),'#9a6a2e',0,.45,0,b);
  return Array.from({length:5},(_,i)=>apple(b,[-.22,.2,0,-.1,.14][i],i<3?.4:.55,[.1,.08,-.15,0,.02][i]))}
const hide=tex('#f4f1ea',g=>{g.fillStyle='#26201d';for(let i=0;i<9;i++){const x=hash(i)*256,y=hash(i+.3)*256;g.beginPath();for(let a=0;a<6.3;a+=.5){const r=18+hash(i*9+a)*26;g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}g.fill()}});
const ell=(p,col,x,y,z,sx,sy,sz,o={})=>{const m=shine(new THREE.SphereGeometry(1,20,16),col,x,y,z,p,Object.assign({shininess:8},o));m.scale.set(sx,sy,sz);return m};
const sprig=(p,x,y,z)=>{const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g};
function cow(x,z){const c=group(x,0,z),H={map:hide};
  ell(c,'#fff',0,1.08,0,.85,.52,.46,H);ell(c,'#fff',.5,1.12,0,.48,.55,.42,H);ell(c,'#fff',-.55,1.15,0,.45,.5,.44,H);ell(c,'#e9a49a',-.25,.62,0,.24,.17,.22);
  for(const d of[-.1,.1])for(const e of[-.35,-.13])shine(tube(.03,.02,.14),'#d98a82',e,.47,d,c);
  c.legs=[];for(const a of[-.62,.58])for(const d of[-.25,.25]){const l=sprig(c,a,.9,d);shine(tube(.14,.08,.48),'#fff',0,-.2,0,l,{map:hide});shine(tube(.075,.065,.4),'#e8e2d6',0,-.62,0,l);shine(tube(.085,.1,.1),'#2b2522',0,-.85,0,l);c.legs.push(l)}
  const n=c.neck=sprig(c,.7,1.3,0);shine(tube(.2,.34,.65),'#fff',.25,.1,0,n,{map:hide}).rotation.z=-1.2;
  ell(n,'#f4f1ea',.7,.27,0,.3,.26,.22);ell(n,'#2b2522',.62,.36,0,.22,.18,.23);ell(n,'#e8a097',.98,.14,0,.17,.15,.19);
  for(const d of[-1,1]){ell(n,'#3a1f1c',1.13,.17,d*.08,.025,.03,.035);ell(n,'#0c0806',.83,.36,d*.19,.035,.04,.03,{shininess:120});ell(n,'#3a2e28',.55,.42,d*.32,.07,.06,.17).rotation.x=d*.3;shine(new THREE.ConeGeometry(.045,.22,10),'#d9ca9e',.66,.57,d*.14,n).rotation.x=d*.6}
  const col=shine(new THREE.TorusGeometry(.29,.045,8,24),'#b8321f',.14,.04,0,n);col.rotation.y=Math.PI/2;col.rotation.x=-.3;
  ell(n,'#e6b422',.2,-.34,0,.11,.13,.11,{shininess:110});ell(c,'#f4f1ea',.72,.9,0,.22,.34,.2,H);
  c.tail=sprig(c,-.95,1.4,0);shine(tube(.03,.02,.9),'#eae4d8',-.06,-.45,0,c.tail);ell(c.tail,'#2b2522',-.08,-.95,0,.07,.16,.07);
  c.body=sprig(c,0,0,0);c.children.filter(o=>o!==c.body&&!c.legs.includes(o)).forEach(o=>c.body.add(o));
  c.knees=c.legs.map(l=>{const n=sprig(l,0,-.43,0);l.children.slice(1,4).filter(o=>o!==n).forEach(o=>{o.position.y+=.43;n.add(o)});return n});
  c.position.set(x,0,z);c.home={x,z};c.k=0;c.tau=c.phase=c.amp=0;things.cows.push(c);return c}
function hen(x,z,cock){const g=group(x,0,z),a=cock?'#7a2c14':'#b06a30',b=cock?'#d9771f':'#cc8a48';
  ell(g,a,0,.34,0,.27,.2,.18);ell(g,b,.12,.36,0,.17,.19,.16);
  for(const k of[-1,1]){for(let i=0;i<3;i++)ell(g,i&1?b:'#8a4a22',-.02-i*.07,.37-i*.03,k*(.16+i*.005),.16,.07,.03).rotation.z=.15;
    shine(tube(.014,.014,.18),'#e8a21c',0,.09,k*.08,g);for(const t of[-.5,0,.5])shine(box(.11,.015,.018),'#e8a21c',.05,.008,k*.08+t*.07,g).rotation.y=-t}
  for(let i=0;i<5;i++){const f=ell(g,cock?['#123a34','#1d5a4a'][i&1]:'#7a3f1c',-.27-i*.012,.48+i*(cock?.05:.02),(i-2)*.035,.05,cock?.24:.14,.025);f.rotation.z=.5+i*.14}
  const n=g.neck=sprig(g,.18,.45,0);ell(n,b,.05,.11,0,.09,.16,.09).rotation.z=-.35;ell(n,b,.11,.25,0,.095,.09,.08);
  for(let i=0;i<3;i++)ell(n,'#d0201c',.07+i*.045,.35+(i&1)*.02,0,.035,cock?.07:.045,.018);ell(n,'#d0201c',.18,.17,0,.025,.055,.02);
  shine(new THREE.ConeGeometry(.035,.11,8),'#f0b428',.24,.24,0,n).rotation.z=-1.57;for(const k of[-1,1])ell(n,'#0c0806',.15,.28,k*.07,.017,.017,.012,{shininess:120});
  return g}
const egg=(p,x,y,z)=>ell(p,'#f6ead2',x,y,z,.09,.12,.09,{shininess:60});
function snake(x){const g=group(x,0,0),skin=i=>i%3?'#5c7a2a':'#c8a83a';
  const scales=tex('#7d9430',k=>{for(let y=0;y<16;y++)for(let x=0;x<16;x++){k.fillStyle=(x>>1)%4?((x+y)&1?'#6b842a':'#90a83c'):'#d8b84a';k.beginPath();k.ellipse(x*16+(y&1)*8,y*16,9,7,0,0,7);k.fill()}});
  const loop=new THREE.CatmullRomCurve3(Array.from({length:22},(_,i)=>{const a=i*.62,r=.46-i*.012;return new THREE.Vector3(Math.cos(a)*r,.09+i*.009,Math.sin(a)*r)}));
  shine(new THREE.TubeGeometry(loop,120,.095,12),'#fff',0,0,0,g,{map:scales,shininess:70});
  g.neck=Array.from({length:9},(_,i)=>ell(g,skin(i),0,.3,0,.085,.085,.085,{shininess:50}));
  const h=g.head=sprig(g,0,.7,0);ell(h,'#6a8a30',-.05,0,0,.17,.09,.12,{shininess:60});for(const k of[-1,1]){ell(h,'#ffcc00',-.1,.05,k*.08,.028,.028,.02);ell(h,'#000',-.112,.05,k*.095,.012,.022,.008)}
  g.tongue=shine(box(.18,.012,.03),'#d01830',-.28,-.02,0,h);return g}
function sky(){const sun=new THREE.Sprite(new THREE.SpriteMaterial({map:canvasTex(256,k=>{const q=k.createRadialGradient(128,128,0,128,128,128);q.addColorStop(0,'#fffdf0');q.addColorStop(.14,'#fff0a8');q.addColorStop(.3,'#ffd36a66');q.addColorStop(1,'#ffd36a00');k.fillStyle=q;k.fillRect(0,0,256,256)}),transparent:true,depthWrite:false,fog:false,blending:THREE.AdditiveBlending}));
  sun.scale.set(17,17,1);world.add(sun);things.sun=sun;
  things.birds=Array.from({length:7},(_,i)=>{const b=group(0,0,0);ell(b,i&1?'#3a4a6a':'#f4f4f0',0,0,0,.22,.08,.08);ell(b,'#f0a820',.24,0,0,.07,.025,.025);
    b.wings=[-1,1].map(d=>{const h=sprig(b,0,.02,0);ell(h,i&1?'#4a5c80':'#dfe4ea',-.03,0,d*.25,.11,.015,.27);return h});return b})}
function village(){sky();Object.assign(things,{cows:[],bells:[],buds:[],hens:[]});
  cow(20,-5.4);cow(PUMP+4.4,-3);cow(125,-5.4);cow(END+17,-5);
  // bells on a timber frame, with a sunflower that opens for each right note
  for(const x of[BELLS[0]-1.5,BELLS[2]+1.5])shine(tube(.1,.13,3.2),'#6a4428',x,1.6,-1.4,world);shine(box(11.2,.18,.2),'#6a4428',BELLS[1],3.2,-1.4,world);
  BELLS.forEach((x,i)=>{const r=.24+SIZE[i]*.12,g=group(x,3.1,-1.4);shine(tube(.012,.012,.5),'#3a3028',0,-.25,0,g);
    shine(new THREE.LatheGeometry([[0,0],[r*.45,-.04],[r*.62,-r],[r*.75,-r*1.5],[r,-r*1.85]].map(v=>new THREE.Vector2(...v)),24),'#c9962e',0,-.5,0,g,{shininess:110,specular:'#fff0b0',side:THREE.DoubleSide});shine(ball(r*.2),'#5a4418',0,-.5-r*1.8,0,g);things.bells.push(g);
    const f=group(x+1.6,0,-1.1);shine(tube(.03,.04,1),'#4f8a2a',0,.5,0,f);const h=new THREE.Group();h.position.y=1.05;f.add(h);shine(ball(.12),'#5a3a14',0,0,.04,h);
    for(let k=0;k<12;k++){const a=k*.524,p=shine(ball(.09),'#ffc81e',Math.cos(a)*.2,Math.sin(a)*.2,0,h);p.scale.set(1.5,.6,.3);p.rotation.z=a}things.buds.push(h)});
  // hand pump and stone trough
  shine(tube(.14,.18,1.3),'#2f5f55',PUMP,.65,-.8,world,{shininess:80});shine(box(.6,.1,.1),'#2f5f55',PUMP+.3,1.05,-.8,world);
  things.handle=group(PUMP,1.3,-.8);shine(box(.9,.09,.09),'#8a5a30',-.4,0,0,things.handle);
  shine(box(2,.12,.8),'#8d8a82',PUMP+1.4,.12,-.9,world);for(const d of[-.4,.4])shine(box(2,.45,.12),'#9aa09a',PUMP+1.4,.32,-.9+d,world);for(const d of[-1,1])shine(box(.12,.45,.8),'#9aa09a',PUMP+1.4+d,.32,-.9,world);
  things.water=shine(box(1.85,.04,.68),'#2f8fc4',PUMP+1.4,.2,-.9,world);things.water.material=water;
  // two straw nests, a watchful rooster, sitting hens, and snakes
  const straw=x=>{for(let i=0;i<3;i++)shine(new THREE.TorusGeometry(.36-i*.04,.08,8,24),['#c9a640','#b8922e','#dcbb55'][i],x,.07+i*.05,-.1,world).rotation.x=Math.PI/2};
  straw(NEST);straw(EGGS);things.clutch=[egg(world,EGGS-.12,.2,-.1),egg(world,EGGS+.12,.2,-.1)];things.laid=[egg(world,NEST-.12,.2,-.1),egg(world,NEST+.12,.2,-.1)];
  things.carry=[egg(world,0,-9,.45),egg(world,0,-9,.45)];
  things.rooster=hen(ROOST,-1.1,true);things.rooster.scale.setScalar(1.5);things.rooster.rotation.y=Math.PI;things.state=0;
  things.rooster.wings=[-1,1].map(k=>{const w=sprig(things.rooster,0,.44,k*.16);ell(w,'#8a2a10',-.05,-.08,k*.03,.22,.13,.035);return w});
  things.alarm=group(ROOST,2.9,-1.1);shine(tube(.11,.05,.45),'#ffc400',0,.2,0,things.alarm);shine(ball(.08),'#ffc400',0,-.18,0,things.alarm);

  things.hens=[hen(EGGS-.7,-1.2),hen(EGGS+.6,-1.4),hen(NEST-1,-1.6)];
  things.snakes=SNAKES.map(snake)}
const water=new THREE.ShaderMaterial({fog:true,uniforms:Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog),{uT:{value:0}}),
vertexShader:`varying vec3 vW;
#include <fog_pars_vertex>
void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,
fragmentShader:`uniform float uT;varying vec3 vW;
#include <fog_pars_fragment>
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float H(vec2 p){return nz(p*.55+vec2(uT*.22,uT*.1))+.5*nz(p*1.4-vec2(uT*.3,-uT*.18))+.22*nz(p*3.3+uT*.45);}
void main(){vec2 p=vW.xz;float c=H(p);
vec3 n=normalize(vec3((c-H(p+vec2(.12,0)))*1.1,1.,(c-H(p+vec2(0,.12)))*1.1)),V=normalize(cameraPosition-vW),r=reflect(-V,n);
float fr=.05+.95*pow(1.-max(dot(n,V),0.),4.);
vec3 deep=mix(vec3(.04,.23,.25),vec3(.10,.40,.40),nz(p*.16+uT*.03));
vec3 sky=mix(vec3(.80,.90,.93),vec3(.34,.62,.86),clamp(r.y*1.8,0.,1.));
vec3 col=mix(deep,sky,clamp(fr*1.3+.08,0.,1.));
col+=vec3(1.,.93,.75)*(pow(max(dot(r,normalize(vec3(.25,.5,-.8))),0.),200.)*1.2);
gl_FragColor=vec4(col,1.);
#include <fog_fragment>
}`});
function extras(){
  things={apples:[],ducks:[],sky:[],posts:[],tree:[],held:[],basket:basket()};
  house(5,-4.6);house(END+15,-4.8);house(DOCK-3,-5.2);
  for(let x=2;x<LEVELS[level].end;x+=7){if(x>DOCK&&x<DOCK+19)continue;put(tube(.05,.06,2.6),mat('#8e2a20','wood'),x,1.3,-2);lantern1(world,x,2.7,-2)}
  things.tree=TREES.flatMap(x=>SPOTS.map(([dx,y])=>apple(world,x+dx,y,-1)));
  for(let i=0;i<8;i++)things.apples.push(apple(world,0,-9,0));
  things.held=[apple(world,0,-9,.45),apple(world,0,-9,.45)];
  // duck pond with stones and reeds
  const pond=shine(new THREE.CircleGeometry(1.8,48),'#2f8fc4',DUCK_HOME,.03,-1.6,world,{shininess:120,specular:'#dff6ff',transparent:true,opacity:.9});pond.rotation.x=-Math.PI/2;pond.material=water;
  for(let i=0;i<22;i++){const a=i*.2856;shine(lump(.17,1,.3,i%4+2),'#98a096',DUCK_HOME+Math.cos(a)*1.85,.05,-1.6+Math.sin(a)*1.85,world).scale.y=.6}
  for(let i=0;i<14;i++)shine(tube(.012,.025,.6+hash(i)*.5),'#4f8a2a',DUCK_HOME-1.5+hash(i+.2)*3,.35,-3.1-hash(i+.4)*.4,world);
  for(const x of DUCKS)things.ducks.push(duck(x));
  village();
  // lake edges, a rowing boat
  for(const x of[DOCK,DOCK+17])for(const z of[-1.3,1.3])add(tube(.14,.16,1.8),'#6e4c30',x,-.1,z);
  boat=plats.find(q=>q.t==='h');
  // festival posts
  for(const x of POSTS){add(tube(.55,.65,.25),'#9aa39c',x,.12,-.9);const l=lantern1(world,x,.9,-.9,1.8);l.material.emissive.set('#000');things.posts.push(l)}
  for(let i=0;i<45;i++){const l=lantern1(world,END+hash(i)*20,-20,-2-hash(i+.3)*14,1.2);things.sky.push(l)}}

// dragonflies instead of butterflies on this map
flies.forEach((b,i)=>{const old=[...b.children],d=new THREE.Group(),col=['#1fb5a8','#4a6fe0','#8a4fd0'][i%3];b.add(d);b.old=old;b.fly=d;d.wings=[];
  for(let k=0;k<6;k++)shine(ball(.028-k*.002),k&1?'#16323a':col,0,0,.02-k*.055,d,{shininess:100});
  shine(ball(.048),col,0,0,.08,d);for(const s of[-1,1])shine(ball(.03),'#7ad03a',s*.032,.012,.13,d,{shininess:120});
  for(let n=0;n<4;n++){const s=n<2?-1:1,w=new THREE.Group();d.add(w);d.wings.push(w);w.position.z=n&1?.07:.01;
    shine(ball(.1),'#d8f4ff',s*.15,0,0,w,{transparent:true,opacity:.55,shininess:150}).scale.set(1.5,.04,.34)}});
// checkpoints still save here, but nothing marks them
const oldPoint=checkpoint;
checkpoint=function(c,i,w){return mine()?{x:c.x,y:c.y,cloth:new THREE.Mesh(new THREE.PlaneGeometry(.95,.55,10,1),new THREE.MeshLambertMaterial()),fire:new THREE.Group()}:oldPoint(c,i,w)};
const oldReached=reached;
reached=function(i){if(!mine())return oldReached(i);cpi=i;saved=JSON.parse(JSON.stringify(S1))};
const oldHud=hud;
hud=function(){oldHud();if(mine())$('hud').textContent=$('hud').textContent.replace(/⚑ \d+\/\d+ · /,'')};
const oldBuild=build;
build=function(n){
  if(pending)pending();
  S1=fresh();saved=fresh();things=null;boat=null;cine=0;
  const on=LEVELS[n].theme==='village';
  if(on&&!LEVELS[n].p.some(q=>q.t==='h'))LEVELS[n].p.splice(-2,0,{a:DOCK+.1,b:DOCK+.1+BOAT,top:0,t:'h'});
  leaves.forEach(l=>l.visible=true);disc.visible=true;oldBuild(n);if(on)river.material=water;flies.forEach(b=>{b.old.forEach(o=>o.visible=!on);b.fly.visible=on});
  if(!on)return;
  river.position.set(0,-.75,-5);river.bed.position.y=-3;
  extras()};
const oldPlatform=platform;
platform=function(q,T,w){
  const o=oldPlatform(q.t==='h'?Object.assign({},q,{t:'none',key:'a'}):q,T,w);
  if(q.t!=='h')return o;
  // replace the placeholder with a wooden boat
  o.m.clear();o.t='h';const c=(q.a+q.b)/2;
  const W=BOAT/2,hull=new THREE.Shape();hull.moveTo(-W-.45,.22);hull.quadraticCurveTo(-W,-.02,0,-.02);hull.quadraticCurveTo(W,-.02,W+.55,.3);hull.quadraticCurveTo(W+.1,-.6,W-.5,-.68);hull.lineTo(-W+.4,-.68);hull.quadraticCurveTo(-W-.15,-.5,-W-.45,.22);
  const G=new THREE.ExtrudeGeometry(hull,{depth:.1,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,curveSegments:24});
  for(const z of[.8,-.9])shine(G,'#8a5228',c,0,z,o.m,{map:TEX.wood,shininess:50});
  for(let i=0;i<5;i++)shine(box(BOAT+.1,.08,.31),i&1?'#b47a42':'#a06a36',c,-.05,-.66+i*.33,o.m,{map:TEX.wood});
  for(const d of[-1,1]){shine(box(.3,.12,1.6),'#6a4022',c+d*W*.75,.14,-.1,o.m).position.z=-.5;shine(box(.1,.55,1.7),'#70421f',c+d*(W+.02),-.33,0,o.m);
    const oar=new THREE.Group();oar.position.set(c+d*.7,.3,-.95);o.m.add(oar);shine(tube(.035,.035,1.9),'#d9b071',0,-.3,-.5,oar).rotation.x=1.0;shine(box(.24,.04,.55),'#d9b071',0,-.75,-1.25,oar).rotation.x=-.55}
  for(const z of[.86,-.96]){const rim=new THREE.CatmullRomCurve3([[-W-.47,.22],[-W+.3,.03],[0,0],[W-.2,.06],[W+.57,.31]].map(([x,y])=>new THREE.Vector3(c+x,y,z)));
    shine(new THREE.TubeGeometry(rim,30,.055,8),'#e0b060',0,0,0,o.m,{shininess:90});const red=shine(new THREE.TubeGeometry(rim,30,.045,8),'#b8321f',0,-.17,z>0?.06:-.04,o.m)}
  for(const d of[-1,1])shine(box(.34,.09,.7),'#c8323a',c+d*W*.75,.22,-.5,o.m);
  shine(tube(.025,.025,.7),'#4a2e18',c+W+.3,.55,-.85,o.m);lantern1(o.m,c+W+.3,.95,-.85,.7);
  return o};

// ---------- tasks. The host decides; the friend sends button presses ----------
const near=(p,x,r)=>Math.abs(p.x-x)<r&&p.y<1.5;
const aboard=p=>boat&&p.x>boat.a+boat.off-.25&&p.x<boat.b+boat.off+.25&&Math.abs(p.y)<.4;
function use(who){
  const p=who===me?P:F;
  const tree=TREES.findIndex(x=>near(p,x,1.5));
  if(tree>=0&&S1.apples<5){S1.shakes++;S1.tree=tree;S1.by=who;tone(160,.25,'triangle',.15,90)}
  else if(aboard(P)&&aboard(F)&&S1.row<1){
    if(S1.last===who)return;
    S1.last=who;S1.row=Math.min(1,S1.row+.125);tone(300,.3,'sine',.12,150)}
  else if(S1.bell<3&&BELLS.some(x=>near(p,x,1))){const i=BELLS.findIndex(x=>near(p,x,1)),n=SIZE[i];S1.rang[i]=performance.now();tone([988,740,494][n],1.4,'sine',.22);
    S1.bell=n===S1.bell?S1.bell+1:0}
  else if(!S1.full&&near(p,PUMP,1.2)){if(S1.pumper===who)return;S1.pumper=who;S1.water=Math.min(1,S1.water+.14);tone(180,.3,'triangle',.15,420);if(S1.water===1)S1.full=true}
  else if(!S1.egg[who]&&near(p,EGGS,.9)&&S1.eggs+S1.egg[0]+S1.egg[1]<2){S1.egg[who]=1;sfx('coin')}
  else POSTS.forEach((x,i)=>{if(near(p,x,.9)){S1.lit[i]=performance.now();tone(660,.4,'sine',.12,880)}})}
const oldAct=act;
act=function(){
  if(!mine())return oldAct();
  if(!playing||freeze>0)return;
  if(host())use(me);else send({t:'use'})};
$('a').onpointerdown=()=>act();
const oldConnect=connect;
connect=function(...a){oldConnect(...a);ws.addEventListener('message',e=>{const m=JSON.parse(e.data);
  if(!mine())return;
  if(m.t==='use'&&host())use(1-me);
  if(m.t==='st'&&!host())S1=m.s})};
let shaken=0;
function tasks(dt,t){
  if(host()&&playing){
    // one shakes, the apple drops from its branch, the other catches it or picks it up, then takes it to the basket
    if(S1.shakes<shaken)shaken=0;
    if(S1.shakes>shaken){shaken=S1.shakes;const now=performance.now(),free=[0,1,2,3].map(i=>S1.tree*4+(i+shaken)%4).find(i=>!(S1.picked[i]>now));
      if(free!==undefined){S1.picked[free]=now+9000;const[dx,y]=SPOTS[free%4];S1.fall.push({x:TREES[S1.tree]+dx,y,v:0,z:-1,by:S1.by,age:0})}}
    for(const a of S1.fall){a.v=Math.min(2.2,a.v+dt*3);a.y=Math.max(.14,a.y-a.v*dt);a.z=Math.min(.2,a.z+dt*1.5);a.age+=dt;
      [me?F:P,me?P:F].forEach((p,i)=>{if(a.y>0&&i!==a.by&&!S1.hold[i]&&a.y<1.7&&near(p,a.x,.65)){a.y=-9;S1.hold[i]=1;sfx('coin')}})}
    S1.fall=S1.fall.filter(a=>a.y>0&&a.age<6);
    [me?F:P,me?P:F].forEach((p,i)=>{if(S1.hold[i]&&near(p,BASKET,.8)){S1.hold[i]=0;S1.apples++;sfx('button')}});
    // ducklings follow a child who is close, and stay once they reach the pond
    S1.ducks.forEach((x,i)=>{if(x===DUCK_HOME)return;
      const p=[P,F].filter(p=>Math.abs(p.x-x)<2.6).sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0];
      if(p){const d=p.x-x-.7-i*.35;S1.ducks[i]=x+Math.max(-dt*3.6,Math.min(dt*3.6,d))}
      if(Math.abs(S1.ducks[i]-DUCK_HOME)<1){S1.ducks[i]=DUCK_HOME;sfx('button')}});
    if(!S1.full)S1.water=Math.max(0,S1.water-dt*(solo?.02:.07));
    [me?F:P,me?P:F].forEach((p,i)=>{if(S1.egg[i]&&near(p,NEST,.7)){S1.egg[i]=0;S1.eggs++;sfx('button')}});
    // festival: both lanterns lit within a few seconds of each other
    const now=performance.now(),win=solo?8000:2500;
    if(!S1.done&&S1.lit.every(v=>v&&now-v<win)){S1.done=true;finish(level+1)}
    if(now-sent1>100){sent1=now;send({t:'st',s:S1})}}
  const home=S1.ducks.filter(x=>x===DUCK_HOME).length;
  gates.forEach(g=>{const k=g.keys[0];g.open=k==='o'?S1.apples>=5:k==='q'?S1.ducks.every(x=>x===DUCK_HOME):k==='r'?S1.bell>=3:k==='s'?S1.full:S1.eggs>=2});
  if(boat){const goal=S1.row*SAIL,off=boat.off+Math.max(-dt*2,Math.min(dt*2,goal-boat.off));boat.d=off-boat.off;if(Math.abs(boat.d)>.5)boat.d=0;boat.off=off;boat.m.position.x=off}}
const coil=i=>(Date.now()/1000+i*1.4)%3,crow=()=>Date.now()/1000%8; // 4.8s calm, 1.5s warning, 1.7s angry
const oldHurts=hurts;
hurts=function(p){if(oldHurts(p))return true;if(!mine())return false;
  const moved=p.px!==undefined&&Math.hypot(p.x-p.px,p.y-p.py)>.008&&Math.hypot(p.x-p.px,p.y-p.py)<.8;p.px=p.x;p.py=p.y;
  if(moved&&crow()>6.75&&p.x>124.4&&p.x<136.5){p.px=undefined;return true}
  return SNAKES.some((x,i)=>(Math.abs(p.x-x)<.45&&p.y<.45)||(coil(i)>2.3&&p.x<x&&p.x>x-1.5&&p.y<.7))};
const oldMove=moveWorld;
moveWorld=function(dt,t){oldMove(dt,t);if(mine())gates.forEach(g=>{g.door.position.y=g.y;g.leaves.forEach((h,i)=>h.rotation.y=(i?-1:1)*g.k*1.7)});if(mine())tasks(dt,t)};
// a fall after crossing keeps the boat on the far side
const oldRestart=restart;
restart=function(...a){oldRestart(...a);if(mine())S1=Object.assign(JSON.parse(JSON.stringify(saved)),{shakes:S1.shakes,fall:[],picked:{},hold:[0,0],egg:[0,0],lit:[0,0],rang:[0,0,0],last:-1,pumper:-1});if(mine()&&boat){S1.row=LEVELS[level].checks[cpi].x>DOCK?1:0;S1.last=-1}};
const next0=next;
next=function(n){
  if(n!==1||!mine())return next0(n);
  playing=false;S1.done=true;cine=performance.now();
  [0,1,2,3,4].forEach(i=>tone([523,659,784,880,1047][i],1.2,'sine',.1,0,i*.5));
  pending=()=>{pending=null;clearTimeout(timer);next0(n)};timer=setTimeout(()=>pending&&pending(),8000)};
const dusk=canvasTex(256,(g,s)=>{const q=g.createLinearGradient(0,0,0,s);q.addColorStop(0,'#141a4a');q.addColorStop(.6,'#8a4a7a');q.addColorStop(1,'#ffb070');g.fillStyle=q;g.fillRect(0,0,s,s)});
const render=gl.render.bind(gl);
gl.render=(s,c)=>{
  if(s===scene&&mine()&&things){const t=performance.now()/1000,k=cine?(performance.now()-cine)/1000:0;
    things.apples.forEach((m,i)=>{const a=S1.fall[i];m.position.set(a?a.x:0,a?a.y:-9,a?a.z:0)});
    things.tree.forEach((m,i)=>m.visible=!(S1.picked[i]>performance.now()));things.basket.forEach((m,i)=>m.visible=i<S1.apples);
    things.held.forEach((m,i)=>{const p=i===me?P:F;m.position.set(p.x+.32,S1.hold[i]?p.y+.85:-9,.45)});
    flies.forEach((b,i)=>b.fly.wings.forEach((w,n)=>w.rotation.x=(n&1?1:-1)*Math.sin(t*38+i+(n>>1))*.45));
    things.ducks.forEach((d,i)=>{const x=S1.ducks[i],moved=x-d.position.x;d.rotation.x=Math.abs(moved)>.001?Math.sin(t*11+i)*.14:0;d.position.x=x;d.position.y=x===DUCK_HOME?.02:Math.abs(Math.sin(t*9+i))*(Math.abs(moved)>.001?.08:0);d.position.z=x===DUCK_HOME?-1.8+i*.45:.7;if(Math.abs(moved)>.001)d.rotation.y=moved>0?0:Math.PI});
    const now=performance.now();flies.forEach((b,i)=>{if(i>2)b.visible=false});leaves.forEach((l,i)=>{if(i>5)l.visible=false});
    things.bells.forEach((g,i)=>{const q=(now-S1.rang[i])/1000;g.rotation.z=q<2?Math.sin(q*11)*.4*(1-q/2):0});
    things.buds.forEach((h,i)=>h.scale.setScalar(S1.bell>i?1.15:.45));
    things.water.position.y=.2+S1.water*.3;things.handle.rotation.z=S1.pumper===1?.4:-.3;
    things.cows.forEach((c,i)=>{const h=c.home,d=Math.min(.05,t-(c.t||t));c.t=t;let x=c.position.x,z=c.position.z,head,face;
      if(i===1){c.k=S1.full?Math.min(1,c.k+d*.3):0;x=h.x+(PUMP+1.4-h.x)*c.k;z=h.z+(-2.3-h.z)*c.k;face=c.k===1?-Math.PI/2:c.k?Math.atan2(-.7,PUMP+1.4-h.x):Math.PI;head=c.k===1?-1.2+Math.sin(t*5)*.06:-.15}
      else{const graze=Math.sin(c.tau*.0+t*.35+i*2)>0;if(!graze){c.tau+=d;x=h.x+Math.sin(c.tau*.35)*1.6}face=Math.cos(c.tau*.35)>0?0:Math.PI;head=graze?-1+Math.sin(t*4+i)*.07:-.1}
      const step=Math.hypot(x-c.position.x,z-c.position.z),moving=step>.0005&&step<.2;c.position.set(x,0,z);
      c.amp+=((moving?1:0)-c.amp)*Math.min(1,d*5);if(moving)c.phase+=step*5;
      c.rotation.y+=Math.atan2(Math.sin(face-c.rotation.y),Math.cos(face-c.rotation.y))*Math.min(1,d*3);
      const p=c.phase,a=c.amp;c.legs.forEach((l,n)=>{const o=p+[0,3.14,4.71,1.57][n];l.rotation.z=Math.sin(o)*.32*a;c.knees[n].rotation.z=-Math.max(0,Math.cos(o))*.6*a});
      c.body.position.y=Math.abs(Math.sin(p))*.05*a+Math.sin(t*1.8+i)*.008;c.body.rotation.x=Math.sin(p)*.045*a;
      c.neck.rotation.z+=(head+Math.sin(p*2)*.09*a-c.neck.rotation.z)*Math.min(1,d*4);c.tail.rotation.x=Math.sin(t*2.6+i)*.4+Math.sin(p)*.2*a});
    if(things.cows[1].k===1)things.water.position.y=.44+Math.sin(t*7)*.012;
    const q=crow(),mad=q>6.3,warn=q>4.8,R=things.rooster;
    R.neck.rotation.z=mad?-.35+Math.sin(t*30)*.12:warn?.3:-1.3-Math.sin(t*12)*.15;
    R.scale.setScalar(mad?2.8:warn?2.5:2.2);R.position.y=mad?Math.abs(Math.sin(t*14))*.3:0;
    R.wings.forEach((w,i)=>w.rotation.x=(i?1:-1)*(mad?.9+Math.sin(t*28)*.6:warn?.35:0));
    R.traverse(m=>{if(m.material&&m.material.emissive)m.material.emissive.set(mad?'#8a0800':warn?'#4a2600':'#000')});
    things.alarm.visible=warn;things.alarm.children.forEach(m=>{m.material.color.set(mad?'#e81010':'#ffc400');m.material.emissive.set(mad?'#900':'#850')});things.alarm.scale.setScalar(1+Math.sin(t*(mad?16:7))*.15);
    const state=mad?2:warn?1:0;if(state>things.state&&P.x>123&&P.x<137.4){const v=state===2?.13:.07;
      (state===2?[0,.13,.26,.4]:[0,.16]).forEach((at,i)=>tone(i===3?820:560+i*40,i===3?.3:.07,'sawtooth',v,i===3?430:330,at))}things.state=state;
    water.uniforms.uT.value=t%1000;
    things.hens.forEach((g,i)=>g.neck.rotation.z=Math.sin(t*1.7+i*2)>0?-1.2-Math.sin(t*11)*.2:.1);
    things.snakes.forEach((g,i)=>{const c=coil(i),out=c>2.3?Math.min(1,(c-2.3)*6):0,up=c>1.6&&!out?.2:0;g.head.position.set(-out*1.3+up*.4,.65+up-out*.3,0);
      g.neck.forEach((m,n)=>{const k=(n+1)/10;m.position.set(g.head.position.x*k*k+Math.sin(k*6+t*3)*.04,.2+(g.head.position.y-.2)*k,0)});g.tongue.visible=Math.sin(t*14)>0});
    things.clutch.forEach((m,i)=>m.visible=i<2-S1.eggs-S1.egg[0]-S1.egg[1]);things.laid.forEach((m,i)=>m.visible=i<S1.eggs);
    things.carry.forEach((m,i)=>{const p=i===me?P:F;m.position.set(p.x+.32,S1.egg[i]?p.y+.85:-9,.45)});
    things.sun.position.set(camX+13,11,-60);disc.visible=false;
    things.birds.forEach((b,i)=>{const x=((t*(1.6+i*.07)+i*2.3)%34)-17;b.position.set(camX+x,3.6+(i%3)*.55+Math.sin(t+i)*.3,-6-(i%4));b.wings.forEach((w,n)=>w.rotation.x=(n?1:-1)*Math.sin(t*9+i)*.6)});
    field.map.offset.set(t*.012,Math.sin(t*.4)*.02);
    things.posts.forEach((l,i)=>l.material.emissive.set(cine||performance.now()-S1.lit[i]<(solo?8000:2500)?'#ff6a10':'#000'));
    things.sky.forEach((l,i)=>l.position.y=cine?Math.max(-2,(k-hash(i+.7)*3)*2.2)+Math.sin(t+i)*.2:-20);
    if(cine){scene.background=dusk;sun.intensity=Math.max(.35,.85-k*.1);c.position.set(camX,c.position.y,c.position.z+Math.min(k,4));c.lookAt(camX,1+Math.min(k,5),0)}
    else c.position.y+=1.2,c.lookAt(camX,camY+1.9,0)}
  render(s,c)};
dusk.dispose=()=>{};
art[0]=(()=>{const c=document.createElement('canvas'),W=c.width=480,H=c.height=300,g=c.getContext('2d');let n=4242;const R=()=>(n=(n*16807)%2147483647)/2147483647;
  const grad=(y0,y1,a,b)=>{const q=g.createLinearGradient(0,y0,0,y1);q.addColorStop(0,a);q.addColorStop(1,b);return q};
  const dot=(x,y,r,col,a=1)=>{g.globalAlpha=a;g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.globalAlpha=1};
  const glow=(x,y,r,col)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,col);q.addColorStop(1,'#0000');g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)};
  const poly=(col,...p)=>{g.fillStyle=col;g.beginPath();p.forEach(v=>g.lineTo(...v));g.fill()};
  g.fillStyle=grad(0,210,'#2f5c9e','#ffd59a');g.fillRect(0,0,W,H);glow(120,92,150,'#fff0b8ee');dot(120,92,17,'#fff8dc');
  for(let k=0;k<60;k++)dot((k%5)*110+R()*80,20+(k%3)*22+R()*16,7+R()*18,'#fff',.08);
  const ridge=(base,amp,col)=>{let y=base;g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=6){y+=(R()-.5)*amp+(base-y)*.08;g.lineTo(x,y)}g.lineTo(W,H);g.fillStyle=grad(base-amp,H,col,'#24452c');g.fill()};
  ridge(122,34,'#8b92b0');g.fillStyle=grad(100,200,'#0000','#ffd59a88');g.fillRect(0,90,W,110);ridge(158,22,'#5f8266');
  const pine=(x,y,h,col)=>{for(let k=0;k<5;k++){const t=y-h+k*h*.17,w=h*(.08+k*.05);poly(col,[x,t],[x+w,t+h*.3],[x-w,t+h*.3])}};
  for(let k=0;k<70;k++)pine(R()*W,184+R()*16,16+R()*24,'#284a33');
  g.fillStyle=grad(195,220,'#6f9a3c','#3d6228');g.fillRect(0,194,W,24);
  for(const[x,s]of[[210,.8],[275,1.1],[352,.9]]){const y=208,w=46*s,h=30*s;poly('#e9d9b8',[x,y],[x,y-h],[x+w,y-h],[x+w,y]);poly('#9a3f2a',[x-7,y-h],[x+w/2,y-h-26*s],[x+w+7,y-h]);
    for(const d of[.18,.62]){glow(x+w*d+5,y-h*.55,15,'#ffc85acc');g.fillStyle='#ffe29a';g.fillRect(x+w*d,y-h*.75,9*s,11*s)}}
  for(const x of[150,182,420]){poly('#5a3c28',[x-4,212],[x-2,180],[x+2,180],[x+4,212]);for(let i=0;i<170;i++){const a=R()*6.28,r=Math.sqrt(R());dot(x+Math.cos(a)*r*22,176+Math.sin(a)*r*18,2+R()*2,Math.sin(a)<-.2?'#8ab83c':'#3c6e26')}for(let i=0;i<6;i++)dot(x-15+R()*30,166+R()*22,2.6,'#d4261c')}
  g.fillStyle=grad(214,H,'#d9b98c','#0f2c3c');g.fillRect(0,214,W,86);
  for(let k=0;k<340;k++){const p=R(),y=217+p*p*80,w=6+p*34,x=R()*W;g.fillStyle=k%3?'#c4e4f0':'#06182a';g.globalAlpha=.15+R()*.3;g.fillRect(x,y,w,1+p*1.5)}
  for(let k=0;k<70;k++){g.fillStyle='#ffe0a8';g.globalAlpha=.3+R()*.5;g.fillRect(105+(R()-.5)*(20+k),217+k,4+R()*16,1.4)}g.globalAlpha=1;
  poly('#5d3a20',[262,252],[352,250],[336,268],[280,268]);poly('#b07a42',[262,252],[352,250],[348,255],[267,256]);
  for(let k=0;k<13;k++){const x=40+R()*400,y=30+R()*95,r=3+R()*4;glow(x,y,r*4,'#ffab3c99');poly('#ffc460',[x-r,y-r],[x+r,y-r],[x+r*.7,y+r],[x-r*.7,y+r])}
  for(const x of[12,40,446,472])pine(x,H-4-R()*24,120+R()*50,'#132a1c');
  const v=g.createRadialGradient(240,150,120,240,150,320);v.addColorStop(0,'#0000');v.addColorStop(1,'#0009');g.fillStyle=v;g.fillRect(0,0,W,H);
  return c.toDataURL('image/jpeg',.9)})();
build(0);cards();
})();
