// Map 1: The Lost Dimension. Layout only; visuals and new mechanics are in lost-dimension-world.js
window.TwinTrekLevels.push(course('The Lost Dimension','night',k=>{
  const g=k.gap,st=k.stone;
  // ===== Level 1: The Broken Reality =====
  k.ground(12,0);k.tip(9,'Level 1: The Broken Reality. Here, the stones do not stay still.');
  g(2.2);st(2.4,0,{amp:1.2});g(2.2);st(2.4,.8,{vy:.6});g(2.2);
  k.ground(12,1.2);k.check(10.5);
  k.ground(7);k.tip(5,'Hold a rune and a bridge appears.');k.plate('a',2.2);k.bridge(9,'a');k.ground(9);k.plate('a',6.8);k.check(2);
  g(.3);k.planks(6);k.ground(7);k.check(5.5);
  g(2);st(2.4,1.8);g(2);st(2.4,2.4);g(1.8);
  k.ground(10,2.4);k.check(8.5);k.tip(6,'Only the stones marked with a ring ◯ are real.');
  // three forks, a low and a high stone in each: high, low, high is the true path
  for(const high of[1,0,1]){g(2);st(2,2.4,{rune:high?'△':'◯'});g(-2);st(2,3.5,{rune:high?'◯':'✕'})}
  g(2);k.ground(12,2.4);k.check(10.5);
  k.ground(19);k.tip(16,'Two seals, two friends: stand on both together.');k.plate('b',13);k.plate('c',7);k.gate(3,['b','c'],true);
  // ===== Level 2: The Mirror Trap =====
  k.ground(20);k.check(18.5);k.tip(17,'Level 2: The Mirror Trap. A block set here changes the other side.');k.box(14);k.plate('d',7);
  g(.2);k.bridge(10,'d');
  k.ground(18);k.check(16.5);k.tip(15,'Take turns: hold the rune, let your friend through, then swap.');k.plate('e',13.5);k.gate(9,'e');k.plate('e',4.5);k.check(1.8);
  k.ground(10);k.tip(7,'One holds the rune to raise the stone. At the top, return the favour.');k.plate('f',5);k.lift('f',3);
  k.ground(12,5.4);k.plate('f',8);k.check(2);
  g(2);st(2.4,4.8,{amp:1.3});g(2.4);st(2.4,4.2,{amp:1.3,ph:3.14});g(2.2);st(2.4,3.6,{vy:.8});g(2);
  k.ground(10,3);k.check(8.5);
  k.ground(19);k.tip(16,'The mirror opens only for two.');k.plate('g',13);k.plate('h',7);k.gate(3,['g','h'],true);
  // ===== Level 3: The Last Dimension =====
  k.ground(9);k.check(7.5);k.tip(6,'Level 3: The Last Dimension. Wake all three ancient seals.');
  k.plate('i',2.2);k.bridge(9,'i');k.ground(9);k.plate('i',6.8);k.check(2);
  g(.3);k.planks(7);k.ground(8);k.check(6.5);k.plate('u',3);
  k.ground(2,3.7);k.ground(2,4.4);k.ground(2,5.1);k.ground(10);k.check(8.5);k.plate('v',4);
  g(2);st(2.4,4.5,{amp:1.4});g(2.4);k.planks(3,4);g(2);st(2.4,3.6,{vy:.8,ph:2});g(2);
  k.ground(12,3);k.check(10.5);k.plate('w',5);
  k.ground(10);k.tip(8,'The sealed gate needs all three seals.');k.gate(4,['u','v','w'],true);
  k.ground(19);k.check(17.5);k.plate('m',13);k.plate('n',7);k.gate(3,['m','n'],true);
  k.ground(14)}));
