// Map 1: Lantern Village. Solid ground, a lake and four village tasks. No floating platforms.
window.TwinTrekLevels.push((()=>{
  const L=course('Lantern Village','day',k=>{
    k.ground(16,0);
    k.ground(18);k.check(16.5);k.gate(1.5,'o');
    k.ground(22);k.check(20.5);k.gate(1.5,'q');
    k.ground(7);k.check(5);
    k.gap(17);
    k.ground(7);k.check(3);
    k.ground(18);k.check(16.5);k.gate(1.5,'r');k.log(4,0);
    k.ground(13);k.gap(2.4);k.ground(2.6);k.check(16.5);k.gate(1.5,'s');
    k.ground(5);k.gap(2.2);k.ground(14.8);k.check(20.5);k.gate(1.5,'t');
    k.ground(20)});
  L.door=-999;   // this map ends when the sky lanterns are released, not at an arch
  return L})());
