let lastKey='',lastPos='';
function tune(gap){if(gap>250)return;spent+=gap;if(++frames<45)return;const avg=spent/frames;spent=frames=0;if(avg<20)return;
  if(gl.shadowMap.enabled){gl.shadowMap.enabled=false;scene.traverse(m=>{if(m.material)m.material.needsUpdate=true})}
  else if(ratio>SHARP){ratio=Math.max(SHARP,ratio-.25);gl.setPixelRatio(ratio);gl.setSize(innerWidth,innerHeight)}}
const mark=new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints([[0,.24],[0,0],[-.065,.08],[0,0],[.065,.08],[0,0]].map(([x,y])=>new THREE.Vector3(x,y,0))),new THREE.LineBasicMaterial({color:'#fff',fog:false}));mark.visible=false;scene.add(mark);
// a clock that moves evenly with the screen, so moving platforms do not stutter
let skew=0;const steady=ms=>{const d=Date.now()-ms;if(Math.abs(d-skew)>100)skew=d;return(ms+skew)/1000};
function frame(ms){
  mark.visible=playing&&solo;mark.position.set(P.x,P.y+1.6+Math.sin(ms*.006)*.05,me?.4:-.2);
  if(playing)tune(ms-last);
  const real=Math.max(0,Math.min((ms-last)/1000,.1)),dt=Math.min(real,.04),t=steady(ms);last=ms;
  // small equal steps, so a slow phone does not play in slow motion
  const n=Math.max(1,Math.ceil(real*60-.1));for(let i=0;i<n;i++)step(real/n,t);
  // friend: predict a little ahead from the last message, so they are not shown late
  const fe=1-Math.exp(-dt*22),now=performance.now(),boatNow=plats.find(q=>q.t==='h');let gx=F.tx,gy=F.ty;
  if(!solo&&F.at){const age=Math.min(.15,(now-F.at)/1000+.04);
    if(F.boat!=null&&boatNow)gx=F.tx=F.boat+boatNow.off;else gx+=(F.sx||0)*age;
    if(F.air)gy+=(F.sy||0)*age-11*age*age}
  if(!(F.held>now))F.x+=(gx-F.x)*fe;F.y+=(gy-F.y)*fe;
  kids.forEach((k,i)=>{const p=i===me?P:F,air=playing&&(i===me?!P.on:Math.abs(F.ty-F.y)>.05),dx=p.x-k.lx;k.lx=p.x;
    k.vx+=((dt>0&&Math.abs(dx)<1?dx/dt:0)-k.vx)*(1-Math.exp(-dt*18));const run=!air&&Math.abs(k.vx)>.4;k.phase+=Math.min(Math.abs(dx),.2)*3.4;
    const s=run?Math.sin(k.phase)*.8*Math.min(1,Math.abs(k.vx)/4):0,c=Math.cos(k.phase),carry=crates.some(c=>c.by===i);
    const st=Math.floor(k.phase/Math.PI);if(i===me&&playing&&run&&st!==k.st&&S.sound!==false&&ac&&ac.state==='running')footfall(P.on&&P.on.t);if(run&&st!==k.st&&Math.abs(k.vx)>3){const d=k.dust[Math.abs(st)%5];d.position.set(p.x-p.face*.2,p.y+.06,i?.4:-.2);d.scale.setScalar(.6)}k.st=st;
    if(k.was&&!air){k.squash=1;if(i===me&&playing&&P.on&&S.sound!==false)footfall(P.on.t,1.7);k.dust.forEach((d,n)=>{d.position.set(p.x+(n-2)*.14,p.y+.08,i?.4:-.2);d.scale.setScalar(1)})}k.was=air;
    k.squash*=Math.exp(-dt*11);k.dust.forEach((d,n)=>{d.position.x+=(n-2)*.008;d.scale.multiplyScalar(.9)});
    k.visible=i===me||!gone;const held=crates.find(c=>c.by===i);k.position.set(p.x,p.y,i?.4:-.2);k.scale.set(.66+k.squash*.07,.66-k.squash*.09,.66+k.squash*.07);
    k.rotation.y+=(p.face*(playing?1.5:run||air?1.15:.4)-k.rotation.y)*(1-Math.exp(-dt*14));pose(k,i,ms,run,air,carry,s,c,p.y);
    if(held){held.x=p.x;held.y=p.y;held.m.position.set(p.x+p.face*.55,p.y+.55,k.position.z)}});
  // they stay in their own part of the forest, so a jump does not move them
  const wrap=(x,w)=>camX+((x-camX)%w+w*1.5)%w-w/2;
  flies.forEach((b,i)=>{const home=wrap(i*4.75,38);b.visible=playing;b.position.set(home+Math.sin(t*.7+i)*1.2,(heightAt(home)||0)+1.1+(i%3)*.5+Math.sin(t*2.3+i*2)*.3,-1+Math.cos(t*.8+i));b.wings.forEach((w,n)=>w.rotation.z=(n?1:-1)*Math.sin(t*14+i))});
  crates.forEach(c=>{if(c.by<0)c.m.position.set(c.x,c.y,0)});
  const wave=river.geometry.attributes.position;for(let i=0;i<wave.count;i++)wave.setY(i,Math.sin((wave.getX(i)+river.position.x)*.9+t*2)*.14+Math.cos(wave.getZ(i)*1.3+t*1.6)*.12);wave.needsUpdate=true;
  river.position.x=river.bed.position.x=Math.round(camX);
  flags.forEach((f,i)=>{const p=f.cloth.geometry.attributes.position;for(let n=0;n<p.count;n++){const x=p.getX(n)+.475;p.setZ(n,Math.sin(x*6-t*6)*.08*x)}p.needsUpdate=true;f.fire.scale.set(1,.85+Math.sin(t*17+i)*.2,1)});
  flow.offset.y=(t*.9)%1;
  wind.value=ms/1000;
  clouds.forEach((c,i)=>c.position.set(camX-34+(i*11+t*.6)%70,10+i%3*1.6,-34));
  leaves.forEach((l,i)=>{l.position.set(wrap(i*1.9+t*.6,34)+Math.sin(t*1.5+i)*.4,8-(t*.7+i*.53)%9,Math.sin(t+i)*2);l.rotation.set(Math.sin(t*2+i)*.9,t*.5+i,Math.sin(t*1.3+i)*.9)});
  // send often, and at once on a jump, landing, start or stop
  const moveKey=(P.on?1:0)+','+(keys.r-keys.l)+','+(P.vy>4?1:0);
  if(playing&&!solo&&(ms-sent>33||moveKey!==lastKey)&&ws.readyState===1&&ws.bufferedAmount<1024){
    const r=v=>Math.round(v*100)/100,msg=JSON.stringify({t:'pos',level,d:deaths,x:r(P.x),y:r(P.y),face:P.face,ride:P.ride,vx:r(P.vx||0),vy:P.on?0:r(P.vy),air:!P.on,boat:P.on&&P.on.t==='h'?r(P.x-P.on.off):null});
    if(msg!==lastPos||ms-sent>250){sent=ms;lastKey=moveKey;lastPos=msg;ws.send(msg)}}
  drops.forEach((d,i)=>d.position.y=8-(t*7+i*1.3)%13);
  // the camera always holds both children: it goes to the middle and pulls back as they part
  const wide=cam.aspect>1,base=wide?9.5:19,both=playing&&!gone,dx=Math.abs(P.x-F.x),dy=Math.abs(P.y-F.y);
  lead+=((playing&&!both?P.face*1.1:0)-lead)*(1-Math.exp(-dt*2.5));
  camX+=((playing?(both?(P.x+F.x)/2:P.x)+lead:P.x+8+Math.sin(ms*.0002)*7)-camX)*(1-Math.exp(-dt*(playing?9:2)));
  camY+=(Math.max(0,both?(P.y+F.y)/2:P.y)*.8-camY)*(1-Math.exp(-dt*6));
  const back=both?Math.max(0,(dx-4)*.5,(dx/2+3.5)/(.466*cam.aspect)-base,(dy/2+3.5)/.466-base):0;
  zoom+=(back-zoom)*(1-Math.exp(-dt*(back>zoom?12:2)));
  scene.fog.near=22+zoom;scene.fog.far=95+zoom;cam.position.set(camX,camY+(wide?4:6)+zoom*.35,base+zoom);cam.lookAt(camX,camY+1,0);
  sun.position.set(P.x+7,P.y+12,9);disc.position.set(camX+(level===1?-16:17),level===1?7:15,-46);sun.target.position.set(P.x,P.y,0);
  gl.render(scene,cam);requestAnimationFrame(frame)}
addEventListener('resize',()=>{cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();gl.setSize(innerWidth,innerHeight)});
// music and effects are generated in the browser, so there are no audio files
