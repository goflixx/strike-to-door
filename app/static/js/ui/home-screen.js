// Home screen: artwork layer, real buttons, live text and motion.
(() => {
const menu = $('menu'), W = 1672, H = 941, on = 'body:has(#menu:not(.more,.won) #playScr[hidden]):not(.playing)';
const pos = (x, y, w, h) => `left:${x / W * 100}%;top:${y / H * 100}%;width:${w / W * 100}%;height:${h / H * 100}%`;
// a button is a live slice of the artwork, so it can grow and glow when touched
// ---- Home art drawn in code: no picture files ----
function paintHome(cv,k,ox,oy,q=0){
const mk=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const g=cv.getContext('2d'),nz=mk(W,H),n=nz.getContext('2d');
const x0=-ox/k,y0=-oy/k,x1=x0+cv.width/k,y1=y0+cv.height/k,X=x1-x0,Y=y1-y0;g.setTransform(k,0,0,k,ox,oy);
let s=7;const R=(a=0,b=1)=>a+(b-a)*((s=s*16807%2147483647)/2147483647);
for(const [c,al] of [[160,1],[48,.6],[14,.4]]){const t=mk(W/c+2|0,H/c+2|0),x=t.getContext('2d'),d=x.createImageData(t.width,t.height);
for(let i=0;i<d.data.length;i+=4){const v=R(0,255);d.data.set([v,v,v,255],i)}x.putImageData(d,0,0);n.globalAlpha=al;n.drawImage(t,0,0,t.width*c,t.height*c)}
const grad=(a,b,...c)=>{const l=g.createLinearGradient(0,a,0,b);c.forEach((v,i)=>l.addColorStop(i/(c.length-1),v));return l};
const path=p=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath()};
const clip=(p,f)=>{g.save();path(p);g.clip();f();g.restore()};
const shape=(p,f,r=0)=>{path(p);g.fillStyle=f;g.fill();if(r)clip(p,()=>{g.globalCompositeOperation='overlay';g.globalAlpha=r*.6;g.drawImage(nz,x0,y0,X,Y)})};
const line=(x,y,a,b,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke()};
const puff=(x,y,rx,ry,c)=>{g.save();g.translate(x,y);g.scale(1,ry/rx);const r=g.createRadialGradient(0,0,0,0,0,rx);r.addColorStop(0,c);r.addColorStop(1,c.slice(0,7)+'00');g.fillStyle=r;g.fillRect(-rx,-rx,rx*2,rx*2);g.restore()};
const mist=y=>{g.fillStyle=grad(y-55,y+55,'#e6c8b000','#e6c8b038','#e6c8b000');g.fillRect(x0,y-55,X+900,110);for(let i=0;i<24;i++)puff(R(x0,x1),y+R(-20,20),R(60,190),R(10,28),'#ecd3c028')};
const bush=(x,y,r)=>['#14281a','#2f5224','#7d8a33'].forEach((c,j)=>{g.fillStyle=c;for(let i=0;i<r*(4-j);i++){g.beginPath();g.ellipse(x+R(-r,r)*R(.4,1),y-j*r*.14+R(-r,r)*.6*R(.3,1),6,3,R(0,3),0,7);g.fill()}});
// sky, sun, clouds
g.fillStyle=grad(y0,600,'#0c2555','#356aa8','#9fb6cf','#ffbe74');g.fillRect(x0,y0,X,Y);
puff(1050+q*.7,330,420,300,'#ffe2a4ee');puff(1050+q*.7,330,70,70,'#fff6d8ff');
for(let k=0;k<11;k++){const cx=R(x0,x1),cy=R(y0+30,310);for(let i=0;i<55;i++){const x=cx+R(-190,190),y=cy+R(-22,22),r=R(25,75);puff(x,y,r,r*.36,'#c59aa81c');puff(x,y+8,r*.8,r*.2,'#ffdcb422')}}
// mountains
const ridge=(base,amp)=>{let p=Array.from({length:7},()=>base+R(-amp,amp));for(let a=amp/2;p.length<700;a*=.54)p=p.flatMap((v,i)=>i<p.length-1?[v,(v+p[i+1])/2+R(-a,a)]:[v]);return p.map((y,i)=>[x0+i*X/(p.length-1),y])};
for(const [base,amp,c1,c2] of [[400,130,'#475884','#d6a48a'],[500,85,'#263c5a','#86838f']]){
const p=ridge(base,amp),all=[...p,[x1,y1],[x0,y1]];shape(all,grad(base-amp,base+130,c1,c2),.45);
clip(all,()=>{for(let i=0;i<1500;i++){const j=R(0,p.length-6)|0,[x,y]=p[j],lit=(x<1050)==(p[j+5][1]>y),d=R(0,12),l=R(10,65);line(x,y+d,x+(lit?l*.5:-l*.5),y+d+l,lit?'#ffd8b42e':'#1a22422e',R(1,6))}
if(base<450){const snow=base-32,cap=p.map(([x,y],i)=>[x,y<snow?y+(snow-y)*(.45+(i%9<4?i%9:8-i%9)*.07)+R(-2,3):y]);
shape([...p,...cap.slice().reverse()],grad(base-amp,base,'#fffaf0','#c9d6ee'))}});mist(base+60)}
// pine forests
const pine=(x,y,h,c)=>{const L=[],Q=[];for(let i=1;i<10;i++){const w=h*.025*i*R(.7,1.3),v=y-h+h*i/9;L.push([x-w,v],[x-w*.35,v-h*.04]);Q.push([x+w*.35,v-h*.04],[x+w,v+R(-3,3)])}shape([[x,y-h],...L,...Q.reverse()],c)};
for(const [base,amp,c,num,h] of [[590,45,'#2e4944',420,44],[690,38,'#1a2d25',210,92]]){
const p=ridge(base,amp);shape([...p,[x1,y1],[x0,y1]],c,.7);
for(let i=0;i<num*X/W;i++){const x=x0+i*W/num+R(-9,9),y=p[Math.max(0,Math.min(p.length-1,(x-x0)/X*p.length|0))][1];pine(x,y+R(0,h*.9),h*R(.5,1.15),i%3?c:'#243a33')}mist(base+45)}
g.save();g.translate(q,0);const xr=x1-q;
// river: sky colour far away, deep near the bank, reflections and ripples that grow as they come closer
const rv=[[880,y1],[1080,770],[1360,700],[xr,688],[xr,y1]];shape(rv,grad(688,941,'#e8bc94','#8b9aa6','#44708a','#1d4256','#0c2430'),.15);
clip(rv,()=>{
for(let i=0;i<300;i++){const x=R(1350,xr),p=R(),y=704+p*170,l=R(14,60)*(.4+p);line(x-l/2,y,x+l/2,y,`rgba(44,32,28,${.42*(1-p)})`,2+p*3)}
for(let i=0;i<140;i++){const p=R(),x=1150+R(-70,70),y=700+p*90;line(x,y,x+R(8,40),y,`rgba(30,52,46,${.3*(1-p)})`,2+p*2)}
puff(1150+q*0,720,230,26,'#ffd9a0aa');
for(let i=0;i<460;i++){const p=R(),y=694+p*p*(y1-694),w=(5+46*p)*R(.3,1),x=1250-(y-700)*.4+R(-1,1)*(18+95*p);line(x,y,x+w,y,`rgba(255,224,168,${.7-.45*p})`,.8+2.4*p)}
for(let i=0;i<750;i++){const p=R(),y=692+p*p*(y1-692),w=(8+70*p)*R(.5,1),x=R(850,xr),h=1+4*p;
for(const [c,dy] of [[`rgba(6,24,36,${.18+.28*p})`,h*.9],[`rgba(196,228,240,${.3-.14*p})`,0]]){g.strokeStyle=c;g.lineWidth=.7+2*p;g.beginPath();g.moveTo(x,y+dy);g.quadraticCurveTo(x+w/2,y+dy-h,x+w,y+dy);g.stroke()}}
for(let i=0;i<60;i++)puff(R(1470,1660),R(700,738),R(10,34),R(3,8),'#f4f8fa66')});
// wet bank and stones in the water
for(const [a,b] of [[[880,941],[1080,770]],[[1080,770],[1360,700]]]){line(...a,...b,'#1b2416aa',9);for(let i=0;i<70;i++){const t=R(),x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;puff(x+R(3,16),y+R(1,9),R(3,11),R(1.500,3.500),'#eaf6fa77')}}
for(const [x,y,a,b] of [[1335,748,34,18],[1300,762,18,10],[1668,776,42,22]]){
puff(x,y+b*.9,a*1.3,b*.8,'#06141ccc');puff(x,y+b*.5,a*1.8,b*.45,'#dceff588');
const p=Array.from({length:11},(_,i)=>{const an=Math.PI+i/10*Math.PI;return[x+a*Math.cos(an)*R(.85,1.12),y+b*.4+b*Math.sin(an)*R(.9,1.15)]});
shape(p,grad(y-b,y+b*.5,'#b9ad9a','#5a5148','#25201c'),1)}
// hill behind the castle: the river springs from a cleft near its top
{const h=[[1180,610],[1222,470],[1256,392],[1292,326],[1318,300],[1340,306],[1366,338],[1404,352],[1460,372],[1460,610]];
shape(h,grad(300,600,'#6f8a4a','#3d5a34','#22362a'),.8);
clip(h,()=>{for(let i=0;i<700;i++){const x=R(1190,1460),y=R(305,600);puff(x,y,R(4,11),R(3,7),['#9db35a99','#2c4a2c99','#bfa95a55'][i%3])}
for(let i=0;i<46;i++){const x=R(1190,1450),y=R(360,590);if(Math.abs(x-1340)>34)pine(x,y,R(16,30),i%2?'#1f3a2a':'#2d4c30')}});}
// cliffs
for(const p of [[[1340,445],[1400,418],[xr,395],[xr,720],[1470,712],[1400,640],[1360,540]],[[1096,570],[1134,556],[1196,554],[1206,566],[1190,606],[1198,660],[1222,720],[1062,720],[1084,640]],[[1346,478],[1372,470],[1420,462],[1424,500],[1378,510],[1356,498]]]){
shape(p,grad(400,720,'#7a6752','#2e2824'),1);clip(p,()=>{for(let row=0,y=392;y<730;row++,y+=R(19,28))for(let x=940+R(0,30);x<xr;){const w=R(24,62),h=R(20,32),
q=[[x+R(-3,5),y+R(-4,4)],[x+w*.55,y+R(-7,2)],[x+w+R(-6,2),y+R(-3,5)],[x+w+R(-4,4),y+h*R(.7,1)],[x+w*.4,y+h+R(-3,4)],[x+R(-4,6),y+h*R(.75,1)]];
shape(q,`hsl(${R(20,34)},${R(14,26)}%,${R(22,38)}%)`,.7);line(...q[0],...q[1],'#ffd9a650',2);line(...q[1],...q[2],'#ffd9a638',1.5);line(...q[3],...q[4],'#0d080699',2.5);line(...q[4],...q[5],'#0d080688',2);x+=w-2}
for(let i=0;i<70;i++){const x=R(940,xr),y=R(400,700);puff(x,y,R(8,24),R(3,7),i%3?'#587031cc':'#93a04a99')}
g.fillStyle=grad(480,720,'#00000000','#06101899');g.fillRect(940,390,xr-940,340)})}
for(const [x,y,l] of [[1372,478,74],[1430,470,108],[1462,474,66],[1632,470,132],[1655,466,88],[1100,574,60],[1190,572,82]]){
g.strokeStyle='#2f4a20';g.lineWidth=2.5;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+9,y+l*.3,x-9,y+l*.65,x+3,y+l);g.stroke();
for(let d=4;d<l;d+=6){g.fillStyle=['#5f8a2e','#86a63c','#3f6a24'][d%3];g.beginPath();g.ellipse(x+Math.sin(d/l*6)*6+(d%12?5:-5),y+d,5.500,3,d%12?.6:-.6,0,7);g.fill()}}
for(let i=0;i<200;i++){const x=R(1345,xr);puff(x,424-(x-1345)*.09+R(-4,14),R(8,20),9,i%3?'#3f5626ff':'#8a8c3cff')}mist(655);
// castle: two round towers with slate roofs, a wall with banners, and an open gate
{const stone=(a,b,w,h,round)=>{const q=[[a,b],[a+w,b],[a+w,b+h],[a,b+h]];shape(q,'#8d7f6d');clip(q,()=>{
for(let y=b,j=0;y<b+h;y+=12,j++)for(let x=a-(j%2)*13;x<a+w;x+=26){g.fillStyle=`hsl(${R(26,36)},${R(12,22)}%,${R(42,60)}%)`;g.fillRect(x+1,y+1,24,10);g.fillStyle='#fff0d040';g.fillRect(x+1,y+1,24,2);g.fillStyle='#00000030';g.fillRect(x+1,y+9,24,2)}
const l=g.createLinearGradient(a,0,a+w,0);(round?[[0,'#140d1499'],[.35,'#00000018'],[.72,'#ffd9a040'],[1,'#3a201066']]:[[0,'#00000050'],[.3,'#00000000'],[1,'#ffcf9020']]).forEach(v=>l.addColorStop(...v));g.fillStyle=l;g.fillRect(a,b,w,h)})};
const merlons=(a,b,w)=>{for(let x=a;x<a+w-6;x+=22)stone(x,b-16,13,17,true);stone(a-4,b,w+8,10,true)};
const win=(x,y,r)=>{puff(x,y,r*4,r*5,'#ffc46a66');g.fillStyle='#3a2a20';g.beginPath();g.arc(x,y-r,r+3,Math.PI,0);g.lineTo(x+r+3,y+r+5);g.lineTo(x-r-3,y+r+5);g.fill();
g.fillStyle='#ffd57a';g.beginPath();g.arc(x,y-r,r,Math.PI,0);g.lineTo(x+r,y+r+2);g.lineTo(x-r,y+r+2);g.fill();line(x,y-r*2,x,y+r+2,'#6a4020',1.8);line(x-r,y,x+r,y,'#6a4020',1.8)};
const roof=(cx,b,w,h,flag)=>{const q=[[cx-w/2,b],[cx-w*.2,b-h*.42],[cx,b-h],[cx+w*.2,b-h*.42],[cx+w/2,b]];shape(q,grad(b-h,b,'#c4553a','#8a2f26','#541a1c'),.5);
clip(q,()=>{for(let y=b-h,j=0;y<b;y+=9,j++)for(let x=cx-w/2-(j%2)*6;x<cx+w/2;x+=12){g.strokeStyle='#2a0c1077';g.lineWidth=1.4;g.beginPath();g.arc(x,y,6,0,Math.PI);g.stroke()}
g.fillStyle='#ffb47030';g.fillRect(cx+2,b-h,w/2,h);g.fillStyle='#12081a40';g.fillRect(cx-w/2,b-h,w*.35,h)});
line(cx-w/2,b,cx+w/2,b,'#e8b04a',3);line(cx,b-h,cx,b-h-30,'#4a3018',3);puff(cx,b-h-30,6,6,'#ffd45aff');
shape([[cx+1,b-h-28],[cx+16,b-h-31],[cx+34,b-h-22],[cx+17,b-h-19],[cx+1,b-h-14]],flag)};
stone(1484,238,60,66,true);merlons(1484,238,60);roof(1514,222,70,62,'#2f6fb0');win(1514,268,6);
stone(1436,294,146,134);merlons(1436,294,146);
for(const [a,b,w] of [[1390,268,62],[1570,280,60]]){stone(a,b,w,428-b,true);merlons(a,b,w);roof(a+w/2,b-16,w+14,88,a<1500?'#e8b02f':'#2f6fb0');win(a+w/2,b+40,7);win(a+w/2,b+96,6)}
// banners
for(const x of [1452,1548]){line(x-2,314,x+20,314,'#4a3018',3);shape([[x,315],[x+18,315],[x+18,364],[x+9,355],[x,364]],grad(315,364,'#c8402a','#7a1f1c'),.4);puff(x+9,332,6,6,'#ffd45aff');puff(x+9,332,3,3,'#8a2a10ff')}
// gate: ring of cut stones, warm hall, open oak doors and raised portcullis
const arch=r=>{g.beginPath();g.arc(1509,368,r,Math.PI,0);g.lineTo(1509+r,428);g.lineTo(1509-r,428);g.closePath()};
puff(1509,385,90,100,'#ffd9908c');
for(let i=0;i<11;i++){const a=Math.PI+i*Math.PI/11,b=a+Math.PI/11,p=(r,t)=>[1509+r*Math.cos(t),368+r*Math.sin(t)];shape([p(34,a),p(49,a),p(49,b),p(34,b)],i%2?'#c9b79a':'#a8977e',.5);line(...p(34,a),...p(49,a),'#4a3a2a',1.6)}
for(const x of [1460,1543])stone(x,368,15,60,true);
arch(34);const hall=g.createRadialGradient(1509,405,4,1509,395,62);hall.addColorStop(0,'#fff6cf');hall.addColorStop(.45,'#ffc258');hall.addColorStop(1,'#7a3a18');g.fillStyle=hall;g.fill();
g.save();arch(34);g.clip();for(let y=398;y<428;y+=8)line(1486,y,1532,y,'#8a4a1c77',2);
for(let x=1479;x<1545;x+=11){line(x,332,x,362,'#2a2226',3);shape([[x-3,362],[x+3,362],[x,370]],'#2a2226')}line(1475,346,1545,346,'#2a2226',3);g.restore();
for(const d of [-1,1]){const e=1509+d*34,q=[[e,364],[e-d*15,372],[e-d*15,424],[e,428]];shape(q,'#6b4020',.9);line(e-d*7,368,e-d*7,426,'#2e1a0c',1.5);for(const y of [382,410]){line(e,y,e-d*15,y+2,'#2b2b30',4);puff(e-d*11,y+1,2.500,2.500,'#ffd45aff')}}
// torches
for(const x of [1454,1564]){puff(x,378,30,34,'#ffa63c99');line(x,385,x,404,'#3a2412',5);shape([[x-6,386],[x-3,374],[x,366],[x+4,376],[x+6,386]],'#ff8a1e');shape([[x-3,386],[x,375],[x+3,386]],'#ffe68a')}
// ivy climbing the towers
for(const [x,y,n] of [[1394,424,130],[1626,424,100],[1444,426,45]])for(let i=0;i<n;i++){const t=R()**1.5;g.fillStyle=['#2f5a22','#4f7d2c','#7a9a38'][i%3];g.beginPath();g.ellipse(x+R(-13,13)*(1-t*.5),y-t*n*.9,4.500,2.8,R(0,3.14),0,7);g.fill()}}
// river: springs from the rocks on the hill, winds past the gate as a moat, then falls
{const way=[[1322,322],[1342,348],[1312,376],[1346,402],[1370,432],[1420,452],[1490,450],[1537,451],[1559,458],[1566,478]];
const pts=[];for(let i=0;i<way.length-1;i++){const [a,b,c,d]=[way[Math.max(0,i-1)],way[i],way[i+1],way[Math.min(way.length-1,i+2)]];
for(let t=0;t<1;t+=1/14)pts.push([0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t)))}
const wide=i=>5+25*Math.pow(i/pts.length,1.3),flowing=(extra,col,dy=0)=>{g.lineCap='round';g.strokeStyle=col;for(let i=1;i<pts.length-(extra>0?17:0);i++){g.lineWidth=wide(i)+extra;g.beginPath();g.moveTo(pts[i-1][0],pts[i-1][1]+dy);g.lineTo(pts[i][0],pts[i][1]+dy);g.stroke()}g.lineCap='butt'};
flowing(11,'#4a3c2e',2);flowing(5,'#b7a68a');flowing(0,'#2f7ea6');flowing(-6,'#63b4d0');
for(let i=0;i<150;i++){const j=R(2,pts.length-3)|0,[x,y]=pts[j],o=R(-.35,.35)*wide(j),[a,b]=pts[j+2];line(x,y+o,a,b+o,'#e8fbffaa',R(.7,1.8))}
for(let i=4;i<pts.length-12;i+=5){const [x,y]=pts[i];for(const d of [-1,1])puff(x+d*(wide(i)/2+5),y+R(-2,4),R(4,8),R(3,5),i%2?'#8b8478ff':'#a89c88ff')}
// the spring: dark cleft, boulders and spray
shape([[1304,324],[1310,300],[1322,292],[1336,302],[1340,324]],'#1c1712');for(const [x,y,r] of [[1301,318,13],[1309,300,11],[1324,292,12],[1339,302,11],[1345,320,12]]){const q=Array.from({length:9},(_,i)=>[x+r*Math.cos(i*.7)*R(.8,1.2),y+r*.75*Math.sin(i*.7)*R(.8,1.2)]);shape(q,grad(y-r,y+r,'#b3a591','#4a423a'),1)}
line(1322,306,1322,324,'#d8f4ffee',6);for(let i=0;i<14;i++)puff(R(1308,1338),R(316,328),R(4,9),R(3,5),'#f4fbffaa');
// small stone bridge from the gate across the moat
shape([[1478,428],[1540,428],[1550,466],[1468,466]],'#8d7a62',.8);for(let y=434;y<466;y+=8){const t=(y-428)/38;line(1478-10*t,y,1540+10*t,y,'#3a2c1c88',2)}
for(const d of [-1,1]){const x=d<0?1478:1540;line(x,414,x+d*10,452,'#5a4632',4);for(const t of [0,.5,1]){const px=x+d*10*t,py=428+38*t;line(px,py,px,py-16,'#4a3824',5);puff(px,py-17,4,4,'#d9c39aff')}}
// walkway from the gate to the rope bridge, carried on stone arches, with a wall along the drop
shape([[1356,482],[1546,480],[1546,500],[1356,502]],'#6e5f4e',1);
for(let x=1372;x<1530;x+=42){g.fillStyle='#1d1611';g.beginPath();g.arc(x+15,502,13,Math.PI,0);g.fill();shape([[x-6,498],[x+4,498],[x+1,516],[x-3,516]],'#7d6d5a',.8)}
shape([[1362,463],[1544,463],[1547,481],[1356,483]],grad(463,483,'#d2c0a0','#a8957a'),.6);
for(let x=1372,i=0;x<1542;x+=19,i++){line(x,464,x-4,482,'#5a4a3888',1.5);line(x-(i%2?19:0),473,x+19-(i%2?19:0),473,'#5a4a3855',1.2)}
for(let x=1388;x<1540;x+=17){g.fillStyle='#9a8870';g.fillRect(x,472,6,12)}
line(1384,471,1545,470,'#4a3a2a',7);line(1384,469,1545,468,'#d9c7a4',4);
for(const x of [1386,1438,1490,1544]){shape([[x-5,464],[x+5,464],[x+5,486],[x-5,486]],'#b4a085',.8);puff(x,462,6,6,'#e8d8b4ff')}
bush(1606,452,20);bush(1262,470,14)}
// waterfall: from a rocky lip into a pool that is part of the river
{const flat=(x,y,a,b,c)=>puff(x,y,a,b,c);
for(let i=0;i<90;i++)flat(R(1440,1672),R(704,742),R(30,70),R(8,15),i%3?'#3f7288cc':'#5d93a6aa');
const fall=[[1551,474],[1555,469],[1566,466],[1577,469],[1581,474],[1585,520],[1602,716],[1524,716],[1545,520]];shape(fall,grad(466,716,'#63b4d0','#8fd0e4','#cfeaf4','#e4f5fc'));
clip(fall,()=>{for(let i=0;i<190;i++){const x=R(1522,1604),y=R(468,700),l=R(22,100),f=v=>x+(x-1566)*(v-474)/420;line(f(y),Math.max(470,y),f(y+l),y+l,['#ffffffcc','#5aa6c466','#ffffff70'][i%3],R(1,4.500))}});
for(const [x,y,a,b] of [[1539,479,13,11],[1594,478,15,12]]){const q=Array.from({length:10},(_,i)=>[x+a*Math.cos(i*.628)*R(.8,1.15),y+b*Math.sin(i*.628)*R(.8,1.15)]);shape(q,grad(y-b,y+b,'#a89a86','#3a332c'),1);puff(x,y-b*.7,a*.8,5,'#6f8a34ee')}
// the river's blue carries over the edge and fades into white water
clip(fall,()=>{g.fillStyle=grad(472,560,'#63b4d0f0','#63b4d099','#63b4d000');g.fillRect(1520,462,90,100);
for(let i=0;i<26;i++){const x=R(1553,1579),y=R(470,520);line(x,y,x+(x-1566)*.06,y+R(12,36),'#e8fbffaa',R(.8,2))}});
for(const [dy,c,w] of [[0,'#e8fbffcc',1.6],[6,'#ffffffaa',2.2],[13,'#ffffff66',3]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(1553,472+dy);g.quadraticCurveTo(1566,465+dy,1579,472+dy);g.stroke()}
// reflection broken by ripples
for(let i=0;i<150;i++){const p=R(),y=720+p*95,x=1563+R(-1,1)*(30+55*p),w=R(8,30);line(x-w/2,y,x+w/2,y,`rgba(226,246,255,${.6*(1-p)})`,R(1,3))}
// churned water: wide flat foam on the surface, a little spray above it
for(let i=0;i<60;i++)flat(1563+R(-70,70),R(708,724),R(14,34),R(4,9),'#f2fbff99');
for(let i=0;i<24;i++)puff(1563+R(-44,44),R(690,710),R(10,22),R(10,20),'#eef8fc55');
for(let i=0;i<110;i++){const x=1563+R(-95,95),y=R(704,734);g.fillStyle='#ffffffcc';g.beginPath();g.ellipse(x,y,R(1,3.500),R(.8,2),0,0,7);g.fill()}
for(const [x,y,a,b] of [[1482,718,20,11],[1646,712,24,14]]){const q=Array.from({length:9},(_,i)=>[x+a*Math.cos(Math.PI+i/8*Math.PI)*R(.85,1.1),y+b*Math.sin(Math.PI+i/8*Math.PI)*R(.85,1.1)]);shape(q,grad(y-b,y,'#a89a86','#3a332c'),1);flat(x,y+2,a*1.6,5,'#eaf6facc')}}
// rope bridge: far ropes, plank deck, then near ropes and posts
{const N=19,deck=(t,f=0)=>[1182+178*t+13*f,558-78*t+104*t*(1-t)-12*f],hand=(t,f)=>{const [x,y]=deck(t,f);return[x,y-36+44*t*(1-t)]};
const rope=(pts,w)=>{g.lineCap='round';g.lineJoin='round';for(const [c,v,d,o] of [['#2a1a0c',w,[],0],['#a57c4a',w*.65,[],-.4],['#e2bd84',w*.4,[2,3.5],-.8]]){g.strokeStyle=c;g.lineWidth=v;g.setLineDash(d);g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y+o):g.moveTo(x,y+o));g.stroke()}g.setLineDash([])};
const run=fn=>Array.from({length:33},(_,i)=>fn(i/32));
const post=([x,y],h)=>{line(x,y+9,x,y-h,'#2a190b',9);line(x,y+9,x,y-h,'#6e4a28',6);line(x+1.5,y+6,x+1.5,y-h+2,'#b4854f',1.5);for(const d of [4,7,10])line(x-5,y-h+d,x+5,y-h+d-1.5,'#cfa56c',1.6)};
const side=(f,w)=>{for(let i=1;i<10;i++){const [x,y]=deck(i/10,f),[a,b]=hand(i/10,f);line(x,y+2,a,b,'#3a2712',w*.55)}rope(run(t=>deck(t,f)),w);rope(run(t=>hand(t,f)),w)};
for(const t of [0,1]){const [x,y]=hand(t,1),[a,b]=deck(t,1);line(x,y,a+(t?26:-26),b+4,'#3a2712',2.5);post([a,b],40)}
side(1,3);
for(let i=0;i<N;i++){const a=(i+.08)/N,b=(i+.86)/N,q=[deck(a),deck(b),deck(b,1),deck(a,1)],v=Math.sin(i*12.9)*.5+.5;
shape([q[0],q[1],[q[1][0],q[1][1]+5],[q[0][0],q[0][1]+5]],'#2c1a0c');shape(q,`hsl(28,${34+v*14}%,${33+v*17}%)`,.5);
line(...q[0],...q[3],'#ffdca866',1);line((q[0][0]+q[3][0])/2+2,(q[0][1]+q[3][1])/2,(q[1][0]+q[2][0])/2-2,(q[1][1]+q[2][1])/2,'#3a220e66',1)}
for(const t of [0,1]){const [x,y]=hand(t,0),[a,b]=deck(t);line(x,y,a+(t?22:-22),b+10,'#3a2712',3.5)}
side(0,4.5);for(const t of [0,1])post(deck(t),41);
for(const [x,y] of [[1150,560],[1134,562],[1394,468],[1408,466]])bush(x,y,12)}
bush(1668,404,40);
shape([[1150,668],[1212,668],[1212,710],[1150,710]],'#5a3b24',.6);shape([[1140,670],[1181,634],[1222,670]],'#2a1810',.6);g.fillStyle='#3a2418';g.fillRect(1197,634,9,24);g.fillStyle='#ffd27a';g.fillRect(1160,682,13,13);g.fillRect(1187,682,13,28);puff(1167,689,36,30,'#ffc46a80');
g.restore();
// near ground, grass, flowers
const gp=[[x0-1,592],[0,590],[140,586],[300,596],[430,608],[520,636],...(q?[[575,730],[600,850],[640,941],[660,y1]]:[[640,740],[760,850],[900,941],[y1-40,y1]]),[x0-1,y1]];shape(gp,grad(586,941,'#8c8c3c','#5a6428','#27331a','#121a0d'),1);
const top=x=>{const i=gp.findIndex(p=>p[0]>x);if(i<1)return y1;const [a,b]=gp[i-1],[c,d]=gp[i];return b+(d-b)*(x-a)/(c-a)};
clip(gp,()=>{puff(x0/2+245,668,230,46,'#9a7446cc');for(let i=0;i<260;i++){const a=R(0,6.28),r=R();puff(x0/2+245+Math.cos(a)*r*210,668+Math.sin(a)*r*36,R(2,5),R(1,3),i%2?'#d9bd8ccc':'#4a3420cc')}});
const depth=y=>.3+.7*Math.max(0,Math.min(1,(y-586)/300));
for(let i=0;i<11000;i++){const x=R(x0,839),t=top(x),y=t+R()**1.6*(y1+4-t),d=depth(y);if(((x-x0/2-240)/215)**2+((y-668)/30)**2<R(.4,1.3))continue;line(x,y,x+R(-7,7)*d,y-R(7,24)*d,['#2c3c16dd','#56672add','#7d7c34cc','#d2ab5aaa'][R(0,3.4)|0],R(.8,2.2)*d)}
for(let i=0;i<110;i++){const x=R(x0,700),y=R(top(x)+5,y1-8),d=depth(y);puff(x,y,5*d,4*d,i%3?'#fff4dcff':'#ffc83cff')}
for(const x of [x0/2+130,x0/2+350]){puff(x,671,62,13,'#000000cc');puff(x+26,669,80,11,'#00000066')}
// rocks
for(const [x,y,a,b] of [[560,790,95,60],[690,882,120,68],[480,900,80,48],[230,915,110,52],[795,935,70,40]]){
const p=Array.from({length:13},(_,i)=>[x+a*Math.cos(i/13*6.283)*R(.82,1.14),y+b*Math.sin(i/13*6.283)*R(.78,1.14)]);
shape(p,grad(y-b,y+b,'#b3a591','#554d44','#211e1b'),1);clip(p,()=>{for(let i=0;i<5;i++){const c=x+R(-a,a)*.7,d=y+R(-b,b)*.6;line(c,d,c+R(-30,30),d+R(5,30),'#15110e88',1.5)}for(let i=0;i<30;i++)puff(x+R(-a,a),y-b*R(.55,1),R(6,16),6,'#667a2ccc')})}
// fence
for(const p of [[[x0,786+x0*.158],[330,838],[330,866],[x0,812+x0*.163]],[[x0,852+x0*.16],[330,905],[330,930],[x0,877+x0*.16]],[[68,748],[114,756],[118,y1],[64,y1]],[[284,795],[326,802],[332,y1],[280,y1]]]){
shape(p,'#634329',.8);const v=p[2][1]-p[1][1]>60;clip(p,()=>{for(let i=0;i<60;i++){const x=R(p[0][0],p[1][0]),y=v?R(740,941):R(p[0][1],p[2][1]);line(x,y,x+(v?R(-3,3):R(20,70)),y+(v?R(20,70):R(2,12)),i%3?'#24140a88':'#e0ac7455',R(1,3))}})}
for(let i=0;i<60;i++){const x=R(x0,760),y=R(top(x)+120,y1+20),d=depth(y)*.85;for(let j=-3;j<4;j++){g.strokeStyle=j%2?'#3f6b24':'#6f8f33';g.lineWidth=3*d;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+j*9*d,y-34*d,x+j*19*d,y+(-14+Math.abs(j)*4)*d);g.stroke()}}
for(let i=0;i<150;i++){const p=R(),x=880+p*190+R(-14,14),y=935-p*150+R(-8,20);line(x,y,x+R(-9,9),y-R(18,52),i%3?'#55702acc':'#b59a4ccc',2)}
bush(52,704,44);bush(x0/2+465,668,22);bush(668,792,36);bush(400,935,70);
// old oak
const t0=q?0:y0,ox0=x0,tr=[[0,t0],[46,t0],[40,120],[52,320],[50,500],[66,590],[92,622],[132,640],[78,636],[60,650],[42,634],[14,648],[0,640]].map(([x,y])=>[ox0+x,y]);
puff(ox0+60,644,130,20,'#000000b0');shape(tr,'#4a3524',1);
clip(tr,()=>{for(let i=0;i<260;i++){const x=R(ox0,ox0+100),y=R(t0,650);line(x,y,x+R(-3,3),y+R(12,48),i%4?'#140c06aa':'#c8955e66',R(1,4))}
const l=g.createLinearGradient(ox0,0,ox0+75,0);l.addColorStop(0,'#000000a0');l.addColorStop(.55,'#00000000');l.addColorStop(1,'#ffc27a55');g.fillStyle=l;g.fillRect(ox0,t0,140,660-t0)});
g.lineCap='round';line(ox0+38,215,ox0+150,128,'#3a2a1c',15);line(ox0+150,128,ox0+270,84,'#3a2a1c',8);line(ox0+30,100,ox0+170,14,'#3a2a1c',13);g.lineCap='butt';
const clumps=Array.from({length:95},()=>[R(ox0-20,ox0+285),R(y0-30,195)]).filter(([x,y])=>x<ox0+175||y<70+R(-10,30));
for(const [c,o,num] of [['#162a16',10,55],['#35521f',0,45],['#77802c',-6,24],['#c39a3c',-11,7]])for(const [x,y] of clumps)for(let i=0;i<num;i++){g.fillStyle=c;g.beginPath();g.ellipse(x+R(-36,36),y+o+R(-24,24)*R(),6,3,R(0,3.14),0,7);g.fill()}
// birds, grade
for(const [x,y,w] of [[880,370,16],[935,345,11],[1215,190,14]]){line(x-w,y-5,x,y,'#23242e',2.5);line(x,y,x+w,y-7,'#23242e',2.5)}
const v=g.createRadialGradient(x0+X/2,y0+Y/2,Math.max(X,Y)*.28,x0+X/2,y0+Y/2,Math.max(X,Y)*.66);v.addColorStop(0,'#0000');v.addColorStop(1,'#05080c70');g.fillStyle=v;g.fillRect(x0,y0,X,Y);
}

// ---- Wooden buttons and title, same style as before, made with CSS and SVG ----
const ico=d=>`<svg viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd"><path d="${d}"/></svg>`;
const GEAR=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.700 1.700 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.700 1.700 0 0 0-1.870-.34 1.700 1.700 0 0 0-1 1.560V21a2 2 0 1 1-4 0v-.09a1.700 1.700 0 0 0-1.110-1.560 1.700 1.700 0 0 0-1.870.34l-.06.06a2 2 0 1 1-2.830-2.830l.06-.06a1.700 1.700 0 0 0 .34-1.870 1.700 1.700 0 0 0-1.560-1H3a2 2 0 1 1 0-4h.09a1.700 1.700 0 0 0 1.560-1.110 1.700 1.700 0 0 0-.34-1.870l-.06-.06a2 2 0 1 1 2.830-2.830l.06.06a1.700 1.700 0 0 0 1.870.34H9a1.700 1.700 0 0 0 1-1.560V3a2 2 0 1 1 4 0v.09a1.700 1.700 0 0 0 1 1.560 1.700 1.700 0 0 0 1.870-.34l.06-.06a2 2 0 1 1 2.830 2.830l-.06.06a1.700 1.700 0 0 0-.34 1.870V9a1.700 1.700 0 0 0 1.560 1H21a2 2 0 1 1 0 4h-.09a1.700 1.700 0 0 0-1.510 1z"/></svg>`;
const STAR=ico('M12 1l3.3 7 7.7 1-5.6 5.3 1.4 7.7-6.800-3.800L5.2 22l1.4-7.700L1 9l7.7-1z');
// a leaf 100 long, painted once on a canvas: toothed edge, pointed tip, veins, folds and blemishes
const leafPics={};
function leafPic(tone,v){
  const key=tone+'-'+v;if(leafPics[key])return leafPics[key];
  const S=6,c=Object.assign(document.createElement('canvas'),{width:104*S,height:76*S}),g=c.getContext('2d');
  let n=tone*131+v*977+7;const R=(a=0,b=1)=>a+(b-a)*((n=n*16807%2147483647)/2147483647);
  const [lit,mid,dark,vein]=[['#a9dd3f','#4f9a26','#1f5c1a','#e2f59a'],['#7cc436','#2f7d24','#124514','#c4e983'],['#e0d544','#86a62a','#3d661c','#fff3a0']][tone];
  g.scale(S,S);g.translate(0,38);g.lineCap=g.lineJoin='round';
  const bend=(v?-1:1)*R(2.5,4.5),my=t=>bend*Math.sin(t*3.14),X=t=>12+88*t;
  const wide=(t,d)=>25*(d<0?1:R0)*Math.pow(Math.sin(Math.PI*Math.pow(t,.68)),.92)*(1-.22*t*t*t);
  const R0=R(.86,.96),edge=d=>Array.from({length:121},(_,i)=>{const t=i/120,tooth=(t*19+(d>0?.5:0))%1;
    return[X(t),my(t)+d*wide(t,d)*(t>.08&&t<.93?.945+.075*tooth:1)]});
  const up=edge(-1),low=edge(1),path=pts=>{g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y))};
  const whole=()=>{path([...up,...low.slice().reverse()]);g.closePath()};
  // stalk
  g.strokeStyle='#6d6a26';g.lineWidth=2.4;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(7,.5,X(.02),my(.02));g.stroke();
  g.save();whole();g.clip();
  // blade: one half catches the light, the other turns away
  for(const [d,a,b] of [[-1,mid,lit],[1,dark,mid]]){const q=g.createLinearGradient(12,0,100,d*24);q.addColorStop(0,a);q.addColorStop(.65,b);q.addColorStop(1,a);
    g.fillStyle=q;path([...Array.from({length:61},(_,i)=>[X(i/60),my(i/60)]),...(d<0?up:low).slice().reverse()]);g.fill()}
  // uneven colour
  const blot=(x,y,r,col)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,col);q.addColorStop(1,col.slice(0,7)+'00');g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)};
  for(let i=0;i<70;i++)blot(R(14,100),R(-26,26),R(3,11),[lit+'55',dark+'55','#d8c84a26'][i%3]);
  // side veins, with a fold of shade and light following each one
  const stroke=(p,w,col)=>{for(let i=0;i<20;i++){const at=u=>[0,1].map(k=>(1-u)*(1-u)*p[0][k]+2*(1-u)*u*p[1][k]+u*u*p[2][k]);
    g.strokeStyle=col;g.lineWidth=w*(1-i/23);g.beginPath();g.moveTo(...at(i/20));g.lineTo(...at((i+1)/20));g.stroke()}};
  for(const d of[-1,1])for(let k=0;k<7;k++){const t=.08+k*.115+(d>0?.04:0)+R(-.012,.012),e=Math.min(.97,t+.2),
      p=[[X(t),my(t)],[X(t+.13),my(t)+d*wide(t+.11,d)*.52],[X(e),my(e)+d*wide(e,d)*.93]],off=q=>p.map(([x,y])=>[x+q,y]);
    g.globalAlpha=.3;stroke(off(3.2),3.4,dark);g.globalAlpha=.2;stroke(off(-2.6),2.6,lit);
    g.globalAlpha=.5;stroke(off(.55),.9,dark);g.globalAlpha=.65;stroke(p,.7,vein);
    for(let j=1;j<5;j++){const u=j/5.5,q=[0,1].map(i=>(1-u)*(1-u)*p[0][i]+2*(1-u)*u*p[1][i]+u*u*p[2][i]);
      g.globalAlpha=.22;stroke([q,[q[0]+R(1,4),q[1]+d*R(1,3)],[q[0]+R(3,8),q[1]+d*R(3,7)]],.4,vein)}}
  // fine net of tiny veins and grain
  g.lineWidth=.16;g.strokeStyle=vein;g.globalAlpha=.14;
  for(let i=0;i<700;i++){const x=R(13,99),y=R(-27,27);g.beginPath();g.moveTo(x,y);g.lineTo(x+R(-2,2),y+R(-2,2));g.lineTo(x+R(-3,3),y+R(-3,3));g.stroke()}
  for(let i=0;i<1400;i++){g.globalAlpha=R(.04,.12);g.fillStyle=i%2?'#f2ffc0':'#0d2206';g.fillRect(R(12,100),R(-28,28),R(.2,.7),R(.2,.7))}
  g.globalAlpha=1;
  // midrib
  const rib=[[X(0),my(0)],[X(.5),my(.5)*2-my(0)],[X(.96),my(.96)]];
  stroke(rib.map(([x,y])=>[x,y+.8]),2.4,dark);stroke(rib,2,vein);
  // waxy shine, browned edge and a few spots
  blot(R(40,62),-R(8,13),17,'#ffffff40');blot(R(70,82),-R(3,8),9,'#ffffff30');
  whole();g.strokeStyle='#2f5a12';g.globalAlpha=.6;g.lineWidth=1;g.stroke();g.globalAlpha=.8;g.strokeStyle='#efffb0';g.lineWidth=1.1;path(up);g.stroke();g.globalAlpha=1;
  // glossy streak along the lit half
  g.filter='blur(5px)';g.strokeStyle='#ffffff66';g.lineWidth=4;g.beginPath();g.moveTo(34,-11);g.quadraticCurveTo(56,-19,80,-9);g.stroke();g.filter='none';
  for(let i=0;i<1;i++){const t=R(.2,.9),d=i%2?1:-1,x=X(t),y=my(t)+d*wide(t,d)*R(.5,.95);blot(x,y,R(1.2,2.8),'#7a4a12cc')}
  blot(100,my(1),5,'#c9a02a99');
  g.restore();
  return leafPics[key]={url:c.toDataURL(),shadow:'M'+[...up,...low.slice().reverse()].map(([x,y])=>x.toFixed(1)+' '+y.toFixed(1)).join('L')+'Z'};
}
function leaf(x,y,a,len,tone){const p=leafPic(tone,Math.abs(Math.round(a+len))%2);
  return `<g transform="translate(${x} ${y}) rotate(${a}) scale(${len/100})"><path d="${p.shadow}" fill="#000" opacity=".28" transform="translate(3 6)"/><image href="${p.url}" x="0" y="-38" width="104" height="76"/></g>`}
// twig pointing left from (0,0) with five leaves
const sprig=()=>`<path d="M-4 2Q-28 -2 -52 -8M-20 -3Q-30 -20 -38 -30M-26 -3Q-36 14 -44 26" stroke="#5b4a1e" stroke-width="4" fill="none" stroke-linecap="round"/>`+
  leaf(-12,-8,-106,52,0)+leaf(-14,10,106,50,1)+leaf(-36,-28,-128,62,1)+leaf(-42,24,128,64,2)+leaf(-20,-4,-158,72,2)+leaf(-30,4,154,74,1)+leaf(-50,-8,-174,80,0);
const leaves=c=>`<svg class="lf ${c}" viewBox="-130 -90 144 180" overflow="visible">${sprig()}</svg>`;
// a pine: layered boughs with ragged tips, each one shading the bough below, lit from the right
const firPics=[];
function firPic(v){
  if(firPics[v])return firPics[v];
  const S=7,c=Object.assign(document.createElement('canvas'),{width:80*S,height:108*S}),g=c.getContext('2d');
  let n=v*7919+31;const R=(a=0,b=1)=>a+(b-a)*((n=n*16807%2147483647)/2147483647);
  g.scale(S,S);g.translate(40,0);g.lineCap='round';
  const bark=g.createLinearGradient(-5,0,5,0);bark.addColorStop(0,'#2a170a');bark.addColorStop(.65,'#8a5a30');bark.addColorStop(1,'#3d240f');
  g.fillStyle=bark;g.beginPath();g.moveTo(-2.5,60);g.lineTo(2.5,60);g.lineTo(5,106);g.lineTo(-5,106);g.fill();
  for(let i=0;i<8;i++){const t=i/7,top=68-t*66,low=94-t*66+(i==7?-4:0),w=37-t*27,pts=[[0,top]];
    for(let k=0;k<=12;k++){const u=k/12*2-1,x=u*w*R(.9,1.08),y=low-(u*u)*2+(k%2?-R(5,8):R(0,3));pts.push([x,y])}
    const path=()=>{g.beginPath();pts.forEach(([x,y],k)=>k?g.lineTo(x,y):g.moveTo(x,y));g.closePath()};
    const q=g.createLinearGradient(-w,0,w,0);q.addColorStop(0,'#0c3324');q.addColorStop(.55,`hsl(138,48%,${19+t*8}%)`);q.addColorStop(1,`hsl(105,52%,${33+t*10}%)`);
    g.shadowColor='#0009';g.shadowBlur=14;g.shadowOffsetY=12;g.fillStyle=q;path();g.fill();g.shadowColor='#0000';
    g.save();path();g.clip();
    for(let j=0;j<800;j++){const x=R(-w,w),y=R(top,low+3),d=x<0?-1:1,lit=R(14,34)+t*8+(x>0?10:0);
      g.strokeStyle=`hsl(${R(100,150)},${R(38,60)}%,${lit}%)`;g.lineWidth=R(.2,.6);g.beginPath();g.moveTo(x,y);g.lineTo(x+d*R(1,3.5),y+R(1,3.5));g.stroke()}
    for(let j=-3;j<=3;j++){const x=j/3*w*.85,y=low-R(1,5);g.strokeStyle='#3a2410cc';g.lineWidth=.55;g.beginPath();g.moveTo(0,top+4);g.quadraticCurveTo(x*.4,y-3,x,y);g.stroke();
      for(let m=0;m<14;m++){const u=m/14,px=x*u,py=top+4+(y-top-4)*u;g.strokeStyle=x<0?'#2c6b45':'#93c75a';g.lineWidth=.3;g.beginPath();g.moveTo(px,py);g.lineTo(px+R(-2,2),py+R(1,3.5));g.stroke()}}
    if(i>1&&i<6){const x=R(-w,w)*.5,y=low-7;g.fillStyle='#7a4a22';g.beginPath();g.ellipse(x,y,1.3,2.8,0,0,7);g.fill();g.fillStyle='#c99556';g.fillRect(x-.8,y-1.4,1.4,.6);g.fillRect(x-.6,y+.4,1.2,.6)}
    g.restore();
    for(let k=1;k<pts.length;k++){const [x,y]=pts[k];g.strokeStyle=x>0?'#6fae4e':'#1f5a36';g.lineWidth=.5;
      for(let j=0;j<3;j++){g.beginPath();g.moveTo(x,y-1);g.lineTo(x+(x<0?-1:1)*R(0,1.8),y+R(0,2));g.stroke()}}}
  return firPics[v]=c.toDataURL();
}
const fir=(x,y,v)=>`<image href="${firPic(v)}" x="${x-40}" y="${y-92}" width="80" height="108"/>`;
const AVATAR=`<i class="av"><img id="aFace" alt=""></i><svg class="crn" viewBox="0 0 48 36"><defs><linearGradient id="crg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3a6"/><stop offset=".5" stop-color="#ffc62e"/><stop offset="1" stop-color="#e08a0c"/></linearGradient></defs><g stroke="#6b3410" stroke-width="2" stroke-linejoin="round"><path d="M8 27L5 11l11 8 8-13 8 13 11-8-3 16z" fill="url(#crg)"/><rect x="7" y="26" width="34" height="8" rx="3" fill="url(#crg)"/><g fill="url(#crg)"><circle cx="5" cy="10" r="3.500"/><circle cx="24" cy="5" r="4"/><circle cx="43" cy="10" r="3.500"/></g></g><circle cx="24" cy="30" r="2.600" fill="#e5394b"/><circle cx="15" cy="30" r="2" fill="#2f7de1"/><circle cx="33" cy="30" r="2" fill="#2f7de1"/><path d="M12 22l1.500 3M24 12l-3 6" stroke="#fff" stroke-width="1.800" stroke-linecap="round" opacity=".75"/></svg>`;
const FACE={aMsg:`<svg class="mi" viewBox="0 0 24 24" fill="currentColor"><path d="M4 3h16a2 2 0 012 2v11a2 2 0 01-2 2H10l-6 4v-4a2 2 0 01-2-2V5a2 2 0 012-2z"/></svg><b id="aMsgNew" hidden></b>`,aProf:`<i class="plate wd"></i>${AVATAR}<b id="aNew" hidden></b><i class="bar"></i><i class="st">${STAR}</i>`,
aShop:'<i class="coin">★</i><i class="slot"></i>',aPlus:'+',
aShare:ico('M7 7V6a5 5 0 0110 0v1h3l1 15H3L4 7zM9 7h6V6a3 3 0 00-6 0z'),aGear:GEAR,
aPlay:leaves('l')+ico('M5 3l16 9-16 9z')+'Play'+leaves('r'),aSet:GEAR+'Settings',
aAbout:ico('M12 1a11 11 0 100 22 11 11 0 000-22zM10.500 10h3v8h-3zM10.500 5.500h3v3h-3z')+'About',aRate:STAR+'Rate it'};
const word=(dy,a)=>`<text x="370" y="${215+dy}" font-size="142" stroke-linejoin="round" paint-order="stroke" ${a}>Twin${a.includes('url(')?'<tspan fill="url(#gTrek)">Trek</tspan>':'Trek'}</text>`;
const grd=(id,...c)=>`<linearGradient id="${id}" x1="0" y1="115" x2="0" y2="225" gradientUnits="userSpaceOnUse">${c.map((v,i)=>`<stop offset="${i/(c.length-1)}" stop-color="${v}"/>`).join('')}</linearGradient>`;
const depth3d=word(22,'fill="#000" stroke="#000" stroke-width="20" opacity=".3"')+word(15,'fill="#2a1204" stroke="#2a1204" stroke-width="20"')+
  Array.from({length:14},(_,i)=>word(14-i,`fill="hsl(27,72%,${17+i*1.6}%)" stroke="hsl(27,72%,${17+i*1.6}%)" stroke-width="7"`)).join('')+
  word(-1.500,'fill="#fff" stroke="#4a2208" stroke-width="9"')+word(1,'fill="url(#gTwin)"');
// foliage beside the sign: fern fronds behind, then broad smooth leaves that stay separate
// each leaf shape is drawn once and reused, so it stays light on the phone
const LEAF='M0 0C14-22 48-34 100 0C58 30 20 24 0 0Z';
const VEINS='M4 0Q50-4 96 0'+[20,36,52,68].map(x=>`M${x}-1Q${x+10}-7 ${x+17}-17M${x}-1Q${x+10} 5 ${x+17} 14`).join('');
const leafDefs=()=>`<linearGradient id="gl0" x2="0" y2="1"><stop offset="0" stop-color="#6fb53c"/><stop offset="1" stop-color="#1d5418"/></linearGradient>`+
  [0,1,2].flatMap(t=>[0,1].map(v=>`<image id="lf${t}${v}" href="${leafPic(t,v).url}" x="0" y="-38" width="104" height="76"/>`)).join('');
// each leaf trembles on its own stalk, out of step with its neighbours
let flutters=0;
const flutter=inner=>{const i=flutters++;return `<g class="flt m${i*5%7%4}" style="animation-duration:${(7+i*7%23/6).toFixed(1)}s;animation-delay:-${(i*37%23/10).toFixed(1)}s">${inner}</g>`};
const put=(x,y,a,len,t,move)=>{const v=Math.abs(Math.round(x+y))%2,art=`<path d="${leafPic(t,v).shadow}" fill="#02140a" opacity=".3" transform="translate(4 8)"/><use href="#lf${t}${v}"/>`;
  return `<g transform="translate(${x} ${y}) rotate(${a}) scale(${len/100})">${move?flutter(art):art}</g>`};
const fern=(x,y,a,len)=>{let p=`<path d="M0 0Q${len*.5} -14 ${len} 4" fill="none" stroke="#2c6a24" stroke-width="3" stroke-linecap="round"/>`;
  for(let i=1;i<13;i++){const u=i/13,px=len*u,py=-28*u*(1-u)+4*u*u,size=(1-u*.75)*30;
    for(const d of[-1,1])p+=`<path d="${LEAF}" transform="translate(${px} ${py}) rotate(${d*(62-u*18)}) scale(${size/100} ${size/80})" fill="url(#gl0)" stroke="#163f12" stroke-width="3"/><path d="M0 0H92" transform="translate(${px} ${py}) rotate(${d*(62-u*18)}) scale(${size/100} ${size/80})" stroke="#c6e88a" stroke-width="3" opacity=".6"/>`}
  return `<g transform="translate(${x} ${y}) rotate(${a})">${p}</g>`};
const bush=flip=>[[-122,130],[-160,140],[164,138],[126,128]].map(([a,l])=>fern(112,190,a+flip,l)).join('')+
  [[104,150,-132,84,1],[100,226,130,84,1],[94,186,178,98,1],[104,140,-108,66,0],[102,236,104,64,0],
   [98,166,-154,86,0],[96,212,154,84,0],[102,158,-122,62,2],[100,218,120,60,2],[92,188,-168,70,0],[92,196,166,68,2],[100,190,-142,50,2]]
  .map(([x,y,a,l,t],i)=>put(x,y,a+flip,l,t,i>2)).join('');
const berry=(x,y)=>[[0,0],[11,3],[4,11]].map(([a,b])=>`<circle cx="${x+a}" cy="${y+b}" r="6" fill="url(#gBerry)"/><circle cx="${x+a-2}" cy="${y+b-2}" r="1.4" fill="#fff" opacity=".85"/>`).join('');
const foliage=flip=>`<g transform="translate(-6 0)"><g class="sway">${bush(flip)}${berry(52,152)}${berry(60,222)}</g></g>`;
// wood painted on a canvas: wavy grain, plank joints and knots
function woodPic(c1,c2,line,seed){
  const S=2,c=Object.assign(document.createElement('canvas'),{width:740*S,height:345*S}),g=c.getContext('2d');
  let n=seed;const R=(a=0,b=1)=>a+(b-a)*((n=n*16807%2147483647)/2147483647);
  g.scale(S,S);const q=g.createLinearGradient(0,40,0,330);q.addColorStop(0,c1);q.addColorStop(1,c2);g.fillStyle=q;g.fillRect(0,0,740,345);
  for(let i=0;i<420;i++){const y=R(0,345),p=R(0,6);g.strokeStyle=i%4?line:'#ffd9a0';g.globalAlpha=i%4?R(.08,.3):R(.04,.12);g.lineWidth=R(.4,2);
    g.beginPath();for(let x=0;x<=740;x+=20)g.lineTo(x,y+Math.sin(x/90+p)*4+Math.sin(x/31+y)*1.2);g.stroke()}
  for(const [x,y] of [[590,232]]){for(let r=16;r>1;r-=2.5){g.strokeStyle=line;g.globalAlpha=.35;g.lineWidth=1.3;g.beginPath();g.ellipse(x,y,r*1.8,r*.7,0,0,7);g.stroke()}}
  for(const y of [150,214]){g.globalAlpha=.55;g.fillStyle=line;g.fillRect(0,y,740,2.5);g.globalAlpha=.25;g.fillStyle='#ffd9a0';g.fillRect(0,y+2.5,740,1.5)}
  return c.toDataURL();
}
const BOARD='M60 115Q190 100 270 75Q370 20 470 75Q560 100 680 115L665 258H75Z',RIBBON='M80 250H660L642 282L660 316H80L98 282Z';
const wood=(id,d,url,edge,w)=>`<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="#000" opacity=".35" transform="translate(0 12)"/><image href="${url}" width="740" height="345" preserveAspectRatio="none" clip-path="url(#${id})"/><g clip-path="url(#${id})" fill="none" stroke-linejoin="round"><path d="${d}" stroke="#000" stroke-opacity=".28" stroke-width="30"/><path d="${d}" stroke="#ffd59a" stroke-opacity=".5" stroke-width="16"/></g><path d="${d}" fill="none" stroke="${edge}" stroke-width="${w}" stroke-linejoin="round"/>`;
const nail=(x,y)=>`<circle cx="${x}" cy="${y+1.5}" r="7" fill="#000" opacity=".4"/><circle cx="${x}" cy="${y}" r="6" fill="url(#gIron)"/>`;
const COMPASS=`<circle cx="370" cy="64" r="53" fill="#000" opacity=".35"/><circle cx="370" cy="58" r="52" fill="url(#gBrass)" stroke="#5a3a0a" stroke-width="2"/><circle cx="370" cy="58" r="40" fill="url(#gDial)" stroke="#6b4a12" stroke-width="3"/>`+
  Array.from({length:24},(_,i)=>`<path d="M370 21v${i%6?4:8}" stroke="#6b4a12" stroke-width="${i%6?1.2:2.5}" transform="rotate(${i*15} 370 58)"/>`).join('')+
  `<g transform="rotate(45 370 58)"><path d="M370 25L379 58H370Z" fill="#e0503a"/><path d="M370 25L361 58H370Z" fill="#a8261a"/><path d="M370 91L379 58H370Z" fill="#7d8890"/><path d="M370 91L361 58H370Z" fill="#4a545c"/></g><circle cx="370" cy="58" r="5" fill="url(#gBrass)"/><path d="M338 50Q350 24 384 24Q352 34 338 50Z" fill="#fff" opacity=".65"/>`;
const radial=(id,...c)=>`<radialGradient id="${id}" cx=".35" cy=".3" r=".8">${c.map((v,i)=>`<stop offset="${i/(c.length-1)}" stop-color="${v}"/>`).join('')}</radialGradient>`;
const tree=([x,y,s,v])=>`<g transform="translate(${x} ${y}) scale(${s}) translate(${-x} ${-y})"><g class="treesway" style="transform-origin:${x}px ${y+14}px;animation-delay:-${v*.8}s">${fir(x,y,v)}</g></g>`;
const TREES=[[118,104,.75,2],[272,88,.75,3],[468,88,.75,0],[626,108,.75,1],[165,88,1.15,0],[224,68,1.4,1],[516,68,1.4,2],[579,92,1.15,3]];
const TITLE=`<svg id="aTitle" overflow="visible" style="${pos(466,145,740,345)}" viewBox="0 0 740 345" font-family="'Baloo 2',sans-serif" font-weight="800" text-anchor="middle">
<defs>${leafDefs()}<radialGradient id="gGlow"><stop offset=".2" stop-color="#ffe9a8" stop-opacity=".5"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient>${radial('gBerry','#ff7a5c','#c4221a','#5c0b08')}${radial('gIron','#e8e8e8','#7b7b7b','#2a2a2a')}${radial('gBrass','#fff0b0','#c9932e','#6e4608')}${radial('gDial','#fffaf0','#f3ddab','#cfae6a')}${grd('gTwin','#ffffff','#fff2d2','#e9c585')}${grd('gTrek','#ffe680','#ffb422','#e27300')}</defs>
<ellipse cx="370" cy="150" rx="410" ry="215" fill="url(#gGlow)"/>
${TREES.map(tree).join('')}
${foliage(0)}<g transform="translate(740 0) scale(-1 1)">${foliage(4)}</g>
${wood('cBoard',BOARD,woodPic('#a65f2a','#6e3612','#2c1203',41),'#3a1a05',9)}

${COMPASS}${depth3d}
${wood('cRibbon',RIBBON,woodPic('#f8d597','#dfa458','#8a5418',97),'#5a2c0a',6)}
<text x="370" y="291" font-size="23" fill="#4a2208">Two friends, one forest. Reach the gate together.</text></svg>`;
// one slow breeze for the whole sign: it reaches each leaf a moment apart, the branch bends a little
// and each leaf adds its own small tremble
const breath=t=>.3*Math.sin(t*.55)+.14*Math.sin(t*1.13+1.3)+.08*Math.sin(t*.23+4);
function blow(t){
  const svg=document.getElementById('aTitle');if(!svg||!svg.getClientRects().length)return;
  const side=e=>e.closest('[transform^="translate(740"]')?-1:1;
  svg.querySelectorAll('.flt').forEach((e,i)=>{const w=breath(t-i%23*.09),strength=.4+Math.abs(w);
    e.style.transform=`rotate(${(side(e)*w*3.6+Math.sin(t*2.1+i*2.4)*.45*strength).toFixed(2)}deg) scale(1,${(1-.05*strength*Math.max(0,Math.sin(t*1.2+i*1.7))).toFixed(3)})`});
  svg.querySelectorAll('.sway').forEach(e=>e.style.transform=`rotate(${(side(e)*breath(t-.6)*1.5).toFixed(2)}deg)`);
  svg.querySelectorAll('.treesway').forEach((e,i)=>e.style.transform=`rotate(${(breath(t-.9-i*.15)*1.3).toFixed(2)}deg)`);
}
if(!matchMedia('(prefers-reduced-motion:reduce)').matches){let last=0;
  const tick=ms=>{requestAnimationFrame(tick);if(ms-last<48||drag||covered())return;last=ms;blow(ms/1000)};requestAnimationFrame(tick)}
const B='#menu #art #scene button';
document.head.insertAdjacentHTML('beforeend',`<style>
#scene .wd,${B}.w{background:repeating-linear-gradient(177deg,#0000 0 .55cqw,#8a3f0826 .55cqw .7cqw),linear-gradient(#fbc25e,#ea9833 55%,#c76c1a);border:.3cqw solid #6b3410;box-shadow:inset 0 .25cqw 0 #ffe2a0,inset 0 -.45cqw 0 #a5551799,0 .45cqw 0 #4a2208,0 .9cqw 1.3cqw #0009}
${B}.w{display:flex;align-items:center;justify-content:center;gap:.7cqw;border-radius:1.3cqw;color:#4a2108;font:800 1.9cqw 'Baloo 2',sans-serif}
${B} svg{width:2.700cqw;height:2.700cqw;flex:none}
${B}#aPlay{font-size:6cqw;gap:1.800cqw;border-width:.5cqw;border-radius:2cqw}${B}#aPlay>svg{width:5.500cqw;height:5.500cqw}
${B}#aPlay>svg.lf{position:absolute;top:50%;margin-top:-3.900cqw;width:6.200cqw;height:7.800cqw}${B} .lf.l{right:98.500%}${B} .lf.r{left:98.500%;transform:scaleX(-1)}
${B}#aMsg,${B}#aShare,${B}#aGear{border-radius:50%}
${B}#aPlus{border-radius:50%;background:linear-gradient(#9be33c,#3f9410);color:#fff;font-size:3.200cqw}
${B}#aProf{background:none;border:0;box-shadow:none}
#aProf i{position:absolute}#aNew{position:absolute;right:0;top:0;padding:.2cqw .8cqw;border-radius:2cqw;background:#e0343f;color:#fff;border:.2cqw solid #fff;font:800 1.4cqw 'Baloo 2',sans-serif}#aProf .plate{left:16%;right:5%;top:9%;bottom:11%;border-radius:1.300cqw}
#aProf .av{left:0;top:14%;height:84%;width:auto;aspect-ratio:1;box-sizing:border-box;border-radius:50%;overflow:hidden;border:.45cqw solid #e9a033;background:radial-gradient(circle at 50% 35%,#bfe6fa,#4aa3d8 60%,#27648f);box-shadow:0 0 0 .18cqw #6b3410,0 .5cqw .8cqw #0008}
#aProf .av img{display:block;width:100%;height:100%}
${B} svg.crn{position:absolute;left:5.500%;top:-15%;width:4.200cqw;height:3.150cqw;rotate:-8deg;filter:drop-shadow(0 .25cqw .25cqw #0007)}
#aProf .bar{left:44%;width:43%;top:58%;height:21%;border-radius:1cqw;background:#5a2a0c}
#aProf .st{left:37%;top:53%;color:#ffd33c;filter:drop-shadow(0 .1cqw 0 #7a4408)}
#aShop i{position:absolute;font-style:normal}#aShop .coin{left:-.3cqw;width:3.600cqw;height:3.600cqw;line-height:3.600cqw;border-radius:50%;background:#ffc526;border:.25cqw solid #9a6208;color:#a86c00;font-size:2cqw}
#aShop .slot{left:35%;right:4%;top:18%;bottom:18%;border-radius:1cqw;background:#5a2a0c}
#scene .ver{border-radius:1.200cqw;gap:.6cqw;grid-auto-flow:column;justify-content:center;color:#fff}</style>`);
const btn = (id, label, x, y, w, h) => `<button id="${id}" class="w" aria-label="${label}" style="${pos(x, y, w, h)}">${FACE[id]}</button>`;
const txt = (id, x, y, w, h, size, extra = '') => `<span id="${id}" style="${pos(x, y, w, h)};font-size:${size}cqw;${extra}"></span>`;

document.head.insertAdjacentHTML('beforeend', `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@800&display=swap"><style>
#art{display:none;position:fixed;inset:0;z-index:4;overflow:hidden;background:#2f6fa8}
${on} #art{display:grid;place-items:center}${on} :is(#snd,#sndbox){display:none}
#sky,#flow{position:absolute;inset:0;width:100%;height:100%}
#scene{position:relative;width:min(100vw,100dvh * ${W / H});aspect-ratio:${W}/${H};container-type:inline-size}
#scene>*{position:absolute;pointer-events:none}
#menu #art #scene button{position:absolute;pointer-events:auto;padding:0;border:0;box-shadow:none;cursor:pointer;transition:transform .12s,filter .12s}
#menu #art #scene button:hover{transform:scale(1.05);filter:brightness(1.1)}#menu #art #scene button:active{transform:scale(.96)}
#scene span{display:grid;place-items:center;white-space:nowrap;color:#fff;font-family:'Baloo 2',sans-serif;font-weight:800;text-shadow:0 .15cqw .2cqw #3a1c05}
.glow{border-radius:50%;background:radial-gradient(#fff7c8cc,#ffd45a55 45%,#0000 70%);mix-blend-mode:screen;animation:glow 2.6s ease-in-out infinite}@keyframes glow{50%{opacity:.35;transform:scale(1.25)}}
.fall{background:repeating-linear-gradient(#fff0 0,#ffffffa0 3%,#fff0 9%) 0 0/100% 50%;mix-blend-mode:soft-light;animation:fall .7s linear infinite;mask:radial-gradient(closest-side,#000 40%,#0000)}@keyframes fall{to{background-position:0 100%}}
.mist{border-radius:50%;background:radial-gradient(closest-side,#fff8,#fff0);animation:drift 7s ease-in-out infinite alternate}@keyframes drift{to{transform:translateX(30%) scale(1.15);opacity:.4}}
.sway{transform-origin:105px 188px}
.leaf{top:-4%;width:1cqw;height:.55cqw;border-radius:100% 0;background:linear-gradient(#c6ef4a,#4d9a1e);animation:leaf linear infinite}@keyframes leaf{to{transform:translate(-16cqw,62cqw) rotate(900deg)}}
.spark{width:.35cqw;height:.35cqw;border-radius:50%;background:#fff6b0;box-shadow:0 0 .8cqw .2cqw #ffd45a;animation:spark ease-in-out infinite}@keyframes spark{0%,100%{opacity:0}50%{opacity:1;transform:translateY(-3cqw)}}
#info{border:4px solid #d99a52;border-radius:18px;background:#6b3a16;color:#fff;font:600 16px 'Baloo 2',sans-serif;text-align:center;max-width:80vw}#info::backdrop{background:#000a}
#scene>#aKids{pointer-events:auto;touch-action:none;cursor:grab}
.shade{border-radius:50%;background:radial-gradient(closest-side,#0009,#0000)}
#set{width:min(320px,86vw);border:4px solid #d99a52;border-radius:22px;background:#6b3a16;color:#fff;font:800 22px 'Baloo 2',sans-serif;text-align:center}#set::backdrop{background:#000a}
#set button,#info button{display:block;width:100%;margin:10px 0;padding:11px;border:2px solid #ffe0a0;border-radius:14px;background:linear-gradient(#ffc861,#d98a2b);color:#3d1c06;font:800 17px 'Baloo 2',sans-serif;box-shadow:0 4px #3d1f0a}#set button[hidden]{display:none}
#aHome{display:none}#menu.won #aHome{display:block}
@media(orientation:portrait){#scene .leaf,#scene .spark{display:none}#prof[open]{display:block}}
@media(prefers-reduced-motion:reduce){#art *{animation:none!important}}
body:has(dialog[open]) #art *,body:has(#shop:not([hidden])) #art *{animation-play-state:paused!important}
</style>`);

let fx = '';
for (let i = 0; i < 12; i++) fx += `<i class="leaf" style="left:${8 + i * 8.3}%;animation-duration:${8 + i % 5 * 2}s;animation-delay:-${i * 1.7}s"></i>`;
for (let i = 0; i < 16; i++) fx += `<i class="spark" style="left:${(i * 37) % 96 + 2}%;top:${(i * 53) % 80 + 12}%;animation-duration:${3 + i % 4}s;animation-delay:-${i * .6}s"></i>`;

menu.insertAdjacentHTML('beforeend', `<div id="art"><div id="scene">${fx}<i id="sh1" class="shade" style="${pos(60, 645, 140, 36)}"></i><i id="sh2" class="shade" style="${pos(280, 655, 140, 36)}"></i><canvas id="aKids" aria-label="Drag a character to turn it, tap to jump" style="${pos(20, 270, 440, 420)}"></canvas>
${TITLE}<span id="aVer" class="ver wd" style="${pos(34,828,250,82)};font-size:1.45cqw">🏆 Version 1.0.7</span>
${btn('aProf', 'My profile', 32, 28, 380, 140)}${btn('aMsg', 'Messages', 412, 52, 92, 92)}${btn('aShop', 'Coins', 1192, 40, 180, 62)}${btn('aPlus', 'Free coins', 1374, 40, 62, 62)}
${btn('aShare', 'Shop', 1462, 32, 78, 78)}${btn('aGear', 'Settings', 1560, 32, 80, 78)}${btn('aPlay', 'Play', 524, 537, 624, 170, 6)}
${btn('aSet', 'Settings', 524, 726, 300, 94)}${btn('aAbout', 'About', 848, 726, 300, 94)}${btn('aRate', 'Rate it', 1383, 822, 254, 94)}
${txt('aName', 172, 55, 216, 44, 1.95, 'color:#3d1c06;text-shadow:none')}${txt('aLv', 228, 109, 118, 30, 1.3)}${txt('aCoin', 1262, 48, 108, 48, 2.1)}
</div></div>`);
const sky=document.createElement('canvas'),flow=document.createElement('canvas');sky.id='sky';flow.id='flow';$('art').prepend(sky,flow);
let view2={};
// upright phone: [parts, centre x, centre y, width in the wide layout] then screen x, y, width
const GROUPS=[['aProf aName aLv aMsg',268,98,472,.29,.065,.54],['aShop aPlus aCoin',1314,71,244,.77,.04,.4],['aShare aGear',1551,71,178,.83,.115,.26],['aTitle',836,317,740,.5,.235,.96],['aKids sh1 sh2',240,480,440,.4,.53,.64],['aPlay',836,622,624,.5,.705,.72],['aSet aAbout',836,773,624,.5,.795,.82],['aVer',159,869,250,.26,.92,.4],['aRate',1510,869,254,.74,.92,.4]];
function repaint(paint=true){const d=Math.min(devicePixelRatio||1,2),w=innerWidth,h=innerHeight,tall=h>w,f=Math.min(1,h/w/2.1),wide=Math.min(w/W,h/H),k=tall?w/900:wide;
  const ox=tall?0:(w-W*k)/2,oy=tall?h*.5+w*.262*f+h*.03-668*k:(h-H*k)/2,q=tall?-731:0;
  if(paint){sky.width=flow.width=w*d;sky.height=flow.height=h*d;paintHome(sky,k*d,ox*d,oy*d,q);view2={k:k*d,ox:ox*d,oy:oy*d,q}}
  for(const [ids,gx,gy,gw,fx,fy,fw] of GROUPS)for(const el of ids.split(' ').map($)){el.style.translate=el.style.scale='';if(!tall)continue;
    const s=el.style,cx=(parseFloat(s.left)+parseFloat(s.width)/2)/100*W*wide,cy=(parseFloat(s.top)+parseFloat(s.height)/2)/100*H*wide,m=fw*f*W/gw;
    s.translate=`${fx*w+(cx-gx*wide)*m-cx-(w-W*wide)/2}px ${fy*h+(cy-gy*wide)*m-cy-(h-H*wide)/2}px`;s.scale=m}
  if(!tall){const mx=(w-W*k)/2,my=(h-H*k)/2;for(const [ids,sx,sy] of [['aProf aName aLv aMsg',-1,-1],['aShop aPlus aCoin aShare aGear',1,-1],['aVer',-1,1],['aRate',1,1],['aKids sh1 sh2',-.5,0]])for(const id of ids.split(' '))$(id).style.translate=`${sx*mx}px ${sy*my}px`}}
const drops=Array.from({length:240},()=>[Math.random(),Math.random(),Math.random()]),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
// a trout painted once, facing right; the jump bends this picture slice by slice
const fishArt=(()=>{const c=Object.assign(document.createElement('canvas'),{width:400,height:180}),g=c.getContext('2d');
  let s=11;const R=(a,b)=>a+(b-a)*((s=s*16807%2147483647)/2147483647);
  const P=d=>new Path2D(d),oval=(x,y,a,b,f,r=0)=>{g.fillStyle=f;g.beginPath();g.ellipse(x,y,a,b,r,0,7);g.fill()};
  const fin=(d,x,y,tips)=>{const p=P(d),l=g.createRadialGradient(x,y,4,x,y,75);l.addColorStop(0,'#4c5a34f2');l.addColorStop(.55,'#a8874ccc');l.addColorStop(1,'#d9a86088');g.fillStyle=l;g.fill(p);
    g.save();g.clip(p);g.strokeStyle='#3a2c1488';g.lineWidth=1.3;for(const [a,b] of tips){g.beginPath();g.moveTo(x,y);g.quadraticCurveTo((x+a)/2,(y+b)/2-3,a,b);g.stroke()}
    for(let i=0;i<26;i++)oval(x+R(-70,40),y+R(-50,50),R(1,2.4),R(1,2),'#1a1c10aa');g.restore();g.strokeStyle='#4a3a1c99';g.lineWidth=1;g.stroke(p)};
  const fan=(x,y,r,a,b,n=13)=>Array.from({length:n},(_,i)=>{const t=a+(b-a)*i/(n-1);return[x+Math.cos(t)*r,y+Math.sin(t)*r]});
  fin('M82 80C58 72 36 46 12 36C24 64 36 80 38 90C36 100 24 116 12 144C36 134 58 108 82 100Z',84,90,fan(84,90,95,2.45,3.83,17));
  fin('M252 46C238 18 212 6 184 12C190 26 187 40 176 54Z',232,54,fan(232,54,66,3.5,4.6));
  fin('M128 70C118 56 106 54 98 60C106 66 108 70 110 76Z',122,72,fan(122,72,30,3.4,4.3,5));
  fin('M158 122C150 146 132 160 108 158C118 144 118 128 112 112Z',154,118,fan(154,118,60,1.7,2.7));
  fin('M220 134C208 158 194 168 174 166C186 154 188 142 188 132Z',212,130,fan(212,130,55,1.8,2.8,9));
  const body=P('M388 92C378 72 330 43 248 42C180 43 124 66 76 80L76 101C128 114 186 142 252 140C318 137 372 116 388 96Z');
  const l=g.createLinearGradient(0,42,0,140);[[0,'#1f2f1c'],[.2,'#4c6436'],[.36,'#97a878'],[.48,'#d5dcd6'],[.56,'#d98d8e'],[.66,'#e3e6e2'],[.82,'#fbf8ee'],[1,'#b9b7a6']].forEach(v=>l.addColorStop(...v));
  g.fillStyle=l;g.fill(body);g.save();g.clip(body);
  for(let x=70,k=0;x<312;x+=7,k++)for(let y=44+(k%2)*4.500;y<142;y+=9)for(const [col,dx] of [['#0c160c38',0],['#ffffff48',1.6]]){g.strokeStyle=col;g.lineWidth=1.2;g.beginPath();g.arc(x+dx,y,5.500,-1.2,1.2);g.stroke()}
  for(let i=0;i<230;i++){const x=R(72,372),y=42+R(0,1)**1.7*56;oval(x,y,R(.8,2.6),R(.7,2),'#0e160ccc',R(0,3))}
  g.strokeStyle='#5d645a99';g.lineWidth=1.4;g.stroke(P('M80 90C150 92 230 88 314 86'));
  const h=g.createRadialGradient(345,82,5,345,90,62);h.addColorStop(0,'#aab59acc');h.addColorStop(.6,'#8f9d7855');h.addColorStop(1,'#8f9d7800');g.fillStyle=h;g.fillRect(305,40,90,105);
  oval(318,101,17,21,'#e7a2a066');
  g.strokeStyle='#2c382299';g.lineWidth=3;g.stroke(P('M313 57C295 76 294 108 316 130'));g.strokeStyle='#ffffffaa';g.lineWidth=1.5;g.stroke(P('M317 59C300 78 299 106 320 127'));
  g.filter='blur(3px)';g.strokeStyle='#ffffffb0';g.lineWidth=7;g.lineCap='round';g.stroke(P('M120 79C180 59 270 55 336 63'));g.strokeStyle='#ffffff70';g.lineWidth=4;g.stroke(P('M140 122C200 134 270 134 330 122'));g.filter='none';g.restore();
  g.strokeStyle='#15200f88';g.lineWidth=1.4;g.stroke(body);
  g.strokeStyle='#3b2a20';g.lineWidth=2.2;g.stroke(P('M387 95C372 101 356 103 338 100'));oval(372,79,2,1.6,'#1c2416');
  oval(352,79,12,12,'#1d2414');oval(352,79,10,10,'#d9b85a');oval(353,79,6.500,6.500,'#07090a');oval(355.5,76,2.4,2.4,'#fff');
  fin('M304 108C288 134 266 148 242 146C256 132 270 118 290 104Z',302,108,fan(302,108,66,2.2,2.9,9));
  return c})();
// true while a pop-up or the shop is over the home screen
// the effects also stop for a moment after a tap, so the tapped button answers first
let tapped=-1e9;
addEventListener('pointerdown',e=>{if(e.target.id!=='aKids')tapped=performance.now()},true);
const covered=()=>performance.now()-tapped<600||!$('shop').hidden||!!document.querySelector('dialog[open]');
// a slow phone draws the effects less often: after each picture it rests three times as long as that took
let rest=30,drawn=0;
const pace=ms=>{if(drawn&&ms>drawn){rest=Math.min(150,Math.max(30,(ms-drawn)*3));drawn=0}};
let streamed=0;
function stream(ms){requestAnimationFrame(stream);pace(ms);if(ms-streamed<rest||drag||covered()||!flow.getClientRects().length)return;streamed=drawn=ms;
  const c2=flow.getContext('2d'),t=still?0:ms/1000,{k,ox,oy,q}=view2,end=Math.min((flow.height-oy)/k,1600);
  c2.setTransform(1,0,0,1,0,0);c2.clearRect(0,0,flow.width,flow.height);c2.setTransform(k,0,0,k,ox+q*k,oy);c2.lineCap='round';
  const seg=(x,y,a,b,w,al)=>{c2.strokeStyle=`rgba(232,246,255,${al})`;c2.lineWidth=w;c2.beginPath();c2.moveTo(x,y);c2.lineTo(a,b);c2.stroke()};
  const dot=(x,y,r,col)=>{c2.fillStyle=col;c2.beginPath();c2.arc(x,y,r,0,7);c2.fill()};
  for(const [a,b,c] of drops){const p=(b+t*(.6+c*.3))%1,y=476+236*p*p,l=(14+62*p)*(.5+c),x=1566+(a-.5)*26*(1+(y-476)/160);seg(x-(a-.5)*l*.08,Math.max(476,y-l),x,y,.8+c*(1+2.5*p),(.22+.5*c)*Math.min(1,.12+p*1.6))}
  for(let i=0;i<4;i++){const p=(t*.35+i/4)%1;c2.strokeStyle=`rgba(225,242,255,${.5*(1-p)})`;c2.lineWidth=2.5;c2.beginPath();c2.ellipse(1563,718,45+150*p,7+22*p,0,0,7);c2.stroke()}
  for(const [a,b,c] of drops.slice(0,100)){const p=(c+t*.9)%1;dot(1563+(a-.5)*(90+90*p),714-Math.sin(p*3.14)*38*b,3+10*p*b,`rgba(244,250,255,${.55*(1-p)})`)}
  const wet=(x,y)=>x+q>(q?Math.min(650,575+(y-730)*.31):y<850?640+(y-740)*1.1:760+(y-850)*1.5)+20&&x>(y<770?1360-(y-700)*4:1080-(y-770)*1.17);
  for(const [a,b,c] of drops){const p=b*b,y=702+p*(end-702),w=12+62*p,x=850+(((a*1100-t*(14+46*p))%1100)+1100)%1100,al=.5*Math.abs(Math.sin(t*(.8+c)+c*9));
    if(wet(x,y)){c2.strokeStyle=`rgba(226,244,255,${al})`;c2.lineWidth=.8+2*p;c2.beginPath();c2.moveTo(x,y);c2.quadraticCurveTo(x+w/2,y-2-5*p+2*Math.sin(t*2+a*20),x+w,y);c2.stroke()}}
  for(const [a,b,c] of drops.slice(0,90)){const y=704+b*b*(end-704),x=1250-(y-700)*.4+(a-.5)*(40+(y-700)),gl=Math.max(0,Math.sin(t*2.6+c*40))**8;if(gl>.05&&wet(x,y))seg(x-5*gl,y,x+5*gl,y,2.2,gl)}
  // fish: [x, water line, jump length, jump height, every n seconds, offset, size]
  for(const [fx,fy,dx,hi,T,off,z] of [[1215,815,130,110,5.5,3,1.1],[1500,778,-110,82,7.3,5,.8],[1040,882,105,90,9.1,7,1]]){
    const u=(t+off)%T,D=1.15,dir=Math.sign(dx),at=m=>[fx+dx*m,fy-4*hi*m*(1-m)];
    // where it leaves and where it lands: foam, rings, a crown of thrown water
    for(const [x,s0,power] of [[fx,0,.8],[fx+dx,D,1.1]]){const a=u-s0;if(a<0||a>1.9)continue;
      if(a<.9){c2.fillStyle=`rgba(236,248,255,${.6*(1-a/.9)})`;c2.beginPath();c2.ellipse(x,fy,(14+40*a)*z,(4+7*a)*z,0,0,7);c2.fill()}
      for(let i=0;i<4;i++){const r=a-i*.2;if(r<0)continue;c2.strokeStyle=`rgba(228,244,255,${Math.max(0,.7-r*.42)})`;c2.lineWidth=2.4-i*.4;c2.beginPath();c2.ellipse(x,fy,(14+r*58)*z,(4+r*14)*z,0,0,7);c2.stroke()}
      if(a<.75){c2.lineCap='round';for(let i=0;i<34;i++){const h=(i*.618)%1,vx=((i*.377)%1-.5)*150*power,vy=(60+170*h*(1-Math.abs(vx)/(120*power)))*power,yy=fy-(vy*a-240*a*a)*z,xx=x+vx*a*z;if(yy>fy)continue;
        seg(xx,yy,xx-vx*.028*z,yy+(vy-480*a)*.028*z,(1+(i%4)*.8)*z,.95*(1-a/.75))}}}
    if(u>D)continue;
    const m=u/D,[x,y]=at(m),len=112*z,k=len/376;
    // water shed along the path
    for(let j=1;j<16;j++){const age=j*.035,pm=(u-age)/D;if(pm<0)break;const [px,py]=at(pm),yy=py+((j*37)%17-8)*z+420*age*age;if(yy<fy)dot(px+((j*53)%23-11)*z,yy,(.7+(j%3)*.7)*z,`rgba(232,246,255,${.85-age*1.2})`)}
    const swim=(alpha,mirror)=>{c2.save();c2.beginPath();c2.rect(x-len,mirror?fy:fy-hi-len,len*2,mirror?60*z:hi+len+2);c2.clip();c2.globalAlpha=alpha;
      c2.translate(x,mirror?2*fy-y:y);if(mirror)c2.scale(1,-1);c2.rotate(Math.atan2(-4*hi*(1-2*m),dx));c2.scale(k,k*dir);
      for(let i=0;i<40;i++){const q=i/40,bend=Math.sin(t*19+q*4)*26*(1-q)**2+70*(q-.55)**2-8;c2.drawImage(fishArt,i*10,0,i<39?11:10,180,i*10-206,bend-90,i<39?11:10,180)}
      c2.restore()};
    if(y>fy-60*z)swim(.22,true);
    swim(1,false)}
  const way=[[1322,322],[1342,348],[1312,376],[1346,402],[1370,432],[1420,452],[1490,450],[1537,451],[1559,458],[1566,478]];
  for(let i=0;i<26;i++){const u=(t*.6+i*.31)%(way.length-1),j=u|0,f=u-j,[ax,ay]=way[j],[bx,by]=way[j+1],o=((i*7)%5-2)*(1+j*.5),x=ax+(bx-ax)*f,y=ay+(by-ay)*f+o;
    if(!(x>1468&&x<1550&&j>4))seg(x,y,x+(bx-ax)*.1,y+(by-ay)*.1,1.6,.75)}
  for(const x of [1454,1564])dot(x,375,9+2*Math.sin(t*13+x)+Math.sin(t*29),'rgba(255,170,60,.35)');
  for(let i=0;i<7;i++){const p=(t*.12+i/7)%1;dot(1202+p*34,630-p*80,4+p*15,`rgba(222,216,212,${.4*(1-p)})`)}}
let again;repaint();requestAnimationFrame(stream);addEventListener('resize',()=>{repaint(false);clearTimeout(again);again=setTimeout(repaint,100)});
document.body.insertAdjacentHTML('beforeend', '<dialog id="info"><p></p><form method="dialog"><button>OK</button></form></dialog>');
document.body.insertAdjacentHTML('beforeend', `<dialog id="set"><h2>Settings</h2><button id="sMus"></button><button id="sFx"></button><button id="sPads">Controls</button><button id="sInst">Install app</button><button id="sAuth"></button><button id="sDel">Delete account</button><form method="dialog"><button>Close</button></form></dialog>`);
$('mid').querySelector('.lead').insertAdjacentHTML('beforeend', '<button id="aHome">Home</button>');

const tell = text => { $('info').querySelector('p').textContent = text; $('info').showModal(); };
// after the Play Store upload: 'https://play.google.com/store/apps/details?id=YOUR.APP.ID'
const RATE_URL = '';
// coin packs. Purchases stay off until Google Play Billing is connected.
const PACKS = [[50,'Mini pack'],[100,'Starter pack'],[500,'Explorer pack'],[1200,'Treasure pack']];
document.body.insertAdjacentHTML('beforeend', `<dialog id="rate" class="sheet" aria-labelledby="rateT"><h2 id="rateT">Rate TwinTrek</h2><p>Your rating helps other players find the game.</p><button id="rateGo" class="main"></button><form method="dialog"><button>Not now</button></form></dialog>
<dialog id="store" class="sheet" aria-labelledby="storeT"><h2 id="storeT">Coin store</h2><p>Balance: <b id="stBal"></b> coins</p><div class="item"><i></i><span><b>Daily reward</b><small id="stMsg" role="status"></small></span><button id="stFree"></button></div><div class="item"><i></i><span><b>Watch an ad</b><small>5 coins for a 30-second ad</small></span><button disabled>Coming soon</button></div>${PACKS.map(([n,name])=>`<div class="item"><i></i><span><b>${n} coins</b><small>${name}</small></span><button disabled>Coming soon</button></div>`).join('')}<form method="dialog"><button>Close</button></form></dialog>`);
const storeState = msg => {
  const done = S.daily === today();
  $('stBal').textContent = S.coins;
  $('stFree').textContent = done ? 'Claimed today' : 'Claim free'; $('stFree').disabled = done;
  $('stMsg').textContent = msg || (done ? 'Come back tomorrow' : '5 free coins');
};
$('aProf').onclick = openProfile;
$('aMsg').onclick = openMessages;
// tapping the dark area around Settings or About closes it
for (const d of [$('set'), $('info'), $('rate'), $('store')]) d.addEventListener('click', e => {
  const r = d.getBoundingClientRect();
  if (e.target === d && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) d.close();
});
$('aPlus').onclick = $('aShop').onclick = e => { e.stopPropagation(); storeState(); if (!$('store').open) $('store').showModal(); };
$('stFree').onclick = async () => { $('stFree').disabled = true; const m = await claim(); storeState(m); };
$('aPlay').onclick = openPlay;
const sync2 = () => {
  labels();
  $('sMus').textContent = 'Music'; $('sMus').setAttribute('aria-pressed', S.music !== false);
  $('sFx').textContent = 'Sound'; $('sFx').setAttribute('aria-pressed', S.sound !== false);
  $('sAuth').textContent = user ? 'Sign out' : 'Sign in';
  $('sInst').hidden = !ask; $('sDel').hidden = !user;
};
$('aGear').onclick = $('aSet').onclick = () => { sync2(); $('set').showModal(); };
$('sMus').onclick = () => { $('mus').click(); sync2(); };
$('sFx').onclick = () => { $('fx').click(); sync2(); };
$('sPads').onclick = () => { $('set').close(); edit(true); };
$('sAuth').onclick = signInOut;
$('sInst').onclick = () => { $('set').close(); install(); };
$('sDel').onclick = () => { $('set').close(); askDelete(); };
$('aHome').onclick = () => { menu.classList.remove('won'); $('back').click(); };

// move and resize the in-game buttons; saved on this device
document.head.insertAdjacentHTML('beforeend', `<style>body.editing:not(.playing) .pad{display:grid;z-index:9}
#edit{position:fixed;inset:0;z-index:8;display:flex;flex-direction:column;align-items:center;gap:8px;padding:14px;background:#10240fee;color:#fff;font:800 17px 'Baloo 2',sans-serif;text-align:center}
#edit input{width:min(260px,60vw);padding:0;box-shadow:none;background:none}</style>`);
document.body.insertAdjacentHTML('beforeend', `<div id="edit" hidden><span>Drag a button to move it</span><label>Size of <b id="eName"></b><br><input id="eSize" type="range" min="50" max="180"></label><div><button id="eReset">Reset</button> <button id="eDone">Done</button></div></div>`);
const NAMES = { l: 'Back', r: 'Forward', j: 'Jump', a: 'Hand' };
let pads = {}, sel = 'j', held = null;
try { pads = JSON.parse(localStorage.getItem('tt-pads')) || {}; } catch {}
const place = id => {
  const p = pads[id];
  if (p) Object.assign($(id).style, { left: `calc(${p.x * 100}% - ${p.s / 2}px)`, top: `calc(${p.y * 100}% - ${p.s / 2}px)`, right: 'auto', bottom: 'auto', width: p.s + 'px', height: p.s + 'px' });
  else $(id).removeAttribute('style');
};
const measure = id => {
  if (!pads[id]) { const r = $(id).getBoundingClientRect(); pads[id] = { x: (r.left + r.width / 2) / innerWidth, y: (r.top + r.height / 2) / innerHeight, s: Math.round(r.width) }; }
};
const pick = id => { sel = id; measure(id); $('eName').textContent = NAMES[id]; $('eSize').value = pads[id].s; };
const keepPads = () => { try { localStorage.setItem('tt-pads', JSON.stringify(pads)); } catch {} };
const edit = open => { document.body.classList.toggle('editing', open); $('edit').hidden = !open; if (open) pick('j'); else keepPads(); };
addEventListener('pointerdown', e => {
  const b = document.body.classList.contains('editing') && e.target.closest('.pad');
  if (!b || !NAMES[b.id]) return;
  e.stopPropagation(); e.preventDefault(); pick(b.id); held = b.id;
}, true);
addEventListener('pointermove', e => {
  if (!held) return;
  pads[held].x = Math.min(.96, Math.max(.04, e.clientX / innerWidth));
  pads[held].y = Math.min(.94, Math.max(.06, e.clientY / innerHeight));
  place(held);
});
addEventListener('pointerup', () => { if (held) keepPads(); held = null; });
addEventListener('pointercancel', () => { held = null; });
$('eSize').oninput = () => { pads[sel].s = +$('eSize').value; place(sel); };
$('eReset').onclick = () => { pads = {}; Object.keys(NAMES).forEach(place); pick(sel); pads = {}; keepPads(); };
$('eDone').onclick = () => edit(false);
Object.keys(NAMES).forEach(place);

// the two 3D characters: drag to turn, tap to jump; the game's pose() gives them breathing, blinking and waving
const cv = $('aKids'), ren = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 440 / 420, .1, 30);
const sun = new THREE.DirectionalLight('#ffe2b0', .55); sun.position.set(3, 4, 3);
sc.add(new THREE.HemisphereLight('#dcefff', '#8a7355', .95), sun); cam.position.set(0, 1.18, 6.35);
const rim = new THREE.DirectionalLight('#bfe3ff', .5); rim.position.set(-3, 2, -3); sc.add(rim);
ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap; sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -.001;
Object.assign(sun.shadow.camera, { left: -2, right: 2, top: 3, bottom: -1 }); sun.shadow.camera.updateProjectionMatrix();
const floor = new THREE.Mesh(new THREE.PlaneGeometry(5, 3), new THREE.ShadowMaterial({ opacity: .35 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; sc.add(floor);
const angle = [.3, -.3];
const kid=(girl,o={})=>TwinTrekCharacter.createKid(girl,o,sc);
let team = [], id = '', drag = null, lastW = 0, lastH = 0, lastR = 0;
const dressUp = () => {
  const key = JSON.stringify(S.look);
  if (id === key) return;
  id = key; const girl = S.look.g === 'girl';
  team.forEach(k => { sc.remove(k); k.dust.forEach(d => sc.remove(d)); });
  team = [0, 1].map(i => {
    const k = kid(i ? !girl : girl, i ? {} : S.look); sc.remove(k); k.dust.forEach(d => sc.remove(d));
    for (const p of ['idle', 'ly', 'phase', 'vx', 'cheer', 'joy']) k[p] = k[p] || 0;
    k.position.set(i ? .66 : -.66, 0, 0); sc.add(k); return k;
  });
};
cv.onpointerdown = e => {
  const r = cv.getBoundingClientRect();
  drag = { i: e.clientX < r.left + r.width / 2 ? 0 : 1, x: e.clientX, moved: 0 }; cv.setPointerCapture(e.pointerId);
};
cv.onpointermove = e => {
  if (!drag) return;
  const d = e.clientX - drag.x; drag.x = e.clientX; drag.moved += Math.abs(d); angle[drag.i] += d * .03;
};
cv.onpointerup = () => { if (drag && drag.moved < 8) team[drag.i].cheer = performance.now() + 1500; drag = null; };
cv.onpointercancel = () => { drag = null; };
let posed = 0;
const live = ms => {
  requestAnimationFrame(live);
  if (playing || document.hidden || covered()) return;
  pace(ms);
  if (!drag && ms - posed < rest) return;   // turning follows the finger, frame by frame
  const w = cv.clientWidth, h = cv.clientHeight;
  if (!w) return;
  posed = drawn = ms;
  dressUp();
  const r = Math.min(devicePixelRatio || 1, 3);   // a small picture, so it can use the full sharpness of the phone
  if (w !== lastW || h !== lastH || r !== lastR) { lastW = w; lastH = h; lastR = r; ren.setPixelRatio(r); ren.setSize(w, h, false); }
  team.forEach((k, i) => { k.position.y = 0; TwinTrekCharacter.pose(k, i, ms, false, false, false, 0, 0, 0, false); k.rotation.y = angle[i]; });
  ren.render(sc, cam);
};
requestAnimationFrame(live);
addEventListener('appinstalled', () => tell('Installed. Close Chrome and open TwinTrek from your home screen.'));
$('aAbout').onclick = () => openAbout();
$('aRate').onclick = () => {
  $('rateGo').textContent = RATE_URL ? 'Rate on Google Play' : 'Available on Google Play soon';
  $('rateGo').disabled = !RATE_URL; $('rate').showModal();
};
$('rateGo').onclick = () => { $('rate').close(); open(RATE_URL); };
$('aShare').onclick = openShop;
let lastFill = '';
const fill = (force) => {
  if (!force && (playing || document.hidden)) return;
  const nm = user || 'Guest', lv = 'Level ' + Math.min(saved() + 1, LEVELS.length), key = nm + '|' + lv + '|' + S.coins + '|' + JSON.stringify(S.look);
  if (!force && key === lastFill) return;
  lastFill = key;
  const girl = S.look.g === 'girl';
  const pic = portrait(S.look, girl); if ($('aFace').src !== pic) $('aFace').src = pic; badge(fresh);
  $('aName').textContent = nm;
  $('aLv').textContent = lv;
  $('aCoin').textContent = S.coins;
};
fill(true); setInterval(() => fill(false), 500);
// the home art is ready: take the loading screen away once it has been drawn
requestAnimationFrame(() => requestAnimationFrame(() => $('boot')?.remove()));
})();
