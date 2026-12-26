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
const leafShape=(()=>{const q=new THREE.PlaneGeometry(.55,.62,2,LOW?2:3).translate(0,.31,0),p=q.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setZ(i,-.7*x*x-.3*y*y+.1*y)}q.computeVertexNormals();return q})();  // slightly curled, not flat
const leafMats=[false,true].map(pine=>{const m=new THREE.MeshLambertMaterial({map:sprigTex(pine),alphaTest:.42,side:THREE.DoubleSide});m.alphaToCoverage=true;m.emissive.set('#0e1806');
  m.onBeforeCompile=sh=>{sh.uniforms.uT=wind;sh.vertexShader='uniform float uT;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
float ph=instanceMatrix[3][0]*2.7+instanceMatrix[3][1]*4.1+instanceMatrix[3][2]*1.3;
float a=sin(uT*1.6+ph)*.12+sin(uT*.7+ph*.5)*.07,b=sin(uT*1.2+ph*1.3)*.22;
transformed.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*transformed.xy;
transformed.z+=transformed.x*sin(b)+sin(uT*3.2+ph+position.x*13.+position.y*9.)*.035*position.y;transformed.x*=cos(b);`)};return m});
const leafArt=[['#a6d13f','#3f6f1c'],['#ffc23a','#b4510f'],['#cf7a30','#63300f']].map(([a,b])=>canvasTex(128,g=>{const q=g.createLinearGradient(20,0,108,128);q.addColorStop(0,a);q.addColorStop(1,b);g.fillStyle=q;
  g.beginPath();g.moveTo(64,4);g.bezierCurveTo(120,34,112,94,64,112);g.bezierCurveTo(16,94,8,34,64,4);g.fill();
  g.strokeStyle='#54420f';g.lineWidth=3;g.beginPath();g.moveTo(64,127);g.lineTo(64,14);for(let y=34;y<94;y+=18){g.moveTo(64,y+14);g.quadraticCurveTo(80,y+6,95,y-6);g.moveTo(64,y+14);g.quadraticCurveTo(48,y+6,33,y-6)}g.stroke()}));
const leaves=Array.from({length:32},(_,i)=>cutout(.22,.3,leafArt[i%3],scene));
let sway=[];
