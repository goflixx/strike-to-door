// Map 2: The Moonless Jungle. Layout only; tasks and scenery are in jungle-world.js
window.TwinTrekLevels.push(course('The Moonless Jungle','dusk',k=>{
  const hill=()=>k.wave(7,1.1);
  const task=(w,key)=>{k.ground(w,0);k.check(w-1.5);if(key)k.gate(1.5,key);hill()};
  const beasts=()=>{k.ground(22,0);k.check(20.5)};
  k.ground(14,0);
  k.ground(20);k.check(18.5);k.gate(1.5,'a');hill();               // 1: lamps, then chop the fallen tree
  k.ground(4);for(let i=0;i<4;i++){k.gap(1.3);k.stone(1.8,0,{float:1})}  // 2: floating logs
  k.gap(1.3);k.ground(8,0);k.check(6);
  task(18,'b');                                                     // 3: two levers and the boulder
  beasts();                                                         // three lions
  task(30,'c');                                                     // 4: four spiders
  task(26,'d');                                                     // 5: the abandoned camp
  task(16,'e');                                                     // 6: the totems
  beasts();                                                         // three tigers
  // 7: the cave door, the slide, then morning
  k.ground(22,0);k.check(20);k.plate('f',14);k.gate(11,'f');k.plate('f',8);k.check(4.5);
  k.gap(8);k.ground(20,-3);k.check(17)}));
