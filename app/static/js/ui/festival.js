// Festival decorations: slow falling pieces on the home screen and profile,
// and a small decoration on the profile picture and the logo.
(()=>{
// ===== EDIT DATES HERE =====
// 'MM-DD' repeats every year. 'YYYY-MM-DD' is for festivals whose date moves: add next year's when known.
const FESTIVALS=[
  // name        first day     last day      falling      colours                                  decoration
  ['newyear',   '12-31',      '01-03',      'confetti', ['#ff5b6e','#ffd34d','#4fd1ff','#7ee081'], '🎉'],
  ['pongal',    '2027-01-13', '2027-01-16', 'petal',    ['#ffb422','#ff7a1a','#ffe27a'],           '🌾'],
  ['eid',       '2027-03-09', '2027-03-11', 'star',     ['#ffe9a8','#ffffff','#ffd34d'],           '🌙'],
  ['holi',      '2027-03-21', '2027-03-23', 'dot',      ['#ff4fa0','#ffd000','#33c7ff','#6fdc4a','#a66bff'], '🎨'],
  ['onam',      '2027-09-11', '2027-09-13', 'petal',    ['#ffd000','#ff7a1a','#ffffff','#e8443a'], '🌼'],
  ['diwali',    '2027-10-26', '2027-10-31', 'spark',    ['#ffd34d','#ff9a1f','#fff3c4'],           '🪔'],
  ['christmas', '12-20',      '12-30',      'snow',     ['#ffffff','#dff1ff'],                     'cap'],
];
const HOW_MANY=28;   // pieces on screen
const SPEED=1;       // 0.5 is slower, 2 is faster

const now=new Date(),two=n=>String(n).padStart(2,'0');
const year=String(now.getFullYear()),day=two(now.getMonth()+1)+'-'+two(now.getDate());
const on=([,from,to])=>{const d=from.length>5?year+'-'+day:day;return from<=to?d>=from&&d<=to:d>=from||d<=to};
// add ?festival=diwali to the web link to preview any of them
const ask=new URLSearchParams(location.search).get('festival');
const fest=FESTIVALS.find(f=>ask?f[0]===ask:on(f));
if(!fest)return;
const [,,,shape,colours,mark]=fest;

// decoration on the logo and the profile picture
const art=mark==='cap'
  ?'<path d="M14 72C22 30 52 12 86 34L74 44C70 40 66 40 64 44L76 72Z" fill="#d8232f"/><rect x="8" y="66" width="74" height="18" rx="9" fill="#fff"/><circle cx="87" cy="38" r="11" fill="#fff"/>'
  :`<text x="50" y="78" font-size="76" text-anchor="middle">${mark}</text>`;
document.getElementById('aTitle')?.insertAdjacentHTML('beforeend',`<svg x="615" y="55" width="105" height="105" viewBox="0 0 100 100" overflow="visible">${art}</svg>`);
document.getElementById('aProf')?.insertAdjacentHTML('beforeend',`<svg viewBox="0 0 100 100" style="position:absolute;left:0;top:-14%;width:20%;overflow:visible;pointer-events:none;transform:rotate(-14deg)">${art}</svg>`);

if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
const cv=document.createElement('canvas'),g=cv.getContext('2d');
cv.style.cssText='position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:25';
const R=Math.random,pick=()=>colours[R()*colours.length|0],TAU=Math.PI*2;
const glow=(x,y,r,c,a=1)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,c+'00');g.globalAlpha=a;g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.globalAlpha=1};
const oval=(x,y,rx,ry,c,a=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,a,0,TAU);g.fill()};
const grad=(x0,x1,...c)=>{const q=g.createLinearGradient(x0,0,x1,0);c.forEach((v,i)=>q.addColorStop(i/(c.length-1),v));return q};
function flame(x,y,s,t){const f=1+Math.sin(t*13+x)*.12,l=Math.sin(t*7+x)*s*.2;glow(x,y-s,s*5,'#ff9a1f',.35);
  for(const [k,c] of [[1,'#ff7a00'],[.65,'#ffc233'],[.3,'#fff6cf']]){g.fillStyle=c;g.beginPath();g.moveTo(x+l*k,y-s*2.6*k*f);
    g.quadraticCurveTo(x+s*k,y-s*.6*k,x,y);g.quadraticCurveTo(x-s*k,y-s*.6*k,x+l*k,y-s*2.6*k*f);g.fill()}}

// ----- snow (Christmas) and other falling pieces -----
const piece=(p,top)=>Object.assign(p,{x:R(),y:top?-.05:R(),z:.35+R()*.65,w:R()*7,c:pick()});
const pieces=Array.from({length:shape==='snow'?130:HOW_MANY},()=>piece({}));
function falling(w,h,t,dt){for(const p of pieces){p.y+=(.02+p.z*p.z*.08)*SPEED*dt;if(p.y>1.03)piece(p,true);
  const wind=(Math.sin(t*.23)+Math.sin(t*.61)*.5)*30*p.z,x=((p.x*w+Math.sin(t*.7+p.w)*24*p.z+wind)%w+w)%w,y=p.y*h,s=p.z*5;
  if(shape==='snow'){if(p.w<.9&&p.z>.7){g.save();g.translate(x,y);g.rotate(t*.5+p.w*7);g.strokeStyle='#fff';g.lineWidth=1;g.beginPath();
      for(let i=0;i<6;i++){g.rotate(TAU/6);g.moveTo(0,0);g.lineTo(0,s*1.9);g.moveTo(0,s);g.lineTo(s*.5,s*1.5);g.moveTo(0,s);g.lineTo(-s*.5,s*1.5)}g.stroke();g.restore()}
    else if(p.z>.93)glow(x,y,s*2.6,'#ffffff',.35);else{glow(x,y,s,'#ffffff',.4+p.z*.6);oval(x,y,s*.28,s*.28,'#fff')}}
  else{g.save();g.translate(x,y);g.rotate(t+p.w);g.scale(1,Math.abs(Math.cos(t*1.5+p.w))*.8+.2);oval(0,0,s*1.5,s*.8,p.c);g.restore()}}
  if(shape==='snow'){g.fillStyle='#f4f9ff';g.beginPath();g.moveTo(0,h);for(let x=0;x<=w+30;x+=30)g.quadraticCurveTo(x-15,h-22-Math.sin(x*.05)*8,x,h-12);g.lineTo(w,h);g.fill()}}

// ----- Deepavali: string lights and clay lamps -----
function lights(w,h,t){for(const [base,sag,off] of [[4,34,0],[30,22,2]]){const span=w/3,Y=x=>base+Math.sin(x%span/span*Math.PI)*sag;
    g.strokeStyle='#5a4a2a';g.lineWidth=1.5;g.beginPath();for(let x=0;x<=w;x+=8)g.lineTo(x,Y(x));g.stroke();
    for(let x=12,i=off;x<w;x+=26,i++){const c=pick.list[i%pick.list.length],on=.55+.45*Math.sin(t*3+i*1.7),y=Y(x)+8;
      glow(x,y,18,c,on*.7);oval(x,y,3.5,5.5,c);oval(x-1,y-2,1,1.8,'#fff');g.fillStyle='#3a3328';g.fillRect(x-2.5,y-8,5,3)}}
  const n=Math.max(4,w/90|0);for(let i=0;i<n;i++){const x=(i+.5)*w/n,y=h-20;oval(x,y+14,26,5,'#0005');glow(x,y+2,55,'#ff9a1f',.22+Math.sin(t*9+i)*.03);flame(x,y-3,6,t+i);g.strokeStyle='#eee0c0';g.beginPath();g.moveTo(x,y);g.lineTo(x,y-5);g.stroke();
    g.fillStyle=grad(x-20,x+20,'#6e2c12','#d0703a','#7a3216');g.beginPath();g.moveTo(x-20,y-2);g.quadraticCurveTo(x,y+24,x+20,y-2);g.quadraticCurveTo(x,y+5,x-20,y-2);g.fill();
    oval(x,y,18,3,'#3d1a0b');g.strokeStyle='#ffd34d';g.beginPath();g.moveTo(x-14,y+6);g.quadraticCurveTo(x,y+13,x+14,y+6);g.stroke()}}

// ----- Pongal: sugarcane (kabbu) and an overflowing pot -----
function cane(x,h,len,lean,t,k){g.save();g.translate(x,h);g.rotate(lean+Math.sin(t*.8+x)*.012);g.scale(k,k);len/=k;const n=7,s=len/n;
  for(let i=0;i<n;i++){const y=-(i+1)*s;g.fillStyle=grad(-6,7,'#2f1030','#8a3d6e','#4a1a48');g.fillRect(-6,y,13,s-2);g.fillStyle='#d9c58a';g.fillRect(-7,y-2,15,3);g.fillStyle='#fff3';g.fillRect(-3,y+3,2,s-9);g.fillStyle='#1d081e66';for(let f=0;f<5;f++)g.fillRect(-4+f*2.3,y+4+(f*13+i*7)%(s*.4),.7,s*.45);g.fillStyle='#8d7a45';for(let f=0;f<5;f++)g.fillRect(-5+f*2.5,y-1.5,1,1.5);g.fillStyle='#fff2';g.fillRect(-6,y+1,13,3)}
  for(let i=0;i<7;i++){const d=(i-3)*.34+Math.sin(t*1.4+i+x)*.05,L=95+(i%3)*30,ex=Math.sin(d)*L,ey=-len-Math.cos(d)*L+Math.abs(d)*55;
    g.fillStyle=i%2?'#3f8f2f':'#63ad3a';g.beginPath();g.moveTo(-3,-len);g.quadraticCurveTo(ex*.35-7,-len-L*.9,ex,ey);g.quadraticCurveTo(ex*.35+7,-len-L*.75,4,-len);g.fill();g.strokeStyle='#d7e89a99';g.lineWidth=1;g.beginPath();g.moveTo(0,-len);g.quadraticCurveTo(ex*.35,-len-L*.82,ex,ey);g.stroke()}
  g.restore()}
function pongal(w,h,t,dt){falling(w,h,t,dt);const k=w<700?.45:1,len=Math.min(h*.3,300);
  cane(6,h,len,.01,t,k);cane(18,h,len*.75,.03,t,k);cane(w-6,h,len,-.01,t,k);cane(w-18,h,len*.75,-.03,t,k);
  const x=78,y=h-44;for(const d of[-14,0,14])flame(x+d,h-6,7,t+d);
  g.fillStyle=grad(x-36,x+36,'#5e230e','#c96a32','#6b2912');g.beginPath();g.ellipse(x,y,36,28,0,0,TAU);g.fill();g.fillRect(x-22,y-34,44,14);
  oval(x,y-34,27,7,'#8a3a17');g.strokeStyle='#fff3d0';g.lineWidth=2;g.beginPath();for(let i=-30;i<=30;i+=10){g.lineTo(x+i,y-4);g.lineTo(x+i+5,y+6)}g.stroke();
  for(let i=-2;i<=2;i++)oval(x+i*10,y-36-(2-Math.abs(i))*3,9,7,'#fffaf0');
  for(const d of[-23,-6,19])oval(x+d,y-24+Math.sin(t*2+d)*3,4,11,'#fffaf0');
  for(let i=0;i<3;i++){const k=(t*.35+i/3)%1;glow(x+Math.sin(k*7+i)*9,y-40-k*70,8+k*14,'#ffffff',.3*(1-k))}}

// ----- New Year: rockets and crackers -----
let rockets=[],sparks=[],smoke=[],wait=0;
const sky=document.createElement('canvas'),k=sky.getContext('2d');
function crackers(w,h,t,dt){if(sky.width!==(w|0)||sky.height!==(h|0)){sky.width=w;sky.height=h}
  wait-=dt;if(wait<0){wait=.3+R()*.7;const x=w*(.1+R()*.8);rockets.push({x,y:h,vx:(R()-.5)*40,to:h*(.08+R()*.32),c:pick()})}
  k.globalCompositeOperation='destination-out';k.fillStyle=`rgba(0,0,0,${Math.min(1,dt*9)})`;k.fillRect(0,0,w,h);k.globalCompositeOperation='lighter';
  rockets=rockets.filter(r=>{const oy=r.y,ox=r.x;r.y-=h*.7*dt*SPEED;r.x+=r.vx*dt;k.strokeStyle='#ffcf7a';k.lineWidth=2;k.beginPath();k.moveTo(ox,oy);k.lineTo(r.x+(R()-.5)*3,r.y);k.stroke();
    if(r.y>r.to)return true;const willow=R()<.3,c=willow?'#ffc45e':r.c;smoke.push({x:r.x,y:r.y,l:1,c});
    for(let i=0;i<150;i++){const a=R()*TAU,z=Math.acos(R()*2-1),v=(willow?110:170)*Math.sin(z)*(.92+R()*.12);sparks.push({x:r.x,y:r.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1,f:willow?.35:.6+R()*.25,c})}return false});
  sparks=sparks.filter(s=>{s.l-=dt*s.f;if(s.l<=0)return false;const ox=s.x,oy=s.y,d=Math.pow(.25,dt);s.vx*=d;s.vy=s.vy*d+75*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;
    if(s.l<.35&&R()<.4)return true;k.globalAlpha=Math.min(1,s.l*1.6);k.strokeStyle=s.l>.85?'#ffffff':s.c;k.lineWidth=1.6;k.beginPath();k.moveTo(ox,oy);k.lineTo(s.x,s.y);k.stroke();k.globalAlpha=1;return true});
  smoke=smoke.filter(m=>{m.l-=dt*.45;if(m.l<=0)return false;const age=1-m.l;glow(m.x+age*30,m.y,40+age*80,'#9aa4ad',.12*m.l);if(m.l>.7)glow(m.x,m.y,190,m.c,(m.l-.7)*1.3);return true});
  g.drawImage(sky,0,0,w,h)}

pick.list=colours;
const scene={newyear:crackers,diwali:lights,pongal,christmas:falling}[fest[0]]||falling;
const el=id=>document.getElementById(id);
// player's On / Off button, shown only while a festival is running; the choice is remembered on this device
let enabled=true;
try{enabled=localStorage.getItem('festivalOff')!=='1'}catch(e){}
const btn=document.createElement('button');
btn.type='button';btn.hidden=true;
// a small square icon button like the Shop button, placed just under it
const shop=document.getElementById('aShare');
if(shop){btn.id='aFest';btn.className='w';shop.after(btn)}
else{btn.style.cssText='position:fixed;right:calc(12px + env(safe-area-inset-right,0px));top:calc(12px + env(safe-area-inset-top,0px));z-index:26;width:36px;height:36px;padding:0;border-radius:10px;border:1px solid #ffffff55;background:#1c2230dd;font-size:18px;cursor:pointer';document.body.append(btn)}
// same wooden button and icon style as Shop, just under Settings
const gear=document.getElementById('aGear');
function place(show){if(!shop||!gear||!show)return;
  if(!btn.firstChild){btn.innerHTML=shop.innerHTML;btn.querySelector('path').setAttribute('d','M10 2l2.3 6.7L19 11l-6.700 2.3L10 20l-2.3-6.700L1 11l6.7-2.3zM19 14l1.2 3.3L23.5 18.500l-3.3 1.2L19 23l-1.2-3.3-3.3-1.2 3.3-1.2z')}
  const s=gear.style;Object.assign(btn.style,{left:s.left,width:s.width,height:s.height,translate:s.translate,padding:'0',top:parseFloat(s.top)+parseFloat(s.height)*1.2+'%'});
  const a=shop.querySelector('svg'),b=btn.querySelector('svg');if(a&&b){const c=getComputedStyle(a);b.style.width=c.width;b.style.height=c.height}}
function paint(){if(!shop)btn.textContent='✦';btn.style.filter=enabled?'':'grayscale(1) brightness(.75)';
  btn.title=enabled?'Festival on':'Festival off';btn.setAttribute('aria-label','Festival effects');btn.setAttribute('aria-pressed',enabled);
  // the small decorations on the logo and profile picture follow the button too
  for(const x of document.querySelectorAll('#aTitle>svg:last-of-type,#aProf>svg:last-of-type'))x.style.display=enabled?'':'none'}
btn.addEventListener('click',()=>{enabled=!enabled;try{localStorage.setItem('festivalOff',enabled?'0':'1')}catch(e){}paint()});
paint();
let last=0;
let tap=-1e9;addEventListener('pointerdown',()=>tap=performance.now(),true);
function frame(ms){requestAnimationFrame(frame);if(ms-last<32||(last&&ms-tap<300))return;   // the tapped button answers first
  const dt=Math.min(ms-last,100)/1000;last=ms;
  const profile=!!el('prof')?.open,home=!!el('art')?.getClientRects().length&&el('shop').hidden&&!document.querySelector('dialog[open]'),login=!!el('mascot');
  btn.hidden=profile||(!home&&!login);place(!btn.hidden);cv.hidden=!enabled||(!profile&&!home&&!login);if(cv.hidden)return;
  const host=profile?el('prof'):document.body;if(cv.parentNode!==host)host.append(cv);
  const d=Math.min(devicePixelRatio||1,2),w=cv.clientWidth,h=cv.clientHeight;
  if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}
  g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);scene(w,h,ms/1000,dt)}
requestAnimationFrame(frame);
})();
