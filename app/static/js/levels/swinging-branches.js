window.TwinTrekLevels.push(course('Swinging Branches','dusk',k=>{
  k.ground(12,0);k.tip(9,'The branches swing. Jump when they come close.');
  k.gap(2.2);k.branch(3,.5,{amp:1.5});k.gap(2.6);k.branch(3,1.2,{amp:1.5,ph:2});k.gap(2.4);k.branch(2.6,1.8);k.gap(2);
  k.ground(15,1.4);k.check(13.5);k.log(7.5);
  k.ground(18);k.tip(15,'Take turns: hold a plate, let your friend through the gate.');k.plate('d',13.5);k.gate(9,'d');k.plate('d',4.5);k.check(1.8);k.fall();
  k.gap(2);k.stone(2.4,1.6,{vy:1.1});k.gap(2);k.stone(2.4,2.6,{vy:1.1,ph:3});k.gap(2);k.branch(3,3.4);k.gap(1.8);
  k.ground(15,3);k.check(13.5);k.boulder(10,8);
  k.gap(.3);k.planks(8);k.ground(8);k.check(6.5);
  k.ground(13);k.box(10);k.spikes(7.5,1.3);k.plate('e',2);k.fall();k.bridge(11,'e');k.ground(8);k.check(6);
  k.ground(19);k.log(13.5,0);k.log(6,3.1);k.check(1.5);
  k.ground(9);k.lift('f',2.8);k.fall();k.ground(13,5.8);k.plate('f',10);k.rocks(4.5);k.check(1.8);
  k.gap(2);k.branch(2.5,4.6,{amp:1.2});k.gap(2.2);k.branch(2.5,3.4,{amp:1.2,ph:3});k.gap(2.2);k.stone(2.2,2.4);k.gap(2);
  k.ground(9,1.8);k.check(7.5);k.plate('g',2.2);k.fall();k.bridge(11,'g');k.ground(10);k.plate('g',7.8);k.check(2);
  k.planks(5);k.gap(.6);k.stone(2,1.8,{amp:1.3});k.gap(2.4);k.planks(4);
  k.ground(14)}));
