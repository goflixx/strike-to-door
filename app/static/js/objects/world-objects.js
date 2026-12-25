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
