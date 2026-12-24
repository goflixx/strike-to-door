window.TwinTrekFemaleCharacter = {
  shirt: '#ee2f63',
  hair: '#43200f',
  pants: '#e8ad80',
  shin: '#e8ad80',
  bag: '#7a3fb0',
  lowerPart: 'shirt',
  lowerTop: .19,
  lowerBottom: .42,
  lowerHeight: .42,
  lowerY: .74,
  lowerColor: 'shirt',
  iris: '#8a5326',
  lash: .0105,
  brow: .007,
  lip: '#c4455f',
  lipLight: '#e0647a',
  lipHighlight: '#f294a4',
  shoes: '#d8202c',
  shoeBase: false,
  decorateEye({arc,skinZ,d,e}) {
    for (const [x,y,i] of [[.05,.022,0],[.04,.034,1],[.027,.042,2]]) {
      arc([
        [d*x,y,skinZ(d*(.106+x),1.69+y)+.008],
        [d*(x+.014),y+.006,skinZ(d*(.12+x),1.7+y)+.016],
        [d*(x+.022-i*.003),y+.02,skinZ(d*(.128+x),1.71+y)+.014]
      ],.0024,'#1d0e09',e);
    }
  },
  buildHair({head,add,dome,box,THREE,hair}) {
    dome(.284,3.1416,3.1416,1.1,1.05).userData.hair=0;
    dome(.288,0,6.2832,0,1.15).rotation.x=-.3;
    head.children.forEach(m => {
      if (m.geometry&&m.geometry.parameters&&(m.geometry.parameters.radius===.288)) m.userData.hair=0;
    });
    const V=q=>new THREE.Vector3(...q),light='#5c2e16';
    const lock=(pts,r,n)=>{
      const line=new THREE.CubicBezierCurve3(...pts.map(V)),g=new THREE.TubeGeometry(line,16,r,8),p=g.attributes.position;
      for(let i=0;i<p.count;i++){
        const t=Math.floor(i/9)/16,c=line.getPointAt(t),f=1-t*t*t*.92;
        p.setXYZ(i,c.x+(p.getX(i)-c.x)*f,c.y+(p.getY(i)-c.y)*f,c.z+(p.getZ(i)-c.z)*f);
      }
      g.computeVertexNormals();
      add(g,n%3?hair:light,0,0,0,head).userData.hair=1;
    };
    for(let i=0;i<7;i++)lock([[-.09,.57,.1],[.02+i*.01,.61-i*.008,.29-i*.008],[.21,.51-i*.022,.28-i*.014],[.28,.37-i*.026,.18-i*.022]],.046,i);
    for(let i=0;i<4;i++)lock([[-.1,.57,.1],[-.2,.57-i*.012,.23-i*.035],[-.3,.45,.19-i*.05],[-.29,.25-i*.03,.13-i*.05]],.047,i+1);
    [-1,1].forEach(d=>lock([[d*.26,.42,.1],[d*.35,.2,.17],[d*.23,.02,.2],[d*.32,-.15,.13]],.042,1));
    for(let i=0;i<17;i++){
      const q=Math.PI*(.56+i*.88/16),x=Math.sin(q)*.29,z=Math.cos(q)*.29;
      lock([[x*.25,.55,z*.25],[x*1.2,.46,z*1.2],[x*.92,.08,z*1.02-.02],[x*1.25,-.24-(i%3)*.04,z*1.08]],.078,i);
    }
    add(box(.11,.035,.03),'#ff4f9a',.22,.49,.18,head).rotation.z=-.6;
  }
};
