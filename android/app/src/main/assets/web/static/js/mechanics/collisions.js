function hurts(p){return hazards.some(h=>{
  if(h.t==='spikes')return p.x>h.x+.05&&p.x<h.x+h.w-.05&&p.y>h.y-.5&&p.y<h.y+.38;
  if(h.t==='log')return Math.hypot(p.x-h.bx,p.y+.65-h.by)<.82;
  if(h.t==='boulder'||h.t==='rocks')return Math.abs(p.x-h.bx)<.62&&Math.abs(h.by-p.y-.6)<.78;
  return h.hot&&Math.abs(p.x-h.x)<.5&&p.y>h.y-.5&&p.y<h.y+2.3})}
// everything that moves on its own. Timed from the clock, so both phones agree
function moveWorld(dt,t){
  const two=[P,F],was=powered;powered={};
  for(const q of plates){const on=crates.some(c=>c.by<0&&Math.abs(c.x-q.x)<.8&&Math.abs(c.y-q.y)<.5)||two.some(p=>stands(p,q.x,q.y+.1));
    if(on!==q.on&&playing)sfx('button');q.on=on;if(on)powered[q.key]=true;q.m.position.y=q.y+(on?.11:.19)}
  for(const q of plats){
    if(q.amp){const o=Math.sin(t*1.2+q.ph)*q.amp;q.d=o-q.off;q.off=o;q.m.position.x=o;if(Math.abs(q.d)>.5)q.d=0}
    if(q.vy){const y=q.base+Math.sin(t*1.1+q.ph)*q.vy;q.dy=y-q.top;q.top=y;q.m.position.y=y-q.base;if(Math.abs(q.dy)>.5)q.dy=0}
    if(q.t==='l'){q.timer=powered[q.key]?q.timer+dt:0;const k=q.timer%7,up=k<1.6?0:k<3.1?(k-1.6)/1.5:k<5.5?1:k<7?(7-k)/1.5:0;
      const want=q.base+.04+up*q.rise,y=q.top+Math.max(-2.6*dt,Math.min(2.6*dt,want-q.top));q.dy=y-q.top;q.top=y;q.m.position.y=y}
    if(q.t==='x'){q.solid=!!powered[q.key];const o=q.solid?1:.17;q.wood.opacity=o;q.rope.opacity=q.solid?1:.35;q.wood.depthWrite=q.solid}
    if(q.t==='c'){if(!q.fell&&playing&&two.some(p=>p.x>q.a-.1&&p.x<q.b+.1&&Math.abs(p.y-q.top)<.08))q.fell=t;
      const e=q.fell?t-q.fell:0;if(e>3.8)q.fell=0;q.solid=e<.75;q.m.position.y=e>.75?-Math.min(9,(e-.75)**2*14):0;q.m.position.x=e>0&&e<.75?Math.sin(e*60)*.035:0;q.m.visible=e<1.8||e>3.8}}
  for(const g of gates){const all=g.keys.every(k=>powered[k]);if(all&&g.latch&&playing)g.open=true;g.k=Math.max(0,Math.min(1,g.k+(all||g.open?dt*2.2:-dt*1.6)));g.door.position.y=g.y+g.k*3.1}
  for(const h of hazards){
    if(h.t==='log'){const a=Math.sin(t*1.55+h.ph)*.92;h.arm.rotation.z=a;h.bx=h.x+Math.sin(a)*4.15;h.by=h.y+4.9-Math.cos(a)*4.15}
    else if(h.t==='boulder'){const k=(t*3.1/h.run)%2,x=h.x+(k<1?k:2-k)*h.run;h.ball.rotation.z-=(x-(h.bx||x))/.56;h.ball.position.x=h.bx=x;h.by=h.y+.55}
    else if(h.t==='rocks'){const k=(t+h.ph)%2.9,fall=Math.max(0,k-1.5);h.bx=h.x;h.by=h.y+9-Math.min(9.6,fall*fall*9);h.ball.position.y=h.by;h.ball.rotation.x=fall*5;h.ball.position.x=h.x+(k>.9&&k<1.5?Math.sin(t*50)*.05:0);
      h.ball.visible=fall<1.05;h.shadow.material.opacity=k>.5&&fall<1.05?Math.min(.55,(k-.5)*.45):0}
    else if(h.t==='fire'){const k=(t+h.ph)%3.3;h.hot=k>1.9;const size=h.hot?Math.min(1,(k-1.9)*6,(3.3-k)*6):0;h.flame.visible=size>.05;
      h.flame.scale.set(.85+Math.sin(t*31)*.12,size*(1+Math.sin(t*23)*.1),.85);h.light.intensity=size*1.6;
      h.smoke.forEach((s,i)=>{s.visible=k>1&&!h.hot;const r=((k-1)*1.6+i/3)%1;s.position.set(h.x+Math.sin(i*2+t*3)*.14,h.y+.3+r*1.1,0);s.scale.setScalar(.5+r)})}}}
