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
