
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
let ratio=Math.min(devicePixelRatio,2),spent=0,frames=0;const SHARP=Math.min(devicePixelRatio,1.5);
const gl=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});gl.setPixelRatio(ratio);gl.setSize(innerWidth,innerHeight);gl.shadowMap.enabled=!LOW;document.body.prepend(gl.domElement);
const sun=new THREE.DirectionalLight('#fff3d0',.8);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-18,right:18,top:16,bottom:-16});
const hemi=new THREE.HemisphereLight('#fff','#3f6b2f',.7);scene.add(hemi,sun,sun.target);
gl.shadowMap.type=THREE.PCFShadowMap;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;
const wind={value:0};
const disc=new THREE.Mesh(new THREE.SphereGeometry(2.2,24,16),new THREE.MeshBasicMaterial({color:'#fff2b0',fog:false}));scene.add(disc);
function mesh(g,c,x,y,z,parent){const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:c}));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;parent.add(m);return m}
const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d),ball=r=>new THREE.SphereGeometry(r,14,10),tube=(a,b,h)=>new THREE.CylinderGeometry(a,b,h,14),rock=r=>new THREE.DodecahedronGeometry(r);
const clouds=Array.from({length:7},()=>{const c=new THREE.Group();[[0,0,1.4],[1.4,-.2,1.05],[-1.4,-.3,.95],[.6,.5,.9],[-.7,.3,.8]].forEach(([x,y,r])=>{const m=mesh(ball(r),'#fff',x,y,0,c);m.castShadow=m.receiveShadow=false;m.material.emissive.set('#555');m.scale.y=.7});scene.add(c);return c});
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
let STRAND;   // painted hair strands: [down the head, along a lock]
const strand=()=>STRAND=STRAND||[0,1].map(h=>canvasTex(256,g=>{g.fillStyle='#cccccc';g.fillRect(0,0,256,256);for(let i=0;i<420;i++){const a=(i*61)%256;g.strokeStyle=['#ffffff','#808080','#eeeeee','#a6a6a6'][i%4];g.lineWidth=1+i%3;g.beginPath();
  if(h){g.moveTo(0,a);g.bezierCurveTo(85,a+5,170,a-5,256,a)}else{g.moveTo(a,0);g.bezierCurveTo(a+5,85,a-5,170,a,256)}g.stroke()}}));
function kid(girl,o={}){
  const k=new THREE.Group(),body=new THREE.Group(),skin='#e8ad80',shirt=o.shirt||(girl?'#ee2f63':'#1d1f25'),hair=girl?'#43200f':'#4a2511',low=o.pants||(girl?skin:'#22242b'),shin=o.pants||(girl?skin:'#5d606a');k.add(body);
  let part='';const add=(g,c,x,y,z,p=body)=>{const m=mesh(g,c,x,y,z,p);m.userData.part=part;return m},joint=(p,x,y)=>{const g=new THREE.Group();g.position.set(x,y,0);p.add(g);return g};
  part='shirt';add(new THREE.LatheGeometry([[0,.82],[.17,.83],[.195,.9],[.19,1.05],[.232,1.23],[.19,1.32],[.09,1.36],[0,1.37]].map(q=>new THREE.Vector2(...q)),32),shirt,0,0,0).scale.z=.75;part=girl?'shirt':'pants';add(girl?tube(.19,.42,.42):tube(.2,.21,.2),girl?shirt:(o.pants||'#22242b'),0,girl?.74:.76,0);
  part='bag';const bc=o.bag||(girl?'#7a3fb0':'#e8a21a'),dark=new THREE.Color(bc).multiplyScalar(.62),metal='#d5dade';
  const soft=(w,h,d,r,c,x,y,z)=>{const p=new THREE.Shape(),a=w/2-r,b=h/2-r,q=Math.PI/2;[[a,b],[-a,b],[-a,-b],[a,-b]].forEach(([u,v],i)=>p.absarc(u,v,r,i*q,(i+1)*q));
    const g=new THREE.ExtrudeGeometry(p,{depth:d-.05,bevelThickness:.025,bevelSize:.022,bevelOffset:-.022,bevelSegments:4,curveSegments:10});g.center();return add(g,c,x,y,z)};
  soft(.38,.4,.17,.09,bc,0,1.08,-.245);soft(.39,.17,.19,.075,dark,0,1.215,-.25);soft(.28,.17,.08,.05,bc,0,.98,-.34);
  add(box(.22,.014,.008),metal,0,1.032,-.383);add(box(.018,.05,.008),'#ffd45a',.095,1.008,-.388);
  for(let i=-4;i<=4;i++)add(box(.015,.006,.006),'#fff',i*.026,.93,-.382);
  add(tube(.032,.032,.012),'#ffd45a',0,1.23,-.35).rotation.x=1.5708;add(new THREE.TorusGeometry(.055,.014,8,20,Math.PI),dark,0,1.31,-.26);
  add(tube(.033,.033,.2),'#39a9ff',.244,1.11,-.245);add(tube(.018,.018,.04),'#fff',.244,1.225,-.245);
  [-1,1].forEach(d=>{soft(.075,.17,.13,.03,dark,d*.208,.985,-.245);add(box(.032,.14,.012),'#2b2b2b',d*.095,1.15,-.35);add(box(.052,.034,.02),metal,d*.095,1.095,-.357);
    add(box(.055,.46,.022),dark,d*.1,1.1,.18);add(box(.072,.034,.022),metal,d*.1,.99,.19);
    const t=add(new THREE.TorusGeometry(.172,.022,8,24,Math.PI),dark,d*.1,1.29,0);t.rotation.y=1.5708;t.scale.y=.75;
    add(box(.11,.05,.03),'#fff',d*.07,1.31,.15).rotation.z=d*.5});
  add(box(.2,.022,.012),dark,0,1.17,.19);add(box(.045,.04,.022),'#2b2b2b',0,1.17,.195);
  part='';add(tube(.07,.08,.14),skin,0,1.38,0);{const face=new THREE.SphereGeometry(.27,48,36),p=face.attributes.position;
    for(let i=0;i<p.count;i++){const low=Math.max(0,-p.getY(i)/.27);p.setX(i,p.getX(i)*(1-.24*low*low));if(p.getZ(i)<0)p.setZ(i,p.getZ(i)*(1-.15*low))}
    face.computeVertexNormals();add(face,skin,0,1.66,0).scale.y=1.05}
  add(ball(.17),skin,0,1.55,.05).scale.set(1,.8,1.05);add(ball(.235),shirt,0,1.3,0).scale.set(1.2,.48,.74);
  add(new THREE.TorusGeometry(.085,.022,8,24),shirt,0,1.32,0).rotation.x=1.5708;
  part='cap';if(o.cap){const[a,c]=o.cap.split(':');
    if(a==='hat'){add(tube(.48,.48,.04),c,0,1.86,0);add(tube(.22,.27,.22),c,0,1.97,0)}
    else if(a==='crown'){add(tube(.24,.22,.1),c,0,1.95,0);for(let i=0;i<6;i++)add(new THREE.ConeGeometry(.06,.14,4),c,Math.cos(i*1.047)*.2,2.07,Math.sin(i*1.047)*.2)}
    else{add(new THREE.SphereGeometry(.31,16,8,0,7,0,1.25),a,0,1.73,0);add(box(.32,.04,.24),a,0,1.83,.32)}}
  part='';k.eyes=[];k.brows=[];
  const arc=(pts,r,c,p)=>add(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(...pts.map(q=>new THREE.Vector3(...q))),12,r,6),c,0,0,0,p);
  // the face surface, and a smooth patch laid on it between two curves (eyes, lips, nose)
  const skinZ=(X,Y)=>{const y=(Y-1.66)/1.05,low=Math.max(0,-y/.27),q=X/(1-.24*low*low);return Math.sqrt(Math.max(0,.0729-q*q-y*y))};
  const lay=(p,c,x0,x1,top,bot,off,puff=0,n=28,m=8)=>{const v=[],ix=[],o=p.position;
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,lo=bot(x),y=lo+(Math.max(top(x),lo)-lo)*j/m;
      v.push(x,y,skinZ(o.x+x,o.y+y)+off+puff*Math.sin(Math.PI*j/m)-o.z)}
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;ix.push(a,a+1,b,a+1,b+1,b)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(v.length/3*2),2));g.setIndex(ix);g.computeVertexNormals();return add(g,c,0,0,0,p)};
  for(const d of[-1,1]){add(ball(.058),skin,d*.262,1.65,-.01).scale.set(.4,1,.72);const e=joint(body,d*.106,1.69),w=.058;
    const curve=x=>Math.max(0,1-x*x/(w*w)),top=x=>.039*Math.pow(curve(x),.7)+.11*x*d,bot=x=>-.03*Math.pow(curve(x),.8)+.11*x*d;
    const round=(c,r,cx,cy,off)=>{const h=x=>Math.sqrt(Math.max(0,r*r-(x-cx)*(x-cx)));lay(e,c,cx-r,cx+r,x=>Math.min(top(x),cy+h(x)),x=>Math.max(bot(x),cy-h(x)),off)};
    lay(e,'#f7f3f0',-w,w,top,bot,.004);lay(e,'#d6c8c6',-w,w,top,x=>Math.max(bot(x),top(x)-.009),.0045);
    round('#24120a',.033,0,.002,.005);round(girl?'#8a5326':'#6e4a24',.029,0,.002,.0056);round('#c48a46',.019,0,-.008,.0062);round('#0c0503',.015,0,.004,.0068);
    round('#ffffff',.0078,.01,.014,.0076);round('#ffffff',.0036,-.011,-.008,.0076);
    lay(e,'#1d0e09',-w-.002,w+.002,x=>top(x)+(girl?.0105:.0075)*Math.sqrt(curve(x*.93))+.001,x=>top(x)-.0015,.008);   // upper lash line
    lay(e,'#a9664c',-w*.8,w*.8,x=>bot(x)+.0005,x=>bot(x)-.0022,.0052);                                               // lower lid
    lay(e,'#bd7d5c',-w*.85,w*.85,x=>top(x)+.0215,x=>top(x)+.0195,.0045);                                             // eyelid crease
    if(girl)for(const[x,y,i]of[[.05,.022,0],[.04,.034,1],[.027,.042,2]])arc([[d*x,y,skinZ(d*(.106+x),1.69+y)+.008],[d*(x+.014),y+.006,skinZ(d*(.12+x),1.7+y)+.016],[d*(x+.022-i*.003),y+.02,skinZ(d*(.128+x),1.71+y)+.014]],.0024,'#1d0e09',e);
    k.eyes.push(e);k.brows.push(add(new THREE.TorusGeometry(.064,girl?.007:.0105,6,20,1.35).rotateZ(.9).translate(0,-.062,0),hair,d*.108,1.8,.25))}
  {const nose=new THREE.Object3D();body.add(nose);const bump=(x,y)=>{const g=(a,b)=>Math.exp(-a*a-b*b),Y=y-1.66;
      return .012*g(x/.015,(Y+.035)/.045)+.027*g(x/.022,(Y+.068)/.019)+.014*g((Math.abs(x)-.024)/.012,(Y+.075)/.012)};
    const n=36,m=44,v=[],ix=[];for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const x=-.062+.124*i/n,y=1.54+.15*j/m;v.push(x,y,skinZ(x,y)+bump(x,y)-.0016)}
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;ix.push(a,a+1,b,a+1,b+1,b)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(v.length/3*2),2));g.setIndex(ix);g.computeVertexNormals();
    // keep the patch at head height so it moves with the head
    g.translate(0,-1.6,0);nose.position.y=1.6;add(g,skin,0,0,0,nose);
    for(const d of[-1,1])arc([[d*.031,1.584,skinZ(d*.031,1.584)+.006],[d*.02,1.571,skinZ(.02,1.571)+.011],[d*.006,1.575,skinZ(.006,1.575)+.017]],.0019,'#a8654a',nose).position.y=-1.6}
  // closed, gently smiling lips
  k.smile=joint(body,0,1.53);k.smile.position.z=.25;{const w=.061,u=x=>Math.max(0,1-x*x/(w*w)),mid=x=>-.004+.014*x*x/(w*w);
    lay(k.smile,girl?'#c4455f':'#a95a4e',-w,w,x=>mid(x)+.0152*Math.pow(u(x),.65)*(1-.32*Math.exp(-x*x/.00011)),mid,.0035,.004);
    lay(k.smile,girl?'#e0647a':'#c27266',-w*.94,w*.94,mid,x=>mid(x)-.022*Math.pow(u(x),.75),.0035,.006);
    lay(k.smile,girl?'#f294a4':'#d68f83',-.022,.022,x=>mid(x)-.006-.001*x*x/.00048,x=>mid(x)-.006-.005*(1-x*x/.00048),.0102);
    lay(k.smile,'#74302c',-w-.004,w+.004,x=>mid(x)+.0014,x=>mid(x)-.0014,.0108)}
  k.mouth=add(ball(.06),'#6b1f1a',0,1.51,.235);const teeth=add(ball(.04),'#fff',0,.016,.04,k.mouth);teeth.scale.set(1,.28,.6);k.flat=add(box(.1,.022,.02),'#8c3a30',0,1.51,.248);k.mouth.visible=k.flat.visible=false;
  const legs=[-.12,.12].map(x=>{part='pants';const g=joint(k,x,.74);add(tube(.095,.075,.34),low,0,-.17,0,g);g.joint=joint(g,0,-.34);add(ball(.076),shin,0,0,0,g.joint);add(tube(.072,.055,.34),shin,0,-.15,0,g.joint);
    part='shoes';const f=g.foot=joint(g.joint,0,-.3),shoe=o.shoes||(girl?'#d8202c':'#1b1c21');if(!girl&&!o.shoes)add(tube(.075,.08,.14),shoe,0,.02,0,f);add(tube(.064,.064,.1),'#fff',0,.03,0,f);add(ball(.11),shoe,0,-.035,.07,f).scale.set(.9,.72,1.55);add(ball(.115),'#f4f4f4',0,-.085,.07,f).scale.set(.95,.3,1.62);[.06,.12].forEach(z=>add(box(.1,.015,.02),'#fff',0,.018,z,f));return g});
  const arms=[-.3,.3].map(x=>{part='shirt';const g=joint(body,x,1.27);add(ball(.09),shirt,0,0,0,g);add(tube(.085,.07,.27),shirt,0,-.13,0,g);g.joint=joint(g,0,-.28);part='';add(ball(.068),skin,0,0,0,g.joint);add(tube(.055,.045,.26),skin,0,-.12,0,g.joint);
    add(box(.1,.08,.055),skin,0,-.28,0,g.joint);const f=g.fingers=joint(g.joint,0,-.32);[-.036,-.012,.012,.036].forEach(v=>add(tube(.013,.011,.08),skin,v,-.035,0,f));add(tube(.017,.013,.07),skin,-x*.2,-.28,.035,g.joint).rotation.z=x>0?-.7:.7;return g});
  // each shop item has its own design
  const gold='#ffd21a',white='#ffffff',steel='#c9d0d6',ink='#15181c',rope='#c9a063';
  const ring=(r,t,c,x,y,z,p)=>{const m=add(new THREE.TorusGeometry(r,t,8,28),c,x,y,z,p);m.rotation.x=1.5708;return m},band=(y,c,r=.218)=>ring(r,.014,c,0,y,0).scale.y=.76;
  part='shirt';const sh=o.shirt;
  if(sh==='#2f7de1')[.95,1.05,1.15].forEach((y,i)=>band(y,white,.2+i*.012));
  if(sh==='#2f9e44'){add(ball(.17),sh,0,1.33,-.14).scale.set(1.2,.7,.8);add(box(.22,.12,.03),'#1f6e30',0,.97,.155);[-.04,.04].forEach(x=>add(tube(.007,.007,.18),white,x,1.18,.19))}
  if(sh==='#f08c00'){add(box(.34,.045,.02),white,0,1.19,.17);ring(.055,.012,white,0,1.06,.178).rotation.x=0;band(.9,white,.2)}
  if(sh==='#222222'){add(box(.018,.44,.012),steel,0,1.06,.18);ring(.11,.035,ink,0,1.32,0);[-1,1].forEach(d=>{add(box(.09,.02,.02),steel,d*.12,.97,.17);[0,1,2].forEach(i=>add(ball(.016),steel,d*(.22+i*.04),1.36-i*.012,.04))})}
  if(sh==='#8e44ad'){band(.85,gold,.2);ring(.1,.022,gold,0,1.33,0);add(box(.06,.55,.014),gold,0,1.08,.185).rotation.z=.65;add(ball(.045),'#ff3355',.09,1.18,.19);[-1,1].forEach(d=>add(tube(.09,.1,.04),gold,d*.3,1.36,0))}
  part='pants';const pn=o.pants;
  legs.forEach((g,i)=>{const d=i?1:-1;
    if(pn==='#2f7de1'){add(box(.008,.3,.012),'#ffcc66',d*.09,-.16,0,g);add(box(.09,.1,.012),'#1d5fb8',0,-.08,-.095,g);add(ball(.012),gold,d*.04,-.03,.095,g)}
    if(pn==='#2f9e44'){add(box(.06,.13,.12),'#1f6e30',d*.1,-.2,0,g);add(box(.07,.035,.13),'#14501f',d*.102,-.13,0,g)}
    if(pn==='#f08c00'){add(box(.012,.32,.04),white,d*.092,-.17,0,g);add(box(.012,.3,.04),white,d*.07,-.16,0,g.joint)}
    if(pn==='#222222'){add(ball(.085),'#5b6470',0,0,.035,g.joint).scale.z=.6;[-.07,.07].forEach(y=>ring(.08,.012,steel,0,y,0,g.joint))}
    if(pn==='#f4f4f4'){add(box(.012,.33,.03),gold,d*.093,-.17,0,g);ring(.066,.016,gold,0,-.27,0,g.joint)}});
  part='shoes';const so=o.shoes;
  legs.forEach(g=>{const f=g.foot;[-1,1].forEach(d=>{
    if(so==='#2f9e44')[0,.07].forEach(z=>add(box(.008,.09,.022),white,d*.085,-.035,z,f).rotation.x=.5);
    if(so==='#f4f4f4'){add(box(.008,.03,.2),'#e5394b',d*.085,-.03,.06,f);add(box(.008,.02,.14),'#2f7de1',d*.086,-.065,.06,f)}
    if(so===gold){const w=add(new THREE.ConeGeometry(.045,.19,4),white,d*.12,.02,-.08,f);w.rotation.x=-1.1;w.scale.x=.3;add(box(.008,.035,.2),'#fff3a0',d*.086,-.04,.05,f)}});
    if(so==='#f08c00'){add(tube(.085,.09,.12),so,0,.02,0,f);ring(.087,.015,white,0,.08,0,f)}
    if(so==='#222222'){add(tube(.085,.095,.22),ink,0,.07,0,f);[.02,.09,.15].forEach(y=>add(box(.09,.014,.02),steel,0,y,.09,f));add(box(.19,.05,.36),'#55402c',0,-.11,.07,f)}});
  part='cap';const cp=(o.cap||'').split(':').pop();
  if(cp==='#2f7de1')add(tube(.06,.06,.02),white,0,1.93,.29).rotation.x=1.25;
  if(cp==='#222222'){ring(.31,.022,steel,0,1.72,0).rotation.x=0;[-1,1].forEach(d=>add(tube(.1,.1,.08),'#ff3b6b',d*.31,1.69,0).rotation.z=1.5708)}
  if(cp==='#e5394b'){const p=new THREE.Group();p.position.y=1.4;body.add(p);add(tube(.012,.012,.12),steel,0,.68,0,p);[gold,'#2f7de1'].forEach((c,i)=>add(box(.2,.012,.05),c,i?.1:-.1,.74,0,p))}
  if(cp==='#d9b25a'){ring(.245,.028,'#b02030',0,1.91,0);add(ball(.05),'#ff7ab8',.22,1.93,.12);add(ball(.022),gold,.24,1.95,.155)}
  if(cp===gold)for(let i=0;i<6;i++){add(ball(.035),i%2?'#ff3355':'#33aaff',Math.sin(i*1.047)*.235,1.95,Math.cos(i*1.047)*.235);add(ball(.022),white,Math.cos(i*1.047)*.2,2.15,Math.sin(i*1.047)*.2)}
  part='bag';const n={'#2f7de1':1,'#2f9e44':2,'#222222':3,'#e5394b':4,'#ffd21a':5}[o.bag]||0;
  const coil=x=>[0,1,2].forEach(i=>{ring(.075,.015,rope,x,1.04+i*.012,-.36-i*.012).rotation.x=.25});
  if(n>0){add(tube(.072,.072,.46),n>3?'#2f7d4f':'#d8553a',0,1.355,-.27).rotation.z=1.5708;[-.13,.13].forEach(x=>ring(.077,.012,ink,x,1.355,-.27).rotation.set(0,1.5708,0))}
  if(n>1){coil(-.23);add(tube(.038,.038,.22),'#ff5ca8',-.25,.94,-.25);add(tube(.02,.02,.04),white,-.25,1.07,-.25)}
  if(n>2){add(tube(.06,.06,.4),'#5b6470',0,.83,-.3).rotation.z=1.5708;const a=new THREE.Group();a.position.set(-.17,1.4,-.33);body.add(a);add(tube(.007,.007,.42),steel,0,.16,0,a);add(ball(.028),'#ff2222',0,.38,0,a)}
  if(n>3){add(tube(.045,.045,.1),gold,.25,.86,-.34).material.emissive.set('#aa6a00');ring(.035,.008,ink,.25,.93,-.34).rotation.x=0;add(tube(.016,.016,.5),'#8a5a2c',.2,1.14,-.39).rotation.z=-.35;add(box(.2,.035,.025),steel,.29,1.37,-.39).rotation.z=-.35}
  if(n>4)[-1,1].forEach(d=>{add(tube(.07,.085,.38),steel,d*.27,1.07,-.33);add(new THREE.ConeGeometry(.07,.12,16),'#e5394b',d*.27,1.32,-.33);add(tube(.05,.07,.06),ink,d*.27,.85,-.33);const f=add(new THREE.ConeGeometry(.055,.22,12),'#ff8a00',d*.27,.72,-.33);f.rotation.x=3.1416;f.material.emissive.set('#ff5500');
    [0,1,2].forEach(i=>add(box(.26-i*.05,.055,.015),i%2?white:gold,d*(.43-i*.02),1.3-i*.08,-.31).rotation.z=d*(.5-i*.12))});
  if(n){const b=new THREE.Group(),c=new THREE.Vector3(0,1.08,-.16);b.position.copy(c);body.children.filter(m=>m.userData.part==='bag'&&m.position.z<-.15||m.type==='Group'&&m.position.z<-.3).forEach(m=>{m.position.sub(c);b.add(m)});b.scale.setScalar(1+n*.07);body.add(b)}
  part='';
  const head=k.head=new THREE.Group();head.position.y=1.44;body.add(head);
  body.children.filter(m=>m!==head&&m.position.y>1.42).forEach(m=>{m.position.y-=1.4;head.add(m)});
  head.scale.setScalar(1.34);
  const dome=(r,from,len,t0,t1)=>add(new THREE.SphereGeometry(r,32,16,from,len,t0,t1),hair,0,.28,-.015,head);
  dome(.284,3.1416,3.1416,1.1,girl?1.05:.95);dome(.288,0,6.2832,0,1.15).rotation.x=-.3;
  const V=q=>new THREE.Vector3(...q),light=girl?'#5c2e16':'#69361a';
  const lock=(pts,r,n)=>{const line=new THREE.CubicBezierCurve3(...pts.map(V)),g=new THREE.TubeGeometry(line,16,r,8),p=g.attributes.position;
    for(let i=0;i<p.count;i++){const t=Math.floor(i/9)/16,c=line.getPointAt(t),f=1-t*t*t*.92;p.setXYZ(i,c.x+(p.getX(i)-c.x)*f,c.y+(p.getY(i)-c.y)*f,c.z+(p.getZ(i)-c.z)*f)}
    g.computeVertexNormals();add(g,n%3?hair:light,0,0,0,head).userData.hair=1};
  head.children.forEach(m=>{if(m.geometry&&m.geometry.parameters&&(m.geometry.parameters.radius===.284||m.geometry.parameters.radius===.288))m.userData.hair=0});
  if(girl){
    // side-swept fringe, face curls and long wavy back
    for(let i=0;i<7;i++)lock([[-.09,.57,.1],[.02+i*.01,.61-i*.008,.29-i*.008],[.21,.51-i*.022,.28-i*.014],[.28,.37-i*.026,.18-i*.022]],.046,i);
    for(let i=0;i<4;i++)lock([[-.1,.57,.1],[-.2,.57-i*.012,.23-i*.035],[-.3,.45,.19-i*.05],[-.29,.25-i*.03,.13-i*.05]],.047,i+1);
    [-1,1].forEach(d=>lock([[d*.26,.42,.1],[d*.35,.2,.17],[d*.23,.02,.2],[d*.32,-.15,.13]],.042,1));
    for(let i=0;i<17;i++){const q=Math.PI*(.56+i*.88/16),x=Math.sin(q)*.29,z=Math.cos(q)*.29;
      lock([[x*.25,.55,z*.25],[x*1.2,.46,z*1.2],[x*.92,.08,z*1.02-.02],[x*1.25,-.24-(i%3)*.04,z*1.08]],.078,i)}
    add(box(.11,.035,.03),'#ff4f9a',.22,.49,.18,head).rotation.z=-.6}
  else if(!o.cap){
    // one sculpted style: natural hairline, swept-up front, soft locks, short sides
    head.children.filter(m=>m.userData.hair===0).forEach(m=>head.remove(m));
    const line=[[0,.86],[.4,.83],[.8,.98],[1.08,1.12],[1.3,1.6],[1.48,1.34],[1.75,1.36],[2.1,1.92],[3.1416,2.12]];
    const edge=a=>{const x=Math.abs(a),i=Math.max(1,line.findIndex(q=>q[0]>=x)),[x0,y0]=line[i-1],[x1,y1]=line[i],f=(x-x0)/(x1-x0);
      return y0+(y1-y0)*f*f*(3-2*f)+(x<.9?.11*Math.max(0,Math.sin((a+.25)*2.6))+.05*Math.abs(Math.sin(a*8)):0)};
    const A=160,R=44,pos=[],uv=[],ix=[];
    for(let j=0;j<=R;j++)for(let i=0;i<=A;i++){const a=i/A*6.2832-3.1416,u=j/R,t=u*edge(a),fade=Math.sqrt(1-Math.pow(u,5));
      const quiff=.105*Math.exp(-Math.pow((t-.6)/.4,2))*Math.pow(Math.max(0,Math.cos((a-.3)*.8)),2);
      const lock=Math.pow(Math.abs(Math.sin(a*6.5-t*4.2+Math.sin(t*3))),.45),side=1-.6*Math.min(1,Math.max(0,Math.abs(a)-.8))*Math.min(1,Math.max(0,t-.6));
      const r=.277+fade*(.014+quiff+lock*.02*side*Math.min(1,t*2.5));
      pos.push(Math.sin(t)*Math.sin(a)*r+quiff*.28*fade,.268+Math.cos(t)*r*1.06,Math.sin(t)*Math.cos(a)*r-.006+quiff*.18*fade);uv.push(i/A*3,1-u)}
    for(let j=0;j<R;j++)for(let i=0;i<A;i++){const p=j*(A+1)+i,q=p+A+1;ix.push(p,q,p+1,p+1,q,q+1)}
    const cut=new THREE.BufferGeometry();cut.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));cut.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));cut.setIndex(ix);cut.computeVertexNormals();
    add(cut,hair,0,0,0,head).userData.hair=0}
  k.traverse(m=>{if(m.isMesh){const o=m.material;if(m.isInstancedMesh)return;m.material=new THREE.MeshPhongMaterial({color:o.color,emissive:o.emissive,transparent:o.transparent,opacity:o.opacity,shininess:14,specular:'#1c1c1c'})}});
  k.traverse(m=>{if(m.userData.hair!==undefined){const h=m.material;h.map=strand()[m.userData.hair];h.color.multiplyScalar(1.3);h.shininess=55;h.specular.set('#6a4a32')}});
  Object.assign(k,{limbs:[...legs,...arms],body,idle:0,joy:0,cheer:0,ly:0,phase:0,squash:0,lx:0,vx:0,was:false,dust:[0,1,2,3,4].map(()=>{const d=mesh(ball(.09),'#d9c9a0',0,-20,0,scene);d.castShadow=false;return d})});
  scene.add(k);return k}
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
  Object.assign(P,{x:at(me),y:c.y,vy:0,vx:0,buf:0,coy:0,on:null,face:1});Object.assign(F,{x:at(1-me),y:c.y,tx:at(1-me),ty:c.y,face:1});Object.assign(lastF,{x:F.x,y:F.y});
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
function lobby(code){let e=$('lobby');if(!e){if(!code)return;e=document.createElement('div');e.id='lobby';document.body.append(e)}
  e.hidden=!code;if(!code)return;
  e.innerHTML=`<p>Room code</p><b>${code}</b><p>Waiting for your friend…</p><div><button>Copy code</button> <button>Cancel</button></div>`;
  const [copy,cancel]=e.querySelectorAll('button');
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
  ws.onopen=()=>ws.send(JSON.stringify(again?{code,me}:{code,public:!!open}));
  ws.onclose=()=>{if(room){$('hud').textContent='Reconnecting…';setTimeout(()=>connect(room,true),1500)}else say('Connection lost. Try again.')};
  ws.onmessage=e=>{const m=JSON.parse(e.data);
    if(m.t==='joined'){me=m.me;room=m.code;if(!again){dress(me,S.look);dress(1-me,{});say(me?'Joined. Starting…':open?'Looking for another player…':`Your room code: ${m.code} — send it to your friend`);if(!me&&!open)lobby(m.code)}}
    else if(m.t==='look')dress(1-me,m.look);
    else if(m.t==='start'){gone=false;send({t:'look',look:S.look});go(0);if(!me&&pick){send({t:'sync',level:pick});go(pick)}}
    else if(m.t==='away'){gone=true;$('hud').textContent='Friend disconnected. Waiting…'}
    else if(m.t==='back'){gone=false;send({t:'look',look:S.look});hud();if(!me)send({t:'sync',level,d:deaths,cp:cpi,box:crates.map(c=>[c.x,c.y,c.by])})}
    else if(m.t==='sync'){if(m.level!==level)go(m.level);else if(m.d!==undefined){const fell=m.d>deaths;deaths=m.d;cpi=Math.max(cpi,m.cp);if(fell)restart();m.box.forEach(([x,y,by],i)=>crates[i]&&Object.assign(crates[i],{x,y,by}));light();hud()}}
    else if(m.t==='die'&&m.level===level&&playing){if(m.d>deaths){deaths=m.d;cpi=Math.max(cpi,m.cp);sfx('fall');restart()}if(cpi>m.cp)send({t:'cp',level,i:cpi})}
    else if(m.t==='cp'&&m.level===level&&m.i>cpi){reached(m.i);if(sinceDeath<2)restart(false)}
    else if(m.t==='pos'&&m.level===level&&m.d===deaths)Object.assign(F,{tx:m.x,ty:m.y,face:m.face});
    else if(m.t==='go')go(m.n);
    else if(m.t==='level')next(m.n);
    else if(m.t==='box'&&m.level===level&&crates[m.i])Object.assign(crates[m.i],{x:m.x,y:m.y,by:m.by});
    else if(m.t==='left'){gone=true;room='';playing=false;say('Your friend left the game.')}
    else if(m.t==='error'){room='';playing=false;say(m.msg)}}}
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
async function immersive(){try{await document.documentElement.requestFullscreen();await screen.orientation.lock('landscape')}catch{}}
for(const id of['create','join','solo'])$(id).addEventListener('click',immersive);
function jump(){if(playing)P.buf=.14}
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
  if(P.on){if(P.on.t==='m'){P.x+=F.x-lastF.x;P.y+=F.y-lastF.y}else{P.x+=P.on.d;P.y+=P.on.dy}}
  Object.assign(lastF,{x:F.x,y:F.y});
  const dir=keys.r-keys.l;P.vx=(P.vx||0)+(dir*(P.on?5:3.6)-(P.vx||0))*(1-Math.exp(-dt*(!P.on?10:dir*(P.vx||0)>=0&&dir?11:17)));const nx=P.x+P.vx*dt;if(dir)P.face=dir;
  const nearer=x=>Math.abs(nx-x)<Math.abs(P.x-x);
  const wall=crates.some(c=>c.by<0&&P.y<c.y+.7&&P.y>c.y-.6&&Math.abs(nx-c.x)<.6&&nearer(c.x));
  const shut=gates.some(g=>g.k<.75&&P.y<g.y+5&&P.y>g.y-1&&Math.abs(nx-g.x)<.45&&nearer(g.x));
  const far=!gone&&Math.abs(nx-F.tx)>18&&!nearer(F.tx);
  const mate=!gone&&P.y<F.y+.9&&P.y>F.y-.9&&Math.abs(nx-F.x)<.5&&nearer(F.x);
  if(!far&&!wall&&!mate&&!shut&&nx>-5.6&&nx<L.end-.5&&!plats.some(q=>q.t==='g'&&P.y<q.top-.3&&nx>q.a-.25&&nx<q.b+.25&&!(P.x>q.a-.25&&P.x<q.b+.25)))P.x=nx;else P.vx=0;
  P.vy-=22*(Math.abs(P.vy)<2?.7:P.vy<0?1.1:1)*dt;let ny=P.y+P.vy*dt;P.on=null;
  const extra=crates.filter(c=>c.by<0).map(c=>({a:c.x-.38,b:c.x+.38,top:c.y+.76,off:0,d:0,dy:0,t:'k',solid:true}));
  if(!gone)extra.push({a:F.x-.3,b:F.x+.3,top:F.y+1.3,off:0,d:0,dy:0,t:'m',solid:true});
  for(const q of[...plats,...extra]){if(!q.solid)continue;
    const give=q.t==='g'?.3:q.dy>0?.2:.06;
    if(P.vy<=0&&P.x>q.a+q.off-.25&&P.x<q.b+q.off+.25&&P.y>=q.top-give&&ny<=q.top){ny=q.top;P.vy=0;P.on=q}}
  P.y=ny;
  if(P.on){P.coy=.1;P.ground=P.on}else P.coy=(P.coy||0)-dt;
  if(P.buf>0){P.buf-=dt;if(P.coy>0){sfx(kids[me].girl?'girl':'boy');if(S.sound!==false)footfall(P.ground&&P.ground.t,1.1);kids[me].squash=-.8;P.vy=8.4;P.on=null;P.coy=P.buf=0}}
  if(solo){rest(dt);trySwap(dt)}
  if(P.y<-4.6||hurts(P)||(solo&&(F.y<-4.6||hurts(F))))return die();
  if(solo||!me){
    // a flag is saved only when both children have got that far
    if(P.on)reach[0]=Math.max(reach[0],P.x);if(F.y>-1)reach[1]=Math.max(reach[1],F.x);
    const next=L.checks[cpi+1];
    if(next&&Math.min(...reach)>=next.x-.8&&P.on&&P.y>next.y-.7&&F.y>next.y-.7){reached(cpi+1);send({t:'cp',level,i:cpi})}
    const top=L.p[L.p.length-1].top;
    if(Math.abs(P.x-L.door)<1.5&&P.on&&Math.abs(P.y-top)<.3&&Math.abs(F.x-L.door)<1.5&&Math.abs(F.y-top)<.3){playing=false;finish(level+1)}}}
// movement and expression for one kid
function pose(k,i,ms,run,air,carry,s,c,y){
  const dt=Math.min(.05,Math.max(.001,(ms-(k.ms||ms-16))/1000)),dy=y-k.ly;k.ms=ms;k.ly=y;k.vy=(k.vy||0)+((Math.abs(dy)<1?dy/dt:0)-(k.vy||0))*.45;
  const falling=air&&k.vy<-11,rising=air&&!falling,up=k.vy>0,tuck=1-Math.min(1,Math.abs(k.vy)/9),g1=run?Math.min(1,Math.abs(k.vx)/4.6):0,S1=Math.sin(k.phase)*g1,cheer=ms<k.cheer;
  k.idle=!run&&!air&&!carry&&!cheer?k.idle+1:0;const wave=k.idle>200&&(ms+i*2500)%7000<1800,happy=cheer||wave||ms<k.joy;
  const mix=1-Math.exp(-dt*22),ease=(o,n,v)=>o[n]+=(v-o[n])*mix;
  k.limbs.forEach((g,n)=>{const d=n%2?-1:1,out=-d;let a=0,j=0,z=0;
    if(n<2){let toe=0;
      if(air){if(up){a=n%2?.25-.65*tuck:-.35-.7*tuck;j=n%2?.45+tuck:.9+.7*tuck;toe=.5}else{a=n%2?.15:-.35;j=n%2?.45:.25;toe=-.15;if(falling)j+=Math.sin(ms*.02+n*3)*.3}}
      else if(run){a=S1*d*.95-.1*g1;j=.2*g1+Math.max(0,-c*d)*1.7*g1+Math.max(0,c*d)*.25*g1;toe=.45*Math.max(0,S1*d)-.25*Math.max(0,-S1*d)}
      else if(cheer)j=.25;
      ease(g.foot.rotation,'x',toe)}
    else{z=out*.08;j=-.2;a=Math.sin(ms*.002+i)*.05;
      if(carry){a=-1.1;j=-.65}
      else if(cheer){a=-2.8+Math.sin(ms*.016+n*2)*.3;z=out*.35;j=-.3}
      else if(falling){a=-2.4+Math.sin(ms*.03+n*3)*.6;z=out*.7;j=-.3}
      else if(rising){a=up?(n%2?.6-.3*tuck:-2.3+.7*tuck):-.6;z=out*(up?.25:1);j=up?-.8:-.45}
      else if(run){a=-S1*d*.95-.1;j=-.3-1.05*g1-Math.max(0,S1*d)*.45}
      else if(wave&&n===3){a=0;z=2.5+Math.sin(ms*.012)*.35;j=-.3}
      ease(g.fingers.rotation,'x',run||carry?-1.5:cheer||falling||wave?0:-.4)}
    ease(g.rotation,'x',a);ease(g.rotation,'z',z);ease(g.joint.rotation,'x',j)});
  const lean=run?.08+.16*g1:air?(up?.14:.02):0;ease(k.body.rotation,'x',lean);ease(k.body.rotation,'y',run?S1*.2:0);ease(k.body.rotation,'z',run?c*.035*g1:0);
  k.body.position.z=-Math.sin(k.body.rotation.x)*.74;k.body.position.y=(1-Math.cos(k.body.rotation.x))*.74+(run?Math.abs(Math.sin(k.phase))*.065*g1:air?0:Math.sin(ms*.003+i)*.014);
  if(cheer)k.position.y+=Math.abs(Math.sin(ms*.012))*.18;
  const h=k.head.rotation;ease(h,'y',playing?0:-k.rotation.y*.45+(k.idle>70?Math.sin(ms*.0009+i*2)*.35:0));ease(h,'x',falling?.2:rising?(up?-.2:.12):run?-.14*g1:0);h.z=happy?Math.sin(ms*.008)*.1:0;
  const eye=falling?1.35:(ms+i*900)%3600<130?.1:happy?.35:rising?1.15:1;
  k.eyes.forEach(e=>{e.scale.y=eye*1.18;e.scale.x=falling?1.3:1.16});
  const open=falling?1.25:rising?.8:cheer?1:0,effort=carry&&!open;
  k.mouth.visible=false;k.mouth.scale.set(.7+open*.3,open*.9,.35);k.flat.visible=false;k.smile.visible=true;k.smile.scale.setScalar(happy?1.15:1);
  k.brows.forEach((w,n)=>{const d=n?1:-1;w.position.y=.375+(falling?.055:rising||happy?.03:0);w.rotation.z=falling?-d*.35:run||carry?d*.25:0})}
let zoom=0,last=0,sent=0,lead=0,camY=0;
// lowers picture quality only on a device that cannot keep up
function tune(gap){if(gap>250)return;spent+=gap;if(++frames<90)return;const avg=spent/frames;spent=frames=0;if(avg<22)return;
  if(gl.shadowMap.enabled){gl.shadowMap.enabled=false;scene.traverse(m=>{if(m.material)m.material.needsUpdate=true})}
  else if(ratio>SHARP){ratio=Math.max(SHARP,ratio-.25);gl.setPixelRatio(ratio);gl.setSize(innerWidth,innerHeight)}}
const mark=new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints([[0,.24],[0,0],[-.065,.08],[0,0],[.065,.08],[0,0]].map(([x,y])=>new THREE.Vector3(x,y,0))),new THREE.LineBasicMaterial({color:'#fff',fog:false}));mark.visible=false;scene.add(mark);
function frame(ms){
  mark.visible=playing&&solo;mark.position.set(P.x,P.y+1.6+Math.sin(ms*.006)*.05,me?.4:-.2);
  if(playing)tune(ms-last);
  const real=Math.max(0,Math.min((ms-last)/1000,.1)),dt=Math.min(real,.04),t=Date.now()/1000;last=ms;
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
  if(playing&&!solo&&ms-sent>45&&ws.readyState===1&&ws.bufferedAmount<1024){sent=ms;ws.send(JSON.stringify({t:'pos',level,d:deaths,x:P.x,y:P.y,face:P.face}))}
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
const FX={boy:()=>yeah(190,1),girl:()=>yeah(330,1.15),coin:()=>{tone(988,.08,'sine',.2);tone(1319,.25,'sine',.2,0,.08)},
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
    if(n){tone(hz(n),.3,'square',.025,0,at);tone(hz(n),.42,'triangle',.06,0,at)}
    tone(hz(r+(k%4===2?12:0)),.18,'triangle',.11,0,at);
    if(k%2)tone(hz(r+24+[0,r===45?3:4,7,12][k>>1]),.16,'sine',.04,0,at);
    if(k===0||k===4||k===5)tone(130,.16,'sine',.25,45,at);
    if(k===2||k===6)noise(.14,.09,1500,at);
    noise(.04,.025,7000,at)}},50);
for(const e of['pointerdown','keydown'])addEventListener(e,()=>{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume()},true);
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
function dress(i,look){scene.remove(kids[i]);kids[i].dust.forEach(d=>scene.remove(d));const g=look&&look.g?look.g==='girl':i===1;kids[i]=kid(g,look);kids[i].girl=g}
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
let trial=null,tr,ang=.35,drag=null,seen=0;
let tp;const shots={};
function shot(t,v){const girl=S.look.g==='girl',id=t+v+girl;if(shots[id])return shots[id];
  if(!tp){const r=new THREE.WebGLRenderer({antialias:true,alpha:true});r.setPixelRatio(2);r.setSize(240,240);const sc=new THREE.Scene(),c=new THREE.PerspectiveCamera(30,1,.05,20),l=new THREE.DirectionalLight('#fff',.55);l.position.set(2,3,4);sc.add(new THREE.HemisphereLight('#fff','#55483c',.85),l);tp={r,sc,c}}
  const k=kid(girl,{[t]:v});scene.remove(k);k.dust.forEach(d=>scene.remove(d));k.rotation.y=t==='bag'?2.75:.55;tp.sc.add(k);k.updateMatrixWorld(true);const box3=new THREE.Box3();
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
  if(S.who&&S.who!==uid){Object.assign(S,{coins:0,own:[],look:{},add:0,newLook:0,who:''});try{localStorage.removeItem('adv')}catch{}pick=null;keep();cards();dress(0,S.look)}
  sync()}).catch(()=>{});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});
setInterval(()=>{if(!playing&&!document.hidden)sync()},15000);
async function signInOut(){if(!user)return location.href='/login';await sync();await fetch('/api/logout',{method:'POST'});
  if(S.who&&!S.add)try{localStorage.removeItem('tt');localStorage.removeItem('adv')}catch{}location.reload()}
// Chrome tab: first tap hides the address bar; Install appears when Chrome allows it
addEventListener('pointerup',()=>{if(matchMedia('(pointer:coarse)').matches&&!document.fullscreenElement)immersive()});
let ask;addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e});
function install(){if(ask)ask.prompt();ask=null}
const api=async(path,body)=>{const r=await fetch('/api/'+path,body&&{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}),d=await r.json().catch(()=>({}));if(!r.ok)throw Error(typeof d.detail==='string'?d.detail:'Something went wrong.');return d};
const oops=e=>$('pmsg').textContent=e.message;
const rows=(el,list,add)=>el.replaceChildren(...list.map(f=>{const p=document.createElement('p');p.textContent=`${f.name} · ${f.tag} `;
  if(add){const b=document.createElement('button');b.textContent='Add';b.onclick=()=>api('friend',{id:f.id}).then(card).then(()=>b.textContent='Added').catch(oops);p.append(b)}return p}));
async function card(){const d=await api('card');$('pa').value=d.age||'';$('sage').textContent=d.age||'–';rows($('flist'),d.friends)}
function openProfile(){$('pmsg').textContent='';$('found').replaceChildren();
  $('pid').textContent=user?'User ID: '+utag:'Sign in to get a user ID, change your name and add friends.';$('acc').hidden=!user;$('pn').value=user||'';$('pg').value=S.look.g||'boy';
  $('pname').textContent=user||'Guest explorer';$('pface').src=picture(S.look,false,S.look.g==='girl');$('sage').textContent='–';$('smaps').textContent=Math.min(saved(),LEVELS.length)+'/'+LEVELS.length;$('scoin').textContent=S.coins;$('sfit').textContent=S.own.length;
  $('pown').textContent=Object.entries(ITEMS).flatMap(([t,l])=>l.filter(x=>x[2]&&S.own.includes(t+x[0])).map(x=>`${x[1]} (${t})`)).join(', ')||'Nothing yet.';
  $('prof').showModal();if(user)card().catch(oops)}
$('px').onclick=()=>$('prof').close();
$('pg').onchange=()=>{S.look={...S.look,g:$('pg').value};S.newLook=1;dress(0,S.look);save();$('pface').src=picture(S.look,false,S.look.g==='girl')};
$('psave').onclick=()=>api('card',{name:$('pn').value,age:$('pa').value}).then(()=>location.reload()).catch(oops);
$('pfind').onclick=()=>api('search?q='+encodeURIComponent($('pq').value.trim())).then(d=>{rows($('found'),d,1);$('pmsg').textContent=d.length?'':'No player found.'}).catch(oops);
save();dress(0,S.look);cards();build(0);requestAnimationFrame(frame);
