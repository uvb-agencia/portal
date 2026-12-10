/* UVB · Portal do Cliente — shared code (login, effects, helpers) */
(function(){
const C=window.UVB_CONFIG||{};
const sb=window.supabase.createClient(C.url,C.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storageKey:'uvb-portal-auth'}});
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
function sealScroll(){if(reduce)return;if(sealScroll.on){requestAnimationFrame(()=>sealScroll.go&&sealScroll.go());return}sealScroll.on=1;const go=()=>{const h=document.documentElement.scrollHeight-innerHeight;document.querySelectorAll('.sealring').forEach(el=>el.style.transform='rotate('+((scrollY/Math.max(1,h))*90)+'deg)')};sealScroll.go=go;addEventListener('scroll',()=>requestAnimationFrame(go),{passive:true});go()}

/* ── login ──
   client: e-mail + personal access code (generated in the admin panel)
   admin:  e-mail + own password (or, as a backup, a sign-in link sent to the company e-mail) */
const isClientCode=c=>/^\s*(uvb[\s-]*)?([ACDEFGHJKMNPQRTUVWXY34679][\s-]*){6,10}\s*$/i.test(c);
const normCode=c=>{c=String(c||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(c.startsWith('UVB'))c=c.slice(3);return 'UVB-'+(c.length===10?c.slice(0,5)+'-'+c.slice(5):c)};
function loginView(mount,opts){
  opts=opts||{};const admin=opts.mode==='admin';
  mount.innerHTML='<div class="login"><div class="l"><img class="logo" src="media/uvb-logo-foil.svg" width="300" height="174" alt="UVB · Unique Vibrational Blueprint · Agência Criativa"><img class="wax" id="lwax" src="media/wax.webp" width="120" height="120" alt=""></div><div class="r"><form id="lf" novalidate class="reveal"><h1><span class="rv"><span>'+(opts.title||'O seu <em>arquivo</em> privado')+'</span></span></h1><p class="lead">'+(opts.lead||'Os vídeos que criámos para si, guardados num só lugar. Entre com o seu e-mail e o código de acesso que a UVB lhe enviou.')+'</p>'+
  '<div class="field"><label for="em">E-mail</label><input class="input" id="em" name="email" type="email" inputmode="email" autocomplete="username" autocapitalize="none" spellcheck="false" required placeholder="o.seu@email.com"'+(admin?' value="'+ADMIN_EMAIL+'"':'')+'></div>'+
  '<div class="field"><label for="cd">'+(admin?'Palavra-passe':'Código de acesso')+'</label><div style="position:relative"><input class="input" id="cd" name="password" type="password" autocomplete="current-password" autocorrect="off" autocapitalize="'+(admin?'none':'characters')+'" spellcheck="false" required placeholder="'+(admin?'A sua palavra-passe':'UVB-XXXXX-XXXXX')+'" style="padding-right:96px'+(admin?'':';letter-spacing:.12em')+'"><button type="button" id="eye" class="linkbtn" style="position:absolute;right:12px;top:50%;transform:translateY(-50%);text-decoration:none;font-size:13px">Mostrar</button></div></div>'+
  '<button class="btn" id="b1" type="submit">Entrar</button>'+
  (admin?'<button class="linkbtn" type="button" id="ml" style="margin-top:8px">Prefiro receber um link no e-mail</button>':'<p class="small muted" style="margin:14px 0 0">Não tem o código? Peça-o à UVB pelo <a href="https://wa.me/'+WA+'" target="_blank" rel="noopener" style="color:var(--bronze)">WhatsApp</a>.</p>')+
  '<p class="msg" id="lm" role="alert" aria-live="polite"></p></form></div></div>';
  reveal(mount);
  if(!reduce){try{$('lwax').animate([{transform:'scale(1.3) rotate(-14deg)',opacity:0},{transform:'scale(1) rotate(-6deg)',opacity:1}],{duration:1400,delay:500,easing:'cubic-bezier(.16,1,.3,1)',fill:'both'})}catch(_){}}
  const lm=$('lm');const say=(t,ok)=>{lm.textContent=t;lm.classList.toggle('ok',!!ok)};let busy=false;
  const cd=$('cd');$('eye').addEventListener('click',()=>{const show=cd.type==='password';cd.type=show?'text':'password';$('eye').textContent=show?'Esconder':'Mostrar';cd.focus()});
  const lock=on=>{busy=on;$('b1').disabled=on;$('b1').textContent=on?'A entrar…':'Entrar'};
  $('lf').addEventListener('submit',async e=>{
    e.preventDefault();if(busy)return;
    const email=$('em').value.trim().toLowerCase();const raw=cd.value;
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){say('Escreva um e-mail válido.');$('em').focus();return}
    if(!raw.trim()){say(admin?'Escreva a palavra-passe.':'Escreva o código de acesso, por exemplo UVB-7KQ4M-XA3RT.');cd.focus();return}
    lock(true);say('');
    const tries=isClientCode(raw)?[normCode(raw),raw.trim()]:[raw,raw.trim()];
    let error=null;
    for(const pw of [...new Set(tries)]){
      if(!pw)continue;
      try{const r=await withTimeout(sb.auth.signInWithPassword({email,password:pw}),20000);error=r.error;if(!error)break}
      catch(err){error=err;break}
    }
    if(!error){say('Bem-vindo.',true);opts.onIn&&opts.onIn();return}
    lock(false);
    const m=String(error&&error.message||'');
    say(/timeout|fetch|network|load failed/i.test(m)?'Sem ligação. Verifique a internet e tente de novo.':/rate|many/i.test(m)?'Demasiadas tentativas. Aguarde um minuto e tente de novo.':(admin?'E-mail ou palavra-passe incorrectos.':'E-mail ou código de acesso incorrecto. Confirme a mensagem da UVB.'));
  });
  if(admin)$('ml').addEventListener('click',async()=>{
    const email=$('em').value.trim().toLowerCase();if(!email){say('Escreva o e-mail.');return}
    $('ml').disabled=true;say('');
    try{const {error}=await withTimeout(sb.auth.signInWithOtp({email,options:{shouldCreateUser:false,emailRedirectTo:location.origin+location.pathname}}),20000);if(error)throw error;say('Enviámos um link para '+email+'. Abra-o no mesmo navegador onde está agora (não dentro da app do Gmail).',true)}
    catch(err){say(/rate|seconds|429/i.test(String(err&&err.message))?'Já pedimos links demais esta hora. Use a palavra-passe ou aguarde.':'Não foi possível enviar o link agora.')}
    $('ml').disabled=false;
  });
}
function withTimeout(p,ms){return Promise.race([p,new Promise((_,rej)=>setTimeout(()=>rej(new Error('timeout')),ms))])}
function newCode(){const A='ACDEFGHJKMNPQRTUVWXY34679';const b=new Uint32Array(10);crypto.getRandomValues(b);const s=Array.from(b,x=>A[x%A.length]).join('');return 'UVB-'+s.slice(0,5)+'-'+s.slice(5)}

window.UVB={sb,$,esc,mt,dt,dur,mb,today,wa,I,WA,ADMIN_EMAIL,reduce,toast,effects,reveal,footer,sealScroll,loginView,countUp,newCode,withTimeout};
})();
