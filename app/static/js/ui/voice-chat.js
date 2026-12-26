// Two-player voice call and text chat. Uses the game's own room socket to pass messages.
(() => {
document.head.insertAdjacentHTML('beforeend', `<style>
#vc{position:fixed;right:68px;top:10px;z-index:8;display:flex;gap:8px}
#vc button,#vcBox button{box-shadow:none;cursor:pointer;font:600 14px Outfit,system-ui,sans-serif}
#vc button{position:relative;display:flex;align-items:center;gap:7px;height:46px;padding:0 15px;border-radius:14px;background:#0d1e27d9;color:#fff;border:1px solid #ffffff40}
#vc svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
#vc .on{background:#2f9e44;border-color:#8ef0a0}
#vc .new::after{content:"";position:absolute;right:-3px;top:-3px;width:13px;height:13px;border-radius:50%;background:#ff4757;border:2px solid #fff}
#vcBox{position:fixed;right:12px;top:64px;z-index:8;width:min(290px,72vw);padding:10px;border-radius:18px;background:#0d1e27f2;border:1px solid #ffffff30;color:#fff;font:500 14px Outfit,system-ui,sans-serif;box-shadow:0 10px 30px #0007}
#vcLog{display:flex;flex-direction:column;gap:5px;height:min(130px,30vh);overflow:auto;user-select:text;overflow-wrap:anywhere}
#vcLog p{margin:0;max-width:85%;padding:6px 11px;border-radius:14px 14px 14px 4px;background:#ffffff1f;align-self:flex-start}
#vcLog p.me{align-self:flex-end;border-radius:14px 14px 4px 14px;background:#f2a93b;color:#241300}
#vcBox .row{display:flex;gap:6px;margin-top:8px;flex-wrap:wrap}
#vcQuick button{padding:5px 11px;border-radius:20px;background:#ffffff14;color:#fff;border:1px solid #ffffff38}
#vcText{flex:1;width:0;padding:8px 13px;border-radius:20px;box-shadow:none;background:#fff;color:#111;text-transform:none;user-select:text;font-size:14px}
#vcSend{padding:8px 15px;border-radius:20px;background:#f2a93b;color:#241300}
#vcPop{position:fixed;left:50%;top:calc(64px + env(safe-area-inset-top,0px));translate:-50%;z-index:9;width:max-content;max-width:min(360px,80vw);padding:11px 18px;border-radius:16px;background:#fff;color:#14232c;font:600 15px Outfit,system-ui,sans-serif;box-shadow:0 8px 24px #0006;border-left:5px solid #f2a93b;cursor:pointer;overflow-wrap:anywhere;animation:vcIn .25s}
@keyframes vcIn{from{opacity:0;transform:translateY(-14px)}}
</style>`);
document.body.insertAdjacentHTML('beforeend', `<div id="vc" hidden><button id="vcMic"><svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/></svg><span>Talk</span></button><button id="vcMsg"><svg viewBox="0 0 24 24"><path d="M4 5h16v11H10l-5 4v-4H4z"/></svg><span>Message</span></button></div>
<div id="vcBox" hidden><div id="vcLog" role="log"></div><div class="row" id="vcQuick"><button>Wait!</button><button>Jump now</button><button>Come here</button><button>Nice!</button><button>Jump</button><button>Go left</button><button>Go right</button><button>Follow me</button><button>Help me</button><button>I am ready</button><button>Well done</button><button>Sorry</button></div>
<div class="row"><input id="vcText" maxlength="120" placeholder="Type a message" aria-label="Message"><button id="vcSend">Send</button></div></div>
<div id="vcPop" role="status" hidden></div><audio id="vcAudio" autoplay></audio>`);
const el = id => document.getElementById(id);
let sock, pc, mic, making = false, ignore = false, timer, busy = false, queue = Promise.resolve();
const out = m => { if (sock && sock.readyState === 1) sock.send(JSON.stringify(m)); };
const pop = text => { const p = el('vcPop'); p.textContent = text; p.hidden = false; clearTimeout(timer); timer = setTimeout(() => p.hidden = true, 3000); };
const label = () => { el('vcMic').lastElementChild.textContent = mic ? 'Mic on' : 'Talk'; el('vcMic').classList.toggle('on', !!mic); };

function drop() { if (pc) pc.close(); pc = null; making = ignore = false; el('vcAudio').srcObject = null; }
function hangUp() { drop(); if (mic) mic.getTracks().forEach(t => t.stop()); mic = null; label(); el('vcLog').replaceChildren(); el('vcBox').hidden = true; }

function peer() {
  if (pc) return pc;
  const p = pc = new RTCPeerConnection({ iceServers: ice });
  p.onicecandidate = e => { if (e.candidate) out({ t: 'rtc', ice: e.candidate }); };
  p.onnegotiationneeded = async () => {
    try { making = true; await p.setLocalDescription(); out({ t: 'rtc', sdp: p.localDescription }); }
    catch (e) { console.warn(e); } finally { making = false; }
  };
  p.ontrack = e => { const a = el('vcAudio'); a.srcObject = e.streams[0]; a.play().catch(() => addEventListener('pointerdown', () => a.play(), { once: true })); };
  p.onconnectionstatechange = () => { if (p.connectionState === 'connected') pop('Voice connected'); if (p.connectionState === 'failed') pop('Voice could not connect on this network'); };
  if (mic) mic.getTracks().forEach(t => p.addTrack(t, mic));
  return p;
}

async function signal(m) {
  const p = peer();
  if (m.sdp) {
    // if both sides call at once, player 2 gives way
    ignore = me !== 1 && m.sdp.type === 'offer' && (making || p.signalingState !== 'stable');
    if (ignore) return;
    await p.setRemoteDescription(m.sdp);
    if (m.sdp.type === 'offer') { await p.setLocalDescription(); out({ t: 'rtc', sdp: p.localDescription }); if (!mic) pop('Your friend is talking. Tap Talk to answer'); }
  } else if (m.ice) await p.addIceCandidate(m.ice).catch(e => { if (!ignore) console.warn(e); });
}

function add(who, text) {
  const line = document.createElement('p'); line.textContent = text; line.title = who; if (who === 'You') line.className = 'me';
  el('vcLog').append(line); el('vcLog').scrollTop = 1e6;
}
// quick messages are read aloud in the sender's voice: girl or boy
function speak(text, i) {
  const s = window.speechSynthesis;
  if (!s || S.sound === false || ![...el('vcQuick').children].some(b => b.textContent === text)) return;
  const girl = !!kids[i]?.girl, u = new SpeechSynthesisUtterance(text);
  const voice = s.getVoices().find(v => v.lang.startsWith('en') && (girl ? /female/i : /\bmale/i).test(v.name));
  if (voice) u.voice = voice;
  u.lang = 'en-IN'; u.pitch = girl ? 1.6 : 0.6;
  s.cancel(); s.speak(u);
}

function say(text) { text = text.trim(); if (!text) return; if (gone) return pop('Your friend is not connected'); out({ t: 'say', text }); add('You', text); speak(text, me); }

function receive(e) {
  if (e.target !== sock) return;
  const m = JSON.parse(e.data);
  if (m.t === 'rtc') queue = queue.then(() => signal(m)).catch(err => console.warn(err));
  else if (m.t === 'say') { const text = String(m.text).slice(0, 120); add('Friend', text); speak(text, 1 - me); if (el('vcBox').hidden) { pop('Friend: ' + text); el('vcMsg').classList.add('new'); } }
  else if (m.t === 'away' || m.t === 'left') drop();
  else if (m.t === 'start' || m.t === 'back') { drop(); if (mic) peer(); }
}
const Base = window.WebSocket;
window.WebSocket = class extends Base {
  constructor(...a) { super(...a); if (String(a[0]).endsWith('/adv')) { sock = this; this.addEventListener('message', receive); } }
};

el('vcMic').onclick = async () => {
  if (mic) { mic.getTracks().forEach(t => t.stop()); mic = null; if (pc) pc.getSenders().forEach(s => pc.removeTrack(s)); return label(); }
  if (busy) return;
  if (!navigator.mediaDevices) return pop('The microphone needs an https address');
  busy = true;
  try {
    mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    if (!room || solo) return hangUp();
    const p = peer(); if (!p.getSenders().some(s => s.track)) mic.getTracks().forEach(t => p.addTrack(t, mic));
    label();
  } catch { pop('Allow microphone access to talk'); } finally { busy = false; }
};
const open = show => {
  el('vcBox').hidden = !show;
  if (show) { el('vcPop').hidden = true; el('vcMsg').classList.remove('new'); el('vcLog').scrollTop = 1e6; }
};
el('vcMsg').onclick = () => open(el('vcBox').hidden);
el('vcPop').onclick = () => open(true);
// a tap anywhere outside closes the message window
addEventListener('pointerdown', e => { if (!e.target.closest('#vc, #vcBox, #vcPop, #kb')) { open(false); el('vcText').blur(); } }, true);
el('vcSend').onclick = () => { say(el('vcText').value); el('vcText').value = ''; };
el('vcQuick').onclick = e => { if (e.target.tagName === 'BUTTON') { say(e.target.textContent); e.target.blur(); } };
// keep typing from moving the character
el('vcText').onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') el('vcSend').click(); };
el('vcText').onfocus = () => { keys.l = keys.r = 0; };
// phones type here with the game's own keyboard too
useKb(el('vcText'), el('vcSend'));
for (const id of ['vcSend', 'vcQuick']) el(id).addEventListener('pointerdown', e => e.preventDefault());
// space is the jump key, so buttons must not keep keyboard focus after a mouse click
el('vc').onpointerup = e => e.target.closest('button')?.blur();

setInterval(() => {
  const online = !!room && !solo;
  if (!online && (mic || pc || el('vcLog').childElementCount)) hangUp();
  el('vc').hidden = !online || !playing;
  if (el('vc').hidden) el('vcText').blur();
  if (el('vc').hidden) el('vcBox').hidden = el('vcPop').hidden = true;
}, 300);
})();
