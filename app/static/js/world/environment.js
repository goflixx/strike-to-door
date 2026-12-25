const hash=k=>{const v=Math.sin(k)*43758.5453;return v-Math.floor(v)};  // own random numbers, so other scenery does not move
const deep=c=>'#'+new THREE.Color(c).multiplyScalar(.72).getHexString();  // shaded inside of a crown
function crown(x,y,z,r,color,count){for(let i=0;i<count*(LOW?.55:1);i++){const k=x*12.9898+y*78.233+i*37.719,u=hash(k)*6.283,v=.1+hash(k+1)*.9,w=Math.sqrt(1-v*v),d=Math.max(0,w*r*1.05-.28);
  foliage.push({x:x+Math.cos(u)*d,y:y+Math.sin(u)*d*.8,z:z+v*r*1.02,roll:u-1.571+hash(k+4)*1.2-.6,lit:1.22+.3*Math.sin(u),color,kind:0,k})}}
function tier(x,y,z,r,h,color,count){for(let i=0;i<count*(LOW?.55:1);i++){const k=x*12.9898+y*78.233+i*37.719,u=hash(k)*3.1416,up=hash(k+1)*hash(k+7),d=r*(1-up)*.9;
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
function lump(r,detail,rough,k=1){if(LOW&&detail===2)detail=1;   // fewer triangles on phones
  const g=new THREE.IcosahedronGeometry(r,detail),p=g.attributes.position;
  for(let i=0;i<p.count;i++){V.fromBufferAttribute(p,i);const h=Math.sin(V.x*91.7/r+k)*Math.sin(V.y*77.3/r+k*2)*Math.sin(V.z*63.1/r+k*3);V.multiplyScalar(1+h*rough);p.setXYZ(i,V.x,V.y,V.z)}
  g.computeVertexNormals();return g}
const GEO={};const geo=(id,make)=>GEO[id]||(GEO[id]=make());

// ---------- nature, sized against the children (about 1.35 units tall) ----------
function grass(a,b,top,w,color){const n=Math.round((b-a)*(LOW?18:26)),g=geo('blade',()=>new THREE.ConeGeometry(.028,.24,3).translate(0,.12,0));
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
