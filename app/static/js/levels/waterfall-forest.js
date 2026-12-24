window.TwinTrekLevels.push(course('Waterfall Forest','day',k=>{
  k.ground(15,0);k.tip(12,'Stay together: if one falls, you both go back to the flag.');k.fall();
  k.gap(2);k.stone(2.4,0);k.gap(2);k.stone(2.4,.6);k.gap(2);
  k.ground(12,.6);k.spikes(6.5,1.5);
  k.gap(1.8);k.branch(3,1.2);k.gap(1.8);k.branch(3,1.8);k.gap(1.6);
  k.ground(17,1.2);k.check(15.5);k.boulder(12,8);
  k.ground(7);k.tip(5,'One of you holds the plate so the other can cross. Then swap.');k.plate('a',2.2);k.fall();
  k.bridge(9,'a');k.ground(9);k.plate('a',6.8);k.check(2);
  k.ground(14);k.rocks(9,0);k.rocks(4,1.4);
  k.gap(2.2);k.stone(2.4,1.2,{amp:1.5,ph:0});k.gap(2.6);k.stone(2.4,1.2,{amp:1.5,ph:3.14});k.gap(2.2);
  k.ground(9);k.check(7.5);
  k.ground(9);k.tip(6,'Too high! Jump onto your friend, then onto the ledge.');k.lift('b',2.8);k.fall();
  k.ground(11,4);k.plate('b',7.5);k.check(2);
  k.ground(14);k.log(7);
  k.gap(2);k.stone(2.2,3);k.gap(2);k.stone(2.2,2);k.gap(2);
  k.ground(22,1.2);k.check(20.5);k.tip(19,'Carry the crate onto the plate to keep the gate open.');k.box(17);k.spikes(14.5,1.4);k.plate('c',10);k.gate(5,'c');k.check(2.5);k.fall();
  k.gap(.3);k.planks(6);k.ground(7);k.check(5.5);k.planks(6);
  // new part 1: cracked single logs
  k.ground(8);k.check(6.5);k.tip(5,'Cracked logs break. Jump one by one and keep moving.');k.planks(7);
  // new part 2: stairs
  k.ground(6);k.check(4.5);k.tip(3,'Climb the stairs together.');k.ground(2,1.9);k.ground(2,2.6);k.ground(2,3.3);
  // new part 3: two-button lift
  k.ground(10);k.check(8.5);k.tip(7,'One holds the button for the lift. At the top, hold the other button for your friend.');k.plate('d',5);k.lift('d',3.4);
  k.ground(12,6.7);k.plate('d',8);k.check(2);k.fall();
  // new part 4: last logs, high above the water
  k.planks(5);k.ground(14)}));
