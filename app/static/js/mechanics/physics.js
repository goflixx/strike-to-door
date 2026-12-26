function step(dt,t){
  const L=LEVELS[level];
  moveWorld(dt,t);
  coins.forEach(c=>{c.rotation.z=t*3;c.visible=!c.taken;if(playing&&!c.taken&&Math.abs(P.x-c.position.x)<.6&&Math.abs(P.y+.8-c.position.y)<1){c.taken=true;S.coins++;S.add++;kids[me].joy=performance.now()+600;save();sfx('coin')}});
  if(!playing)return;
  sinceDeath+=dt;
  if(freeze>0){freeze-=dt;P.buf=0;return}
  if(P.on){if(P.on.t==='m'){P.y+=F.y-lastF.y}else{P.x+=P.on.d;P.y+=P.on.dy}}
  Object.assign(lastF,{x:F.x,y:F.y});
  const dir=keys.r-keys.l;P.vx=(P.vx||0)+(dir*(P.on?5:3.6)-(P.vx||0))*(1-Math.exp(-dt*(!P.on?14:dir*(P.vx||0)>=0&&dir?18:24)));if(P.ladder)P.vx=Math.max(-.55,Math.min(.55,P.vx));if(P.pushing)P.vx=Math.max(-1.1,Math.min(1.1,P.vx));P.pushing=false;const nx=P.x+P.vx*dt;if(dir)P.face=dir;
  const nearer=x=>Math.abs(nx-x)<Math.abs(P.x-x);
  const wall=crates.some(c=>c.by<0&&P.y<c.y+.7&&P.y>c.y-.6&&Math.abs(nx-c.x)<.6&&nearer(c.x));
  const shut=gates.some(g=>(g.clear??g.k)<.75&&P.y<g.y+5&&P.y>g.y-1&&Math.abs(nx-g.x)<(g.half||.45)&&nearer(g.x));
  const far=!gone&&Math.abs(nx-F.tx)>30&&!nearer(F.tx);
  let mate=!gone&&P.on&&Math.abs(P.y-F.y)<.6&&Math.abs(nx-F.x)<.5&&nearer(F.x);
  // village and jungle: walking into your friend pushes them along, if there is ground and no closed exit ahead
  if(mate&&dir&&(L.theme==='village'||L.theme==='jungle')&&!P.ladder){const x=nx+dir*.5;
    if(x>-5.6&&x<L.end-.5&&!gates.some(g=>(g.clear??g.k)<.75&&Math.abs(x-g.x)<.45)&&plats.some(q=>q.solid&&Math.abs(surf(q,x)-F.y)<.3&&x>q.a+q.off-.25&&x<q.b+q.off+.25)){
      F.x=F.tx=x;F.held=performance.now()+300;P.pushing=true;mate=false;if(!solo)send({t:'push',level,x,dir})}}
  if(!far&&!wall&&!mate&&!shut&&nx>-5.6&&nx<L.end-.5&&!plats.some(q=>q.t==='g'&&P.y<surf(q,nx)-.3&&nx>q.a-.25&&nx<q.b+.25&&!(P.x>q.a-.25&&P.x<q.b+.25)))P.x=nx;else P.vx=0;
  P.vy-=22*(Math.abs(P.vy)<2?.7:P.vy<0?1.1:1)*dt;let ny=P.y+P.vy*dt;const stood=P.on&&P.on.t==='g';P.on=null;
  const extra=crates.filter(c=>c.by<0).map(c=>({a:c.x-.38,b:c.x+.38,top:c.y+.76,off:0,d:0,dy:0,t:'k',solid:true}));
  if(!gone)extra.push({a:F.x-.3,b:F.x+.3,top:F.y+1.3,off:0,d:0,dy:0,t:'m',solid:true});
  for(const q of[...plats,...extra]){if(!q.solid)continue;
    const give=q.t==='g'?.3:q.dy>0?.2:.06;
    const top=surf(q,P.x);
    if(P.vy<=0&&P.x>q.a+q.off-.25&&P.x<q.b+q.off+.25&&P.y>=top-give&&ny<=top){ny=top;P.vy=0;P.on=q}}
  // walking down a wave: stay on the ground instead of hopping off it
  if(stood&&P.vy<=0){const q=plats.find(q=>q.wave&&P.x>q.a&&P.x<q.b);if(q&&P.y-surf(q,P.x)<.35){ny=surf(q,P.x);P.vy=0;P.on=q}}
  P.y=ny;
  // ladder exits: once lowered, climb one rung at a time, cross the wall and climb down
  const was=P.climbing;P.ladder=P.climbing=false;
  for(const g of gates){const dx=Math.abs(P.x-g.x);if(!g.climb||(g.clear??g.k)<.75||dx>=1)continue;const h=g.y+2.27*Math.min(1,(1-dx)/.55);
    if(P.vy<=0&&(P.y<=h||(was&&P.y-h<.6))){P.y=h;P.vy=0;P.on={t:'k',d:0,dy:0};P.climbing=true;P.ladder=dx>.38}}
  if(P.on){P.coy=.14;P.ground=P.on}else P.coy=(P.coy||0)-dt;
  if(P.buf>0){P.buf-=dt;if(P.coy>0&&!(L.theme==='village'&&(P.climbing||P.ground?.t==='m'))){sfx(kids[me].girl?'girl':'boy');kids[me].squash=-.8;P.vy=8.4;P.on=null;P.coy=P.buf=0}}
  if(solo){rest(dt);trySwap(dt)}
  if(P.y<-4.6||hurts(P)||(solo&&(F.y<-4.6||hurts(F))))return die();
  if(solo||!me){
    // a flag is saved only when both children have got that far
    if(P.on)reach[0]=Math.max(reach[0],P.x);if(F.y>-1)reach[1]=Math.max(reach[1],F.x);
    const next=L.checks[cpi+1];
    if(next&&Math.min(...reach)>=next.x-.8&&P.on&&P.y>next.y-.7&&F.y>next.y-.7){reached(cpi+1);send({t:'cp',level,i:cpi})}
    const top=L.p[L.p.length-1].top;
    const R=L.reach||1.5;
    if(Math.abs(P.x-L.door)<R&&P.on&&Math.abs(F.x-L.door)<R&&Math.abs(Math.min(P.y,F.y)-top)<.3&&(Math.abs(P.y-F.y)<.3||Math.abs(Math.abs(P.y-F.y)-1.3)<.1)){playing=false;finish(level+1)}}}
// movement and expression for one kid
const pose=(k,i,ms,run,air,carry,s,c,y)=>TwinTrekCharacter.pose(k,i,ms,run,air,carry,s,c,y,playing);
let zoom=0,last=0,sent=0,lead=0,camY=0;
// lowers picture quality only on a device that cannot keep up
