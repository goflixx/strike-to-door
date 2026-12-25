const refit=()=>{if(!document.hidden)for(const ms of[100,600,1500])setTimeout(()=>dispatchEvent(new Event('resize')),ms)};
document.addEventListener('visibilitychange',refit);addEventListener('focus',refit);
// small floating chat keyboard in place of the big phone keyboard
if(matchMedia('(pointer:coarse)').matches){
  const t=$('ctext'),kb=el('div');kb.id='kb';kb.hidden=true;$('prof').append(kb);t.inputMode='none';
  const show=on=>{kb.hidden=!on;$('prof').classList.toggle('kb',on)};
  const press=k=>{
    if(k==='⌫')t.value=Array.from(t.value).slice(0,-1).join('');
    else if(k==='Send')$('csend').click();
    else if(k==='✕')t.blur();
    else if(k==='Phone ⌨'){t.blur();t.inputMode='text';t.focus()}
    else if(t.value.length<t.maxLength)t.value+=k==='Space'?' ':k};
  // shows the typed text above the keys, so the keyboard never hides it
  const view=el('p');view.id='kbv';kb.append(view);
  setInterval(()=>{const text=t.value||'Write a message';if(!kb.hidden&&view.textContent!==text){view.textContent=text;view.scrollTop=view.scrollHeight}},100);
  for(const keys of[...'1234567890 qwertyuiop asdfghjkl zxcvbnm,.?'.split(' ').map(s=>[...s]),['Phone ⌨','Space','⌫','Send','✕']]){
    const row=el('div');
    for(const k of keys){const b=el('button',k);b.type='button';b.onpointerdown=e=>{e.preventDefault();press(k)};row.append(b)}
    kb.append(row)}
  t.addEventListener('focus',()=>{if(t.inputMode==='none'){show(true);setTimeout(()=>t.scrollIntoView({block:'nearest'}),50)}});
  t.addEventListener('blur',()=>{show(false);t.inputMode='none'});
}

// some phones change the screen size without telling the page: check and redraw
let lastSize=innerWidth+'x'+innerHeight;
setInterval(()=>{const size=innerWidth+'x'+innerHeight;if(size!==lastSize){lastSize=size;dispatchEvent(new Event('resize'))}},300);

// ask before leaving a game (own box, because confirm() would show the site address)
document.body.insertAdjacentHTML('beforeend','<dialog id="sure"><p>Are you sure you want to leave the game?</p><form method="dialog"><button value="no">No</button><button value="yes">Yes</button></form></dialog>');
$('home').onclick=()=>{$('sure').returnValue='';$('sure').showModal()};
$('sure').onclose=()=>{if($('sure').returnValue==='yes')quit()};
