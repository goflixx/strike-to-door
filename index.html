<!doctype html>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Strike to Door</title>
<meta name="claude:search" content="Strike to Door is a Ludo-style dice race on 50 boxes. Roll, use special power tiles and grab door keys against three computer players.">
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🚪</text></svg>">
<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@700;900&family=Outfit:wght@400;700;900&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box}
body{margin:0;padding:12px;min-height:100vh;font:16px Outfit,system-ui,sans-serif;background:#0b1430;color:#fff;text-align:center}
h1{display:flex;justify-content:center;align-items:center;gap:12px;margin:8px;font-weight:900;font-size:clamp(30px,8vw,46px);color:#fff8e7;text-shadow:0 3px 0 #9a6b14,0 6px 18px #000}
.door{width:.75em;height:1.05em;flex:none}
button,input{font:900 17px Outfit,system-ui;padding:13px 18px;border-radius:12px;min-width:0}
input{border:2px solid #d9c9a0;background:#fff8e7;color:#14224d}
button{border:1px solid #fff4;background:linear-gradient(#35509b,#1c2c5e);color:#fff;box-shadow:0 4px 0 #070d24,0 8px 14px #0006;cursor:pointer;touch-action:manipulation}
button:active:enabled{transform:translateY(3px);box-shadow:0 1px 0 #070d24}
button:disabled{opacity:.45;cursor:default}
:focus-visible{outline:3px solid #ffd45a}
.go{border:0;background:linear-gradient(#ffe08a,#e8a824);color:#3b2600;box-shadow:0 5px 0 #8c5e0a,0 10px 18px #0007;font-size:21px;font-weight:900}
#lobby{display:flex;flex-direction:column;gap:16px;max-width:380px;margin:20px auto;padding:26px;border-radius:22px;background:#101c42f2;border:2px solid #e8b84b;box-shadow:0 20px 50px #000a}
.join{display:flex;gap:8px}.join input{flex:1}
#info{margin:8px;color:#f5dfa6}
#game{display:flex;flex-direction:column;gap:14px;max-width:1150px;margin:auto}
#players{grid-area:p;display:grid;grid-template-columns:1fr 1fr;gap:10px}
.card{padding:10px;border-radius:12px;background:#101c42f2;border-top:5px solid var(--c);font-size:14px}
.card b{display:block;font-size:15px}
.card.on{background:var(--c);box-shadow:0 0 0 3px #fff,0 8px 20px #0008;text-shadow:0 1px 3px #000}
.t{transition:transform .8s;filter:drop-shadow(0 3px 2px #0009)}
.dock{grid-area:d;position:sticky;bottom:0;display:flex;flex-direction:column;gap:12px;padding:14px;border-radius:18px;background:#101c42f7;border:1px solid #e8b84b88}
#pad{display:grid;grid-template-columns:repeat(9,1fr);gap:4px}
#pad button{padding:12px 0;background:#fff8e7;color:#14224d;box-shadow:0 4px 0 #b59a5c}
#roll:enabled{animation:pulse .7s infinite alternate}
#log{grid-area:l;font-size:14px;color:#d6def5}
#power:not(:empty){position:fixed;z-index:5;left:4%;right:4%;bottom:20px;max-width:440px;margin:auto;display:flex;flex-wrap:wrap;gap:12px;justify-content:center;padding:18px;border-radius:20px;background:#14224d;border:3px solid #e8b84b;box-shadow:0 20px 50px #000c}
@keyframes pulse{to{filter:brightness(1.25)}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
[hidden]{display:none!important}
.mini{padding:5px 12px!important;font-size:13px!important;box-shadow:none!important}
select{font:700 15px Outfit;padding:6px;border-radius:8px;margin:3px}summary{cursor:pointer;color:#ffd45a;font-weight:700}
#bg{position:fixed;inset:0;z-index:-1;overflow:hidden;background:radial-gradient(ellipse at 50% -10%,#6a3fd1aa,transparent 60%),radial-gradient(ellipse at 50% 115%,#e8791f66,transparent 55%),linear-gradient(#070817,#150c30 60%,#1d0e24)}
#bg:before{content:"";position:absolute;left:50%;top:-80vmax;width:160vmax;height:160vmax;margin-left:-80vmax;background:repeating-conic-gradient(#ffe3a016 0 5deg,transparent 5deg 18deg);-webkit-mask:radial-gradient(#000,transparent 65%);mask:radial-gradient(#000,transparent 65%);animation:rays 90s linear infinite}
#bg i{position:absolute;bottom:-10px;border-radius:50%;background:#ffd98a;box-shadow:0 0 8px 2px #ffb84a;animation:rise linear infinite}
@keyframes rays{to{transform:rotate(360deg)}}
@keyframes rise{to{transform:translate(40px,-110vh);opacity:0}}
h1{gap:.55em;margin:42px 0 24px;font-size:clamp(26px,7.4vw,46px)}
.title{font-weight:900;text-shadow:none;background:linear-gradient(#fffbe6,#ffd45a 55%,#c0861c);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 4px 0 #5a3a08)}
.stage{flex:none;display:block}
.hop{display:block;perspective:300px;animation:hop 5s infinite}
.die{display:block;position:relative;font-size:1em;width:.9em;height:.9em;transform-style:preserve-3d;animation:tumble 5s cubic-bezier(.3,.6,.4,1) infinite}
.die i,.die s{position:absolute;inset:0}
.die s{background:#d8d0bb}
.die i{display:grid;grid-template:repeat(3,1fr)/repeat(3,1fr);padding:.06em;border-radius:14%;background:linear-gradient(135deg,#fff,#f1ecdd 60%,#cdc4ac);box-shadow:inset 0 0 .1em #7a6a4088,inset .03em .03em .05em #fff}
.die b{width:.17em;height:.17em;border-radius:50%;place-self:center;background:radial-gradient(circle at 65% 70%,#555,#000 65%);box-shadow:inset .02em .02em .03em #000,0 .012em .01em #fff}
.die i:nth-of-type(1) b{width:.25em;height:.25em;background:radial-gradient(circle at 65% 70%,#ff5a5a,#9c0b1c 70%)}
.shadow{display:block;width:.95em;height:.22em;margin:.45em auto 0;border-radius:50%;background:radial-gradient(#000e,transparent 70%);animation:shade 5s infinite}
@keyframes tumble{0%{transform:rotateX(-25deg) rotateY(35deg)}36%,50%{transform:rotateX(335deg) rotateY(485deg)}86%,100%{transform:rotateX(695deg) rotateY(755deg)}}
@keyframes hop{0%,50%{transform:translateY(0);animation-timing-function:cubic-bezier(.2,.6,.4,1)}18%,68%{transform:translateY(-.55em);animation-timing-function:cubic-bezier(.6,0,.8,.4)}36%,86%{transform:translateY(0);animation-timing-function:ease-out}40%,90%{transform:translateY(-.14em);animation-timing-function:ease-in}44%,94%,100%{transform:translateY(0)}}
@keyframes shade{0%,36%,50%,86%,100%{transform:scale(1);opacity:.9}18%,68%{transform:scale(.55);opacity:.35}}
.gate{flex:none;position:relative;width:1.15em;height:1.9em;border:.09em solid #d4a94f;border-bottom-width:.05em;border-radius:.6em .6em 0 0;background:radial-gradient(circle at 50% 70%,#fff,#ffe08a 40%,#ff9416);box-shadow:0 0 0 .05em #6d4a12,0 0 .7em #ffb62e;perspective:3em}
.gate:after{content:"";position:absolute;top:100%;left:-45%;right:-45%;height:.45em;background:linear-gradient(#ffd45acc,transparent);clip-path:polygon(24% 0,76% 0,100% 100%,0 100%);animation:spill 5s ease-in-out infinite}
.leaf{display:block;position:relative;height:100%;border-radius:.5em .5em 0 0;background:repeating-linear-gradient(90deg,#6b2f10 0 .08em,#80401a .08em .15em,#53230a .15em .17em);box-shadow:inset 0 0 .12em #000a;transform-origin:left;animation:swing 5s ease-in-out infinite}
.leaf u{position:absolute;left:15%;right:15%;top:10%;height:38%;border-radius:.35em .35em .04em .04em;box-shadow:inset .03em .04em .05em #000b,.02em .02em 0 #d79a6466}
.leaf u+u{top:57%;height:34%;border-radius:.04em}
.leaf:after{content:"";position:absolute;right:7%;top:50%;width:.13em;height:.13em;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff6c8,#d9a520 55%,#6b4a00);box-shadow:0 .03em .05em #000}
@keyframes swing{0%,14%,92%,100%{transform:rotateY(0)}20%{transform:rotateY(-6deg)}48%{transform:rotateY(-82deg)}55%{transform:rotateY(-72deg)}66%{transform:rotateY(-76deg)}95%{transform:rotateY(-4deg)}}
@keyframes spill{0%,14%,92%,100%{opacity:.1}48%,66%{opacity:1}}
@media(prefers-reduced-motion:reduce){.die{transform:rotateX(-25deg) rotateY(35deg)}}
:root{box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}
.playing h1{font-size:20px;margin:18px 0 4px}
#game{max-width:560px;width:100%;gap:8px}.playing{padding-left:4px;padding-right:4px}.playing h1{display:none}
.hud{display:flex;align-items:center;gap:12px;padding:8px 12px;border-radius:14px;background:linear-gradient(#2a241f,#12100e);border:1px solid #a5731f;text-align:left}
#key{font:900 26px Cinzel,serif;padding:2px 10px;border-radius:10px;background:#000;color:#776a50}
#key.glow{color:#ffd45a;text-shadow:0 0 12px #ffb400;box-shadow:0 0 14px #ffb400}
#turn{font:700 15px Cinzel,serif;color:#ffe9a8}#meta{color:#b6a98c}
#pad{gap:4px}#pad button{padding:6px 0}
#board{width:100%;max-height:64vh;border-radius:18px;border:2px solid #a5731f;background:radial-gradient(circle at 50% 40%,#1c3a33,#060d0c 80%);box-shadow:0 20px 50px #000c}
#board text{font:900 20px Cinzel,serif;fill:#f5e6c0;text-anchor:middle}
#board .t text{font-size:15px;fill:#fff}
#world{transition:transform 1.4s cubic-bezier(.4,0,.2,1)}
.katte circle:nth-of-type(2){fill:url(#rune);animation:pulse .9s infinite alternate}
.flame{transform-box:fill-box;transform-origin:center;animation:flick .45s ease-in-out infinite alternate}
@keyframes flick{to{transform:scale(1.2,1.35);opacity:.75}}
.dl,.dr{transform-box:fill-box;transform-origin:left;animation:gate 6s ease-in-out infinite}.dr{transform-origin:right}
@keyframes gate{0%,25%,100%{transform:scaleX(1)}55%,75%{transform:scaleX(.22)}}
.dock{flex-direction:row;align-items:center}#roll{flex:1}#die{font-size:46px;line-height:1;min-width:46px;color:#f5e6c0}
#board{border:4px solid #a5731f;outline:2px solid #ffe9a8aa;outline-offset:-9px;background:radial-gradient(circle at 50% 40%,#2a6142,#0b2118 85%)}
.t{transition:transform 1s}
.tree{transform-box:fill-box;transform-origin:50% 100%;animation:sway 6s ease-in-out infinite}
@keyframes sway{0%,100%{transform:rotate(-1deg)}14%{transform:rotate(14deg)}22%{transform:rotate(5deg)}30%{transform:rotate(10deg)}45%{transform:rotate(-4deg)}60%{transform:rotate(2deg)}}
.wind{opacity:0;animation:gust 6s linear infinite}
@keyframes gust{0%{transform:translateX(-220px);opacity:0}5%{opacity:.8}36%,100%{transform:translateX(820px);opacity:0}}
.blow{opacity:0;animation:blow 6s ease-in infinite}
@keyframes blow{0%{transform:translate(-30px,0) rotate(0);opacity:1}40%{transform:translate(640px,90px) rotate(900deg);opacity:1}41%,100%{transform:translate(640px,90px);opacity:0}}
.water{animation:flow 1.6s linear infinite;opacity:.65}@keyframes flow{to{stroke-dashoffset:-80}}
.flag{transform-box:fill-box;transform-origin:left;animation:wave .5s ease-in-out infinite alternate}@keyframes wave{to{transform:skewY(12deg) scaleX(.82)}}
.guy{transform-box:fill-box;transform-origin:50% 100%;animation:idle 2s ease-in-out infinite}@keyframes idle{50%{transform:scaleY(1.05)}}
.walk .guy{animation:walk .22s ease-in-out infinite alternate}@keyframes walk{from{transform:rotate(-9deg)}to{transform:translateY(-12px) rotate(9deg)}}
.you{display:none}.mine .you{display:block}
</style>
<link rel="stylesheet" href="/css/home.css">
<div id="bg" aria-hidden="true"></div>
<h1><span class="stage" aria-hidden="true"><span class="hop"><span class="die" id="cube"></span></span><span class="shadow"></span></span><b class="title">Strike to Door</b><span class="gate" aria-hidden="true"><span class="leaf"><u></u><u></u></span></span></h1>
<div id="lobby">
<div id="who" style="text-align:center;color:#d6def5"></div>
<input id="name" placeholder="Your name" maxlength="12">
<details><summary>My player</summary><svg id="me" viewBox="-30 -90 60 105" height="110"></svg><div id="opts"></div></details>
<button class="go" onclick="$('bots').hidden=!$('bots').hidden">▶ Play with computer</button>
<div id="bots" class="join" hidden><button onclick="solo(1)">1 bot</button><button onclick="solo(2)">2 bots</button><button onclick="solo(3)">3 bots</button></div>
<label class="online">Online players <select id="size"><option>2</option><option>3</option><option selected>4</option></select></label>
<button class="online" onclick="enter('quick')">Play online</button>
<button class="online" onclick="enter('private')">Create private room</button>
<div class="join online"><input id="code" placeholder="Room code" maxlength="6"><button onclick="enter('join')">Join</button></div>
</div>
<div id="info"></div>
<div id="game" hidden>
<div class="hud"><span>🗝</span><b id="key">00</b><div><div id="turn">Waiting for players</div><small id="meta"></small></div><button id="zbtn" onclick="toggleZoom()" style="margin-left:auto;padding:8px;font-size:13px">🔍 Zoom out</button></div>
<div id="pad"></div>
<svg id="board" viewBox="0 0 600 640"></svg>
<div id="players"></div>
<div class="dock"><span id="die">⚄</span><button id="roll" class="go" onclick="send({a:'roll'})">Roll dice</button></div>
<p id="log"></p>
</div>
<div id="power"></div>
<script>
const $=id=>document.getElementById(id);
const C=['#e5394b','#2f6fe0','#1fa866','#d99a00'], ICON=['♦','●','▲','★'], FACE='⚀⚁⚂⚃⚄⚅';
const NAMES={skip:'Skip Strike',block:'Next Katte Skip',reverse:'Reverse Attack',control:'Coin Control'};
// winding road: Start at the bottom, the Door Home at the top
// adventure road: lake bend, two river bridges, mountain zigzag, tower ring
const K=[[300,3900],[480,3780],[470,3640],[120,3560],[120,3420],[300,3320],[480,3200],[480,3000],[330,2900],[130,2820],[130,2440],[300,2380],[480,2300],[140,2150],[480,1980],[200,1880],[300,1760],[480,1640],[500,1480],[330,1340],[150,1420],[100,1260],[200,1140],[480,1080],[480,780],[320,700],[130,640],[130,460],[300,360],[300,228]];
const W=[];for(let i=0;i<K.length-1;i++){const a=K[i-1]||K[i],b=K[i],c=K[i+1],d=K[i+2]||c;
  for(let t=0;t<.99;t+=.1)W.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t)))}
W.push(K.at(-1));
const D=[0];for(let i=1;i<W.length;i++)D[i]=D[i-1]+Math.hypot(W[i][0]-W[i-1][0],W[i][1]-W[i-1][1]);
const P=[...Array(52)].map((_,i)=>{const d=i/51*D.at(-1);let k=1;while(k<W.length-1&&D[k]<d)k++;const f=(d-D[k-1])/(D[k]-D[k-1]);return[0,1].map(j=>W[k-1][j]+(W[k][j]-W[k-1][j])*f)});
const px=i=>P[i][0], py=i=>P[i][1];
let Z=.72, camAt=0;
function cam(){$('world').style.transform=`translate(${300*(1-Z)}px,${Math.max(640-4060*Z,Math.min(0,420-py(camAt)*Z))}px) scale(${Z})`}
function toggleZoom(){Z=Z>.6?.42:.72;$('zbtn').textContent=Z>.6?'🔍 Zoom out':'🔍 Zoom in';cam()}
const grad=(id,c,type='radial',at='')=>`<${type}Gradient id="${id}" ${at}>${c.map((v,k)=>`<stop offset="${k/(c.length-1)}" stop-color="${v}"/>`).join('')}</${type}Gradient>`;
const road='M'+W.map(p=>p.join(' ')).join('L');
let svg='<defs>'+grad('stone',['#6a6258','#1b1815'])+grad('gold',['#ffe9a8','#a5731f','#ffe09a'],'linear')
  +grad('wood',['#3a1a0a','#7a4320','#3a1a0a'],'linear')+grad('light',['#fff','#ffd45a','#e0700c'])+grad('fire',['#fff6c0','#ff9a1f','transparent'])
  +grad('rune',['#efc4ff','#5b1596'])+grad('vig',['#000b','#0000','#0000','#000a'],'linear','x2="0" y2="1"')
  +C.map((c,i)=>grad('g'+i,['#fff',c,'#100808'],'radial','cx=".35" cy=".3" r=".75"')).join('')+'</defs><g id="world">';
for(const y of [2630,930]){const d=`M-400 ${y}q100-40 200 0`+'t200 0'.repeat(6);
  svg+=`<path d="${d}" fill="none" stroke="#17607f" stroke-width="100"/><path class="water" d="${d}" fill="none" stroke="#8fd8f0" stroke-width="5" stroke-dasharray="30 50"/>`}
svg+='<ellipse cx="290" cy="3110" rx="110" ry="80" fill="#17607f" stroke="#6b8f5a" stroke-width="9"/><ellipse class="water" cx="290" cy="3110" rx="65" ry="40" fill="none" stroke="#8fd8f0" stroke-width="3" stroke-dasharray="30 50"/>'
  +'<path d="M-190 2200L-40 1900L70 2200ZM540 2250L660 1960L800 2250Z" fill="#33454f"/><path d="M-84 1988L-40 1900L-8 1990L-40 1970ZM625 2045L660 1960L697 2045L662 2025Z" fill="#e8f1f5"/>'
  +'<g transform="translate(300 1540)"><path d="M-45 80V-50H45V80Z" fill="url(#stone)" stroke="#a5731f" stroke-width="3"/><path d="M-60-50L0-130L60-50Z" fill="#6e2229"/><path d="M0-130v-36" stroke="#d9b56a" stroke-width="4"/><path class="flag" d="M2-166q22-6 44 6q-22 2-44 14Z" fill="#d52f43"/><rect x="-13" y="-22" width="26" height="40" rx="13" fill="url(#fire)"/></g>';
const PINE='<path d="M0-80L20-46H10L30-16H-30L-10-46H-20Z" fill="#16573f" stroke="#35906a"/>',
  OAK='<circle cx="-14" cy="-34" r="18" fill="#2f6b2f"/><circle cx="14" cy="-34" r="18" fill="#2f6b2f"/><circle cy="-52" r="22" fill="#45913d"/>';
const trees=[];for(let k=0;k<170;k++){const x=-300+k*197%1200,y=200+k*331%3800;
  if(W.some(p=>Math.hypot(p[0]-x,p[1]-y+35)<85)||Math.abs(y-2640)<120||Math.abs(y-940)<120||Math.hypot(x-290,y-3130)<150||Math.hypot(x-300,y-1540)<150)continue;
  trees.push([y,x,k])}
trees.sort((a,b)=>a[0]-b[0]).forEach(([y,x,k])=>svg+=`<g transform="translate(${x} ${y}) scale(${.75+k%4*.18})"><ellipse cy="3" rx="24" ry="7" fill="#0006"/><g class="tree" style="animation-delay:${(x+300)/1400}s"><path d="M-4 0h8v-24h-8z" fill="#5a3a22"/>${k%3?PINE:OAK}</g></g>`);
for(const [c,w] of [['#0009',88],['#8a6630',76],['#2b2622',66]])svg+=`<path d="${road}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
svg+=`<path d="${road}" fill="none" stroke="#d9b56a" stroke-width="3" stroke-dasharray="3 12"/>`;
for(const y of [2630,930]){const x=W.find(p=>p[1]<y)[0];
  svg+=`<g transform="translate(${x} ${y})"><rect x="-44" y="-70" width="88" height="140" rx="6" fill="#7a4a25"/><path d="M-44-48h88M-44-24h88M-44 0h88M-44 24h88M-44 48h88" stroke="#3a1f0d" stroke-width="4"/><path d="M-48-72v144M48-72v144" stroke="#c9933a" stroke-width="9" stroke-linecap="round"/></g>`}
for(let i=1;i<=50;i++)svg+=`<g id="c${i}" transform="translate(${px(i)} ${py(i)})"><circle r="30" cy="6" fill="#0008"/><circle r="30" fill="url(#stone)" stroke="url(#gold)" stroke-width="4"/><text y="7">${i}</text></g>`;
const leaf=(c,d,h)=>`<g class="${c}"><path d="${d}" fill="url(#wood)" stroke="#d9b56a" stroke-width="3"/><circle cx="${h}" cy="-45" r="8" fill="url(#gold)"/></g>`;
svg+=`<g transform="translate(300 228)"><path d="M-110 34V-90A110 110 0 0 1 110-90V34Z" fill="url(#stone)" stroke="url(#gold)" stroke-width="9"/><path d="M-80 30V-85A80 80 0 0 1 80-85V30Z" fill="url(#light)"/>`
  +leaf('dl','M-80 30V-85A80 80 0 0 1 0-165V30Z',-14)+leaf('dr','M80 30V-85A80 80 0 0 0 0-165V30Z',14)+'<text y="68">THE DOOR HOME</text></g>';
svg+='<g transform="translate(300 3900)"><ellipse rx="115" ry="60" fill="url(#stone)" stroke="url(#gold)" stroke-width="6"/><ellipse rx="85" ry="42" fill="none" stroke="#d9b56a" stroke-dasharray="6 8"/>'
  +[-160,160].map(x=>`<rect x="${x-11}" y="-70" width="22" height="105" rx="4" fill="url(#stone)" stroke="#a5731f" stroke-width="2"/><circle class="flame" cx="${x}" cy="-88" r="26" fill="url(#fire)"/>`).join('')+'<text y="106">START</text></g>';
const SKIN=['#f1c9a0','#c68642','#e8b184','#8d5524'],HAIRC=['#3b1f0e','#151515','#7a1020','#5a2d0c'],
  HAIR=['M-13-47L-11-60L-5-54L0-63L5-54L11-60L13-47Q0-55-13-47Z','M-15-35Q-19-60 0-59Q19-60 15-35L11-35Q14-51 0-51Q-14-51-11-35Z','M-13-48Q-12-62 0-62Q12-62 13-48H23V-45H-13Z','M-13-46Q-13-60 0-59Q13-60 13-46Q3-54-13-46ZM10-56Q26-54 21-34Q17-46 11-48Z'];
const DRESS=['#e5394b','#2f6fe0','#1fa866','#d99a00','#9b4dca','#e8559b'];
function guy(i,l){const [girl,dress,skin,acc,shoe=0,slv=0,pant=0]=l||[],c=l?DRESS[dress]:C[i],line=(d,s)=>`<path d="${d}" stroke="${s}" stroke-width="7" stroke-linecap="round"/>`;
  return line('M-5-10L-7 7M5-10L7 7',['#2b2320','#2f6fe0','#111','#eee'][pant])+line('M-11 8h5M6 8h5',['#111','#e5394b','#fff','#ffd45a'][shoe])+line('M-10-27L-19-12M10-27L19-12',[c,'#ffd45a','#fff','#111'][slv])
  +`<path d="${girl?'M-8-32Q0-37 8-32L18-4H-18Z':'M-12-30Q0-38 12-30L11-7H-11Z'}" fill="${c}" stroke="#fff8" stroke-width="1.5"/><circle cy="-44" r="13" fill="${SKIN[l?skin:i]}"/>`
  +`<path d="${l?(girl?HAIR[1]:'M-13-47Q-13-61 0-61Q13-61 13-47Q0-55-13-47Z'):HAIR[i]}" fill="${l?'#2a1408':HAIRC[i]}"/>`
  +'<circle cx="-4.5" cy="-43" r="1.9"/><circle cx="4.5" cy="-43" r="1.9"/><path d="M-5-38q5 4 10 0" fill="none" stroke="#5a2414" stroke-width="1.6"/>'
  +(acc===1?'<path d="M-13-50Q0-70 13-50H23V-46H-13Z" fill="#1c2c5e"/>':acc===2?'<path d="M-11-55L-11-70L-5-62L0-73L5-62L11-70L11-55Z" fill="#ffd45a" stroke="#8c5e0a"/>':acc===3?'<path d="M-10-43a5 5 0 1 0 10 0a5 5 0 1 0 10 0" fill="none" stroke="#111" stroke-width="2"/>':'')
  +'<path class="you" d="M-9-84H9L0-73Z" fill="#ffd45a"/>'}
for(let i=0;i<4;i++)svg+=`<g class="t" id="p${i}" hidden><ellipse cy="9" rx="17" ry="6" fill="#0008" stroke="${C[i]}" stroke-width="3"/><g class="guy">${guy(i)}</g></g>`;
let wind='<g pointer-events="none">';
for(let k=0;k<7;k++)wind+=`<path class="wind" style="animation-delay:${k*.13}s" d="M0 ${60+k*85}q40-18 90 0t90 0" fill="none" stroke="#dff6ff" stroke-width="${1+k%3}" stroke-linecap="round"/>`;
for(let k=0;k<9;k++)wind+=`<g transform="translate(0 ${40+k*66})"><path class="blow" style="animation-delay:${k*.2}s" d="M0 0q7-9 15 0q-8 8-15 0Z" fill="${k%2?'#e0ad3c':'#7cc257'}"/></g>`;
wind+='</g>';
svg+= '</g>'+wind+'<rect width="600" height="640" fill="url(#vig)" pointer-events="none"/><path d="M580 45V600" stroke="#d9b56a88" stroke-width="3"/><text x="578" y="32">🚪</text>'
  +C.map((c,i)=>`<circle class="t" id="m${i}" r="6" fill="${c}" stroke="#fff"/>`).join('');
$('board').innerHTML=svg;
// floating golden sparks
$('bg').innerHTML=Array.from({length:40},()=>{const d=8+Math.random()*12,z=2+Math.random()*3;
  return `<i style="left:${Math.random()*100}%;width:${z}px;height:${z}px;animation-duration:${d}s;animation-delay:-${Math.random()*d}s"></i>`}).join('');
// spinning title die: opposite faces add up to 7
const PIPS=[[5],[1,9],[1,5,9],[1,3,7,9],[1,3,5,7,9],[1,3,4,6,7,9]];
const TURN=['','rotateY(90deg)','rotateX(90deg)','rotateX(-90deg)','rotateY(-90deg)','rotateY(180deg)'];
$('cube').innerHTML=PIPS.map((p,i)=>`<s style="transform:${TURN[i]} translateZ(.43em)"></s><i style="transform:${TURN[i]} translateZ(.45em)">${p.map(n=>`<b style="grid-area:${Math.ceil(n/3)}/${(n-1)%3+1}"></b>`).join('')}</i>`).join('');
for(let n=1;n<=9;n++){const b=document.createElement('button');b.textContent=n;b.onclick=()=>send({a:'key',n});$('pad').append(b)}

let ws, lastRoll=0, lastKey=0, audio, join=null;
try{join=JSON.parse(sessionStorage.getItem('ls'))}catch{}
addEventListener('pointerdown',()=>{audio??=new AudioContext();audio.resume()});
let muted=false,lastPos,lastPend,lastWon;
function tune(notes,d=.1,type='triangle'){if(!audio||muted)return;notes.forEach((f,i)=>{const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*d;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(audio.destination);o.start(t);o.stop(t+d)})}
const beep=f=>tune([f],.2,'sine');
addEventListener('click',e=>{if(e.target.closest('button'))tune([600],.05)});
const send=m=>L?act(m):ws?.readyState===1&&ws.send(JSON.stringify(m));
function enter(mode){if(ws?.readyState!==1){$('info').textContent='Online play needs the server. Tap “Play now with computer”.';return}join={a:'join',mode,name:$('name').value,code:$('code').value,size:+$('size').value,look};send(join)}
function use(b,target,back){if(b.dataset.ok)send({a:'power',target,back:!!back});else{b.dataset.ok=1;b.textContent='Confirm: '+b.textContent}}
function connect(){
  try{ws=new WebSocket(location.origin.replace(/^http/,'ws')+'/ws')}catch{return}
  ws.onopen=()=>{$('info').textContent='';if(join&&!L)send(join)};
  ws.onclose=()=>{if(join&&!L)$('info').textContent='Reconnecting…';setTimeout(connect,3000)};
  ws.onmessage=e=>{const m=JSON.parse(e.data);
    if(m.t==='joined'){join={a:'join',mode:'join',name:join.name,code:m.code,token:m.token};sessionStorage.setItem('ls',JSON.stringify(join))}
    else if(m.t==='error'){join=null;sessionStorage.removeItem('ls');$('info').textContent=m.msg;$('lobby').hidden=false;$('game').hidden=true}
    else if(!L)render(m)};
}
function render(m){
  const me=m.you;
  $('lobby').hidden=true;$('game').hidden=false;document.body.classList.add('playing');
  $('info').textContent=L?`You against ${m.players.length-1} computer player(s)`:`Room ${join.code}`+(m.started?'':`: waiting for players (${m.players.length}/${m.size}). Share this code.`);
  for(let i=0;i<4;i++){const p=m.players[i],el=$('p'+i);
    el.toggleAttribute('hidden',!p);$('m'+i).toggleAttribute('hidden',!p);if(!p)continue;
    const look=JSON.stringify(p.look||0);if(el.dataset.look!==look){el.dataset.look=look;el.querySelector('.guy').innerHTML=guy(i,p.look)}
    el.classList.toggle('mine',i===me);
    el.style.transform=`translate(${px(p.pos)+(i%2?16:-16)}px,${py(p.pos)+(i>1?10:-10)}px)`;
    if(el.dataset.at!=p.pos){if(el.dataset.at!==undefined){el.classList.add('walk');setTimeout(()=>el.classList.remove('walk'),1000)}el.dataset.at=p.pos}
    $('m'+i).style.transform=`translate(${574+i*4}px,${600-p.pos/51*550}px)`}
  // camera keeps your coin in view
  camAt=m.players[me].pos;cam();
  $('players').innerHTML=m.players.map((p,i)=>`<div class="card${m.started&&m.turn===i?' on':''}" style="--c:${C[i]}"><b>${ICON[i]} ${p.name}${i===me?' (you)':''}</b>${p.pos>50?'Home':p.pos?'Box '+p.pos:'Start'}${p.skips?' ⛔':''}${p.blocked?' 🔒':''}${p.online?'':' (offline)'}<br>🗝 Keys: ${p.got.slice(-8).join(' ')||'none'}</div>`).join('');
  if(!m.started){$('roll').disabled=true;return}
  const won=m.winner!==null, mine=m.turn===me&&!won, k=m.key;
  const spots=m.players.map(p=>p.pos).join();
  if(lastPos&&spots!==lastPos)tune([392,523,659],.07);lastPos=spots;
  if(m.pending&&m.pending!==lastPend)tune([880,440,880],.12,'square');lastPend=m.pending;
  if(won&&!lastWon)tune([523,659,784,1047,784,1047],.16);if(won&&!lastWon)window.onWin?.(m.winner===me);lastWon=won;
  for(let i=1;i<=50;i++)$('c'+i).classList.toggle('katte',m.tiles.includes(i));
  const next=[1,2,3,4].map(d=>(m.turn+d)%m.players.length).find(i=>!m.players[i].skips)??m.turn;
  $('turn').textContent=won?`🏆 ${m.players[m.winner].name} wins!`:`${m.players[m.turn].name}'s turn, ${m.time}s (next: ${m.players[next].name})`;
  $('key').textContent=k.value||'00';$('key').classList.toggle('glow',!!k.value);
  $('pad').style.visibility=k.value?'':'hidden';if(k.value&&k.value!==lastKey)beep(880);lastKey=k.value;
  $('meta').textContent=`Cycle ${k.cycle}: ${k.ends}s left, ${k.left} keys left, next in ${k.next}s`;
  if(m.roll[0]!==lastRoll){lastRoll=m.roll[0];
    if(m.roll[1]){let n=0;tune([200,320,180,290,220,340],.06,'square');const h=setInterval(()=>{$('die').textContent=FACE[n%6];if(++n>8){clearInterval(h);$('die').textContent=FACE[m.roll[1]-1]}},60)}
    else $('die').textContent=''}
  $('roll').disabled=!mine||!!m.pending;
  let h='';
  if(won)h=`<button onclick="send({a:'rematch'})">Rematch</button>`;
  else if(mine&&m.pending){h=`<b>⚡ ${NAMES[m.pending]}</b>`;
    if(m.pending==='reverse')h+='<button onclick="use(this)">Attack all opponents</button>';
    else m.players.forEach((p,i)=>{if(i===me)return;
      h+=m.pending==='control'?`<button onclick="use(this,${i},1)">Move ${p.name} back</button><button onclick="use(this,${i},0)">Move ${p.name} forward</button>`:`<button onclick="use(this,${i})">${p.name}</button>`})}
  if($('power').dataset.h!==h)$('power').innerHTML=$('power').dataset.h=h;
  $('log').innerHTML=[...m.log].reverse().join('<br>');
}
// play without a server: same rules as server.py, computer takes three seats
let L=null;
const rnd=n=>Math.floor(Math.random()*n), mix=a=>a.sort(()=>Math.random()-.5);
function solo(n){
  const tiles={};mix([...Array(45).keys()]).slice(0,4).forEach((v,i)=>tiles[v+4]=Object.keys(NAMES)[i]);
  L={you:0,started:true,turn:0,pending:null,winner:null,roll:[0,0],tiles,log:['Game on'],t0:Date.now(),end:Date.now()+20000,cycle:-1,wait:0,tried:new Set(),
    players:[$('name').value.replace(/[^\w ]/g,'')||'Player','Bot Blue','Bot Green','Bot Yellow'].slice(0,n+1).map((name,i)=>({name,got:[],look:i?null:look,pos:0,skips:0,blocked:false,online:true}))};
  draw()}
function key(){
  const t=(Date.now()-L.t0)/1000,c=Math.floor(t/100),slot=Math.floor(t%100/5);
  if(c!==L.cycle){L.cycle=c;const n=mix([1,2,3,4,5,6,7,8,9]).filter(x=>x!==L.last).slice(0,4);L.last=n[3];L.keys={};
    mix([...Array(20).keys()]).slice(0,4).sort((a,b)=>a-b).forEach((v,i)=>L.keys[v]=n[i])}
  const id=c*20+slot,live=slot in L.keys&&t%5<3&&L.claimed!==id;
  return{id,value:live?L.keys[slot]:0,cycle:c+1,ends:100-Math.floor(t%100),next:5-Math.floor(t%5),left:Object.keys(L.keys).filter(k=>k>slot).length+(live?1:0)}}
function next(){L.pending=null;L.wait=0;L.end=Date.now()+20000;
  for(;;){L.turn=(L.turn+1)%L.players.length;const p=L.players[L.turn];if(!p.skips)return;p.skips--;L.log.push(p.name+' misses a turn')}}
function roll(){const p=L.players[L.turn],n=1+rnd(6);L.roll=[L.roll[0]+1,n];p.pos=Math.min(51,p.pos+n);L.log.push(`${p.name} rolled ${n}`);
  if(p.pos===51){L.winner=L.turn;return}
  const k=L.tiles[p.pos];
  if(k&&p.blocked)p.blocked=false;else if(k){L.pending=k;L.wait=0;L.end=Date.now()+20000;L.log.push(`${p.name} landed on ${NAMES[k]}`);return}
  next()}
function power(t,back){const me=L.players[L.turn],p=L.players[t],k=L.pending,n=1+rnd(6);
  if(k==='reverse'){L.players.forEach(q=>{if(q!==me)q.pos=Math.max(0,q.pos-n)});L.log.push(`${me.name}: others go back ${n}`)}
  else{if(!p||p===me)return;
    if(k==='skip')p.skips=1;else if(k==='block')p.blocked=true;else p.pos=back?Math.max(0,p.pos-n):Math.min(50,p.pos+n);
    L.log.push(`${me.name} used ${NAMES[k]} on ${p.name}${k==='control'?` (${n} ${back?'back':'forward'})`:''}`)}
  next()}
function claim(i,n){const k=key(),tag=k.id+':'+i;if(!k.value||L.tried.has(tag))return;L.tried.add(tag);
  if(n===k.value){L.claimed=k.id;const p=L.players[i];p.pos=Math.min(50,p.pos+2);p.got.push(n);L.log.push(`${p.name} grabbed key ${n}: +2`)}}
function act(m){
  if(m.a==='rematch')return solo(L.players.length-1);
  if(L.winner===null){if(m.a==='key')claim(0,m.n);else if(L.turn===0){if(m.a==='roll'&&!L.pending)roll();else if(m.a==='power'&&L.pending)power(m.target,m.back)}}
  draw()}
function draw(){render({...L,log:L.log.slice(-5),tiles:Object.keys(L.tiles).map(Number),key:key(),time:Math.max(0,Math.ceil((L.end-Date.now())/1000))})}
setInterval(()=>{if(!L)return;
  if(L.winner===null){
    const k=key(),g=L;
    if(k.value&&L.seen!==k.id){L.seen=k.id;if(Math.random()<.5)setTimeout(()=>{if(L===g&&L.winner===null){claim(1+rnd(L.players.length-1),key().value);draw()}},2200)}
    if(L.turn&&++L.wait>=3){if(L.pending){const o=[...L.players.keys()].filter(i=>i!==L.turn);power(o[rnd(o.length)],true)}else roll()}
    else if(Date.now()>=L.end){L.pending?next():roll()}}
  draw()},500);
connect();
const forget=()=>{sessionStorage.removeItem('ls');sessionStorage.removeItem('guest')};
async function logout(){await fetch('/api/logout',{method:'POST'});forget();location.href='/login'}
fetch('/api/me').then(r=>r.json()).then(d=>{
  const who=$('who');if(d.look){look=[...d.look,0,0,0].slice(0,7);profile()}
  if(d.name){$('name').value=d.name;$('name').readOnly=true;who.innerHTML='Signed in. <button class="mini" onclick="logout()">Log out</button>'}
  else if(!d.accounts||sessionStorage.getItem('guest')){who.innerHTML='<a href="/login" style="color:#ffd45a">Sign in to play online</a>';if(d.accounts)document.querySelectorAll('.online').forEach(e=>e.style.display='none')}
  else location.replace('/login');
}).catch(()=>{});
const save=(k,v)=>{try{localStorage.setItem(k,v)}catch{}}, load=k=>{try{return localStorage.getItem(k)}catch{}};
let music=load('music')!=='0',beat=0;muted=load('sfx')==='0';
const TUNE=[262,330,392,330,294,349,440,349,330,392,494,392,294,370,440,370];
setInterval(()=>{if(!music||!audio||$('game').hidden||document.hidden)return;
  const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;o.frequency.value=TUNE[beat++%16];
  g.gain.setValueAtTime(.035,t);g.gain.exponentialRampToValueAtTime(.001,t+.38);o.connect(g).connect(audio.destination);o.start(t);o.stop(t+.4)},400);
function toggle(text,on,flip){const b=document.createElement('button');b.className='mini';const show=()=>b.textContent=text+(on()?' on':' off');
  b.onclick=()=>{flip();show()};show();return b}
const bar=document.createElement('div');bar.style.cssText='display:flex;gap:8px;justify-content:flex-end';
bar.append(toggle('🎵 Music',()=>music,()=>{music=!music;save('music',+music)}),toggle('🔊 Sounds',()=>!muted,()=>{muted=!muted;save('sfx',+!muted)}));
$('game').prepend(bar);
// player profile
let owned=[],look=[0,0,0,0,0,0,0];const locked=(i,k)=>k>0&&[1,3,4,5,6].includes(i)&&!owned.includes(i+':'+k);try{look=JSON.parse(load('look'))||look}catch{}
look=[...look,0,0,0].slice(0,7);
const OPTS=[['Character',['Boy','Girl']],['Dress',['Red','Blue','Green','Gold','Purple','Pink']],['Skin',['Light','Brown','Tan','Deep']],['Extra',['None','Cap','Crown','Glasses']],['Shoes',['Black','Red','White','Gold']],['Sleeves',['Plain','Gold','White','Black']],['Pants',['Basic','Blue','Black','White']]];
const preview=()=>{$('me').innerHTML=guy(0,look).replace('class="you"','display="none"')};
function profile(){$('opts').innerHTML=OPTS.map(([t,o],i)=>`<label>${t} <select data-i="${i}">${o.map((v,k)=>`<option value="${k}"${look[i]===k?' selected':''}${locked(i,k)?' disabled':''}>${locked(i,k)?'🔒 ':''}${v}</option>`).join('')}</select></label> `).join('');preview()}
$('opts').onchange=e=>{look[e.target.dataset.i]=+e.target.value;save('look',JSON.stringify(look));preview();
  fetch('/api/profile',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({look})}).catch(()=>{})};
profile();
</script>
<script src="/home.js"></script>
