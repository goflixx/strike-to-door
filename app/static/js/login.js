const bg=document.getElementById('bg');
    bg.innerHTML=Array.from({length:36},()=>{const d=8+Math.random()*12,z=2+Math.random()*3;return `<i style="left:${Math.random()*100}%;width:${z}px;height:${z}px;animation-duration:${d}s;animation-delay:-${Math.random()*d}s"></i>`}).join('');
    const password=document.getElementById('password'),toggle=document.getElementById('toggle-password');
    toggle.addEventListener('click',()=>{const showing=password.type==='text';password.type=showing?'password':'text';toggle.textContent=showing?'Show':'Hide';toggle.setAttribute('aria-label',showing?'Show password':'Hide password')});
    const $=id=>document.getElementById(id);let creating=false;
    $('signup-link').onclick=e=>{e.preventDefault();creating=!creating;
      $('mail-field').hidden=!creating;$('mail').required=creating;$('message').textContent='';
      $('login-title').textContent=creating?'Create account':'Welcome back';
      document.querySelector('[for=email]').textContent=creating?'Player name':'Email or player name';
      $('email').placeholder=creating?'3 to 12 letters or numbers':'Enter your email or name';
      password.autocomplete=creating?'new-password':'current-password';
      document.querySelector('.submit').textContent=creating?'Create account':'Enter the game';
      $('ask').textContent=creating?'Have an account?':'No account?';
      $('signup-link').textContent=creating?'Sign in':'Create account'};
    const enterGame=()=>{sessionStorage.removeItem('ls');location.href='/'};
    function welcome(){
      if(!window.speechSynthesis)return enterGame();
      const u=new SpeechSynthesisUtterance('Welcome to TwinTrek');u.lang='en-IN';
      u.onend=u.onerror=enterGame;speechSynthesis.cancel();speechSynthesis.speak(u);setTimeout(enterGame,3500)}
    $('login-form').onsubmit=async e=>{e.preventDefault();const b=document.querySelector('.submit');b.disabled=true;$('message').textContent='Please wait…';
      try{const r=await fetch(creating?'/api/signup':'/api/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:$('email').value,email:$('mail').value,password:password.value,remember:document.querySelector('[name=remember]').checked})});
        const d=await r.json();if(!r.ok)throw Error(d.detail);
        sessionStorage.removeItem('guest');$('message').textContent='Welcome, '+d.name+'!';welcome()}
      catch(err){$('message').textContent=err.message;b.disabled=false}};
    $('guest').onclick=e=>{e.preventDefault();sessionStorage.setItem('guest','1');welcome()};
    $('forgot').onclick=e=>{e.preventDefault();$('login-form').hidden=true;$('reset-form').hidden=false;$('login-title').textContent='Reset password'};
    // forgot password: email, then code, then new password
    let step='mail',sent=0,tick;
    async function post(url,body){$('r-msg').textContent='Please wait…';
      try{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});const d=await r.json().catch(()=>({}));
        $('r-msg').textContent=(r.ok?d.msg:d.detail)||`Server error ${r.status}. Try again.`;return r.ok}catch{$('r-msg').textContent='Network problem. Try again.';return false}}
    const show=name=>{step=name;for(const n of['mail','code','pass'])$('step-'+n).hidden=n!==name};
    const code=()=>$('r-code').value.replace(/\D/g,'');
    // counts down the 5 minutes; resend opens again after 30 seconds
    function clock(){const past=Math.floor((Date.now()-sent)/1000),left=Math.max(0,300-past);
      $('r-time').textContent=left?`Code expires in ${Math.floor(left/60)}:${String(left%60).padStart(2,'0')}`:'Code expired. Tap Resend code.';
      $('resend').disabled=past<30;$('resend').textContent=past<30?`Resend code in ${30-past}s`:'Resend code'}
    async function sendCode(){if(!await post('/api/forgot',{email:$('r-mail').value}))return;
      sent=Date.now();$('r-code').value='';show('code');clearInterval(tick);tick=setInterval(clock,500);clock()}
    $('r-code').oninput=()=>$('r-code').value=code().slice(0,6);
    $('r-code').onpaste=e=>{e.preventDefault();$('r-code').value=e.clipboardData.getData('text').replace(/\D/g,'').slice(0,6)};
    $('resend').onclick=sendCode;
    $('reset-form').onsubmit=async e=>{e.preventDefault();const email=$('r-mail').value;
      const box=$({mail:'r-mail',code:'r-code',pass:'r-pass'}[step]);if(!box.reportValidity())return;
      const b=e.submitter||$('step-'+step).querySelector('button');b.disabled=true;
      if(step==='mail')await sendCode();
      else if(step==='code'){if(await post('/api/check-code',{email,code:code()}))show('pass')}
      else if(await post('/api/reset',{email,code:code(),password:$('r-pass').value})){clearInterval(tick);$('step-pass').hidden=true}
      b.disabled=false};
    fetch('/api/me').then(r=>r.json()).then(d=>d.name&&location.replace('/'));
