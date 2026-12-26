window.TwinTrekMaleCharacter = {
  shirt: '#1d1f25',
  hair: '#4a2511',
  pants: '#22242b',
  shin: '#5d606a',
  bag: '#e8a21a',
  lowerPart: 'pants',
  lowerTop: .2,
  lowerBottom: .21,
  lowerHeight: .2,
  lowerY: .76,
  lowerColor: 'pants',
  iris: '#6e4a24',
  lash: .0075,
  brow: .0105,
  lip: '#a95a4e',
  lipLight: '#c27266',
  lipHighlight: '#d68f83',
  shoes: '#1b1c21',
  shoeBase: true,
  decorateEye() {},
  buildHair({head,add,dome,THREE,hair,cap}) {
    dome(.284,3.1416,3.1416,1.1,.95).userData.hair=0;
    dome(.288,0,6.2832,0,1.15).rotation.x=-.3;
    head.children.forEach(m => {
      if (m.geometry&&m.geometry.parameters&&(m.geometry.parameters.radius===.288)) m.userData.hair=0;
    });
    if(cap)return;
    head.children.filter(m=>m.userData.hair===0).forEach(m=>head.remove(m));
    const line=[[0,.86],[.4,.83],[.8,.98],[1.08,1.12],[1.3,1.6],[1.48,1.34],[1.75,1.36],[2.1,1.92],[3.1416,2.12]];
    const edge=a=>{
      const x=Math.abs(a),i=Math.max(1,line.findIndex(q=>q[0]>=x)),[x0,y0]=line[i-1],[x1,y1]=line[i],f=(x-x0)/(x1-x0);
      return y0+(y1-y0)*f*f*(3-2*f)+(x<.9?.11*Math.max(0,Math.sin((a+.25)*2.6))+.05*Math.abs(Math.sin(a*8)):0);
    };
    const A=160,R=44,pos=[],uv=[],ix=[];
    for(let j=0;j<=R;j++)for(let i=0;i<=A;i++){
      const a=i/A*6.2832-3.1416,u=j/R,t=u*edge(a),fade=Math.sqrt(1-Math.pow(u,5));
      const quiff=.105*Math.exp(-Math.pow((t-.6)/.4,2))*Math.pow(Math.max(0,Math.cos((a-.3)*.8)),2);
      const lock=Math.pow(Math.abs(Math.sin(a*6.5-t*4.2+Math.sin(t*3))),.45),side=1-.6*Math.min(1,Math.max(0,Math.abs(a)-.8))*Math.min(1,Math.max(0,t-.6));
      const r=.277+fade*(.014+quiff+lock*.02*side*Math.min(1,t*2.5));
      pos.push(Math.sin(t)*Math.sin(a)*r+quiff*.28*fade,.268+Math.cos(t)*r*1.06,Math.sin(t)*Math.cos(a)*r-.006+quiff*.18*fade);
      uv.push(i/A*3,1-u);
    }
    for(let j=0;j<R;j++)for(let i=0;i<A;i++){const p=j*(A+1)+i,q=p+A+1;ix.push(p,q,p+1,p+1,q,q+1);}
    const cut=new THREE.BufferGeometry();
    cut.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    cut.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    cut.setIndex(ix);
    cut.computeVertexNormals();
    add(cut,hair,0,0,0,head).userData.hair=0;
  }
};
