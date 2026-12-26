const refit=()=>{if(!document.hidden)for(const ms of[100,600,1500])setTimeout(()=>dispatchEvent(new Event('resize')),ms)};
document.addEventListener('visibilitychange',refit);addEventListener('focus',refit);
// small chat keyboard in place of the big phone keyboard, for both chats. The phone's own never opens
let useKb=()=>{};
if(matchMedia('(pointer:coarse)').matches){
  const kb=el('div');kb.id='kb';kb.hidden=true;document.body.append(kb);
  let t=null,send=null;
  const fit=()=>{if(!kb.hidden)document.documentElement.style.setProperty('--kb',kb.offsetHeight+'px')};
  const toLast=()=>{if(t){t.scrollLeft=t.scrollWidth;$('clog').scrollTop=$('clog').scrollHeight;$('vcLog')&&($('vcLog').scrollTop=1e6)}};
  const open=(box,button)=>{t=box;send=button;
    ($('prof').open?$('prof'):document.body).append(kb);   // an open dialog only lets its own contents be tapped
    kb.hidden=false;$('prof').classList.add('kb');document.body.classList.add('typing');fit();setTimeout(toLast,60)};
  const shut=()=>{kb.hidden=true;t=null;$('prof').classList.remove('kb');document.body.classList.remove('typing')};
  const press=k=>{if(!t)return;
    if(k==='⌫')t.value=Array.from(t.value).slice(0,-1).join('');
    else if(k==='Send')return send.click();
    else if(k==='✕')return t.blur();
    else if(t.value.length<t.maxLength)t.value+=k==='Space'?' ':k;
    t.scrollLeft=t.scrollWidth};
  for(const keys of[...'1234567890 qwertyuiop asdfghjkl zxcvbnm,.?'.split(' ').map(s=>[...s]),['Space','⌫','Send','✕']]){
    const row=el('div');
    for(const k of keys){const b=el('button',k);b.type='button';b.onpointerdown=e=>{e.preventDefault();press(k)};row.append(b)}
    kb.append(row)}
  useKb=(box,button)=>{box.inputMode='none';
    box.addEventListener('focus',()=>open(box,button));box.addEventListener('blur',shut);
    box.addEventListener('click',()=>{if(!t)open(box,button)})};
  useKb($('ctext'),$('csend'));
  // tapping these must not close the keyboard
  for(const e of[$('csend'),$('emob'),$('emo')])e.addEventListener('pointerdown',v=>v.preventDefault());
  addEventListener('resize',fit);
  setInterval(()=>{if(t&&!t.getClientRects().length)t.blur()},300);   // its box was closed or hidden
}
// some phones change the screen size without telling the page: check and redraw
let lastSize=innerWidth+'x'+innerHeight;
setInterval(()=>{const size=innerWidth+'x'+innerHeight;if(size!==lastSize){lastSize=size;dispatchEvent(new Event('resize'))}},300);

// ask before leaving a game (own box, because confirm() would show the site address)
document.body.insertAdjacentHTML('beforeend','<dialog id="sure"><p>Are you sure you want to leave the game?</p><form method="dialog"><button value="no">No</button><button value="yes">Yes</button></form></dialog>');
$('home').onclick=()=>{$('sure').returnValue='';$('sure').showModal()};
$('sure').onclose=()=>{if($('sure').returnValue==='yes')quit()};
