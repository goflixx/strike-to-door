const kid=(girl,o={},loose)=>TwinTrekCharacter.createKid(girl,o,scene,loose);
const wingArt=['#ffa51a','#ff5c9a','#3fa0ff'].map(col=>canvasTex(128,g=>{g.fillStyle=col;g.strokeStyle='#1d120c';g.lineWidth=8;
  g.beginPath();g.moveTo(4,62);g.bezierCurveTo(28,6,96,-4,122,18);g.bezierCurveTo(122,52,70,66,4,62);g.fill();g.stroke();
  g.beginPath();g.moveTo(4,66);g.bezierCurveTo(60,60,112,80,96,108);g.bezierCurveTo(72,134,24,108,4,66);g.fill();g.stroke();
  g.lineWidth=2;g.beginPath();for(const[x,y]of[[104,22],[88,46],[84,96]]){g.moveTo(4,64);g.lineTo(x,y)}g.stroke();
  g.fillStyle='#fff';for(const[x,y]of[[110,22],[102,38],[88,106],[68,112]]){g.beginPath();g.arc(x,y,4,0,7);g.fill()}}));
const flies=Array.from({length:8},(_,i)=>{const b=new THREE.Group();b.rotation.x=.7;
  b.wings=[-1,1].map(d=>{const g=new THREE.Group();b.add(g);const w=cutout(.24,.26,wingArt[i%3],g);w.position.x=d*.12;w.scale.x=d;w.rotation.x=-1.57;return g});
  mesh(ball(.03),'#2a1a10',0,0,0,b).scale.set(.8,.8,3.6);mesh(ball(.035),'#2a1a10',0,0,-.13,b);scene.add(b);return b});
let coins=[],world,plats,plates,gates,hazards,flags,crates,falls,drops,river,flow,powered={},level=0,me=0,solo=false,playing=false,ws;
let cpi=0,deaths=0,freeze=0,sinceDeath=9,reach=[0,0],tipAt=-1;
const P={x:0,y:0,vy:0,on:null,face:1},F={x:-2,y:0,tx:-2,ty:0,face:1},keys={l:0,r:0},lastF={x:0,y:0};
const kids=[kid(false),kid(true)];

// ---------- the parts that move ----------
