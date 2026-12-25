const $=id=>document.getElementById(id);
const LEVELS = window.TwinTrekLevels;

const KEYCOL={a:'#ffc21a',b:'#ff5c8a',c:'#39b8ff',d:'#b47cff',e:'#ff8a3a',f:'#38d6a0',g:'#ffc21a',h:'#39b8ff',i:'#ff5c8a',j:'#b47cff',k:'#ff8a3a',m:'#38d6a0',n:'#ff5c8a'};
const THEMES={
 day:{top:'#3f8fd8',low:'#d9efff',fog:'#c4e0ee',sun:'#fff1cc',power:.85,hemi:.68,under:'#4a6b32',hill:'#6e93a8',near:'#5f8f62',water:'#1c86c4',deep:'#0d4a70',leaf:['#3f8a2c','#57a234','#72b540'],grass:'#63ad2b'},
 dusk:{top:'#4d4486',low:'#ffc58a',fog:'#dba98e',sun:'#ffbe78',power:.95,hemi:.6,under:'#5a3a2a',hill:'#8a5f7a',near:'#6d5548',water:'#3a6f8f',deep:'#173a50',leaf:['#356b2c','#5a8a2e','#8a8f2c'],grass:'#7fa02e'},
 night:{top:'#040a1f',low:'#2d4676',fog:'#22345a',sun:'#b4c8ff',power:.62,hemi:.62,under:'#27324a',hill:'#1c2c50',near:'#1d3a40',water:'#14466e',deep:'#08203a',leaf:['#1f5a40','#2a6d46','#36804a'],grass:'#3d8a4a'}};
const scene=new THREE.Scene();scene.fog=new THREE.Fog('#c4e0ee',22,95);
const cam=new THREE.PerspectiveCamera(50,innerWidth/innerHeight,.1,220);
const LOW=matchMedia('(pointer:coarse)').matches||(navigator.hardwareConcurrency||8)<=4;
let ratio=Math.min(devicePixelRatio,LOW?1.35:2),spent=0,frames=0;const SHARP=Math.min(devicePixelRatio,LOW?1:1.25);
const gl=new THREE.WebGLRenderer({antialias:!LOW,powerPreference:'high-performance'});gl.setPixelRatio(ratio);gl.setSize(innerWidth,innerHeight);gl.shadowMap.enabled=!LOW;document.body.prepend(gl.domElement);
const sun=new THREE.DirectionalLight('#fff3d0',.8);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-18,right:18,top:16,bottom:-16});
const hemi=new THREE.HemisphereLight('#fff','#3f6b2f',.7);scene.add(hemi,sun,sun.target);
gl.shadowMap.type=THREE.PCFShadowMap;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;
const wind={value:0};
const disc=new THREE.Mesh(new THREE.SphereGeometry(2.2,24,16),new THREE.MeshBasicMaterial({color:'#fff2b0',fog:false}));scene.add(disc);
function mesh(g,c,x,y,z,parent){const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:c}));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;parent.add(m);return m}
const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d),ball=r=>new THREE.SphereGeometry(r,14,10),tube=(a,b,h)=>new THREE.CylinderGeometry(a,b,h,14),rock=r=>new THREE.DodecahedronGeometry(r);
const clouds=Array.from({length:7},()=>{const c=new THREE.Group();[[0,0,1.4],[1.4,-.2,1.05],[-1.4,-.3,.95],[.6,.5,.9],[-.7,.3,.8]].forEach(([x,y,r])=>{const m=mesh(ball(r),'#fff',x,y,0,c);m.castShadow=m.receiveShadow=false;m.material.emissive.set('#555');m.scale.y=.7});scene.add(c);return TwinTrekCharacter.weld(c)});
// flat shapes cut out of a painted picture, for leaves and wings
function cutout(w,h,tex,parent){const m=mesh(new THREE.PlaneGeometry(w,h),'#fff',0,0,0,parent);Object.assign(m.material,{map:tex,alphaTest:.5,side:THREE.DoubleSide});m.material.emissive.set('#222');m.castShadow=m.receiveShadow=false;return m}
