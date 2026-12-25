window.TwinTrekLevels = [];
// ---------- levels: built left to right. x is the cursor, y the ground height ----------
// platform types: g ground, s stone pillar, b log branch, c crumbling plank, x plate bridge, l plate lift
function course(name,theme,draw){
  const L={name,theme,p:[],plates:[],gates:[],boxes:[],hz:[],checks:[{x:-3,y:0}],falls:[],tips:[]};let x=-6,y=0;
  const put=(w,t,o)=>{const s=Object.assign({a:x,b:x+w,top:y,t},o);L.p.push(s);x+=w;return s};
  const hz=(t,back,o)=>L.hz.push(Object.assign({t,x:x-back,y},o));
  draw({
    ground(w,h=y){y=h;put(w,'g')},stone(w,h=y,o){y=h;put(w,'s',o)},branch(w,h=y,o){y=h;put(w,'b',o)},
    planks(n,h=y){y=h;for(let i=0;i<n;i++){put(1.2,'c');x+=.3}},gap(w){x+=w},bridge(w,key){put(w,'x',{key})},
    // the next helpers sit `back` units before the cursor, on the last piece of ground
    plate(key,back){L.plates.push({key,x:x-back,y})},check(back){L.checks.push({x:x-back,y})},
    gate(back,keys,latch){L.gates.push({x:x-back,y,keys:[].concat(keys),latch})},box(back){L.boxes.push({x:x-back,y})},
    lift(key,rise){L.p.push({a:x-2.5,b:x-.15,top:y,t:'l',key,rise})},
    spikes(back,w){hz('spikes',back,{w})},log(back,ph=0){hz('log',back,{ph})},fire(back,ph=0){hz('fire',back,{ph})},
    rocks(back,ph=0){hz('rocks',back,{ph})},boulder(back,run){hz('boulder',back,{run})},
    fall(){L.falls.push(x)},tip(back,text){L.tips.push({x:x-back,text})}});
  L.door=x-4;L.end=x;return L}
