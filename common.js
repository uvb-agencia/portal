/* UVB · Portal do Cliente — shared code (login, effects, helpers) */
(function(){
const C=window.UVB_CONFIG||{};
const sb=window.supabase.createClient(C.url,C.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false,storageKey:'uvb-portal-auth'}});
const WA='258874848438',ADMIN_EMAIL='uniquevibrationalblueprint@gmail.com';
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mt=n=>String(Math.round(+n||0)).replace(/\B(?=(\d{3})+(?!\d))/g,'.')+' MT';
const MESES=['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
const dt=s=>{if(!s)return '';const [y,m,d]=String(s).slice(0,10).split('-').map(Number);return d+' '+MESES[m-1]+' '+y};
const dur=s=>{s=Math.round(+s||0);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const mb=b=>b?(b/1048576).toFixed(1).replace('.',',')+' MB':'';
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const wa=(t,num)=>'https://wa.me/'+(num||WA)+'?text='+encodeURIComponent(t);
const I={
  play:'<svg class="i" viewBox="0 0 24 24" fill="#FFEEB0"><path d="M8 5.5v13l11-6.5z"/></svg>',
  pause:'<svg class="i" viewBox="0 0 24 24" fill="#FFEEB0"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>',
  on:'<svg class="i" viewBox="0 0 24 24" fill="none" stroke="#FFEEB0" stroke-width="1.6"><path d="M4 9.5h4l5-4v13l-5-4H4zM16.5 9a4 4 0 0 1 0 6M19 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
  off:'<svg class="i" viewBox="0 0 24 24" fill="none" stroke="#FFEEB0" stroke-width="1.6"><path d="M4 9.5h4l5-4v13l-5-4H4zM17 9.5l5 5M22 9.5l-5 5"/></svg>',
  dl:'<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 4v11m-5-5 5 5 5-5M5 20h14"/></svg>',
  lock:'<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  wa:'<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/></svg>',
  pen:'<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
  check:'<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  fs:'<svg class="i" viewBox="0 0 24 24" fill="none" stroke="#FFEEB0" stroke-width="1.6"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
  x:'<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M6 6l12 12M18 6L6 18"/></svg>'
};
let toastT=null;
function toast(t){let el=$('toast');if(!el){el=document.createElement('div');el.id='toast';el.setAttribute('role','status');document.body.appendChild(el)}el.textContent=t;el.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>el.classList.remove('on'),3800)}

/* ── effects: cursor light, gold burst where you tap, reveals ── */
function effects(){
  if(!$('fx')){const f=document.createElement('div');f.id='fx';f.setAttribute('aria-hidden','true');document.body.appendChild(f);const g=document.createElement('div');g.id='glow';g.setAttribute('aria-hidden','true');document.body.appendChild(g)}
  if(reduce)return;
  const fx=$('fx'),glow=$('glow');
  if(matchMedia('(pointer:fine)').matches){
    let gx=innerWidth/2,gy=innerHeight/2,tx=gx,ty=gy,run=false;
    const loop=()=>{gx+=(tx-gx)*.12;gy+=(ty-gy)*.12;glow.style.transform='translate('+gx+'px,'+gy+'px)';if(Math.abs(tx-gx)+Math.abs(ty-gy)>.5)requestAnimationFrame(loop);else run=false};
    addEventListener('pointermove',e=>{tx=e.clientX;ty=e.clientY;glow.style.opacity='1';if(!run){run=true;requestAnimationFrame(loop)}},{passive:true});
    document.addEventListener('mouseleave',()=>glow.style.opacity='0');
  }else{
    /* phones: the gold light follows the finger while it scrolls or touches, then fades */
    let hideT=null,lastY=null;
    const at=(x,y)=>{glow.style.transform='translate('+x+'px,'+y+'px)';glow.style.opacity='1';clearTimeout(hideT)};
    const fade=()=>{clearTimeout(hideT);hideT=setTimeout(()=>glow.style.opacity='0',450)};
    addEventListener('touchstart',e=>{const t=e.touches[0];if(t){lastY=t.clientY;at(t.clientX,t.clientY)}},{passive:true});
    addEventListener('touchmove',e=>{const t=e.touches[0];if(t){lastY=t.clientY;at(t.clientX,t.clientY)}},{passive:true});
    addEventListener('touchend',fade,{passive:true});addEventListener('touchcancel',fade,{passive:true});
    addEventListener('scroll',()=>{if(glow.style.opacity!=='1'){glow.style.transform='translate('+(innerWidth/2)+'px,'+(lastY==null?innerHeight*.6:lastY)+'px)';glow.style.opacity='1'}fade()},{passive:true});
  }
  let s='';for(let k=0;k<7;k++){const a=(-34+k*68/6)*Math.PI/180;s+='<line x1="60" y1="104" x2="'+(60+Math.sin(a)*58).toFixed(1)+'" y2="'+(104-Math.cos(a)*92).toFixed(1)+'" stroke="url(#rg)" stroke-width="'+(k===3?1.6:1.1)+'" stroke-linecap="round"/>'}
  const rays='<svg viewBox="0 0 120 120"><defs><linearGradient id="rg" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#B98F4E"/><stop offset=".45" stop-color="#E9CF8E"/><stop offset="1" stop-color="#C9A45C" stop-opacity="0"/></linearGradient></defs>'+s+'<path d="M60 96l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#C9A45C" stroke="#FFEEB0" stroke-width=".6"/></svg>';
  addEventListener('pointerdown',e=>{while(fx.children.length>5)fx.firstChild.remove();const b=document.createElement('div');b.className='burst';b.style.left=e.clientX+'px';b.style.top=e.clientY+'px';b.innerHTML='<div class="g"></div>'+rays;fx.appendChild(b);setTimeout(()=>b.remove(),1000)},{passive:true});
}
const io=('IntersectionObserver' in window)?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');e.target.querySelectorAll('[data-count]').forEach(countUp);io.unobserve(e.target)}}),{threshold:.15}):null;
function countUp(el){const to=+el.dataset.count;if(reduce||!to)return;const t0=performance.now(),d=1600;const step=t=>{const p=Math.min(1,(t-t0)/d),e=1-Math.pow(1-p,3);el.textContent=String(Math.round(to*e)).replace(/\B(?=(\d{3})+(?!\d))/g,'.');if(p<1)requestAnimationFrame(step)};requestAnimationFrame(step)}
function reveal(root){(root||document).querySelectorAll('.reveal,.vid,.hair').forEach(el=>{if(reduce||!io)el.classList.add('in');else io.observe(el)})}

/* ── footer ── */
function footer(){return '<footer class="band dark foot"><div class="c"><div class="seal2" role="img" aria-label="Selo UVB"><img class="sealring" src="media/seal-ring.svg" width="160" height="160" alt=""><img src="media/seal-core.svg" width="160" height="160" alt=""></div><div><div class="fn">UVB · Agência Criativa</div><div class="small muted">Maputo · Moçambique</div></div></div><div class="ct"><span>WhatsApp <a href="https://wa.me/'+WA+'" target="_blank" rel="noopener">+258 87 484 8438</a></span><span>E-mail <a href="mailto:'+ADMIN_EMAIL+'">'+ADMIN_EMAIL+'</a></span><span>Instagram <a href="https://www.instagram.com/unique_vibrational_blueprint_/" target="_blank" rel="noopener">@unique_vibrational_blueprint_</a></span></div></footer>'}
function sealScroll(){if(reduce)return;const go=()=>{const h=document.documentElement.scrollHeight-innerHeight;document.querySelectorAll('.sealring').forEach(el=>el.style.transform='rotate('+((scrollY/Math.max(1,h))*90)+'deg)')};addEventListener('scroll',()=>requestAnimationFrame(go),{passive:true});go()}

/* ── login: email → 6-digit code ── */
function loginView(mount,opts){
  opts=opts||{};
  mount.innerHTML='<div class="login"><div class="l"><img class="logo" src="media/uvb-logo-foil.svg" width="300" height="174" alt="UVB · Unique Vibrational Blueprint · Agência Criativa"><img class="wax" id="lwax" src="media/wax.webp" width="120" height="120" alt=""></div><div class="r"><form id="lf" novalidate class="reveal"><h1><span class="rv"><span>'+(opts.title||'O seu <em>arquivo</em> privado')+'</span></span></h1><p class="lead">'+(opts.lead||'Os vídeos que criámos para si, guardados num só lugar. Entre com o seu e-mail e enviamos-lhe um código.')+'</p>'+
  '<div id="s1"><div class="field"><label for="em">E-mail</label><input class="input" id="em" type="email" inputmode="email" autocomplete="email" required placeholder="o.seu@email.com"></div><button class="btn" id="b1" type="submit">Receber código</button></div>'+
  '<div id="s2" hidden><p class="muted" id="sent" style="margin:0 0 10px"></p><div class="lbl">Código de 6 dígitos</div><div class="otp" id="otp">'+Array.from({length:6},(_,i)=>'<input inputmode="numeric" pattern="[0-9]*" maxlength="1" aria-label="Dígito '+(i+1)+'"'+(i===0?' autocomplete="one-time-code"':' autocomplete="off"')+'>').join('')+'</div><button class="btn" id="b2" type="submit">Entrar</button><div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;margin-top:6px"><button class="linkbtn" type="button" id="chg">Alterar e-mail</button><button class="linkbtn" type="button" id="rs" disabled>Reenviar código</button></div><p class="small muted" style="margin:6px 0 0">Não recebeu? Veja o spam ou confirme com a UVB o e-mail registado.</p></div>'+
  '<p class="msg" id="lm" role="alert"></p></form></div></div>';
  reveal(mount);
  if(!reduce){const w=$('lwax');w.animate([{transform:'scale(1.3) rotate(-14deg)',opacity:0},{transform:'scale(1) rotate(-6deg)',opacity:1}],{duration:1400,delay:500,easing:'cubic-bezier(.16,1,.3,1)',fill:'both'})}
  const boxes=[...mount.querySelectorAll('#otp input')];let email='',rsT=null,busy=false;
  const lm=$('lm');const say=(t,ok)=>{lm.textContent=t;lm.classList.toggle('ok',!!ok)};
  boxes.forEach((b,i)=>{
    b.addEventListener('input',()=>{const v=b.value.replace(/\D/g,'');if(v.length>1){fill(v);return}b.value=v;if(v&&i<5)boxes[i+1].focus();if(code().length===6)verify()});
    b.addEventListener('keydown',e=>{if(e.key==='Backspace'&&!b.value&&i>0){boxes[i-1].focus();boxes[i-1].value=''}});
    b.addEventListener('paste',e=>{const t=(e.clipboardData||window.clipboardData).getData('text');if(t){e.preventDefault();fill(t)}});
  });
  function fill(t){const d=t.replace(/\D/g,'').slice(0,6).split('');boxes.forEach((b,i)=>b.value=d[i]||'');(boxes[Math.min(d.length,5)]).focus();if(d.length===6)verify()}
  const code=()=>boxes.map(b=>b.value).join('');
  function timer(){const rs=$('rs');let n=60;rs.disabled=true;clearInterval(rsT);rs.textContent='Reenviar código (60s)';rsT=setInterval(()=>{n--;if(n<=0){clearInterval(rsT);rs.disabled=false;rs.textContent='Reenviar código'}else rs.textContent='Reenviar código ('+n+'s)'},1000)}
  async function send(){
    const ok=await sb.rpc('can_request_access',{p_email:email}).then(r=>r.error?null:r.data);
    if(ok===null)throw new Error('net');
    if(ok){const {error}=await sb.auth.signInWithOtp({email,options:{shouldCreateUser:true}});if(error)throw error}
  }
  $('lf').addEventListener('submit',async e=>{
    e.preventDefault();if(busy)return;
    if(!$('s1').hidden){
      email=$('em').value.trim().toLowerCase();
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){say('Escreva um e-mail válido.');return}
      busy=true;$('b1').disabled=true;say('');
      try{await send();$('s1').hidden=true;$('s2').hidden=false;$('sent').textContent='Enviámos um código de 6 dígitos para '+email+'.';boxes[0].focus();timer()}
      catch(err){say(/rate|seconds|429/i.test(String(err&&err.message))?'Pediu códigos demasiadas vezes. Aguarde um minuto e tente de novo.':'Não foi possível enviar o código agora. Tente de novo.')}
      busy=false;$('b1').disabled=false;
    }else verify();
  });
  async function verify(){
    const t=code();if(t.length!==6||busy)return;busy=true;$('b2').disabled=true;say('');
    const {error}=await sb.auth.verifyOtp({email,token:t,type:'email'});
    busy=false;$('b2').disabled=false;
    if(error){say('Código inválido ou expirado. Confirme os 6 dígitos ou peça um novo.');boxes.forEach(b=>b.value='');boxes[0].focus();return}
    say('Bem-vindo.',true);opts.onIn&&opts.onIn();
  }
  $('chg').addEventListener('click',()=>{$('s2').hidden=true;$('s1').hidden=false;say('');$('em').focus()});
  $('rs').addEventListener('click',async()=>{try{await send();say('Enviámos um novo código.',true);timer()}catch(_){say('Não foi possível reenviar agora.')}});
}

window.UVB={sb,$,esc,mt,dt,dur,mb,today,wa,I,WA,ADMIN_EMAIL,reduce,toast,effects,reveal,footer,sealScroll,loginView,countUp};
})();
