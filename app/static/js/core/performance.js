// Speed-ups for phones. Loaded after every map script, so it wraps whatever they added.

// 1. Only the nearest few lamps and fires are worked out. A far one reaches nothing on screen, but every
//    light costs time on every pixel. The count stays the same all level, so shaders are not rebuilt in play.
const Lamps=(()=>{
const MOST=5,spare=[];let all=[],use=0;
const shown=o=>{for(;o;o=o.parent)if(!o.visible)return false;return true};
const score=l=>(l.intensity>0?0:1e6)+Math.abs(l.matrixWorld.elements[12]-cam.position.x);
const found=()=>{all=[];world.traverse(o=>{if(o.isPointLight)all.push(o)});use=Math.min(MOST,all.length);
  while(spare.length<use){const l=new THREE.PointLight('#000',0,.01);scene.add(l);spare.push(l)}};
function pick(){
  const near=all.filter(shown);near.sort((a,b)=>score(a)-score(b));
  for(let i=0;i<near.length;i++)near[i].layers.set(i<use?0:1);
  const short=use-Math.min(use,near.length);
  for(let i=0;i<spare.length;i++)spare[i].layers.set(i<short?0:1)}
return{found,pick}})();
for(const name of['render','compile']){const old=gl[name].bind(gl);gl[name]=(s,c)=>{if(s===scene&&world)Lamps.pick();return old(s,c)}}

// 2. Pebbles, petals and other very small things cast no shadow. Their shadows can hardly be seen,
//    but each one was drawn a second time on every frame.
function lighten(){world.updateMatrixWorld(true);world.traverse(m=>{
  if(!m.isMesh||m.isInstancedMesh||!m.castShadow)return;
  const g=m.geometry;if(!g.boundingSphere)g.computeBoundingSphere();
  if(g.boundingSphere.radius*m.matrixWorld.getMaxScaleOnAxis()<.2)m.castShadow=false})}

const fullBuild=build;
build=function(n){
  const soft=gl.shadowMap.type===THREE.PCFSoftShadowMap;
  gl.shadowMap.type=THREE.PCFShadowMap;   // the desert turns soft shadows on; do not carry them to other maps
  fullBuild(n);
  if(soft&&gl.shadowMap.type===THREE.PCFShadowMap)scene.traverse(o=>{if(o.material)o.material.needsUpdate=true});
  lighten();Lamps.found()};

// 3. A tapped button answers at once. Building a map can take a second, so show "Loading…" first.
window.TwinTrekLoad=(()=>{
const cover=document.createElement('div');cover.textContent='Loading…';cover.hidden=true;
cover.style.cssText='position:fixed;inset:0;z-index:20;display:flex;align-items:center;justify-content:center;background:#0c2555;color:#fff;font:700 24px Outfit,system-ui,sans-serif';
const hide=()=>{cover.hidden=true;cover.style.display='none'};hide();document.body.append(cover);
let busy=false;
return start=>{if(busy)return;busy=true;cover.hidden=false;cover.style.display='flex';
  // two steps, so the cover is really on screen before the heavy work starts
  requestAnimationFrame(()=>setTimeout(()=>{try{start()}finally{busy=false;requestAnimationFrame(hide)}},0))}})();
const playSolo=$('solo').onclick;
$('solo').onclick=()=>TwinTrekLoad(playSolo);
