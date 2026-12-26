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
    return Array.from({length:k},(_,i)=>{const c=mesh(tube(.2,.2,.07),'#ffd21a',q.a+(q.b-q.a)*(i+.5)/k,surf(q,q.a+(q.b-q.a)*(i+.5)/k)+.95,0,world);c.rotation.x=1.57;c.material.emissive.set('#6a4a00');const rim=mesh(new THREE.TorusGeometry(.2,.025,8,20),'#fff0a0',0,0,0,c);rim.rotation.x=1.57;return c})});
  coins=coins.filter((c,i)=>i%4===0||(world.remove(c),false));   // keep one coin in four
  cpi=0;deaths=0;tipAt=-1;powered={};restart(false);freeze=0;sinceDeath=9;toast('')}
// ---------- checkpoints and the shared fall ----------
