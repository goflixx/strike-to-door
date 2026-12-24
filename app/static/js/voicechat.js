// Two-player voice call and text chat. Uses the game's own room socket to pass messages.
(() => {
document.head.insertAdjacentHTML('beforeend', `<style>
#vc{position:fixed;right:68px;top:10px;z-index:8;display:flex;gap:8px}
#vc button{padding:10px 14px;min-height:46px}#vc .on{background:#3d9408;color:#fff}#vc .new{background:#e0343f;color:#fff}
#vcBox{position:fixed;right:12px;top:66px;z-index:8;width:min(280px,70vw);padding:10px;border-radius:18px;border:3px solid #8a5a1c;background:#fff3d0;color:#5a2a08;font-size:14px}
#vcLog{height:min(120px,28vh);overflow:auto;user-select:text;overflow-wrap:anywhere}#vcBox div.row{display:flex;gap:6px;margin-top:8px;flex-wrap:wrap}
#vcBox button{padding:6px 10px}#vcText{flex:1;width:0;padding:6px 10px;text-transform:none;user-select:text}
#vcPop{position:fixed;left:50%;top:64px;translate:-50%;z-index:8;max-width:70vw;padding:8px 16px;border-radius:20px;background:#fff;color:#222;pointer-events:none}
</style>`);
document.body.insertAdjacentHTML('beforeend', `<div id="vc" hidden><button id="vcMic">🎤 Talk</button><button id="vcMsg">💬 Message</button></div>
<div id="vcBox" hidden><div id="vcLog" role="log"></div><div class="row" id="vcQuick"><button>Wait!</button><button>Jump now</button><button>Come here</button><button>Nice!</button></div>
<div class="row"><input id="vcText" maxlength="120" placeholder="Type a message" aria-label="Message"><button id="vcSend">Send</button></div></div>
<div id="vcPop" role="status" hidden></div><audio id="vcAudio" autoplay></audio>`);
const el = id => document.getElementById(id);
let sock, pc, mic, making = false, ignore = false, timer, busy = false, queue = Promise.resolve();
const out = m => { if (sock && sock.readyState === 1) sock.send(JSON.stringify(m)); };
const pop = text => { const p = el('vcPop'); p.textContent = text; p.hidden = false; clearTimeout(timer); timer = setTimeout(() => p.hidden = true, 3500); };
const label = () => { el('vcMic').textContent = mic ? '🎤 Mic on' : '🎤 Talk'; el('vcMic').classList.toggle('on', !!mic); };

function drop() { if (pc) pc.close(); pc = null; making = ignore = false; el('vcAudio').srcObject = null; }
function hangUp() { drop(); if (mic) mic.getTracks().forEach(t => t.stop()); mic = null; label(); el('vcLog').replaceChildren(); el('vcBox').hidden = true; }

function peer() {
  if (pc) return pc;
  const p = pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] });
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
  const line = document.createElement('p'); line.textContent = who + ': ' + text; line.style.margin = '2px 0';
  el('vcLog').append(line); el('vcLog').scrollTop = 1e6;
}
function say(text) { text = text.trim(); if (!text) return; if (gone) return pop('Your friend is not connected'); out({ t: 'say', text }); add('You', text); }

function receive(e) {
  if (e.target !== sock) return;
  const m = JSON.parse(e.data);
  if (m.t === 'rtc') queue = queue.then(() => signal(m)).catch(err => console.warn(err));
  else if (m.t === 'say') { const text = String(m.text).slice(0, 120); add('Friend', text); if (el('vcBox').hidden) { pop('Friend: ' + text); el('vcMsg').classList.add('new'); } }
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
el('vcMsg').onclick = () => { el('vcBox').hidden = !el('vcBox').hidden; el('vcMsg').classList.remove('new'); };
el('vcSend').onclick = () => { say(el('vcText').value); el('vcText').value = ''; };
el('vcQuick').onclick = e => { if (e.target.tagName === 'BUTTON') { say(e.target.textContent); e.target.blur(); } };
// keep typing from moving the character
el('vcText').onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') el('vcSend').click(); };
el('vcText').onfocus = () => { keys.l = keys.r = 0; };
// space is the jump key, so buttons must not keep keyboard focus after a mouse click
el('vc').onpointerup = e => e.target.blur();

setInterval(() => {
  const online = !!room && !solo;
  if (!online && (mic || pc || el('vcLog').childElementCount)) hangUp();
  el('vc').hidden = !online || !playing;
  if (el('vc').hidden) el('vcBox').hidden = true;
}, 300);
})();
