// Map 1: Eclipse Realms. No plates, bridges, gates, crates or hazards from the other maps.
window.TwinTrekLevels.push((()=>{const dials=[],winds=[];const L=course('Eclipse Realms','night',k=>{
  let x=-6;const track=(f,w)=>(...a)=>{x+=w(...a);return f(...a)};
  for(const n of['ground','stone'])k[n]=track(k[n],w=>w);k.gap=track(k.gap,w=>w);
  k.dial=(key,back,w)=>dials.push({key,a:x-back,b:x-back+w,y:last});
  let last=0;for(const n of['ground','stone']){const f=k[n];k[n]=(w,h,o)=>{if(h!==undefined)last=h;f(w,h===undefined?last:h,o)}}
  k.ride=(w,h,o)=>k.stone(w,h,Object.assign({ferry:true},o));
  k.wind=(w,realm,top)=>{winds.push({a:x,b:x+w,realm,top});k.gap(w)};
  const g=k.gap,sun=(w,h,o)=>k.stone(w,h,Object.assign({realm:0},o)),moon=(w,h,o)=>k.stone(w,h,Object.assign({realm:1},o));
  const safe=(w,h)=>{k.ground(w,h);k.check(w-1.5)};
  // ----- Act 1, The Eclipse: two worlds share one sky -----
  k.ground(12,0);k.tip(9,'Press ◐ to swap Sun and Moon. It changes the world for BOTH of you.');
  g(1.4);sun(2.4,0);g(1.4);sun(2.4,.5);g(1.4);safe(7,.5);
  k.tip(5,'Moon stones are only solid at night.');
  g(1.4);moon(2.4,.5);g(1.4);moon(2.4,1);g(1.4);safe(7,1);
  k.tip(5,'Now swap while you are in the air.');
  g(1.4);sun(2.4,1);g(1.6);moon(2.4,1.5);g(1.6);sun(2.4,2);g(1.6);moon(2.4,2);g(1.4);safe(9,2);
  // ----- Act 2, The Puppeteer: your friend's footsteps steer your stone -----
  k.tip(6,'One rides the stone. The other walks the glowing dial to steer it. Then trade places.');
  k.dial('ferry',6,4.5);g(.4);k.ride(2.4,2,{key:'ferry',dx:6.4});g(6.4+.4);safe(10,2);k.dial('ferry',9,4.5);
  k.tip(6,'This dial steers upward.');
  safe(8,2);k.dial('lift',6,4.5);g(.2);k.ride(2.4,2,{key:'lift',dy:3.4});g(.2);safe(10,5.4);k.dial('lift',7,4.5);
  // ----- Act 3, The Sky River: ride the wind, but only under the right sky -----
  k.tip(6,'Moonlight wakes the sky river. Step into it and rise.');
  k.wind(2.6,1,9);safe(9,8);
  g(1.4);sun(2.4,8);g(1.6);moon(2.4,8);g(1.4);safe(9,7);
  k.tip(6,'The river flows by day now. Then steer each other to the Eye.');
  k.wind(2.6,0,11.5);safe(10,10.5);
  k.dial('last',7,4.5);g(.4);k.ride(2.4,10.5,{key:'last',dx:7});g(7+.4);safe(10,10.5);k.dial('last',9,4.5);
  k.ground(14)});return Object.assign(L,{dials,winds})})());
