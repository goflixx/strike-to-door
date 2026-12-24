(() => {
const canvasTex = (size, draw) => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  draw(canvas.getContext('2d'), size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 1;
  return texture;
};
const box = (w,h,d) => new THREE.BoxGeometry(w,h,d);
const ball = r => new THREE.SphereGeometry(r,14,10);
const tube = (a,b,h) => new THREE.CylinderGeometry(a,b,h,14);
function mesh(g,c,x,y,z,parent) {
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({color:c}));
  m.position.set(x,y,z);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}

let STRAND;   // painted hair strands: [down the head, along a lock]
const strand=()=>STRAND=STRAND||[0,1].map(h=>canvasTex(256,g=>{g.fillStyle='#cccccc';g.fillRect(0,0,256,256);for(let i=0;i<420;i++){const a=(i*61)%256;g.strokeStyle=['#ffffff','#808080','#eeeeee','#a6a6a6'][i%4];g.lineWidth=1+i%3;g.beginPath();
  if(h){g.moveTo(0,a);g.bezierCurveTo(85,a+5,170,a-5,256,a)}else{g.moveTo(a,0);g.bezierCurveTo(a+5,85,a-5,170,a,256)}g.stroke()}}));
function createKid(girl,o={},scene){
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

function poseKid(k,i,ms,run,air,carry,s,c,y,playing){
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


window.TwinTrekCharacter = { createKid, pose: poseKid };
})();
