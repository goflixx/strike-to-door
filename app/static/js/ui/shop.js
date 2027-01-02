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
 cap:[C('','No cap',0),C('#2f7de1','Badge cap',20),C('#222222','Headphone cap',20),C('#e5394b','Propeller cap',20),C('hat:#d9b25a','Straw hat',40),C('crown:#ffd21a','Crown',100),C('bb:#1f3a5f','Baseball cap',40),C('beanie:#9b2d30','Wool beanie',40),C('bucket:#6b705c','Bucket hat',60),C('beret:#3a2f4a','Beret',60)],
 bag:[C('','Classic',0),C('#2f7de1','Camper',20),C('#2f9e44','Climber',20),C('#222222','Ranger',20),C('#e5394b','Explorer',30),C('#ffd21a','Jet pack',60),C('leather:#8a5630','Leather pack',100),C('school:#24558f','School pack',60),C('duffel:#4f5d45','Travel duffel',80)]};
// jungle collection: explicit high prices (keep each at 2000 or less, the server's limit per sync)
const WILD={leopard:'Leopard',tiger:'Tiger',zebra:'Zebra',giraffe:'Giraffe',snake:'Snake',jungle:'Jungle leaf'};
const wild=(t,kind,word,base)=>Object.entries(WILD).forEach(([k,n],i)=>ITEMS[t].push([kind+':'+k,n+' '+word,base+i*100]));
wild('shirt','skin','top',400);wild('shirt','dress','dress',1200);wild('pants','skin','pants',350);wild('shoes','skin','shoes',300);
function party(){const b=document.createElement('div');b.style.cssText='position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:9';
  for(let i=0;i<70;i++){const c=document.createElement('i');c.style.cssText=`position:absolute;top:-16px;left:${Math.random()*100}%;width:8px;height:14px;background:hsl(${i*47%360},90%,60%)`;b.append(c);
    c.animate([{transform:'none'},{transform:`translate(${Math.random()*120-60}px,110vh) rotate(${Math.random()*900}deg)`}],{duration:1300+Math.random()*900,fill:'forwards'})}
  $('shop').append(b);setTimeout(()=>b.remove(),2300);sfx('coin')}
const OUTFITS={girl:['Leopard gown','Tiger tier frock','Zebra jacket dress','Giraffe lehenga','Snake wrap dress','Jungle cape gown'],boy:['Leopard sherwani','Tiger waistcoat','Zebra blazer suit','Giraffe bomber','Snake trench coat','Safari jacket']};
const title=(v,name)=>{const[k,s]=v.split(':');return k==='dress'?OUTFITS[S.look.g==='girl'?'girl':'boy'][Object.keys(WILD).indexOf(s)]:name};
function noCoins(name,price){let d=$('nocoin');if(!d){document.body.insertAdjacentHTML('beforeend','<dialog id="nocoin"></dialog>');d=$('nocoin');d.onclick=e=>{if(e.target===d||e.target.closest('button'))d.close()}}
  const row=(a,b)=>`<div class="row"><span>${a}</span><b>🪙 ${b}</b></div>`;
  d.innerHTML=`<h3>Insufficient coins</h3><p>${name}</p>${row('Price',price)}${row('Your balance',S.coins)}<progress max="${price}" value="${S.coins}"></progress>${row('Required',price-S.coins)}<small>Earn coins by playing, or claim your free daily coins with + on the home screen.</small><button>Close</button>`;d.showModal()}
let tab='shirt',thumbRen,prSc,frSc,tpSc;const pics=new Map(),faces=new Map(),MAX_CACHE=60;
const cacheSet=(m,k,v)=>{if(m.size>=MAX_CACHE)m.delete(m.keys().next().value);m.set(k,v);return v};
function getThumbRen(w,h){if(!thumbRen){thumbRen=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'default'});}thumbRen.setPixelRatio(Math.min(devicePixelRatio||1,2));thumbRen.setSize(w,h,false);return thumbRen}
function encodeShot(canvas){const u=canvas.toDataURL('image/webp',.95);return u.startsWith('data:image/webp')?u:canvas.toDataURL()}
function picture(look,back,girl){const id=JSON.stringify(look)+back+girl;const hit=pics.get(id);if(hit)return hit;
  if(!prSc){const sc=new THREE.Scene(),c=new THREE.PerspectiveCamera(36,200/260,.1,20);sc.add(new THREE.HemisphereLight('#fff','#776655',1.15));c.position.set(0,1.3,4.1);c.lookAt(0,1.17,0);prSc={sc,c}}
  const r=getThumbRen(200,260),k=kid(!!girl,look);scene.remove(k);k.dust.forEach(d=>scene.remove(d));k.rotation.y=back?2.5:.3;prSc.sc.add(k);r.render(prSc.sc,prSc.c);const url=encodeShot(r.domElement);prSc.sc.remove(k);return cacheSet(pics,id,url)}
// head-and-shoulders photo of the player's own 3D character, for the home screen badge
function portrait(look,girl){const id=JSON.stringify(look)+girl;const hit=faces.get(id);if(hit)return hit;
  if(!frSc){const sc=new THREE.Scene(),c=new THREE.PerspectiveCamera(24,1,.1,20),
      key=new THREE.DirectionalLight('#ffe6c4',.6),rim=new THREE.DirectionalLight('#bfe3ff',.55);key.position.set(2,3,4);rim.position.set(-3,2,-2);
    sc.add(new THREE.HemisphereLight('#eef6ff','#7a604c',.8),key,rim);c.position.set(0,1.82,3.45);c.lookAt(0,1.77,0);frSc={sc,c}}
  const r=getThumbRen(384,384),k=kid(girl,look);scene.remove(k);k.dust.forEach(d=>scene.remove(d));k.rotation.y=.22;k.eyes.forEach(e=>e.scale.set(1.16,1.18,1));
  frSc.sc.add(k);r.render(frSc.sc,frSc.c);const url=encodeShot(r.domElement);frSc.sc.remove(k);return cacheSet(faces,id,url)}
let trial=null,tr,ang=.35,drag=null,seen=0,spinRaf=0;
// item pictures are drawn once and remembered on the phone, until the game files change
const SHOTS='ttShots',VER=new URL(document.currentScript.src).searchParams.get('v')||'0';
const shots=(()=>{try{const d=JSON.parse(localStorage.getItem(SHOTS));return d&&d.v===VER?d.p:{}}catch{return {}}})();
let storing;const storeShots=()=>{clearTimeout(storing);storing=setTimeout(()=>{try{localStorage.setItem(SHOTS,JSON.stringify({v:VER,p:shots}))}catch{}},800)};
const shotId=(t,v)=>t+v+(S.look.g==='girl');
function shot(t,v){const girl=S.look.g==='girl',id=shotId(t,v);if(shots[id])return shots[id];
  if(!tpSc){const sc=new THREE.Scene(),c=new THREE.PerspectiveCamera(30,1,.05,20),l=new THREE.DirectionalLight('#fff',.55);l.position.set(2,3,4);sc.add(new THREE.HemisphereLight('#fff','#55483c',.85),l);tpSc={sc,c}}
  const r=getThumbRen(256,256),k=kid(girl,{[t]:v},true);scene.remove(k);k.dust.forEach(d=>scene.remove(d));k.rotation.y=t==='bag'?2.75:.55;tpSc.sc.add(k);k.updateMatrixWorld(true);const box3=new THREE.Box3();
  k.traverse(m=>{if(m.isMesh){m.visible=m.userData.part===t;if(m.visible)box3.expandByObject(m)}});
  const mid=box3.getCenter(new THREE.Vector3()),z=box3.getSize(new THREE.Vector3()),dist=Math.max(z.x,z.y)*1.7+z.z/2;tpSc.c.position.set(mid.x,mid.y+dist*.18,mid.z+dist);tpSc.c.lookAt(mid);r.render(tpSc.sc,tpSc.c);tpSc.sc.remove(k);
  shots[id]=encodeShot(r.domElement);storeShots();return shots[id]}
// one picture at a time, so buttons keep answering while the rest appear
let shotQueue=[],shotBusy=false;
let shopTap=0;addEventListener('pointerdown',()=>shopTap=Date.now(),true);
function shotNext(){if(Date.now()-shopTap<500)return setTimeout(shotNext,200);   // taps come first
  const job=shotQueue.shift();if(!job){shotBusy=false;return}
  const[t,v,img]=job;if(!img||img.isConnected){const url=shot(t,v);if(img){img.src=url;img.parentNode.classList.remove('wait')}}
  setTimeout(shotNext,60)}
function shotPaint(jobs){shotQueue=jobs;if(!shotBusy){shotBusy=true;setTimeout(shotNext,30)}}
const has=(t,v,price)=>!price||S.own.includes(t+v);
function preview(){const girl=S.look.g==='girl',look=trial?{...S.look,[tab]:trial[0]}:S.look,id=JSON.stringify(look);
  if(tr.id!==id){tr.id=id;if(tr.k)tr.sc.remove(tr.k);const k=tr.k=kid(girl,look);scene.remove(k);k.dust.forEach(d=>scene.remove(d));tr.sc.add(k)}}
const shopArt=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const SHOP_TABS={shirt:['Tops',shopArt('M8 3l-5 3 2 5 2-1v11h10V10l2 1 2-5-5-3c-1 3-7 3-8 0z')],pants:['Pants',shopArt('M7 3h10l2 18h-5l-2-11-2 11H5z')],
  shoes:['Shoes',shopArt('M3 8h6l2 4c3 2 7 2 9 4 1 1 1 3-1 3H3z')],cap:['Hats',shopArt('M4 15a8 8 0 0116 0zM4 15h18v3H4z')],bag:['Bags',shopArt('M8 7a4 4 0 018 0h1a2 2 0 012 2v12H5V9a2 2 0 012-2zm2 0h4a2 2 0 00-4 0zm-2 7h8v-2H8z')]};
const rarity=price=>!price?['free','Free']:price<=50?['common','Common']:price<=100?['rare','Rare']:price<=250?['epic','Epic']:['legend','Legendary'];
let shopNoting;
function shopSay(text){const n=$('snote');n.textContent=text;n.classList.add('show');clearTimeout(shopNoting);shopNoting=setTimeout(()=>n.classList.remove('show'),2600)}
// the circle is part of the 3D picture, so the feet stand on it on every screen size
function shopFloor(){const cv=document.createElement('canvas');cv.width=cv.height=128;const g=cv.getContext('2d'),f=g.createRadialGradient(64,64,0,64,64,64);
  f.addColorStop(0,'rgba(255,212,90,.95)');f.addColorStop(.55,'rgba(242,169,59,.5)');f.addColorStop(.9,'rgba(242,169,59,.12)');f.addColorStop(.93,'rgba(255,212,90,.7)');f.addColorStop(1,'rgba(255,212,90,0)');
  g.fillStyle=f;g.fillRect(0,0,128,128);
  const m=new THREE.Mesh(new THREE.PlaneGeometry(1.16,1.16),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=-.02;return m}
function shopBuild(){const el=$('shop');
  el.innerHTML=`<aside><div class="who"><small id="trar"></small><b id="tn"></b></div><canvas id="try" aria-label="Your character. Drag to rotate"></canvas><button id="buy" data-buy="1"></button></aside>
  <section id="sr"><header><h2>Wardrobe</h2><small id="sown"></small><span class="coins"><i>★</i><b id="scoins"></b></span><button id="sfree" data-free="1">+5 free</button><button id="sclose" data-close="1" aria-label="Close">✕</button></header>
  <nav>${Object.entries(SHOP_TABS).map(([t,[name,svg]])=>`<button data-tab="${t}">${svg}<span>${name}</span></button>`).join('')}</nav><div id="sgrid"></div><p id="snote" role="status"></p></section>`;
  const cv=$('try'),r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});r.setPixelRatio(Math.min(devicePixelRatio||1,2));r.setSize(300,440,false);
  const sc=new THREE.Scene(),c=new THREE.PerspectiveCamera(36,300/440,.1,20),l=new THREE.DirectionalLight('#ffe2b0',.35);l.position.set(2,3,4);sc.add(new THREE.HemisphereLight('#fff','#776655',1.05),l,shopFloor());c.position.set(0,1.22,4.35);c.lookAt(0,1.17,0);tr={r,sc,c,id:''};
  cv.onpointerdown=e=>{drag=e.clientX;cv.setPointerCapture(e.pointerId)};cv.onpointermove=e=>{if(drag!==null){ang+=(e.clientX-drag)*.04;drag=e.clientX}};cv.onpointerup=cv.onpointercancel=()=>drag=null}
const shopCard=(v,name,price,i)=>{const[cls,label]=rarity(price),url=tab==='cap'&&!v?'':shots[shotId(tab,v)];
  return`<button class="wi ${cls}" data-i="${i}"><em>${label}</em><figure class="${url||(tab==='cap'&&!v)?'':'wait'}">${tab==='cap'&&!v?'<i>∅</i>':`<img alt=""${url?` src="${url}"`:''}>`}</figure><span>${title(v,name)}</span><small></small></button>`};
// the cards of one tab; tapping a card only changes their labels, so it answers at once
function shopGrid(){const list=ITEMS[tab].map((it,i)=>[...it,i]),wild=list.filter(x=>String(x[0]).match(/^(skin|dress):/)),plain=list.filter(x=>!wild.includes(x));
  const g=$('sgrid');g.innerHTML=`<div class="row">${plain.map(x=>shopCard(...x)).join('')}</div>${wild.length?`<h3>Jungle collection</h3><div class="row">${wild.map(x=>shopCard(...x)).join('')}</div>`:''}`;
  g.scrollTop=0;
  for(const b of $('shop').querySelectorAll('nav button'))b.classList.toggle('sel',b.dataset.tab===tab);
  shotPaint([...g.querySelectorAll('.wi')].map(b=>[tab,ITEMS[tab][b.dataset.i][0],b.querySelector('img')]).filter(x=>x[2]&&!x[2].getAttribute('src')));
  shopState()}
function shopState(){let owned=0;
  for(const b of $('sgrid').querySelectorAll('.wi')){const[v,name,price]=ITEMS[tab][b.dataset.i],worn=(S.look[tab]||'')===v,mine=has(tab,v,price);
    b.classList.toggle('sel',trial?trial[0]===v:worn);b.classList.toggle('worn',worn);b.classList.toggle('mine',mine);b.classList.toggle('poor',!mine&&S.coins<price);
    b.querySelector('small').textContent=worn?'✓ Wearing':mine?'Wear':'★ '+price;owned+=mine}
  $('scoins').textContent=S.coins;$('sown').textContent=`${owned}/${ITEMS[tab].length} owned`;$('sfree').hidden=S.daily===today();
  const worn=ITEMS[tab].find(x=>x[0]===(S.look[tab]||'')),it=trial||worn;
  // the button keeps its place when not needed, so the character never jumps
  $('buy').style.visibility=trial?'visible':'hidden';$('buy').textContent=trial?`Buy for ★ ${trial[2]}`:'Buy';
  $('tn').textContent=it?title(it[0],it[1]):'Your look';const[cls,label]=rarity(it?it[2]:0);$('trar').textContent=trial?`Trying on · ${label}`:'Wearing';$('trar').className=trial?cls:''}
// the character is redrawn just after the button has shown its change
const shopRedraw=()=>requestAnimationFrame(()=>setTimeout(()=>{if(!$('shop').hidden)preview()},0));
function spin(ms){if($('shop').hidden){spinRaf=0;return}spinRaf=requestAnimationFrame(spin);if(document.hidden)return;const dt=Math.min(ms-seen,50)/1000;seen=ms;if(drag===null&&tab!=='bag')ang+=dt*.9;if(!tr.k)return;tr.k.rotation.y=ang;tr.r.render(tr.sc,tr.c)}
const wear=v=>{S.look[tab]=v;S.newLook=1;save();sfx('coin');dress(me,S.look)};
function openShop(){trial=null;ang=tab==='bag'?2.6:.35;const el=$('shop');el.hidden=false;if(!$('try'))shopBuild();shopGrid();shopRedraw();seen=performance.now();if(!spinRaf)spinRaf=requestAnimationFrame(spin)}
$('shop').onclick=async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.close){trial=null;shotQueue=[];if(spinRaf){cancelAnimationFrame(spinRaf);spinRaf=0}return $('shop').hidden=true}
  if(d.tab){if(d.tab===tab)return;tab=d.tab;trial=null;ang=tab==='bag'?2.6:.35;shopGrid();return shopRedraw()}
  if(d.free){b.disabled=true;const m=await claim();b.disabled=false;if(m)shopSay(m);return shopState()}
  if(d.buy){if(!trial)return;const[v,name,price]=trial;if(S.coins<price)return noCoins(title(v,name),price);S.coins-=price;S.add-=price;S.own.push(tab+v);trial=null;wear(v);party();shopState();shopRedraw();return shopSay(`🎉 ${title(v,name)} is yours!`)}
  const it=ITEMS[tab][d.i];if(!it)return;if(has(tab,it[0],it[2])){trial=null;if((S.look[tab]||'')!==it[0])wear(it[0])}else trial=it;shopState();shopRedraw()};
$('solo').addEventListener('click',()=>{dress(0,S.look);dress(1,{g:S.look.g==='girl'?'boy':'girl'})});
$('pub').onclick=()=>{connect('',false,true);immersive()};
function openPlay(){$('playScr').hidden=false;cards()}
$('back').onclick=()=>{if(ws){send({t:'exit'});ws.onclose=null;ws.close()}room='';$('playScr').hidden=true;$('msg').textContent='Two friends, one forest.'};

// draw the profile picture and set up the wardrobe while the home screen is quiet,
// so the first tap on either opens at once. One step at a time, and never while a finger is busy
const warmUp=[()=>picture(S.look,false,S.look.g==='girl'),
  ()=>{if($('try'))return;shopBuild();preview();tr.r.render(tr.sc,tr.c)}];
setTimeout(function warm(){
  if(!warmUp.length||playing)return;
  if(document.hidden||Date.now()-shopTap<1500||!$('shop').hidden)return setTimeout(warm,1500);
  try{warmUp.shift()()}catch(e){}   // if it fails, it is simply done on the first tap
  setTimeout(warm,700)},3500);
