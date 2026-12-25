const $=id=>document.getElementById(id);
const LEVELS = window.TwinTrekLevels;

const KEYCOL={a:'#ffc21a',b:'#ff5c8a',c:'#39b8ff',d:'#b47cff',e:'#ff8a3a',f:'#38d6a0',g:'#ffc21a',h:'#39b8ff',i:'#ff5c8a',j:'#b47cff',k:'#ff8a3a',m:'#38d6a0',n:'#ff5c8a'};
const THEMES={
 day:{top:'#3f8fd8',low:'#d9efff',fog:'#c4e0ee',sun:'#fff1cc',power:.85,hemi:.68,under:'#4a6b32',hill:'#6e93a8',near:'#5f8f62',water:'#1c86c4',deep:'#0d4a70',leaf:['#3f8a2c','#57a234','#72b540'],grass:'#63ad2b'},
 dusk:{top:'#4d4486',low:'#ffc58a',fog:'#dba98e',sun:'#ffbe78',power:.95,hemi:.6,under:'#5a3a2a',hill:'#8a5f7a',near:'#6d5548',water:'#3a6f8f',deep:'#173a50',leaf:['#356b2c','#5a8a2e','#8a8f2c'],grass:'#7fa02e'},
 night:{top:'#040a1f',low:'#2d4676',fog:'#22345a',sun:'#b4c8ff',power:.62,hemi:.62,under:'#27324a',hill:'#1c2c50',near:'#1d3a40',water:'#14466e',deep:'#08203a',leaf:['#1f5a40','#2a6d46','#36804a'],grass:'#3d8a4a'}};
const scene=new THREE.Scene();scene.fog=new THREE.Fog('#c4e0ee',22,95);
const cam=new THREE.PerspectiveCamera(50,innerWidth/innerHeight,.1,220);
const LOW=matchMedia('(pointer:coarse)').matches||(navigator.hardwareConcurrency||8)<=4;
let ratio=Math.min(devicePixelRatio,2),spent=0,frames=0;const SHARP=Math.min(devicePixelRatio,1.25);
const gl=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});gl.setPixelRatio(ratio);gl.setSize(innerWidth,innerHeight);gl.shadowMap.enabled=!LOW;document.body.prepend(gl.domElement);
const sun=new THREE.DirectionalLight('#fff3d0',.8);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-18,right:18,top:16,bottom:-16});
const hemi=new THREE.HemisphereLight('#fff','#3f6b2f',.7);scene.add(hemi,sun,sun.target);
gl.shadowMap.type=THREE.PCFShadowMap;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;
const wind={value:0};
const disc=new THREE.Mesh(new THREE.SphereGeometry(2.2,24,16),new THREE.MeshBasicMaterial({color:'#fff2b0',fog:false}));scene.add(disc);
function mesh(g,c,x,y,z,parent){const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:c}));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;parent.add(m);return m}
const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d),ball=r=>new THREE.SphereGeometry(r,14,10),tube=(a,b,h)=>new THREE.CylinderGeometry(a,b,h,14),rock=r=>new THREE.DodecahedronGeometry(r);
const clouds=Array.from({length:7},()=>{const c=new THREE.Group();[[0,0,1.4],[1.4,-.2,1.05],[-1.4,-.3,.95],[.6,.5,.9],[-.7,.3,.8]].forEach(([x,y,r])=>{const m=mesh(ball(r),'#fff',x,y,0,c);m.castShadow=m.receiveShadow=false;m.material.emissive.set('#555');m.scale.y=.7});scene.add(c);return TwinTrekCharacter.weld(c)});
// flat shapes cut out of a painted picture, for leaves and wings
function cutout(w,h,tex,parent){const m=mesh(new THREE.PlaneGeometry(w,h),'#fff',0,0,0,parent);Object.assign(m.material,{map:tex,alphaTest:.5,side:THREE.DoubleSide});m.material.emissive.set('#222');m.castShadow=m.receiveShadow=false;return m}
const leafArt=[['#a6d13f','#3f6f1c'],['#ffc23a','#b4510f'],['#cf7a30','#63300f']].map(([a,b])=>canvasTex(128,g=>{const q=g.createLinearGradient(20,0,108,128);q.addColorStop(0,a);q.addColorStop(1,b);g.fillStyle=q;
  g.beginPath();g.moveTo(64,4);g.bezierCurveTo(120,34,112,94,64,112);g.bezierCurveTo(16,94,8,34,64,4);g.fill();
  g.strokeStyle='#54420f';g.lineWidth=3;g.beginPath();g.moveTo(64,127);g.lineTo(64,14);for(let y=34;y<94;y+=18){g.moveTo(64,y+14);g.quadraticCurveTo(80,y+6,95,y-6);g.moveTo(64,y+14);g.quadraticCurveTo(48,y+6,33,y-6)}g.stroke()}));
const leaves=Array.from({length:32},(_,i)=>cutout(.22,.3,leafArt[i%3],scene));
let sway=[];

// ---------- painted textures (drawn here, so there are no image files) ----------
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
function canvasTex(size,draw){const c=document.createElement('canvas');c.width=c.height=size;draw(c.getContext('2d'),size);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=gl.capabilities.getMaxAnisotropy();return t}
function speckle(g,s,base,cols,n,w,h){g.fillStyle=base;g.fillRect(0,0,s,s);for(let i=0;i<n;i++){g.fillStyle=cols[i%cols.length];g.globalAlpha=.15+rnd()*.5;const x=rnd()*s,y=rnd()*s;for(const dx of[0,-s])for(const dy of[0,-s])g.fillRect(x+dx,y+dy,1+rnd()*w,1+rnd()*h)}g.globalAlpha=1}
const TEX={
 dirt:canvasTex(256,(g,s)=>{speckle(g,s,'#d9c2a0',['#8a6b48','#f3e2c4','#6d5234','#b59a76'],2600,7,4);for(let y=20;y<s;y+=34+rnd()*26){g.strokeStyle='#7a5c3c';g.globalAlpha=.4;g.lineWidth=2+rnd()*3;g.beginPath();g.moveTo(0,y);for(let x=32;x<=s;x+=32)g.lineTo(x,x===s?y:y+rnd()*14-7);g.stroke()}g.globalAlpha=1}),
 grass:canvasTex(128,(g,s)=>speckle(g,s,'#d8d8c8',['#8a9a70','#ffffff','#667a50','#c9c9a0'],1800,2,6)),
 stone:canvasTex(256,(g,s)=>{speckle(g,s,'#d2d2cf',['#8d8d88','#f4f4ee','#6f706c','#b0ada4'],2800,6,5);g.strokeStyle='#5e5e58';g.globalAlpha=.45;g.lineWidth=1.5;for(let i=0;i<26;i++){let x=rnd()*s,y=rnd()*s;g.beginPath();g.moveTo(x,y);for(let j=0;j<4;j++){x+=rnd()*30-12;y+=rnd()*30-12;g.lineTo(x,y)}g.stroke()}g.globalAlpha=1}),
 wood:canvasTex(256,(g,s)=>{speckle(g,s,'#dcc09a',['#a37a4c','#f2ddb8','#85603a'],700,40,1.5);for(let i=0;i<48;i++){const y=rnd()*s;g.strokeStyle='#6e4a28';g.globalAlpha=.2+rnd()*.3;g.lineWidth=1+rnd()*2;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(s*.3,y+rnd()*9-4,s*.6,y+rnd()*9-4,s,y);g.stroke()}g.globalAlpha=1}),
 bark:canvasTex(128,(g,s)=>{speckle(g,s,'#c9b29a',['#6a513c','#e6d6c0','#4c3726'],1500,4,14)}),
 leaf:canvasTex(128,(g,s)=>{g.fillStyle='#b9c4ac';g.fillRect(0,0,s,s);for(let i=0;i<520;i++){const x=rnd()*s,y=rnd()*s;g.save();g.translate(x,y);g.rotate(rnd()*7);g.fillStyle=['#ffffff','#7d8c68','#e3efd0','#5f7050'][i%4];g.globalAlpha=.5+rnd()*.5;g.beginPath();g.ellipse(0,0,5,2.2,0,0,7);g.fill();g.restore()}g.globalAlpha=1})};
const MATS={};
function mat(color,tex,glow){const id=color+(tex||'')+(glow||'');if(!MATS[id]){const m=new THREE.MeshLambertMaterial({color,map:tex?TEX[tex]:null});if(glow)m.emissive.set(glow);m.userData.size=tex?({dirt:2.6,stone:2,wood:1.7,bark:1.3,leaf:1.1,grass:1.4})[tex]:1;MATS[id]=m}return MATS[id]}

// tree leaves: painted sprigs of veined leaves (or pine needles), each swinging on its own twig
let foliage=[];
function sprigTex(pine){const t=canvasTex(256,g=>{let n=pine?5:11;const R=()=>(n=(n*16807)%2147483647)/2147483647;
  g.lineCap='round';g.strokeStyle='#6b5436';g.lineWidth=5;g.beginPath();g.moveTo(128,254);g.quadraticCurveTo(118,160,129,84);g.stroke();
  if(pine){g.beginPath();g.moveTo(129,86);g.lineTo(128,30);g.stroke();
    for(let i=0;i<460;i++){const p=R(),x=125+(R()-.5)*7,y=244-p*212,d=i&1?1:-1,len=(1-p*.55)*(48+R()*44);g.strokeStyle=['#efffdc','#b9d6a4','#8aab7e','#d2eab8'][i%4];g.lineWidth=1.6+R()*1.4;
      g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+d*len*.6,y-len*.15,x+d*len,y-len*(.3+R()*.4));g.stroke()}return}
  const leaf=(x,y,a,len)=>{const w=len*(.29+R()*.08),[lo,hi]=[['#9dbd78','#e4f7bc'],['#bcd692','#fbffda'],['#86a768','#cfe6a2']][R()*3|0];
    g.save();g.translate(x,y);g.rotate(a);g.strokeStyle='#8a8a50';g.lineWidth=3;g.beginPath();g.moveTo(0,0);g.lineTo(0,-10);g.stroke();g.translate(0,-9);
    const q=g.createLinearGradient(-w,0,w,-len);q.addColorStop(0,lo);q.addColorStop(1,hi);g.fillStyle=q;
    const half=(k,d)=>{const t=k/14;return[d*(w*Math.pow(Math.sin(Math.PI*t),.8)*(1.15-t*.4)+(k%2&&k<14?1.6:0)),-len*t]};
    g.beginPath();g.moveTo(0,0);for(let k=1;k<=14;k++)g.lineTo(...half(k,1));for(let k=13;k>0;k--)g.lineTo(...half(k,-1));g.fill();
    g.fillStyle='rgba(20,50,10,.17)';g.beginPath();g.moveTo(0,0);for(let k=1;k<=14;k++)g.lineTo(...half(k,1));g.fill();
    g.strokeStyle='#f6ffd0';g.lineWidth=2;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(2,-len*.5,0,-len*.95);g.stroke();
    g.lineWidth=1;g.globalAlpha=.75;for(let k=1;k<5;k++)for(const d of[-1,1]){g.beginPath();g.moveTo(0,-len*k*.17);g.quadraticCurveTo(d*w*.4,-len*(k*.17+.04),d*w*.75,-len*(k*.17+.15));g.stroke()}
    g.restore()};
  for(let i=0;i<10;i++){const p=i/9,d=i&1?1:-1;leaf(123+p*6,232-p*138,d*(.65+R()*.65),52+R()*20)}
  leaf(129,86,(R()-.5)*.4,72)});
  t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;return t}
const leafShape=(()=>{const q=new THREE.PlaneGeometry(.55,.62,2,3).translate(0,.31,0),p=q.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setZ(i,-.7*x*x-.3*y*y+.1*y)}q.computeVertexNormals();return q})();  // slightly curled, not flat
const leafMats=[false,true].map(pine=>{const m=new THREE.MeshLambertMaterial({map:sprigTex(pine),alphaTest:.42,side:THREE.DoubleSide});m.alphaToCoverage=true;m.emissive.set('#0e1806');
  m.onBeforeCompile=sh=>{sh.uniforms.uT=wind;sh.vertexShader='uniform float uT;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
float ph=instanceMatrix[3][0]*2.7+instanceMatrix[3][1]*4.1+instanceMatrix[3][2]*1.3;
float a=sin(uT*1.6+ph)*.12+sin(uT*.7+ph*.5)*.07,b=sin(uT*1.2+ph*1.3)*.22;
transformed.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*transformed.xy;
transformed.z+=transformed.x*sin(b)+sin(uT*3.2+ph+position.x*13.+position.y*9.)*.035*position.y;transformed.x*=cos(b);`)};return m});
const hash=k=>{const v=Math.sin(k)*43758.5453;return v-Math.floor(v)};  // own random numbers, so other scenery does not move
const deep=c=>'#'+new THREE.Color(c).multiplyScalar(.72).getHexString();  // shaded inside of a crown
function crown(x,y,z,r,color,count){for(let i=0;i<count*(LOW?.7:1);i++){const k=x*12.9898+y*78.233+i*37.719,u=hash(k)*6.283,v=.1+hash(k+1)*.9,w=Math.sqrt(1-v*v),d=Math.max(0,w*r*1.05-.28);
  foliage.push({x:x+Math.cos(u)*d,y:y+Math.sin(u)*d*.8,z:z+v*r*1.02,roll:u-1.571+hash(k+4)*1.2-.6,lit:1.22+.3*Math.sin(u),color,kind:0,k})}}
function tier(x,y,z,r,h,color,count){for(let i=0;i<count*(LOW?.7:1);i++){const k=x*12.9898+y*78.233+i*37.719,u=hash(k)*3.1416,up=hash(k+1)*hash(k+7),d=r*(1-up)*.9;
  foliage.push({x:x+Math.cos(u)*d,y:y+h*(up-.32),z:z+Math.sin(u)*d+.05,roll:3.1416+Math.cos(u)+hash(k+4)*.5-.25,lit:1.05+.4*up,color,kind:1,k})}}
function sprout(world){const parts={},o=new THREE.Object3D(),c=new THREE.Color();
  for(const f of foliage){const key=f.kind+':'+Math.floor(f.x/20);(parts[key]||(parts[key]=[])).push(f)}
  for(const list of Object.values(parts)){const im=new THREE.InstancedMesh(leafShape.clone(),leafMats[list[0].kind],list.length),area=new THREE.Box3();
    list.forEach((f,i)=>{o.position.set(f.x,f.y,f.z);o.rotation.set(hash(f.k+2)*.7-.35,hash(f.k+3)*1.2-.6,f.roll);o.scale.setScalar(.75+hash(f.k+5)*.5);o.updateMatrix();
      im.setMatrixAt(i,o.matrix);im.setColorAt(i,c.set(f.color).multiplyScalar(f.lit*(.88+hash(f.k+6)*.3)));area.expandByPoint(o.position)});
    im.geometry.boundingSphere=area.getBoundingSphere(new THREE.Sphere());im.geometry.boundingSphere.radius+=1;world.add(im)}
  foliage=[];setTimeout(()=>gl.compile(scene,cam),0)}  // prepare shaders now, not in the middle of play

// ---------- still scenery is welded into 20-unit slices, so long levels stay fast ----------
let slices={};
const V=new THREE.Vector3(),N=new THREE.Vector3(),Q=new THREE.Quaternion(),E=new THREE.Euler(),M=new THREE.Matrix4(),NM=new THREE.Matrix3();
function put(geo,material,x,y,z,o={}){
  const g=geo.index?geo.toNonIndexed():geo,p=g.attributes.position,n=g.attributes.normal;
  E.set(o.rx||0,o.ry||0,o.rz||0);M.compose(V.set(x,y,z),Q.setFromEuler(E),N.set(o.sx||1,o.sy||1,o.sz||1));NM.getNormalMatrix(M);
  const id=material.uuid+':'+Math.floor(x/20)+':'+(z<-12?1:0),s=slices[id]||(slices[id]={material,far:z<-12,p:[],n:[],u:[]}),size=material.userData.size;
  for(let i=0;i<p.count;i++){V.fromBufferAttribute(p,i).applyMatrix4(M);N.fromBufferAttribute(n,i).applyMatrix3(NM).normalize();
    s.p.push(V.x,V.y,V.z);s.n.push(N.x,N.y,N.z);
    const ax=Math.abs(N.x),ay=Math.abs(N.y),az=Math.abs(N.z);
    if(ay>=ax&&ay>=az)s.u.push(V.x/size,V.z/size);else if(az>=ax)s.u.push(V.x/size,V.y/size);else s.u.push(V.z/size,V.y/size)}}
function weld(w){for(const s of Object.values(slices)){const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(s.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(s.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(s.u,2));
  const m=new THREE.Mesh(g,s.material);m.castShadow=m.receiveShadow=!s.far;w.add(m)}slices={}}
// an uneven, natural looking lump
function lump(r,detail,rough,k=1){const g=new THREE.IcosahedronGeometry(r,detail),p=g.attributes.position;
  for(let i=0;i<p.count;i++){V.fromBufferAttribute(p,i);const h=Math.sin(V.x*91.7/r+k)*Math.sin(V.y*77.3/r+k*2)*Math.sin(V.z*63.1/r+k*3);V.multiplyScalar(1+h*rough);p.setXYZ(i,V.x,V.y,V.z)}
  g.computeVertexNormals();return g}
const GEO={};const geo=(id,make)=>GEO[id]||(GEO[id]=make());

// ---------- nature, sized against the children (about 1.35 units tall) ----------
function grass(a,b,top,w,color){const n=Math.round((b-a)*26),g=geo('blade',()=>new THREE.ConeGeometry(.028,.24,3).translate(0,.12,0));
  const m=new THREE.MeshLambertMaterial({color});
  m.onBeforeCompile=sh=>{sh.uniforms.uT=wind;sh.vertexShader='uniform float uT;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.x+=sin(uT*2.2+instanceMatrix[3][0]*1.7+instanceMatrix[3][2])*position.y*.45;')};
  const im=new THREE.InstancedMesh(g.clone(),m,n),o=new THREE.Object3D(),c=new THREE.Color();
  im.geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3((a+b)/2,top,0),(b-a)/2+3);
  for(let i=0;i<n;i++){o.position.set(a+rnd()*(b-a),top,rnd()*3.9-1.95);o.scale.setScalar(.5+rnd()*.9);o.rotation.set(rnd()*.3-.15,rnd()*3,rnd()*.3-.15);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,c.setScalar(.75+rnd()*.45))}
  im.frustumCulled=true;im.receiveShadow=true;w.add(im)}
function broadleaf(x,y,z,s,T,w){
  put(geo('trunk',()=>new THREE.CylinderGeometry(.16,.3,3.2,9)),mat('#7a5a42','bark'),x,y+1.6*s,z,{sx:s,sy:s,sz:s});
  for(let i=0;i<4;i++){const a=i*1.7+x;put(geo('root',()=>new THREE.ConeGeometry(.14,.8,6)),mat('#7a5a42','bark'),x+Math.cos(a)*.3*s,y+.08,z+Math.sin(a)*.3*s,{rz:-Math.asin(Math.cos(a)*.98),rx:Math.atan2(Math.sin(a)*.98,-.18),sx:s,sy:s,sz:s})}
  [-1,1].forEach(d=>put(geo('limb',()=>new THREE.CylinderGeometry(.05,.11,1.5,7)),mat('#7a5a42','bark'),x+d*.45*s,y+3*s,z,{rz:-d*.75,sx:s,sy:s,sz:s}));
  [[0,4.5,1.15],[-1.05,3.8,.85],[1.1,3.9,.9],[-.55,4.55,.8],[.65,5,.75],[0,3.6,.85],[.2,4.1,1]].forEach(([a,b,r],i)=>
    {put(geo('crown'+(i%3),()=>lump(1,2,.22,i%3+1)),mat(deep(T.leaf[i%3]),'leaf'),x+a*s,y+b*s,z+((i%3)-1)*.45*s,{sx:r*s*.74,sy:r*s*.6,sz:r*s*.74,ry:i});crown(x+a*s,y+b*s,z+((i%3)-1)*.45*s,r*s,T.leaf[i%3],40)})}
function pine(x,y,z,s,T,w){
  put(geo('pstem',()=>new THREE.CylinderGeometry(.1,.2,1.6,8)),mat('#6a4a35','bark'),x,y+.8*s,z,{sx:s,sy:s,sz:s});
  for(let i=0;i<5;i++)tier(x,y+(1.6+i*.72)*s,z,(1.25-i*.2)*s,1.3*s,T.leaf[i%2],34);
  for(let i=0;i<5;i++)put(geo('tier',()=>{const g=new THREE.ConeGeometry(1,1.3,11,2),p=g.attributes.position;for(let j=0;j<p.count;j++)if(p.getY(j)<-.6){const k=Math.sin(Math.atan2(p.getZ(j),p.getX(j))*11);p.setY(j,-.65+k*.14);p.setX(j,p.getX(j)*(1+k*.13));p.setZ(j,p.getZ(j)*(1+k*.13))}g.computeVertexNormals();return g}),mat(deep(T.leaf[i%2]),'leaf'),x,y+(1.6+i*.72)*s,z,{sx:(1.25-i*.2)*s*.78,sy:s*.9,sz:(1.25-i*.2)*s*.78,ry:i*.7})}
function fern(x,y,z,T){for(let i=0;i<7;i++){const a=i*.9+x;put(geo('frond',()=>new THREE.ConeGeometry(.07,.62,4).translate(0,.31,0)),mat(T.leaf[2]),x,y,z,{rz:Math.cos(a)*.9,rx:Math.sin(a)*.9,sz:.3})}}
function stoneAt(x,y,z,r,k){put(geo('rock'+(k%4),()=>lump(1,1,.28,k%4+2)),mat('#9aa39c','stone'),x,y,z,{sx:r,sy:r*.68,sz:r*.85,ry:x});
  put(geo('moss',()=>lump(1,1,.2,9)),mat('#5f9038','grass'),x,y+r*.5,z,{sx:r*.66,sy:r*.22,sz:r*.55})}
function flower(x,y,z,c){put(geo('stem',()=>new THREE.CylinderGeometry(.01,.012,.22,4)),mat('#3f7a1f'),x,y+.11,z);
  for(let i=0;i<5;i++)put(geo('petal',()=>new THREE.SphereGeometry(.035,6,4)),mat(c),x+Math.cos(i*1.256)*.04,y+.23,z+Math.sin(i*1.256)*.04,{sy:.4});
  put(geo('pollen',()=>new THREE.SphereGeometry(.022,6,4)),mat('#ffcf2a'),x,y+.245,z)}
// one stretch of solid land: layered cliff, turf lip, buried rocks and plants
function land(a,b,top,T,w){const wide=b-a,c=(a+b)/2,depth=7;
  put(new THREE.BoxGeometry(wide,depth,4),mat('#a58460','dirt'),c,top-depth/2-.2,0);
  put(new THREE.BoxGeometry(wide,.24,4.12),mat(T.grass,'grass'),c,top-.12,0);
  put(new THREE.BoxGeometry(wide,.2,4.02),mat('#6e4c30','dirt'),c,top-.32,0);
  for(let x=a+.25;x<b-.15;x+=.34)put(geo('lip',()=>lump(.2,0,.3,5)),mat(T.grass,'grass'),x,top-.17-rnd()*.06,2.02,{sy:.55+rnd()*.5,sz:.55,ry:rnd()*6});
  for(let x=a+.7;x<b-.5;x+=1.4+rnd())put(geo('cliff'+((x*3|0)&1),()=>lump(1,0,.3,(x*3|0)&1)),mat('#8b8579','stone'),x,top-1-rnd()*3.2,1.86,{sx:.25+rnd()*.3,sy:.2+rnd()*.25,sz:.3,rz:rnd()*3});
  for(const e of[a+.12,b-.12])for(let y=top-1.1;y>top-6;y-=1.15)put(geo('edge',()=>lump(.55,0,.35,3)),mat('#8b8579','stone'),e,y,1.2+rnd()*.5,{sx:.5,ry:y*3});
  for(let x=a+1.5;x<b;x+=2.9){const k=(x*7|0)%3;put(geo('hang',()=>new THREE.CylinderGeometry(.012,.03,1.3,4)),mat('#5a4028'),x,top-.9,2.03,{rz:rnd()*.5-.25});
    if(k===0)fern(x+.4,top,-1.55,T)}
  grass(a,b,top,w,T.grass);
  for(let x=a+.6;x<b-.3;x+=.9+rnd()){const k=rnd(),z=rnd()<.25?1.55+rnd()*.3:-1.2-rnd()*.6;
    if(k<.34)flower(x,top,z,['#ffffff','#ffd93a','#ff7aa8','#8fb6ff'][(x*5|0)&3]);
    else if(k<.5)stoneAt(x,top+.05,z,.1+rnd()*.14,x*3|0);
    else if(k<.62){put(geo('mstem',()=>new THREE.CylinderGeometry(.035,.05,.16,8)),mat('#efe4cc'),x,top+.08,z);put(geo('mcap',()=>new THREE.SphereGeometry(.11,12,6,0,7,0,1.55)),mat('#c8382c'),x,top+.13,z)}}
  for(let x=a+1.2;x<b-1.2;x+=3.1+rnd()*1.6){const k=rnd(),s=.85+rnd()*.3;
    if(k<.34)broadleaf(x,top-.32,-3.4-rnd()*.8,s,T,w);else if(k<.68)pine(x,top-.32,-3.2-rnd(),s,T,w);
    else{for(let i=0;i<4;i++){put(geo('bush',()=>lump(.5,2,.25,6)),mat(deep(T.leaf[i%3]),'leaf'),x+i*.4-.6,top+.28+(i%2)*.16,-2.3-(i%2)*.3,{sx:.75,sy:.55,sz:.75});crown(x+i*.4-.6,top+.3+(i%2)*.16,-2.3-(i%2)*.3,.5,T.leaf[i%3],16)}stoneAt(x+1.1,top+.15,-1.9,.35,x|0)}}
  // ground behind the path, so trees do not float
  put(new THREE.BoxGeometry(wide,depth,2.6),mat('#8a7050','dirt'),c,top-depth/2-.55,-3.2);
  put(new THREE.BoxGeometry(wide,.3,2.6),mat(T.grass,'grass'),c,top-.42,-3.2)}
function horizon(end,T){
  for(let x=-40,i=0;x<end+50;x+=11,i++){
    const h=14+((i*7)%5)*3;put(geo('peak'+(i%3),()=>{const g=new THREE.ConeGeometry(1,1,9,6),p=g.attributes.position;for(let j=0;j<p.count;j++){V.fromBufferAttribute(p,j);const k=1+Math.sin(V.x*23+V.y*31+i%3)*.18*(1-(V.y+.5));p.setXYZ(j,V.x*k,V.y,V.z*k)}g.computeVertexNormals();return g}),mat(T.hill,'stone'),x+4,h/2-10,-52-(i%3)*5,{sx:10+i%3*2,sy:h,sz:7});
    if(h>18)put(geo('snow',()=>new THREE.ConeGeometry(1,1,9)),mat('#eef4fb'),x+4,h-10-h*.11,-52-(i%3)*5,{sx:(10+i%3*2)*.235,sy:h*.23,sz:1.7})}
  for(let x=-30,i=0;x<end+40;x+=5.5,i++){
    put(geo('mound',()=>lump(1,2,.12,4)),mat(T.near,'leaf'),x,-6+(i%3),-22-(i%2)*3,{sx:6,sy:4+(i%4),sz:3});
    for(let k=0;k<4;k++)put(geo('farpine',()=>new THREE.ConeGeometry(.8,3,7)),mat(T.near),x+k*1.4-2,-.6+((i*3+k)%4)*.7,-19.5-(k%2))}}
const kid=(girl,o={},loose)=>TwinTrekCharacter.createKid(girl,o,scene,loose);
const wingArt=['#ffa51a','#ff5c9a','#3fa0ff'].map(col=>canvasTex(128,g=>{g.fillStyle=col;g.strokeStyle='#1d120c';g.lineWidth=8;
  g.beginPath();g.moveTo(4,62);g.bezierCurveTo(28,6,96,-4,122,18);g.bezierCurveTo(122,52,70,66,4,62);g.fill();g.stroke();
  g.beginPath();g.moveTo(4,66);g.bezierCurveTo(60,60,112,80,96,108);g.bezierCurveTo(72,134,24,108,4,66);g.fill();g.stroke();
  g.lineWidth=2;g.beginPath();for(const[x,y]of[[104,22],[88,46],[84,96]]){g.moveTo(4,64);g.lineTo(x,y)}g.stroke();
  g.fillStyle='#fff';for(const[x,y]of[[110,22],[102,38],[88,106],[68,112]]){g.beginPath();g.arc(x,y,4,0,7);g.fill()}}));
const flies=Array.from({length:8},(_,i)=>{const b=new THREE.Group();b.rotation.x=.7;
  b.wings=[-1,1].map(d=>{const g=new THREE.Group();b.add(g);const w=cutout(.24,.26,wingArt[i%3],g);w.position.x=d*.12;w.scale.x=d;w.rotation.x=-1.57;return g});
  mesh(ball(.03),'#2a1a10',0,0,0,b).scale.set(.8,.8,3.6);mesh(ball(.035),'#2a1a10',0,0,-.13,b);scene.add(b);return b});
let coins=[],world,plats,plates,gates,hazards,flags,crates,falls,drops,river,flow,powered={},level=0,me=0,solo=false,playing=false,ws;
let cpi=0,deaths=0,freeze=0,sinceDeath=9,reach=[0,0],tipAt=-1;
const P={x:0,y:0,vy:0,on:null,face:1},F={x:-2,y:0,tx:-2,ty:0,face:1},keys={l:0,r:0},lastF={x:0,y:0};
const kids=[kid(false),kid(true)];

// ---------- the parts that move ----------
function platform(q,T,w){
  const m=new THREE.Group(),wide=q.b-q.a,c=(q.a+q.b)/2,o=Object.assign({amp:0,vy:0,ph:0},q,{m,base:q.top,off:0,d:0,dy:0,fell:0,solid:true,timer:0});w.add(m);
  if(q.t==='g'){land(q.a,q.b,q.top,T,w);return o}
  const part=(g,material,x,y,z,parent=m)=>{const e=new THREE.Mesh(g,material);e.position.set(x,y,z);e.castShadow=e.receiveShadow=true;parent.add(e);return e};
  if(q.t==='s'){const still=!o.amp&&!o.vy,h=still?7:1.5;
    part(new THREE.CylinderGeometry(wide/2,wide*(still?.36:.2),h,10,4),mat('#8f9790','stone'),c,q.top-h/2,0);
    part(new THREE.CylinderGeometry(wide/2+.08,wide/2+.02,.22,12),mat(T.grass,'grass'),c,q.top-.11,0);
    for(let i=0;i<6;i++)part(geo('knob',()=>lump(.34,0,.35,8)),mat('#848b84','stone'),c+Math.cos(i*2.3)*wide*.38,q.top-.5-(still?i*.6:i*.12),Math.sin(i*2.3)*wide*.38);
    if(!still)for(const d of[-.7,.7])part(tube(.025,.025,7),mat('#8a6a3c','wood'),c+d,q.top+3.5,-.7)}
  else if(q.t==='b'){const log=part(tube(.36,.4,wide),mat('#8a6446','bark'),c,q.top-.36,0);log.rotation.z=Math.PI/2;
    part(box(wide-.1,.1,.7),mat('#b08a60','wood'),c,q.top-.05,0);
    for(const e of[q.a,q.b]){const r=part(tube(.34,.34,.05),mat('#d8b584','wood'),e,q.top-.36,0);r.rotation.z=Math.PI/2}
    for(let x=q.a+.2;x<q.b;x+=.55)part(geo('tuft',()=>lump(.3,1,.35,11)),mat(T.leaf[(x*9|0)&1],'leaf'),x,q.top-.55-Math.abs(Math.sin(x*5))*.2,-.6);
    for(const d of[-wide*.35,wide*.35])part(tube(.03,.03,8),mat('#6a7a3a'),c+d,q.top+3.8,-.5)}
  else if(q.t==='c'){for(let i=0;i<4;i++){const p=part(box(wide/4-.04,.14,1.7),mat('#a87a4c','wood'),q.a+wide*(i+.5)/4,q.top-.07,0);p.rotation.y=Math.sin(q.a*9+i)*.06}
    for(const z of[-.7,.7]){part(box(wide+.3,.05,.05),mat('#c9a063'),c,q.top-.17,z);part(tube(.03,.03,1.1),mat('#c9a063'),c,q.top+.45,z-(z<0?.2:-.2)).visible=z<0}}
  else if(q.t==='x'){const col=KEYCOL[q.key];o.wood=new THREE.MeshLambertMaterial({map:TEX.wood,color:'#c89a64',transparent:true});o.rope=new THREE.MeshLambertMaterial({color:col,transparent:true});
    for(let x=q.a+.35;x<q.b;x+=.68)part(box(.6,.16,1.8),o.wood,x,q.top-.08,0);
    for(const z of[-.95,.95]){part(box(wide,.06,.06),o.rope,c,q.top+(z<0?.75:-.2),z);if(z<0)for(let x=q.a+.7;x<q.b;x+=1.36)part(box(.04,.85,.04),o.rope,x,q.top+.33,z)}
    for(const e of[q.a,q.b])for(const z of[-1.1,1.1]){const h=z<0?1.3:.45;put(box(.2,h,.2),mat('#7a5434','wood'),e,q.top+h/2-.1,z);put(ball(.14),mat(col,null,'#222'),e,q.top+h,z)}}
  else{const col=KEYCOL[q.key];part(box(wide,.2,1.9),mat('#b48856','wood'),c,-.1,0);part(box(wide+.08,.08,1.98),mat(col),c,-.2,0);
    for(const d of[-1,1]){part(box(.06,1,.06),mat('#4a4f55'),c+d*wide*.46,.4,-.9);part(box(.12,.12,1.9),mat('#4a4f55'),c+d*wide*.46,.9,-.9).visible=false}
    for(const d of[-1,1])put(box(.18,q.rise+2.4,.18),mat('#6b4a2e','wood'),c+d*wide*.46,q.top+(q.rise+2.4)/2-.1,-1.25);
    put(box(wide+.3,.2,.25),mat('#6b4a2e','wood'),c,q.top+q.rise+2.3,-1.25);put(geo('wheel',()=>new THREE.TorusGeometry(.26,.07,8,18)),mat(col),c,q.top+q.rise+2,-1.15);
    m.position.y=q.top+.04}
  return o}
function signpost(x,y,text,col){put(box(.12,1.1,.12),mat('#7a5434','wood'),x,y+.55,-1.45);put(box(.95,.55,.08),mat('#c39a66','wood'),x,y+1.15,-1.38);
  const t=canvasTex(128,g=>{g.clearRect(0,0,128,128);g.font='900 62px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#3d2410';g.fillText(text,64,66)});
  const m=new THREE.Mesh(new THREE.PlaneGeometry(.52,.52),new THREE.MeshBasicMaterial({map:t,transparent:true}));m.position.set(x,y+1.16,-1.33);world.add(m)}
function hazard(h,w){
  const o=Object.assign({},h),part=(g,color,x,y,z,parent=w,tex)=>{const e=mesh(g,color,x,y,z,parent);if(tex){e.material.map=TEX[tex]}return e};
  if(h.t==='spikes'){put(box(h.w+.2,.12,3),mat('#4a3424','dirt'),h.x+h.w/2,h.y+.02,0);
    for(let x=.12;x<h.w;x+=.23)for(let z=-1.3;z<=1.3;z+=.44){put(geo('stake',()=>new THREE.ConeGeometry(.085,.46,7)),mat('#d9bd7a','wood'),h.x+x,h.y+.29,z+((x*13)%1)*.1,{rz:Math.sin(x*31+z*17)*.14})}}
  else if(h.t==='log'){for(const d of[-3.7,3.7]){put(tube(.13,.17,5),mat('#6e4c30','bark'),h.x+d,h.y+2.5,-1.55);put(box(.5,.25,.5),mat('#8b939c','stone'),h.x+d,h.y+.1,-1.55)}
    put(box(7.9,.26,.26),mat('#6e4c30','bark'),h.x,h.y+5,-1.55);put(box(.24,.24,1.8),mat('#6e4c30','bark'),h.x,h.y+5,-.75);
    o.arm=new THREE.Group();o.arm.position.set(h.x,h.y+4.9,0);w.add(o.arm);
    for(const z of[-.55,.55])part(tube(.035,.035,4),'#c9a063',0,-2,z,o.arm);
    const l=part(tube(.46,.46,1.7),'#9a7048',0,-4.15,0,o.arm,'bark');l.rotation.x=Math.PI/2;
    for(const z of[-.87,.87]){const e=part(tube(.44,.44,.05),'#e0bd8a',0,-4.15,z,o.arm,'wood');e.rotation.x=Math.PI/2}
    for(const z of[-.6,.6])part(new THREE.TorusGeometry(.47,.045,8,20),'#4a4f55',0,-4.15,z,o.arm)}
  else if(h.t==='boulder'){o.ball=part(lump(.56,3,.07,12),'#a19a8e',h.x,h.y+.55,0,w,'stone');
    for(const x of[h.x-.8,h.x+h.run+.8])stoneAt(x,h.y+.12,-1.35,.42,x|0);}
  else if(h.t==='rocks'){o.ball=part(lump(.5,1,.24,7),'#7c828a',h.x,h.y+9,0,w,'stone');
    o.shadow=part(new THREE.CircleGeometry(.62,20),'#000',h.x,h.y+.03,0);o.shadow.rotation.x=-Math.PI/2;o.shadow.material.transparent=true;o.shadow.castShadow=false;
    for(let i=0;i<5;i++)put(geo('ledge',()=>lump(1,1,.3,13)),mat('#7d8178','stone'),h.x+i*.55-1.1,h.y+9.2+(i%2)*.4,-.9,{sx:.75,sy:.5,sz:1.1,ry:i})}
  else if(h.t==='fire'){put(tube(.5,.62,.2),mat('#5b5e66','stone'),h.x,h.y+.1,0);put(tube(.3,.3,.06),mat('#1c1412'),h.x,h.y+.22,0);
    for(let i=0;i<8;i++)stoneAt(h.x+Math.cos(i*.785)*.6,h.y+.08,Math.sin(i*.785)*.6,.13,i);
    o.flame=new THREE.Group();o.flame.position.set(h.x,h.y+.2,0);w.add(o.flame);
    [['#ff4a00',.42,2.5],['#ff9a12',.3,2],['#ffe68a',.17,1.35]].forEach(([c,r,ht])=>{const f=new THREE.Mesh(new THREE.ConeGeometry(r,ht,12).translate(0,ht/2,0),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.78,depthWrite:false}));o.flame.add(f)});
    o.smoke=[0,1,2].map(i=>{const s=part(ball(.14),'#8a8a90',h.x,h.y+.4,0);s.material.transparent=true;s.material.opacity=.55;s.castShadow=false;return s});
    o.light=new THREE.PointLight('#ff8a20',0,7);o.light.position.set(h.x,h.y+1.2,.8);w.add(o.light)}
  return o}
function gateAt(g,w){const o=Object.assign({k:0,open:false},g),col=KEYCOL[g.keys[0]];
  for(const z of[-1.45,1.75]){const front=z>0,h=front?.5:5.4;for(let i=0;i<(front?1:10);i++)put(box(.66-(i%2)*.06,.52,.66),mat(i%2?'#9aa1a8':'#b3b9bf','stone'),g.x,g.y+.26+i*.54,z)}
  put(box(.8,.4,1.2),mat('#8b939c','stone'),g.x,g.y+5.45,-1);
  g.keys.forEach((k,i)=>put(ball(.17),mat(KEYCOL[k],null,'#333'),g.x+(g.keys.length>1?i*.4-.2:0),g.y+5.85,-1));
  o.door=new THREE.Group();o.door.position.set(g.x,g.y,0);w.add(o.door);
  for(let z=-1.05;z<=1.06;z+=.35){mesh(box(.13,5,.13),'#4a4f58',0,2.5,z,o.door);const t=mesh(new THREE.ConeGeometry(.1,.25,6),'#3a3e46',0,-.1,z,o.door);t.rotation.x=Math.PI}
  for(const y of[.6,1.9,3.2,4.5])mesh(box(.18,.14,2.35),y<1?col:'#5a606a',0,y,0,o.door);return o}
function checkpoint(c,i,w){const o={x:c.x,y:c.y};
  put(tube(.05,.065,2.3),mat('#7a5434','wood'),c.x,c.y+1.15,-1.4);put(ball(.1),mat('#ffd45a',null,'#552'),c.x,c.y+2.34,-1.4);
  o.cloth=new THREE.Mesh(new THREE.PlaneGeometry(.95,.55,10,1),new THREE.MeshLambertMaterial({color:'#8d96a0',side:THREE.DoubleSide}));o.cloth.position.set(c.x+.52,c.y+1.95,-1.4);o.cloth.castShadow=true;w.add(o.cloth);
  for(let k=0;k<7;k++)stoneAt(c.x-.7+Math.cos(k*.9)*.3,c.y+.05,-1.35+Math.sin(k*.9)*.3,.09,k);
  for(let k=0;k<3;k++)put(tube(.045,.045,.5),mat('#5d3a22','bark'),c.x-.7,c.y+.1,-1.35,{rz:1.57,ry:k*1.05});
  o.fire=new THREE.Group();o.fire.position.set(c.x-.7,c.y+.12,-1.35);w.add(o.fire);
  [['#ff6a00',.17,.55],['#ffd34a',.09,.34]].forEach(([col,r,h])=>o.fire.add(new THREE.Mesh(new THREE.ConeGeometry(r,h,8).translate(0,h/2,0),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.85}))));
  return o}
function lantern(x,y,w){put(tube(.05,.06,2.6),mat('#8e2a20','wood'),x,y+1.3,-1.75);put(box(.6,.06,.06),mat('#8e2a20','wood'),x+.28,y+2.55,-1.75);
  put(geo('paper',()=>new THREE.SphereGeometry(.24,14,10)),mat('#ff6a3a',null,'#c23a08'),x+.52,y+2.2,-1.75,{sy:.9});
  for(const d of[.22,-.22])put(tube(.11,.11,.06),mat('#e0a92a'),x+.52,y+2.2+d,-1.75)}
function crateAt(x,y,w){const g=new THREE.Group();w.add(g);const add=(G,c,a,b,d)=>{const m=mesh(G,c,a,b,d,g);m.material.map=TEX.wood;return m};
  add(box(.7,.7,.7),'#c4904f',0,.38,0);for(const d of[-.32,.32]){for(const z of[-.36,.36]){add(box(.09,.76,.04),'#8a5a2a',d,.38,z);add(box(.72,.09,.04),'#8a5a2a',0,.38+d,z)}}
  for(const z of[-.36,.36])add(box(.08,.86,.03),'#8a5a2a',0,.38,z).rotation.z=.79;
  return{home:{x,y},x,y,by:-1,m:g}}
function skyTex(T){return canvasTex(256,(g,s)=>{const q=g.createLinearGradient(0,0,0,s);q.addColorStop(0,T.top);q.addColorStop(.72,T.low);q.addColorStop(1,T.fog);g.fillStyle=q;g.fillRect(0,0,s,s);
  if(T===THEMES.night){g.fillStyle='#fff';for(let i=0;i<170;i++){g.globalAlpha=.25+rnd()*.75;const r=rnd()<.06?1.8:.9;g.fillRect(rnd()*s,rnd()*s*.6,r,r)}g.globalAlpha=1}})}
function build(n){
  level=n;const L=LEVELS[n],T=THEMES[L.theme];
  if(world){scene.remove(world);world.traverse(m=>{if(m.geometry&&!Object.values(GEO).includes(m.geometry))m.geometry.dispose()})}
  world=new THREE.Group();scene.add(world);sway=[];slices={};seed=1234+n*99;
  if(scene.background&&scene.background.dispose)scene.background.dispose();
  scene.background=skyTex(T);scene.fog.color.set(T.fog);sun.color.set(T.sun);sun.intensity=T.power;hemi.intensity=T.hemi;hemi.groundColor.set(T.under);
  disc.material.color.set(n===2?'#eef2ff':n===1?'#ffd28a':'#fff6c8');clouds.forEach(c=>c.visible=n!==2);
  plats=L.p.map(q=>platform(q,T,world));
  plates=L.plates.map(q=>{const col=KEYCOL[q.key];put(tube(.82,.92,.14),mat('#7d848c','stone'),q.x,q.y+.05,0);
    const m=mesh(tube(.62,.68,.16),col,q.x,q.y+.19,0,world),ring=mesh(new THREE.TorusGeometry(.66,.04,8,28),'#fff',q.x,q.y+.13,0,world);ring.rotation.x=Math.PI/2;return Object.assign({m,on:false},q)});
  gates=L.gates.map(g=>gateAt(g,world));
  hazards=L.hz.map(h=>hazard(h,world));
  flags=L.checks.map((c,i)=>checkpoint(c,i,world));
  crates=L.boxes.map(b=>crateAt(b.x,b.y,world));
  if(n===2){const post=(x,y)=>lantern(x,y,world);L.p.filter(q=>q.t==='g').forEach(q=>{for(let x=q.a+1.5;x<q.b-1;x+=5.5)post(x,q.top)})}
  horizon(L.end,T);
  // the way out: a stone arch with a heavy wooden door
  const top=L.p[L.p.length-1].top,D=L.door;
  for(const d of[-1.35,1.35]){for(let i=0;i<7;i++)put(box(.72-(i%2)*.08,.46,.72),mat(i%2?'#98a0a8':'#b2b8be','stone'),D+d,top+.23+i*.47,-1.5);put(ball(.18),mat('#ffc94a',null,'#a86a00'),D+d,top+2.35,-1.05)}
  for(let i=0;i<=8;i++){const a=i*Math.PI/8;put(box(.55,.48,.72),mat(i%2?'#98a0a8':'#b2b8be','stone'),D+Math.cos(a)*1.35,top+3.25+Math.sin(a)*.8,-1.5,{rz:a-1.57})}
  for(let i=0;i<8;i++)put(box(.24,3.3+Math.sin(i*Math.PI/7)*.55,.16),mat('#8a5a30','wood'),D-.87+i*.25,top+1.65,-1.66);
  for(const y of[.7,2.3])put(box(2,.12,.06),mat('#3d4148'),D,top+y,-1.55);
  put(geo('knocker',()=>new THREE.TorusGeometry(.14,.03,8,20)),mat('#ffd45a',null,'#553'),D+.4,top+1.45,-1.5);
  weld(world);sprout(world);
  river=new THREE.Mesh(new THREE.PlaneGeometry(110,46,LOW?36:70,LOW?12:26).rotateX(-Math.PI/2),new THREE.MeshPhongMaterial({color:T.water,specular:'#cfefff',shininess:90,flatShading:true,transparent:true,opacity:.86}));
  river.position.set(0,-5.4,-4);world.add(river);river.bed=mesh(box(110,1,46),T.deep,0,-7.2,-4,world);
  const px=new Uint8Array(32*64*4);for(let x=0;x<32;x++){const phase=rnd()*7,shine=rnd();for(let y=0;y<64;y++){const v=Math.max(0,Math.sin(y*.29+phase))*shine;px.set([90+165*v,185+70*v,235+20*v,215],(y*32+x)*4)}}
  flow=new THREE.DataTexture(px,32,64,THREE.RGBAFormat);flow.wrapS=flow.wrapT=THREE.RepeatWrapping;flow.magFilter=THREE.LinearFilter;flow.repeat.set(1,2);flow.needsUpdate=true;
  drops=[];for(const fx of L.falls){
    const f=new THREE.Mesh(new THREE.PlaneGeometry(4.6,15),new THREE.MeshBasicMaterial({map:flow,transparent:true,color:n===2?'#7f9fd0':'#fff'}));f.position.set(fx,.8,-9);world.add(f);
    for(const d of[-3.2,3.2])for(let y=-5;y<9;y+=2)mesh(lump(1.6,1,.3,y+9),'#6f7b68',fx+d,y,-9.3,world).material.map=TEX.stone;
    for(let i=0;i<14;i++)mesh(ball(.3+(i%4)*.11),'#eefaff',fx-2.3+i*.34,-5.3,-8.4+(i%3)*.4,world);
    for(let i=0;i<14;i++)drops.push(mesh(ball(.06),'#fff',fx-2.1+(i*1.7)%4.2,0,-8.7-(i%3)*.1,world))}
  coins=L.p.filter(q=>'gsb'.includes(q.t)&&!q.amp&&!q.vy).flatMap(q=>{const k=q.t==='g'?Math.max(1,Math.round((q.b-q.a)/3.6)):1;
    return Array.from({length:k},(_,i)=>{const c=mesh(tube(.2,.2,.07),'#ffd21a',q.a+(q.b-q.a)*(i+.5)/k,q.top+.95,0,world);c.rotation.x=1.57;c.material.emissive.set('#6a4a00');const rim=mesh(new THREE.TorusGeometry(.2,.025,8,20),'#fff0a0',0,0,0,c);rim.rotation.x=1.57;return c})});
  coins=coins.filter((c,i)=>i%4===0||(world.remove(c),false));   // keep one coin in four
  cpi=0;deaths=0;tipAt=-1;powered={};restart(false);freeze=0;sinceDeath=9;toast('')}
// ---------- checkpoints and the shared fall ----------
function restart(show=true){
  const L=LEVELS[level],c=L.checks[cpi],at=i=>c.x+(i?-.65:.65);
  Object.assign(P,{x:at(me),y:c.y,vy:0,vx:0,buf:0,coy:0,on:null,face:1,ride:null});Object.assign(F,{ride:null,x:at(1-me),y:c.y,tx:at(1-me),ty:c.y,face:1});Object.assign(lastF,{x:F.x,y:F.y});
  crates.forEach(b=>{if(b.by>=0||b.home.x>c.x-1)Object.assign(b,{x:b.home.x,y:b.home.y,by:-1})});
  gates.forEach(g=>{if(g.x>c.x){g.open=false;g.k=0}});plats.forEach(q=>{q.fell=0;q.timer=0});
  reach=[c.x,c.x];freeze=.7;sinceDeath=0;light();hud();if(show)flash()}
const light=()=>flags.forEach((f,i)=>{f.cloth.material.color.set(i<=cpi?'#f2a93b':'#8d96a0');f.fire.visible=i<=cpi});
function die(){deaths++;send({t:'die',level,d:deaths,cp:cpi});sfx('fall');restart()}
function reached(i){cpi=i;light();hud();toast('⚑ Checkpoint saved');sfx('button')}
function hud(){const L=LEVELS[level];$('hud').textContent=`Level ${level+1} · ⚑ ${cpi}/${L.checks.length-1} · 💀 ${deaths} · 🪙 ${S?S.coins:0}`}
function toast(text){const e=$('toast');e.textContent=text;e.style.opacity=text?1:0;clearTimeout(toast.t);if(text)toast.t=setTimeout(()=>e.style.opacity=0,4200)}
function flash(){const e=$('flash');e.style.transition='none';e.style.opacity=1;e.offsetHeight;e.style.transition='opacity .8s .2s';e.style.opacity=0}
let pick=null,camX=2;
const art=[];
function paint(i){if(art[i])return art[i];const c=document.createElement('canvas'),W=c.width=480,H=c.height=300,g=c.getContext('2d');let n=i*97+13;const R=()=>(n=(n*16807)%2147483647)/2147483647;
  const P=[['#3f86c9','#cfeaf7','#8fb3c4','#4d7f6a','#1f4a2c','#2c7896'],['#4a2d6b','#ffb45e','#b4677a','#7c3f42','#2f1b1c','#8a5560'],['#050a24','#31467a','#2b3d68','#172744','#07101f','#14284c'],['#6d8299','#dfe8ef','#a9bccd','#6f859b','#33465a','#8aa2b5']][i];
  const grad=(y0,y1,a,b)=>{const q=g.createLinearGradient(0,y0,0,y1);q.addColorStop(0,a);q.addColorStop(1,b);return q};
  const dot=(x,y,r,col,a=1)=>{g.globalAlpha=a;g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.globalAlpha=1};
  const glow=(x,y,r,col)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,col);q.addColorStop(1,'#0000');g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)};
  g.fillStyle=grad(0,210,P[0],P[1]);g.fillRect(0,0,W,H);
  if(i===2){for(let k=0;k<120;k++)dot(R()*W,R()*150,R()*1.2,'#fff',R());glow(370,60,80,'#cfe0ff88');dot(370,60,22,'#f4f6ff')}
  else{glow(i===1?250:380,i===1?150:50,130,'#fff4c4cc');for(let k=0;k<50;k++)dot((k%5)*110+R()*80,25+(k%3)*22+R()*16,8+R()*20,'#fff',.09)}
  const ridge=(base,amp,col)=>{let y=base;g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=6){y+=(R()-.5)*amp+(base-y)*.08;g.lineTo(x,y)}g.lineTo(W,H);g.fillStyle=grad(base-amp,H,col,P[4]);g.fill()};
  ridge(125,34,P[2]);g.fillStyle=grad(100,200,'#0000',P[1]+'99');g.fillRect(0,90,W,110);ridge(165,22,P[3]);
  const pine=(x,y,h)=>{g.fillStyle=P[4];for(let k=0;k<5;k++){const t=y-h+k*h*.17,w=h*(.08+k*.05);g.beginPath();g.moveTo(x,t);g.lineTo(x+w,t+h*.3);g.lineTo(x-w,t+h*.3);g.fill()}};
  for(let k=0;k<60;k++)pine(R()*W,188+R()*18,18+R()*26);
  g.fillStyle=grad(205,H,P[5],P[4]);g.fillRect(0,205,W,95);
  for(let k=0;k<220;k++){g.globalAlpha=.08+R()*.2;g.fillStyle=P[1];g.fillRect(R()*W,207+R()*90,6+R()*30,1.2)}g.globalAlpha=1;
  if(i===0){g.fillStyle='#4c5a4a';g.beginPath();g.moveTo(170,215);g.lineTo(195,95);g.lineTo(290,90);g.lineTo(320,215);g.fill();
    for(let k=0;k<260;k++){g.globalAlpha=.15+R()*.45;g.fillStyle='#fff';g.fillRect(220+R()*45,94+R()*100,1.5,8+R()*22)}for(let k=0;k<70;k++)dot(205+R()*75,205+R()*18,3+R()*9,'#fff',.2)}
  if(i===1){g.strokeStyle='#24120e';for(const d of[0,26]){g.lineWidth=3;g.beginPath();g.moveTo(40,150-d);g.quadraticCurveTo(240,215-d,440,150-d);g.stroke()}
    g.lineWidth=2;for(let t=0;t<=1;t+=.05){const x=40+400*t,y=150+130*t*(1-t);g.beginPath();g.moveTo(x,y);g.lineTo(x,y-26);g.stroke()}}
  if(i===2)for(let k=0;k<14;k++){const x=30+R()*420,y=110+R()*90;glow(x,y,20,'#ffab3caa');dot(x,y,4,'#ffd98a');for(let j=0;j<5;j++)dot(x+(R()-.5)*5,215+(215-y)*.3+j*7,2,'#ffab3c',.5-j*.08)}
  for(const x of[14,42,70,424,455])pine(x,H-8-R()*30,110+R()*60);
  const v=g.createRadialGradient(240,150,120,240,150,320);v.addColorStop(0,'#0000');v.addColorStop(1,'#0009');g.fillStyle=v;g.fillRect(0,0,W,H);
  return art[i]=c.toDataURL('image/jpeg',.88)}
const thumb=i=>`<img alt="" src="${paint(i)}">`;
const state=(i,done)=>i<done?'Cleared':i>done?'Locked':'Ready to play';
function cards(){const open=Math.min(saved(),LEVELS.length-1);$('done').textContent=`Cleared ${Math.min(saved(),LEVELS.length)} of ${LEVELS.length} maps`;if(pick===null)pick=open;
  $('levels').innerHTML=LEVELS.map((L,i)=>`<button class="lv${i===pick?' sel':''}" data-i="${i}"${i>open?' disabled':''}>${thumb(i)}<b>${L.name}</b><small>${state(i,saved())}</small></button>`).join('')+`<button class="lv soon" disabled>${thumb(3)}<b>Next map</b><small>Coming soon</small></button>`}
$('levels').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled){pick=+b.dataset.i;cards()}};
// picture and name of the selected map, shown on the room screens
const mapTag=i=>{const e=el('div','','mtag');e.innerHTML=`${thumb(i)}<span><small>Map ${i+1}</small>${LEVELS[i].name}</span>`;return e};
const otherMap=i=>`That room is playing Map ${i+1}, ${LEVELS[i].name}. `+(i>saved()?'Clear the maps before it to unlock it.':'Select that map, then tap Join friend.');
function lobby(code){let e=$('lobby');if(!e){if(!code)return;e=document.createElement('div');e.id='lobby';document.body.append(e)}
  if(!code&&!e.hidden)$('prof').close();
  e.hidden=!code;if(!code)return;e.dataset.code=code;
  e.innerHTML=`<p>Room code</p><b>${code}</b><p>Waiting for your friend…</p><div class="btns"><button class="go">Copy code</button><button>Cancel</button></div><p>Tap the chat button to send the code</p><button class="lmsg" aria-label="Messages"><svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M4 3h16a2 2 0 012 2v11a2 2 0 01-2 2H10l-6 4v-4a2 2 0 01-2-2V5a2 2 0 012-2z"/></svg></button>`;
  e.querySelector('b').before(mapTag(pick));
  const [copy,cancel,msg]=e.querySelectorAll('button');msg.onclick=()=>openMessages();
  copy.onclick=()=>navigator.clipboard&&navigator.clipboard.writeText(code).then(()=>copy.textContent='Copied');
  cancel.onclick=()=>{lobby();$('back').onclick()}}
function say(text){lobby();$('menu').classList.remove('won');document.body.classList.remove('playing');$('msg').textContent=text;$('menu').hidden=false}
function go(n){lobby();$('menu').classList.remove('won');playing=false;build(n);$('sw').hidden=!solo;playing=true;document.body.classList.add('playing');$('menu').hidden=true}
function finish(n){
  if(ws&&!solo)ws.send(JSON.stringify({t:'level',n}));
  next(n)}
function next(n){sfx('win');kids.forEach(k=>k.cheer=performance.now()+2400);
  playing=false;S.coins+=5;S.add+=5;keep();const to=n%LEVELS.length;try{localStorage.setItem('adv',Math.min(Math.max(saved(),n),LEVELS.length))}catch{}pick=to;cards();sync();
  say(n<LEVELS.length?'🎉 Level complete! +5 coins':'🏆 All levels done! +5 coins');$('menu').classList.add('won');$('nextBtn').onclick=()=>{send({t:'go',n:to});go(to)}}
const saved=()=>{try{return +localStorage.getItem('adv')||0}catch{return 0}};
let room='',gone=false,view,px;const turn=[.3,-.3];
const send=m=>{if(ws&&!solo&&ws.readyState===1)ws.send(JSON.stringify(m))};
function quit(){send({t:'exit'});room='';if(ws)ws.onclose=null;location.href='/'}
function connect(code,again,open){
  if(ws){ws.onclose=null;ws.close()}
  if(!again)room='';solo=false;
  ws=new WebSocket(location.origin.replace('http','ws')+'/adv');
  ws.onopen=()=>ws.send(JSON.stringify(again?{code,me}:{code,public:!!open,map:pick}));
  ws.onclose=()=>{if(room){$('hud').textContent='Reconnecting…';setTimeout(()=>connect(room,true),1500)}else say('Connection lost. Try again.')};
  ws.onmessage=e=>{const m=JSON.parse(e.data);
    if(m.t==='joined'){me=m.me;room=m.code;if(!again){dress(me,S.look);dress(1-me,{});say(me?'Joined. Starting…':open?'Looking for another player…':`Your room code: ${m.code} — send it to your friend`);if(!me&&!open)lobby(m.code)}}
    else if(m.t==='look')dress(1-me,{g:'boy',...m.look});
    else if(m.t==='start'){gone=false;send({t:'look',look:S.look});go(0);if(!me&&pick){send({t:'sync',level:pick});go(pick)}}
    else if(m.t==='away'){gone=true;$('hud').textContent='Friend disconnected. Waiting…'}
    else if(m.t==='back'){gone=false;send({t:'look',look:S.look});hud();if(!me)send({t:'sync',level,d:deaths,cp:cpi,box:crates.map(c=>[c.x,c.y,c.by])})}
    else if(m.t==='sync'){if(m.level!==level)go(m.level);else if(m.d!==undefined){const fell=m.d>deaths;deaths=m.d;cpi=Math.max(cpi,m.cp);if(fell)restart();m.box.forEach(([x,y,by],i)=>crates[i]&&Object.assign(crates[i],{x,y,by}));light();hud()}}
    else if(m.t==='die'&&m.level===level&&playing){if(m.d>deaths){deaths=m.d;cpi=Math.max(cpi,m.cp);sfx('fall');restart()}if(cpi>m.cp)send({t:'cp',level,i:cpi})}
    else if(m.t==='cp'&&m.level===level&&m.i>cpi){reached(m.i);if(sinceDeath<2)restart(false)}
    else if(m.t==='pos'&&m.level===level&&m.d===deaths)Object.assign(F,{tx:m.x,ty:m.y,face:m.face,ride:m.ride});
    else if(m.t==='go')go(m.n);
    else if(m.t==='level')next(m.n);
    else if(m.t==='box'&&m.level===level&&crates[m.i])Object.assign(crates[m.i],{x:m.x,y:m.y,by:m.by});
    else if(m.t==='left'){gone=true;room='';playing=false;say('Your friend left the game.')}
    else if(m.t==='error'){ws.onclose=null;room='';playing=false;say(m.map===undefined?m.msg:otherMap(m.map))}}}
$('create').onclick=()=>connect('');$('join').onclick=()=>$('code').value.trim()?connect($('code').value.trim()):say('Type the room code.');
$('solo').onclick=()=>{room='';if(ws){ws.onclose=null;ws.close()}solo=true;gone=false;me=0;go(pick)};
const heightAt=x=>(LEVELS[level].p.find(q=>q.t==='g'&&x>=q.a&&x<=q.b)||{}).top;
function act(){
  if(!playing||freeze>0)return;let i=crates.findIndex(c=>c.by===me);
  if(i>=0){const c=crates[i];let x=P.x+P.face*.75;const q=plates.find(q=>Math.abs(q.x-x)<1.2&&Math.abs(q.y-P.y)<.6);if(q)x=q.x;
    const y=heightAt(x);if(y!==undefined&&Math.abs(y-P.y)>.6)return;
    Object.assign(c,y===undefined?c.home:{x,y:q?y+.2:y},{by:-1});if(Math.abs(P.x-c.x)<.65&&Math.abs(P.y-c.y)<.5)P.x=c.x-P.face*.66}
  else{i=crates.findIndex(c=>c.by<0&&Math.abs(c.x-P.x)<1.3&&Math.abs(c.y-P.y)<1.2);if(i<0)return;crates[i].by=me}
  const c=crates[i];sfx('box');send({t:'box',level,i,x:c.x,y:c.y,by:c.by})}
// the installed app is already full screen; asking again makes Chrome show the site address
const inApp=()=>matchMedia('(display-mode: fullscreen),(display-mode: standalone)').matches;
async function immersive(){try{if(!inApp()&&!document.fullscreenElement)await document.documentElement.requestFullscreen({navigationUI:'hide'});await screen.orientation.lock('landscape')}catch{}}
for(const id of['create','join','solo'])$(id).addEventListener('click',immersive);
function jump(){if(playing)P.buf=.18}
addEventListener('blur',()=>{keys.l=keys.r=0});
for(const k of['l','r']){const b=$(k);b.onpointerdown=()=>keys[k]=1;b.onpointerup=b.onpointerleave=b.onpointercancel=()=>keys[k]=0}
// a press is remembered for a moment, so tapping in mid-jump switches on landing
let wantSwap=0;
function swap(){if(playing&&solo)wantSwap=.9}
function trySwap(dt){if(wantSwap<=0)return;wantSwap-=dt;if(!P.on)return;wantSwap=0;const x=P.x,y=P.y;
  Object.assign(P,{x:F.x,y:F.y,vy:0,vx:0,on:null});Object.assign(F,{x,y,tx:x,ty:y,vy:0,face:P.face});Object.assign(lastF,{x,y});reach.reverse();me=1-me}
// solo: the waiting child rides platforms and falls like anyone else, so you can switch anywhere
function rest(dt){let top=-99,on=null;
  const friends=[{a:P.x-.3,b:P.x+.3,top:P.y+1.3,off:0,d:0,solid:true},...crates.filter(c=>c.by<0).map(c=>({a:c.x-.38,b:c.x+.38,top:c.y+.76,off:0,d:0,solid:true}))];
  for(const q of[...plats,...friends])if(q.solid&&F.x>q.a+q.off-.25&&F.x<q.b+q.off+.25&&q.top<=F.y+.3&&q.top>top){top=q.top;on=q}
  F.vy=(F.vy||0)-22*dt;const y=F.y+F.vy*dt;
  if(on&&y<=top+.1){F.y=top;F.vy=0;F.x+=on.d||0}else F.y=y;
  F.tx=F.x;F.ty=F.y}
$('sw').onpointerdown=swap;addEventListener('keydown',e=>{if(e.key==='s')swap()});
$('j').onpointerdown=jump;$('a').onpointerdown=act;
// holding a control must not trigger Android's long-press buzz; pointer events still fire
addEventListener('touchstart',e=>{if(e.target.closest?.('.pad,#kb'))e.preventDefault()},{passive:false});
onkeydown=e=>{if(e.key==='ArrowLeft')keys.l=1;if(e.key==='ArrowRight')keys.r=1;if(e.key===' ')jump();if(e.key==='e')act()};
onkeyup=e=>{if(e.key==='ArrowLeft')keys.l=0;if(e.key==='ArrowRight')keys.r=0};
oncontextmenu=e=>e.preventDefault();
const stands=(p,x,y)=>Math.abs(p.x-x)<.8&&Math.abs(p.y-y)<.3;
// does a moving danger touch this child?
function hurts(p){return hazards.some(h=>{
  if(h.t==='spikes')return p.x>h.x+.05&&p.x<h.x+h.w-.05&&p.y>h.y-.5&&p.y<h.y+.38;
  if(h.t==='log')return Math.hypot(p.x-h.bx,p.y+.65-h.by)<.82;
  if(h.t==='boulder'||h.t==='rocks')return Math.abs(p.x-h.bx)<.62&&Math.abs(h.by-p.y-.6)<.78;
  return h.hot&&Math.abs(p.x-h.x)<.5&&p.y>h.y-.5&&p.y<h.y+2.3})}
// everything that moves on its own. Timed from the clock, so both phones agree
function moveWorld(dt,t){
  const two=[P,F],was=powered;powered={};
  for(const q of plates){const on=crates.some(c=>c.by<0&&Math.abs(c.x-q.x)<.8&&Math.abs(c.y-q.y)<.5)||two.some(p=>stands(p,q.x,q.y+.1));
    if(on!==q.on&&playing)sfx('button');q.on=on;if(on)powered[q.key]=true;q.m.position.y=q.y+(on?.11:.19)}
  for(const q of plats){
    if(q.amp){const o=Math.sin(t*1.2+q.ph)*q.amp;q.d=o-q.off;q.off=o;q.m.position.x=o;if(Math.abs(q.d)>.5)q.d=0}
    if(q.vy){const y=q.base+Math.sin(t*1.1+q.ph)*q.vy;q.dy=y-q.top;q.top=y;q.m.position.y=y-q.base;if(Math.abs(q.dy)>.5)q.dy=0}
    if(q.t==='l'){q.timer=powered[q.key]?q.timer+dt:0;const k=q.timer%7,up=k<1.6?0:k<3.1?(k-1.6)/1.5:k<5.5?1:k<7?(7-k)/1.5:0;
      const want=q.base+.04+up*q.rise,y=q.top+Math.max(-2.6*dt,Math.min(2.6*dt,want-q.top));q.dy=y-q.top;q.top=y;q.m.position.y=y}
    if(q.t==='x'){q.solid=!!powered[q.key];const o=q.solid?1:.17;q.wood.opacity=o;q.rope.opacity=q.solid?1:.35;q.wood.depthWrite=q.solid}
    if(q.t==='c'){if(!q.fell&&playing&&two.some(p=>p.x>q.a-.1&&p.x<q.b+.1&&Math.abs(p.y-q.top)<.08))q.fell=t;
      const e=q.fell?t-q.fell:0;if(e>3.8)q.fell=0;q.solid=e<.75;q.m.position.y=e>.75?-Math.min(9,(e-.75)**2*14):0;q.m.position.x=e>0&&e<.75?Math.sin(e*60)*.035:0;q.m.visible=e<1.8||e>3.8}}
  for(const g of gates){const all=g.keys.every(k=>powered[k]);if(all&&g.latch&&playing)g.open=true;g.k=Math.max(0,Math.min(1,g.k+(all||g.open?dt*2.2:-dt*1.6)));g.door.position.y=g.y+g.k*3.1}
  for(const h of hazards){
    if(h.t==='log'){const a=Math.sin(t*1.55+h.ph)*.92;h.arm.rotation.z=a;h.bx=h.x+Math.sin(a)*4.15;h.by=h.y+4.9-Math.cos(a)*4.15}
    else if(h.t==='boulder'){const k=(t*3.1/h.run)%2,x=h.x+(k<1?k:2-k)*h.run;h.ball.rotation.z-=(x-(h.bx||x))/.56;h.ball.position.x=h.bx=x;h.by=h.y+.55}
    else if(h.t==='rocks'){const k=(t+h.ph)%2.9,fall=Math.max(0,k-1.5);h.bx=h.x;h.by=h.y+9-Math.min(9.6,fall*fall*9);h.ball.position.y=h.by;h.ball.rotation.x=fall*5;h.ball.position.x=h.x+(k>.9&&k<1.5?Math.sin(t*50)*.05:0);
      h.ball.visible=fall<1.05;h.shadow.material.opacity=k>.5&&fall<1.05?Math.min(.55,(k-.5)*.45):0}
    else if(h.t==='fire'){const k=(t+h.ph)%3.3;h.hot=k>1.9;const size=h.hot?Math.min(1,(k-1.9)*6,(3.3-k)*6):0;h.flame.visible=size>.05;
      h.flame.scale.set(.85+Math.sin(t*31)*.12,size*(1+Math.sin(t*23)*.1),.85);h.light.intensity=size*1.6;
      h.smoke.forEach((s,i)=>{s.visible=k>1&&!h.hot;const r=((k-1)*1.6+i/3)%1;s.position.set(h.x+Math.sin(i*2+t*3)*.14,h.y+.3+r*1.1,0);s.scale.setScalar(.5+r)})}}}
function step(dt,t){
  const L=LEVELS[level];
  moveWorld(dt,t);
  coins.forEach(c=>{c.rotation.z=t*3;c.visible=!c.taken;if(playing&&!c.taken&&Math.abs(P.x-c.position.x)<.6&&Math.abs(P.y+.8-c.position.y)<1){c.taken=true;S.coins++;S.add++;kids[me].joy=performance.now()+600;save();sfx('coin')}});
  if(!playing)return;
  sinceDeath+=dt;
  if(freeze>0){freeze-=dt;P.buf=0;return}
  if(P.on){if(P.on.t==='m'){P.y+=F.y-lastF.y}else{P.x+=P.on.d;P.y+=P.on.dy}}
  Object.assign(lastF,{x:F.x,y:F.y});
  const dir=keys.r-keys.l;P.vx=(P.vx||0)+(dir*(P.on?5:3.6)-(P.vx||0))*(1-Math.exp(-dt*(!P.on?10:dir*(P.vx||0)>=0&&dir?11:17)));const nx=P.x+P.vx*dt;if(dir)P.face=dir;
  const nearer=x=>Math.abs(nx-x)<Math.abs(P.x-x);
  const wall=crates.some(c=>c.by<0&&P.y<c.y+.7&&P.y>c.y-.6&&Math.abs(nx-c.x)<.6&&nearer(c.x));
  const shut=gates.some(g=>g.k<.75&&P.y<g.y+5&&P.y>g.y-1&&Math.abs(nx-g.x)<.45&&nearer(g.x));
  const far=!gone&&Math.abs(nx-F.tx)>18&&!nearer(F.tx);
  const mate=!gone&&P.on&&Math.abs(P.y-F.y)<.6&&Math.abs(nx-F.x)<.5&&nearer(F.x);
  if(!far&&!wall&&!mate&&!shut&&nx>-5.6&&nx<L.end-.5&&!plats.some(q=>q.t==='g'&&P.y<q.top-.3&&nx>q.a-.25&&nx<q.b+.25&&!(P.x>q.a-.25&&P.x<q.b+.25)))P.x=nx;else P.vx=0;
  P.vy-=22*(Math.abs(P.vy)<2?.7:P.vy<0?1.1:1)*dt;let ny=P.y+P.vy*dt;P.on=null;
  const extra=crates.filter(c=>c.by<0).map(c=>({a:c.x-.38,b:c.x+.38,top:c.y+.76,off:0,d:0,dy:0,t:'k',solid:true}));
  if(!gone)extra.push({a:F.x-.3,b:F.x+.3,top:F.y+1.3,off:0,d:0,dy:0,t:'m',solid:true});
  for(const q of[...plats,...extra]){if(!q.solid)continue;
    const give=q.t==='g'?.3:q.dy>0?.2:.06;
    if(P.vy<=0&&P.x>q.a+q.off-.25&&P.x<q.b+q.off+.25&&P.y>=q.top-give&&ny<=q.top){ny=q.top;P.vy=0;P.on=q}}
  P.y=ny;
  if(P.on){P.coy=.14;P.ground=P.on}else P.coy=(P.coy||0)-dt;
  if(P.buf>0){P.buf-=dt;if(P.coy>0){sfx(kids[me].girl?'girl':'boy');kids[me].squash=-.8;P.vy=8.4;P.on=null;P.coy=P.buf=0}}
  if(solo){rest(dt);trySwap(dt)}
  if(P.y<-4.6||hurts(P)||(solo&&(F.y<-4.6||hurts(F))))return die();
  if(solo||!me){
    // a flag is saved only when both children have got that far
    if(P.on)reach[0]=Math.max(reach[0],P.x);if(F.y>-1)reach[1]=Math.max(reach[1],F.x);
    const next=L.checks[cpi+1];
    if(next&&Math.min(...reach)>=next.x-.8&&P.on&&P.y>next.y-.7&&F.y>next.y-.7){reached(cpi+1);send({t:'cp',level,i:cpi})}
    const top=L.p[L.p.length-1].top;
    if(Math.abs(P.x-L.door)<1.5&&P.on&&Math.abs(F.x-L.door)<1.5&&Math.abs(Math.min(P.y,F.y)-top)<.3&&(Math.abs(P.y-F.y)<.3||Math.abs(Math.abs(P.y-F.y)-1.3)<.1)){playing=false;finish(level+1)}}}
// movement and expression for one kid
const pose=(k,i,ms,run,air,carry,s,c,y)=>TwinTrekCharacter.pose(k,i,ms,run,air,carry,s,c,y,playing);
let zoom=0,last=0,sent=0,lead=0,camY=0;
// lowers picture quality only on a device that cannot keep up
function tune(gap){if(gap>250)return;spent+=gap;if(++frames<90)return;const avg=spent/frames;spent=frames=0;if(avg<22)return;
  if(gl.shadowMap.enabled){gl.shadowMap.enabled=false;scene.traverse(m=>{if(m.material)m.material.needsUpdate=true})}
  else if(ratio>SHARP){ratio=Math.max(SHARP,ratio-.25);gl.setPixelRatio(ratio);gl.setSize(innerWidth,innerHeight)}}
const mark=new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints([[0,.24],[0,0],[-.065,.08],[0,0],[.065,.08],[0,0]].map(([x,y])=>new THREE.Vector3(x,y,0))),new THREE.LineBasicMaterial({color:'#fff',fog:false}));mark.visible=false;scene.add(mark);
// a clock that moves evenly with the screen, so moving platforms do not stutter
let skew=0;const steady=ms=>{const d=Date.now()-ms;if(Math.abs(d-skew)>100)skew=d;return(ms+skew)/1000};
function frame(ms){
  mark.visible=playing&&solo;mark.position.set(P.x,P.y+1.6+Math.sin(ms*.006)*.05,me?.4:-.2);
  if(playing)tune(ms-last);
  const real=Math.max(0,Math.min((ms-last)/1000,.1)),dt=Math.min(real,.04),t=steady(ms);last=ms;
  // small equal steps, so a slow phone does not play in slow motion
  const n=Math.max(1,Math.ceil(real*60-.1));for(let i=0;i<n;i++)step(real/n,t);
  const fe=1-Math.exp(-dt*16);F.x+=(F.tx-F.x)*fe;F.y+=(F.ty-F.y)*fe;
  kids.forEach((k,i)=>{const p=i===me?P:F,air=playing&&(i===me?!P.on:Math.abs(F.ty-F.y)>.05),dx=p.x-k.lx;k.lx=p.x;
    k.vx+=((dt>0&&Math.abs(dx)<1?dx/dt:0)-k.vx)*(1-Math.exp(-dt*18));const run=!air&&Math.abs(k.vx)>.4;k.phase+=Math.min(Math.abs(dx),.2)*3.4;
    const s=run?Math.sin(k.phase)*.8*Math.min(1,Math.abs(k.vx)/4):0,c=Math.cos(k.phase),carry=crates.some(c=>c.by===i);
    const st=Math.floor(k.phase/Math.PI);if(i===me&&playing&&run&&st!==k.st&&S.sound!==false&&ac&&ac.state==='running')footfall(P.on&&P.on.t);if(run&&st!==k.st&&Math.abs(k.vx)>3){const d=k.dust[Math.abs(st)%5];d.position.set(p.x-p.face*.2,p.y+.06,i?.4:-.2);d.scale.setScalar(.6)}k.st=st;
    if(k.was&&!air){k.squash=1;if(i===me&&playing&&P.on&&S.sound!==false)footfall(P.on.t,1.7);k.dust.forEach((d,n)=>{d.position.set(p.x+(n-2)*.14,p.y+.08,i?.4:-.2);d.scale.setScalar(1)})}k.was=air;
    k.squash*=Math.exp(-dt*11);k.dust.forEach((d,n)=>{d.position.x+=(n-2)*.008;d.scale.multiplyScalar(.9)});
    k.visible=i===me||!gone;const held=crates.find(c=>c.by===i);k.position.set(p.x,p.y,i?.4:-.2);k.scale.set(.66+k.squash*.07,.66-k.squash*.09,.66+k.squash*.07);
    k.rotation.y+=(p.face*(playing?1.5:run||air?1.15:.4)-k.rotation.y)*(1-Math.exp(-dt*14));pose(k,i,ms,run,air,carry,s,c,p.y);
    if(held){held.x=p.x;held.y=p.y;held.m.position.set(p.x+p.face*.55,p.y+.55,k.position.z)}});
  // they stay in their own part of the forest, so a jump does not move them
  const wrap=(x,w)=>camX+((x-camX)%w+w*1.5)%w-w/2;
  flies.forEach((b,i)=>{const home=wrap(i*4.75,38);b.visible=playing;b.position.set(home+Math.sin(t*.7+i)*1.2,(heightAt(home)||0)+1.1+(i%3)*.5+Math.sin(t*2.3+i*2)*.3,-1+Math.cos(t*.8+i));b.wings.forEach((w,n)=>w.rotation.z=(n?1:-1)*Math.sin(t*14+i))});
  crates.forEach(c=>{if(c.by<0)c.m.position.set(c.x,c.y,0)});
  const wave=river.geometry.attributes.position;for(let i=0;i<wave.count;i++)wave.setY(i,Math.sin((wave.getX(i)+river.position.x)*.9+t*2)*.14+Math.cos(wave.getZ(i)*1.3+t*1.6)*.12);wave.needsUpdate=true;
  river.position.x=river.bed.position.x=Math.round(camX);
  flags.forEach((f,i)=>{const p=f.cloth.geometry.attributes.position;for(let n=0;n<p.count;n++){const x=p.getX(n)+.475;p.setZ(n,Math.sin(x*6-t*6)*.08*x)}p.needsUpdate=true;f.fire.scale.set(1,.85+Math.sin(t*17+i)*.2,1)});
  flow.offset.y=(t*.9)%1;
  wind.value=ms/1000;
  clouds.forEach((c,i)=>c.position.set(camX-34+(i*11+t*.6)%70,10+i%3*1.6,-34));
  leaves.forEach((l,i)=>{l.position.set(wrap(i*1.9+t*.6,34)+Math.sin(t*1.5+i)*.4,8-(t*.7+i*.53)%9,Math.sin(t+i)*2);l.rotation.set(Math.sin(t*2+i)*.9,t*.5+i,Math.sin(t*1.3+i)*.9)});
  if(playing&&!solo&&ms-sent>45&&ws.readyState===1&&ws.bufferedAmount<1024){sent=ms;ws.send(JSON.stringify({t:'pos',level,d:deaths,x:P.x,y:P.y,face:P.face,ride:P.ride}))}
  drops.forEach((d,i)=>d.position.y=8-(t*7+i*1.3)%13);
  // the camera always holds both children: it goes to the middle and pulls back as they part
  const wide=cam.aspect>1,base=wide?9.5:19,both=playing&&!gone,dx=Math.abs(P.x-F.x),dy=Math.abs(P.y-F.y);
  lead+=((playing&&!both?P.face*1.1:0)-lead)*(1-Math.exp(-dt*2.5));
  camX+=((playing?(both?(P.x+F.x)/2:P.x)+lead:P.x+8+Math.sin(ms*.0002)*7)-camX)*(1-Math.exp(-dt*(playing?9:2)));
  camY+=(Math.max(0,both?(P.y+F.y)/2:P.y)*.8-camY)*(1-Math.exp(-dt*6));
  const back=both?Math.max(0,(dx-4)*.5,(dx/2+3.5)/(.466*cam.aspect)-base,(dy/2+3.5)/.466-base):0;
  zoom+=(back-zoom)*(1-Math.exp(-dt*(back>zoom?12:2)));
  scene.fog.near=22+zoom;scene.fog.far=95+zoom;cam.position.set(camX,camY+(wide?4:6)+zoom*.35,base+zoom);cam.lookAt(camX,camY+1,0);
  sun.position.set(P.x+7,P.y+12,9);disc.position.set(camX+(level===1?-16:17),level===1?7:15,-46);sun.target.position.set(P.x,P.y,0);
  gl.render(scene,cam);requestAnimationFrame(frame)}
addEventListener('resize',()=>{cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();gl.setSize(innerWidth,innerHeight)});
// music and effects are generated in the browser, so there are no audio files
let ac,beat=0,when=0,hiss,wasOn=false;
// try to start music as soon as the game opens; browsers that block this start it on the first tap
try{ac=window.ac0||new(window.AudioContext||window.webkitAudioContext)();ac.resume()}catch{}
function tone(f,d,type,vol,to,at=0){if(!ac||ac.state!=='running')return;const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();
  o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}
let grain;
function grit(d,vol,type,f,q=1,at=0,to){if(!ac||ac.state!=='running')return;if(!grain){grain=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const a=grain.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
  const t=ac.currentTime+at,n=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();n.buffer=grain;b.type=type;b.frequency.setValueAtTime(f,t);if(to)b.frequency.exponentialRampToValueAtTime(to,t+d);b.Q.value=q;
  g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(vol,t+Math.min(.008,d/4));g.gain.exponentialRampToValueAtTime(.001,t+d);n.connect(b).connect(g).connect(ac.destination);n.start(t,Math.random()*.4);n.stop(t+d)}
function footfall(t='g',p=1){const r=.85+Math.random()*.3;
  if(t==='g'){grit(.11,.5*p,'lowpass',420*r,.7);for(let i=0;i<5;i++)grit(.018,(.05+Math.random()*.1)*p,'bandpass',1400+Math.random()*2200,2,.008+Math.random()*.08)}
  else if(t==='s'){grit(.03,.3*p,'bandpass',2600*r,2);grit(.07,.4*p,'lowpass',260*r);grit(.05,.08*p,'highpass',4000,1,.015)}
  else{tone(175*r,.13,'sine',.3*p,120*r);tone(430*r,.06,'triangle',.08*p,330*r);grit(.09,.7*p,'bandpass',240*r,9);grit(.02,.2*p,'bandpass',1800,2);if(t==='x'&&Math.random()<.2)grit(.22,.25*p,'bandpass',620*r,25,.04,900*r)}}
// cartoon kid shout: a gliding buzz shaped by two vowel filters
// a short "yeah!": a buzzing voice shaped like a mouth moving from "y" to "eh" to "ah"
function yeah(p,k){if(!ac||ac.state!=='running')return;const t=ac.currentTime,o=ac.createOscillator(),wob=ac.createOscillator(),depth=ac.createGain(),g=ac.createGain();
  p*=.94+Math.random()*.12;
  o.type='sawtooth';o.frequency.setValueAtTime(p,t);o.frequency.linearRampToValueAtTime(p*1.35,t+.11);o.frequency.linearRampToValueAtTime(p,t+.32);
  wob.frequency.value=6;depth.gain.value=p*.02;wob.connect(depth).connect(o.frequency);
  g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.55,t+.04);g.gain.setValueAtTime(.55,t+.18);g.gain.exponentialRampToValueAtTime(.001,t+.33);
  for(const[a,b,c,v]of[[300,620,750,1],[2300,1800,1300,.55],[3000,2600,2600,.25]]){const f=ac.createBiquadFilter(),l=ac.createGain();f.type='bandpass';f.Q.value=8;
    f.frequency.setValueAtTime(a*k,t);f.frequency.linearRampToValueAtTime(b*k,t+.09);f.frequency.linearRampToValueAtTime(c*k,t+.32);l.gain.value=v;o.connect(f).connect(l).connect(g)}
  g.connect(ac.destination);o.start(t);wob.start(t);o.stop(t+.35);wob.stop(t+.35)}
function noise(d,vol,cut,at){if(!hiss){hiss=ac.createBuffer(1,ac.sampleRate/4,ac.sampleRate);const a=hiss.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
  const t=ac.currentTime+at,n=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();n.buffer=hiss;f.type='highpass';f.frequency.value=cut;
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+d);n.connect(f).connect(g).connect(ac.destination);n.start(t);n.stop(t+d)}
// short "haa!" when jumping: a breathy "h", then an open "ah" voice. p = pitch, k = mouth size
function ha(p,k){if(!ac||ac.state!=='running')return;const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();
  p*=.96+Math.random()*.08;
  grit(.09,.22,'bandpass',1200*k,1.2);
  o.type='sawtooth';o.frequency.setValueAtTime(p*1.05,t+.04);o.frequency.linearRampToValueAtTime(p*1.2,t+.1);o.frequency.linearRampToValueAtTime(p*.9,t+.3);
  g.gain.setValueAtTime(.001,t);g.gain.setValueAtTime(.001,t+.04);g.gain.exponentialRampToValueAtTime(.7,t+.08);g.gain.setValueAtTime(.7,t+.17);g.gain.exponentialRampToValueAtTime(.001,t+.32);
  for(const[hz,q,v]of[[800,7,1],[1200,9,.6],[2800,12,.2]]){const f=ac.createBiquadFilter(),l=ac.createGain();f.type='bandpass';f.frequency.value=hz*k;f.Q.value=q;l.gain.value=v;o.connect(f).connect(l).connect(g)}
  g.connect(ac.destination);o.start(t+.04);o.stop(t+.34)}
const FX={boy:()=>ha(150,1),girl:()=>ha(320,1.18),coin:()=>{tone(988,.08,'sine',.2);tone(1319,.25,'sine',.2,0,.08)},
  box:()=>tone(140,.15,'triangle',.3,80),button:()=>tone(440,.25,'triangle',.2,660),fall:()=>{tone(400,.35,'sine',.1,90);grit(.6,.6,'lowpass',2800,.7,.25,250);for(let i=0;i<8;i++)tone(500+Math.random()*700,.07,'sine',.07,1400,.4+Math.random()*.4)},
  win:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.35,'triangle',.2,0,i*.14))};
const sfx=n=>{if(S.sound!==false)FX[n]()};
// adventure theme: 8 bars of melody, galloping bass, arpeggio and drums
const hz=m=>440*2**((m-69)/12),ROOTS=[45,41,48,43,45,41,43,40];
const TUNE=[69,0,72,76,0,74,72,69, 65,69,72,0,77,0,76,72, 76,0,0,72,74,76,79,0, 74,0,71,0,67,71,74,0,
 81,0,79,76,0,79,81,0, 77,0,76,72,0,69,72,77, 79,0,77,74,0,71,74,79, 80,0,76,0,71,76,80,83];
setInterval(()=>{if(S.music===false||!ac||ac.state!=='running')return;
  if(when<ac.currentTime)when=ac.currentTime+.05;
  for(;when<ac.currentTime+.25;when+=.22,beat++){const i=beat%64,k=i%8,at=when-ac.currentTime,r=ROOTS[i>>3],n=TUNE[i];
    if(n){tone(hz(n),.3,'square',0.045,0,at);tone(hz(n),.42,'triangle',0.108,0,at)}
    tone(hz(r+(k%4===2?12:0)),.18,'triangle',0.198,0,at);
    if(k%2)tone(hz(r+24+[0,r===45?3:4,7,12][k>>1]),.16,'sine',0.072,0,at);
    if(k===0||k===4||k===5)tone(130,.16,'sine',0.450,45,at);
    if(k===2||k===6)noise(.14,0.162,1500,at);
    noise(.04,0.045,7000,at)}},50);
// phones only unlock audio when a tap ends (pointerup/touchend/click), not when it starts
for(const e of['pointerdown','pointerup','touchend','click','keydown'])addEventListener(e,()=>{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running')ac.resume()},true);
document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():ac.resume()});
function labels(){$('mus').textContent='🎵 Music: '+(S.music===false?'Off':'On');$('fx').textContent='🔔 Sound: '+(S.sound===false?'Off':'On')}
$('snd').onclick=()=>{$('sndbox').hidden=!$('sndbox').hidden;labels()};
$('mus').onclick=()=>{S.music=S.music===false;save();labels()};
$('fx').onclick=()=>{S.sound=S.sound===false;save();labels()};
var S=(()=>{const d={coins:0,look:{},own:[],add:0};try{return Object.assign(d,JSON.parse(localStorage.getItem('tt')))}catch{return d}})();
function save(){keep();sync()}
function keep(){try{localStorage.setItem('tt',JSON.stringify(S))}catch{}if(playing)hud()}
// one free gift a day (India time)
const today=()=>new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Kolkata'});
let claiming=false;
async function claim(){const had='You already claimed your coins today.';if(claiming)return;if(S.daily===today())return had;claiming=true;let ok=true;
  if(user){try{const r=await fetch('/api/daily',{method:'POST'});if(!r.ok)throw 0;ok=(await r.json()).ok}catch{claiming=false;return 'Could not claim. Try again.'}}
  if(ok){S.coins+=5;if(!user)S.add+=5;sfx('coin')}S.daily=today();keep();claiming=false;return ok?'5 coins added!':had}
function dress(i,look){scene.remove(kids[i]);kids[i].dust.forEach(d=>scene.remove(d));const g=look&&look.g?look.g==='girl':look!==S.look&&i===1;kids[i]=kid(g,look);kids[i].girl=g}
const C=(v,name,price)=>[v,name,price*2.5];
const ITEMS={shirt:[C('','Classic',0),C('#2f7de1','Striped tee',20),C('#2f9e44','Hoodie',20),C('#f08c00','Sports jersey',20),C('#222222','Biker jacket',20),C('#8e44ad','Royal coat',40)],
 pants:[C('','Classic',0),C('#2f7de1','Denim jeans',20),C('#2f9e44','Cargo',20),C('#f08c00','Track',20),C('#222222','Knee armour',20),C('#f4f4f4','Royal',40)],
 shoes:[C('','Classic',0),C('#2f9e44','Runners',20),C('#f08c00','High tops',20),C('#222222','Trek boots',20),C('#f4f4f4','Racers',30),C('#ffd21a','Winged gold',60)],
 cap:[C('','No cap',0),C('#2f7de1','Badge cap',20),C('#222222','Headphone cap',20),C('#e5394b','Propeller cap',20),C('hat:#d9b25a','Straw hat',40),C('crown:#ffd21a','Crown',100)],
 bag:[C('','Classic',0),C('#2f7de1','Camper',20),C('#2f9e44','Climber',20),C('#222222','Ranger',20),C('#e5394b','Explorer',30),C('#ffd21a','Jet pack',60)]};
let tab='shirt',pr;const pics={};
function picture(look,back,girl){const id=JSON.stringify(look)+back+girl;if(pics[id])return pics[id];
  if(!pr){const r=new THREE.WebGLRenderer({antialias:true,alpha:true});r.setPixelRatio(2);r.setSize(200,260);const sc=new THREE.Scene(),c=new THREE.PerspectiveCamera(36,200/260,.1,20);
    sc.add(new THREE.HemisphereLight('#fff','#776655',1.15));c.position.set(0,1.3,4.1);c.lookAt(0,1.17,0);pr={r,sc,c}}
  const k=kid(!!girl,look);scene.remove(k);k.dust.forEach(d=>scene.remove(d));k.rotation.y=back?2.5:.3;pr.sc.add(k);pr.r.render(pr.sc,pr.c);const url=pr.r.domElement.toDataURL();pr.sc.remove(k);return pics[id]=url}
// head-and-shoulders photo of the player's own 3D character, for the home screen badge
let fr;const faces={};
function portrait(look,girl){const id=JSON.stringify(look)+girl;if(faces[id])return faces[id];
  if(!fr){const r=new THREE.WebGLRenderer({antialias:true,alpha:true});r.setSize(384,384);const sc=new THREE.Scene(),c=new THREE.PerspectiveCamera(24,1,.1,20),
      key=new THREE.DirectionalLight('#ffe6c4',.6),rim=new THREE.DirectionalLight('#bfe3ff',.55);key.position.set(2,3,4);rim.position.set(-3,2,-2);
    sc.add(new THREE.HemisphereLight('#eef6ff','#7a604c',.8),key,rim);c.position.set(0,1.82,3.45);c.lookAt(0,1.77,0);fr={r,sc,c}}
  const k=kid(girl,look);scene.remove(k);k.dust.forEach(d=>scene.remove(d));k.rotation.y=.22;k.eyes.forEach(e=>e.scale.set(1.16,1.18,1));
  fr.sc.add(k);fr.r.render(fr.sc,fr.c);const url=fr.r.domElement.toDataURL();fr.sc.remove(k);return faces[id]=url}
let trial=null,tr,ang=.35,drag=null,seen=0;
let tp;const shots={};
function shot(t,v){const girl=S.look.g==='girl',id=t+v+girl;if(shots[id])return shots[id];
  if(!tp){const r=new THREE.WebGLRenderer({antialias:true,alpha:true});r.setPixelRatio(2);r.setSize(240,240);const sc=new THREE.Scene(),c=new THREE.PerspectiveCamera(30,1,.05,20),l=new THREE.DirectionalLight('#fff',.55);l.position.set(2,3,4);sc.add(new THREE.HemisphereLight('#fff','#55483c',.85),l);tp={r,sc,c}}
  const k=kid(girl,{[t]:v},true);scene.remove(k);k.dust.forEach(d=>scene.remove(d));k.rotation.y=t==='bag'?2.75:.55;tp.sc.add(k);k.updateMatrixWorld(true);const box3=new THREE.Box3();
  k.traverse(m=>{if(m.isMesh){m.visible=m.userData.part===t;if(m.visible)box3.expandByObject(m)}});
  const mid=box3.getCenter(new THREE.Vector3()),z=box3.getSize(new THREE.Vector3()),dist=Math.max(z.x,z.y)*1.7+z.z/2;tp.c.position.set(mid.x,mid.y+dist*.18,mid.z+dist);tp.c.lookAt(mid);tp.r.render(tp.sc,tp.c);tp.sc.remove(k);return shots[id]=tp.r.domElement.toDataURL()}
const icon=(t,v)=>t==='cap'&&!v?'<i>∅</i>':`<img alt="" src="${shot(t,v)}">`;
const has=(t,v,price)=>!price||S.own.includes(t+v);
function preview(){const girl=S.look.g==='girl',look=trial?{...S.look,[tab]:trial[0]}:S.look,id=JSON.stringify(look);
  if(tr.id!==id){tr.id=id;if(tr.k)tr.sc.remove(tr.k);const k=tr.k=kid(girl,look);scene.remove(k);k.dust.forEach(d=>scene.remove(d));tr.sc.add(k)}}
function shop(note){const el=$('shop');if(!$('try')){el.innerHTML='<aside><canvas id="try" aria-label="Your character. Drag to rotate"></canvas><b id="tn"></b><button id="buy" data-buy="1"></button></aside><section id="sr"></section>';
    const cv=$('try'),r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});r.setPixelRatio(Math.min(devicePixelRatio,2));r.setSize(300,440,false);
    const sc=new THREE.Scene(),c=new THREE.PerspectiveCamera(36,300/440,.1,20);sc.add(new THREE.HemisphereLight('#fff','#776655',1.15));c.position.set(0,1.22,4.35);c.lookAt(0,1.17,0);tr={r,sc,c,id:''};
    cv.onpointerdown=e=>{drag=e.clientX;cv.setPointerCapture(e.pointerId)};cv.onpointermove=e=>{if(drag!==null){ang+=(e.clientX-drag)*.04;drag=e.clientX}};cv.onpointerup=cv.onpointercancel=()=>drag=null}
  $('sr').innerHTML=`<nav><b>🪙 ${S.coins}</b>${Object.keys(ITEMS).map(n=>`<button data-tab="${n}" class="${n===tab?'sel':''}">${n}</button>`).join('')}<button data-close="1" aria-label="Close">✕</button></nav>
  <div class="grid">${ITEMS[tab].map(([v,name,price],i)=>{const worn=(S.look[tab]||'')===v,on=trial?trial[0]===v:worn;return`<button class="item${on?' sel':''}" data-i="${i}">${icon(tab,v)}<span>${name}</span><small>${worn?'✓ Wearing':has(tab,v,price)?'Wear':'🪙 '+price}</small></button>`}).join('')}</div><p>${note||''}</p>`;
  $('buy').hidden=!trial;if(trial)$('buy').textContent=`Buy for 🪙 ${trial[2]}`;$('tn').textContent=trial?`Trying on: ${trial[1]}`:'Your look';preview()}
function spin(ms){if($('shop').hidden)return;requestAnimationFrame(spin);const dt=Math.min(ms-seen,50)/1000;seen=ms;if(drag===null&&tab!=='bag')ang+=dt*.9;tr.k.rotation.y=ang;tr.r.render(tr.sc,tr.c)}
const wear=v=>{S.look[tab]=v;S.newLook=1;save();sfx('coin');dress(me,S.look)};
function openShop(){trial=null;ang=tab==='bag'?2.6:.35;$('shop').hidden=false;shop();requestAnimationFrame(spin)}
$('shop').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.close){trial=null;return $('shop').hidden=true}
  if(d.tab){tab=d.tab;trial=null;ang=tab==='bag'?2.6:.35;return shop()}
  if(d.buy){const[v,name,price]=trial;if(S.coins<price)return shop(`You need ${price-S.coins} more coins for ${name}.`);S.coins-=price;S.add-=price;S.own.push(tab+v);trial=null;wear(v);return shop(`${name} is yours.`)}
  const it=ITEMS[tab][d.i];if(has(tab,it[0],it[2])){trial=null;wear(it[0])}else trial=it;shop()};
$('solo').addEventListener('click',()=>{dress(0,S.look);dress(1,{g:S.look.g==='girl'?'boy':'girl'})});
$('pub').onclick=()=>{connect('',false,true);immersive()};
function openPlay(){$('playScr').hidden=false;cards()}
$('back').onclick=()=>{if(ws){send({t:'exit'});ws.onclose=null;ws.close()}room='';$('playScr').hidden=true;$('msg').textContent='Two friends, one forest.'};
let user=null,uid=null,utag=null,syncing=false;
const wipe=()=>{try{localStorage.removeItem('tt');localStorage.removeItem('adv')}catch{}};
function askDelete(){$('delpw').value=$('delmsg').textContent='';$('del').showModal()}
$('delno').onclick=()=>$('del').close();
$('delyes').onclick=async()=>{const b=$('delyes');b.disabled=true;
  try{const r=await fetch('/api/delete',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({password:$('delpw').value})});
    if(!r.ok)throw Error((await r.json().catch(()=>({}))).detail||'Could not delete. Try again.');
    user=null;wipe();location.reload()}
  catch(e){$('delmsg').textContent=e.message;b.disabled=false}};
// account progress lives on the server; this device keeps a copy plus unsent changes
async function sync(){if(!user||syncing)return;syncing=true;let again=false;
  const first=!S.who,add=S.add,look=S.newLook||(first&&Object.keys(S.look).length)?S.look:null;S.newLook=0;
  try{const r=await fetch('/api/sync',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({first,coins:S.coins,add,level:saved(),own:S.own,look})});
    if(!r.ok)throw 0;const d=await r.json();
    S.who=uid;S.add-=add;S.coins=Math.max(0,d.coins+S.add);S.own=[...new Set([...d.own,...S.own])];
    if(d.look&&!S.newLook&&JSON.stringify(d.look)!==JSON.stringify(S.look)){S.look=d.look;if(!playing)dress(0,S.look)}
    if(d.level>saved()){try{localStorage.setItem('adv',d.level)}catch{}if(!playing)pick=null}
    cards();keep();again=!!(S.add||S.newLook||saved()>d.level)
  }catch{if(look)S.newLook=1}
  syncing=false;if(again)sync()}
fetch('/api/me?who='+encodeURIComponent(S.who||'')).then(r=>r.json()).then(d=>{if(d.gone){wipe();return location.reload()}user=d.name;uid=d.id;utag=d.tag;if(!user)return;
  inbox();
  if(S.who&&S.who!==uid){Object.assign(S,{coins:0,own:[],look:{},add:0,newLook:0,who:''});try{localStorage.removeItem('adv')}catch{}pick=null;keep();cards();dress(0,S.look)}
  sync()}).catch(()=>{});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});
setInterval(()=>{if(!playing&&!document.hidden)sync()},15000);
async function signInOut(){if(!user)return location.href='/login';await sync();await fetch('/api/logout',{method:'POST'});
  if(S.who&&!S.add)try{localStorage.removeItem('tt');localStorage.removeItem('adv')}catch{}location.reload()}
// Chrome tab: first tap hides the address bar; Install appears when Chrome allows it
addEventListener('pointerup',()=>{if(matchMedia('(pointer:coarse)').matches&&!document.fullscreenElement&&!matchMedia('(display-mode: fullscreen),(display-mode: standalone)').matches)immersive()});
// the installed app may turn to landscape by itself, without a tap
const landscape=()=>screen.orientation?.lock?.('landscape').catch(()=>{});
landscape();document.addEventListener('visibilitychange',()=>{if(!document.hidden)landscape()});
navigator.serviceWorker?.register('/sw.js').catch(()=>{});
let ask;addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e});
function install(){if(ask)ask.prompt();ask=null}
const api=async(path,body)=>{const r=await fetch('/api/'+path,body&&{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}),d=await r.json().catch(()=>({}));if(!r.ok)throw Error(typeof d.detail==='string'?d.detail:'Something went wrong.');return d};
const oops=e=>$('pmsg').textContent=e.message;
const el=(tag,text,cls)=>{const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e};
const post=(path,id)=>api(path,{id}).then(card).catch(oops);
function row(name,note,actions){const p=el('p',''),who=el('span',name,'who'),acts=el('span','','acts');if(note)who.append(el('small',note));
  for(const [label,fn,cls] of actions){const b=el('button',label,cls);b.type='button';b.onclick=()=>fn(b);acts.append(b)}p.append(who,acts);return p}
// the "1 new" tag on the profile button
let fresh={new:0,requests:0};
function badge(n){fresh=n;for(const [id,v,t] of [['aNew',n.requests,' new'],['aMsgNew',n.new,'']]){const b=$(id);if(b){b.textContent=v+t;b.hidden=!v}}}
const inbox=()=>user&&api('inbox').then(badge).catch(()=>{});
async function card(){const d=await api('card');$('pa').value=d.age||'';$('sage').textContent=d.age||'–';
  $('reqbox').hidden=!d.requests.length;
  $('reqs').replaceChildren(...d.requests.map(f=>row(f.name,'wants to be your friend',[['Accept',()=>post('friend',f.id),'go'],['Decline',()=>post('unfriend',f.id)]])));
  $('flist').replaceChildren(...d.friends.map(f=>{const acts=[['Remove',b=>{if(b.textContent==='Remove')b.textContent='Confirm remove';else post('unfriend',f.id)},'quiet']];
    const p=row(f.name,f.mutual?status(f):'waiting for them to add you',acts);if(f.mutual)p.classList.add(f.online?'on':'off');return p}));
  if(!d.friends.length)$('flist').replaceChildren(el('p','No friends yet. Search by name or user ID.','empty'));
  inbox()}
let chat=null,chatSeen='';
const clock=t=>new Date(t).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});
function status(f){if(f.online)return 'Online';if(!f.seen)return 'Offline';
  const m=Math.max(1,Math.floor((Date.now()-new Date(f.seen))/60000));
  return m<60?m+' min ago':'Long time ago'}
async function loadChat(){const id=chat;if(!id)return;const d=await api('messages?friend='+id);if(chat!==id)return;
  $('cname').replaceChildren(el('span',d.name),el('small',status(d),d.online?'on':'off'));
  const key=JSON.stringify(d.messages);if(key===chatSeen)return;chatSeen=key;
  $('clog').replaceChildren(...d.messages.map(m=>{const p=el('p','',m.mine?'mine':''),meta=el('small',clock(m.at));
    if(m.mine){const t=el('i',m.state==='sent'?'✓':'✓✓',m.state);t.title=m.state;meta.append(t)}p.append(el('span',m.text),meta);return p}));
  if(!d.messages.length)$('clog').replaceChildren(el('p','No messages yet. Say hello 👋','empty'));$('clog').scrollTop=$('clog').scrollHeight;inbox()}
function showChat(id){chat=id;chatSeen='';$('chat').hidden=!id;$('social').hidden=$('chats').hidden=!!id;$('pmsg').textContent='';$('clog').replaceChildren();$('cname').textContent='';const l=$('lobby');$('ctext').value=id&&l&&!l.hidden?'Join my private room. Code: '+l.dataset.code:''}
const openChat=id=>{showChat(id);loadChat().then(()=>$('chat').scrollIntoView({block:'nearest'})).catch(oops)};
for(const e of '😀 😂 🤣 😊 😍 🥰 😘 😎 🤔 😴 😢 😭 😡 😱 🤯 🥳 👍 👎 👏 🙏 💪 👋 ❤️ 💔 🔥 🎉 ⭐ 🎲 🏆 🌳 🚪 😜'.split(' ')){const b=el('button',e);b.type='button';b.onclick=()=>{$('emo').hidden=true;sendChat(e)};$('emo').append(b)}
$('emob').onclick=()=>$('emo').hidden=!$('emo').hidden;
// faster refresh while a chat is open, and an online heartbeat during play
setInterval(()=>{if(!playing&&!document.hidden&&$('prof').open&&chat)loadChat().catch(oops)},3000);
setInterval(()=>{if(playing&&!document.hidden)inbox()},20000);
$('cback').onclick=()=>{showChat(null);($('prof').classList.contains('msgs')?loadChats():card()).catch(oops)};
function sendChat(text,typed){const b=$('csend');if(!text||b.disabled)return;b.disabled=true;
  api('message',{id:chat,text}).then(()=>{if(typed)$('ctext').value='';$('pmsg').textContent='';return loadChat()}).catch(oops).finally(()=>b.disabled=false)}
$('csend').onclick=()=>sendChat($('ctext').value.trim(),true);
$('csend').onpointerdown=e=>e.preventDefault(); // keeps the phone keyboard open
async function loadChats(){const d=await api('chats');
  $('clist').replaceChildren(...d.map(f=>{const p=el('button','',f.online?'on':'off'),who=el('span',f.name,'who');p.type='button';
    who.append(el('small',f.text?(f.mine?'You: ':'')+f.text:'Say hello 👋'));p.append(who,el('small',f.at?clock(f.at):''));
    if(f.unread)p.append(el('b',f.unread));p.onclick=()=>openChat(f.id);return p}));
  if(!d.length)$('clist').replaceChildren(el('p','No chats yet. Add friends from My profile.','empty'));inbox()}
function openMessages(){$('prof').classList.add('msgs');showChat(null);$('acc').hidden=!user;$('clist').replaceChildren();
  $('pmsg').textContent=user?'':'Sign in to send messages.';$('prof').showModal();if(user)loadChats().catch(oops)}
$('ctext').onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')$('csend').click()};
setInterval(()=>{if(playing||document.hidden)return;if($('prof').open&&chat)loadChat().catch(oops);else if($('prof').open&&user&&$('prof').classList.contains('msgs'))loadChats().catch(oops);else inbox()},8000);
const face=()=>{const girl=S.look.g==='girl';$('pface').src=picture(S.look,false,girl);
  for(const b of $('pg').children)b.setAttribute('aria-pressed',(b.dataset.g==='girl')===girl)};
function openProfile(){$('prof').classList.remove('msgs');$('pmsg').textContent='';$('found').replaceChildren();showChat(null);
  $('pid').textContent=user?'ID: '+utag:'Sign in to get a user ID, change your name and add friends.';$('acc').hidden=!user;$('pn').value=user||'';
  $('pname').textContent=user||'Guest explorer';face();$('sage').textContent='–';$('smaps').textContent=Math.min(saved(),LEVELS.length)+'/'+LEVELS.length;$('scoin').textContent=S.coins;$('sfit').textContent=S.own.length;
  $('pown').textContent=Object.entries(ITEMS).flatMap(([t,l])=>l.filter(x=>x[2]&&S.own.includes(t+x[0])).map(x=>`${x[1]} (${t})`)).join(', ')||'Nothing yet.';
  $('prof').showModal();if(user)card().catch(oops)}
$('px').onclick=()=>$('prof').close();
$('pg').onclick=e=>{const g=e.target.dataset.g;if(!g||g===(S.look.g||'boy'))return;S.look={...S.look,g};S.newLook=1;dress(0,S.look);save();face()};
$('psave').onclick=()=>api('card',{name:$('pn').value,age:$('pa').value}).then(()=>location.reload()).catch(oops);
$('pfind').onclick=()=>api('search?q='+encodeURIComponent($('pq').value.trim())).then(d=>{
  $('found').replaceChildren(...d.map(f=>row(f.name,'',[['Add',b=>api('friend',{id:f.id}).then(card).then(()=>{b.textContent='Added';b.disabled=true}).catch(oops),'go']])));
  $('pmsg').textContent=d.length?'':'No player found.'}).catch(oops);
save();dress(0,S.look);cards();build(0);requestAnimationFrame(frame);

// refit after screen off or app switch
const refit=()=>{if(!document.hidden)for(const ms of[100,600,1500])setTimeout(()=>dispatchEvent(new Event('resize')),ms)};
document.addEventListener('visibilitychange',refit);addEventListener('focus',refit);
// small floating chat keyboard in place of the big phone keyboard
if(matchMedia('(pointer:coarse)').matches){
  const t=$('ctext'),kb=el('div');kb.id='kb';kb.hidden=true;$('prof').append(kb);t.inputMode='none';
  const show=on=>{kb.hidden=!on;$('prof').classList.toggle('kb',on)};
  const press=k=>{
    if(k==='⌫')t.value=Array.from(t.value).slice(0,-1).join('');
    else if(k==='Send')$('csend').click();
    else if(k==='✕')t.blur();
    else if(k==='Phone ⌨'){t.blur();t.inputMode='text';t.focus()}
    else if(t.value.length<t.maxLength)t.value+=k==='Space'?' ':k};
  // shows the typed text above the keys, so the keyboard never hides it
  const view=el('p');view.id='kbv';kb.append(view);
  setInterval(()=>{const text=t.value||'Write a message';if(!kb.hidden&&view.textContent!==text){view.textContent=text;view.scrollTop=view.scrollHeight}},100);
  for(const keys of[...'1234567890 qwertyuiop asdfghjkl zxcvbnm,.?'.split(' ').map(s=>[...s]),['Phone ⌨','Space','⌫','Send','✕']]){
    const row=el('div');
    for(const k of keys){const b=el('button',k);b.type='button';b.onpointerdown=e=>{e.preventDefault();press(k)};row.append(b)}
    kb.append(row)}
  t.addEventListener('focus',()=>{if(t.inputMode==='none'){show(true);setTimeout(()=>t.scrollIntoView({block:'nearest'}),50)}});
  t.addEventListener('blur',()=>{show(false);t.inputMode='none'});
}

// some phones change the screen size without telling the page: check and redraw
let lastSize=innerWidth+'x'+innerHeight;
setInterval(()=>{const size=innerWidth+'x'+innerHeight;if(size!==lastSize){lastSize=size;dispatchEvent(new Event('resize'))}},300);

// ask before leaving a game (own box, because confirm() would show the site address)
document.body.insertAdjacentHTML('beforeend','<dialog id="sure"><p>Are you sure you want to leave the game?</p><form method="dialog"><button value="no">No</button><button value="yes">Yes</button></form></dialog>');
$('home').onclick=()=>{$('sure').returnValue='';$('sure').showModal()};
$('sure').onclose=()=>{if($('sure').returnValue==='yes')quit()};
