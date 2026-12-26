// Map 2: The Moonless Jungle. Layout only; tasks and scenery are in jungle-world.js
window.TwinTrekLevels.push(course('The Moonless Jungle','dusk',k=>{
  const hill=()=>{k.ground(2,.55);k.ground(3,1.1);k.ground(2,.55)};
  const task=(w,key)=>{k.ground(w,0);k.check(w-1.5);if(key)k.gate(1.5,key);hill()};
  k.ground(14,0);
  k.ground(20);k.check(18.5);k.gate(1.5,'a');hill();               // 1: eyes in the dark
  k.ground(4);for(const croc of[0,-1,2,-1,1]){k.gap(1.2);k.stone(croc<0?1.6:1.8,0,{croc})}  // 2: the swamp
  k.gap(1.2);k.ground(8,0);k.check(6);
  task(18,'b');                                                     // 3: the owls' song
  task(22,'c');                                                     // 4: the howling wind
  task(26,'d');                                                     // 5: the abandoned camp
  task(16,'e');                                                     // 6: the totems
  k.ground(10,0)}));
