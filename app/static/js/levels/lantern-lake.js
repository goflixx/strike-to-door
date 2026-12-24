window.TwinTrekLevels.push(course('Lantern Lake','night',k=>{
  k.ground(12,0);k.tip(9,'Watch the fire jets. Smoke comes just before the flame.');
  k.gap(2.2);k.stone(2,0);k.gap(2.4);k.stone(2,.6);k.gap(2.4);k.stone(2,.2,{amp:1.4});k.gap(2.6);
  k.ground(17,.6);k.check(15.5);k.fire(10.5,0);k.fire(5,1.6);
  k.ground(7);k.plate('h',2.2);k.bridge(8,'h');k.ground(9);k.plate('h',6.8);k.plate('i',2.2);k.bridge(8,'i');k.ground(10);k.plate('i',7.8);k.check(2);k.fall();
  k.gap(.3);k.planks(7);k.ground(7);k.check(5.5);
  k.gap(2);k.stone(2.2,.6,{amp:1.6});k.gap(2.6);k.stone(2.2,.6,{amp:1.6,ph:3.14});k.gap(2);
  k.ground(10);k.check(8.5);k.lift('j',2.8);k.fall();k.ground(9,3.4);k.plate('j',6.2);k.check(1.5);
  k.ground(16);k.fire(10,0);k.log(4.5,1);
  k.gap(2);k.branch(2.4,3.4,{vy:1.1});k.gap(2.2);k.branch(2.4,3.4,{amp:1.5,ph:1});k.gap(2.4);
  k.ground(19,2.6);k.check(17.5);k.boulder(14,10);k.rocks(9,.7);
  k.ground(22);k.check(20.5);k.box(18);k.fire(13.5,.8);k.plate('k',9);k.gate(4.5,'k');k.check(1.8);k.fall();
  k.gap(.3);k.planks(9);k.ground(7);k.check(5.5);
  k.ground(19);k.tip(16,'Final gate: stand on BOTH plates at the same time.');k.plate('m',13);k.plate('n',7);k.gate(3,['m','n'],true);
  k.ground(11)}));
