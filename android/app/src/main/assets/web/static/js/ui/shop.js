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
