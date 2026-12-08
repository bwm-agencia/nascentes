// Topbar solid state
// Availability bar
// ---------- Calendário de disponibilidade ----------
(function(){
  const LANG=((document.documentElement.lang||'pt').slice(0,2));
  const T={
    pt:{MES:['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'],MES3:['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'],SEM:['D','S','T','Q','Q','S','S'],SEM3:['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'],
      in:'Data de Entrada',out:'Data de Saída',pickIn:'Escolha a data de entrada',pickOut:'Agora, a data de saída',night:'noite',nights:'noites',to:'a',entry:'Entrada',
      needIn:'Escolha a data de entrada para continuar.',needOut:'Escolha a data de saída para continuar.',
      wa:(a,b,n,u)=>`Olá! Gostaria de verificar a disponibilidade para:\n\n• Check-in: ${a}\n• Check-out: ${b}\n• ${n} ${u}\n\nPodem me ajudar?`},
    en:{MES:['January','February','March','April','May','June','July','August','September','October','November','December'],MES3:['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],SEM:['S','M','T','W','T','F','S'],SEM3:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],
      in:'Check-in Date',out:'Check-out Date',pickIn:'Choose the check-in date',pickOut:'Now, the check-out date',night:'night',nights:'nights',to:'to',entry:'Check-in',
      needIn:'Choose the check-in date to continue.',needOut:'Choose the check-out date to continue.',
      wa:(a,b,n,u)=>`Hello! I would like to check availability for:\n\n• Check-in: ${a}\n• Check-out: ${b}\n• ${n} ${u}\n\nCan you help me?`},
    es:{MES:['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'],MES3:['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'],SEM:['D','L','M','X','J','V','S'],SEM3:['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'],
      in:'Fecha de entrada',out:'Fecha de salida',pickIn:'Elige la fecha de entrada',pickOut:'Ahora, la fecha de salida',night:'noche',nights:'noches',to:'al',entry:'Entrada',
      needIn:'Elige la fecha de entrada para continuar.',needOut:'Elige la fecha de salida para continuar.',
      wa:(a,b,n,u)=>`¡Hola! Me gustaría verificar la disponibilidad para:\n\n• Check-in: ${a}\n• Check-out: ${b}\n• ${n} ${u}\n\n¿Pueden ayudarme?`}
  };
  const X=T[LANG]||T.pt;
  const {MES,MES3,SEM,SEM3}=X;
  const pop=document.getElementById('cal-pop'), months=document.getElementById('cal-months');
  const fIn=document.getElementById('checkin-field'), fOut=document.getElementById('checkout-field');
  const hint=document.getElementById('cal-hint'), sum=document.getElementById('cal-summary'), msg=document.getElementById('avail-msg');
  const today=new Date(); today.setHours(0,0,0,0);
  let ci=null, co=null, view=new Date(today.getFullYear(), today.getMonth(), 1), picking='in';
  const same=(a,b)=>a&&b&&a.getTime()===b.getTime();
  const nights=()=>ci&&co?Math.round((co-ci)/864e5):0;
  const longF=d=>`${SEM3[d.getDay()]}, ${String(d.getDate()).padStart(2,'0')} ${MES3[d.getMonth()]} ${d.getFullYear()}`;
  const brF=d=>LANG==='en'?`${MES3[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`:`${String(d.getDate()).padStart(2,'0')}/${String(d.getMonth()+1).padStart(2,'0')}/${d.getFullYear()}`;
  const nMonths=()=>window.innerWidth>=760?2:1;
  function labels(){
    document.getElementById('checkin-label').textContent=ci?longF(ci):X.in;
    document.getElementById('checkout-label').textContent=co?longF(co):X.out;
    fIn.classList.toggle('filled',!!ci); fOut.classList.toggle('filled',!!co);
    fIn.classList.toggle('active',!pop.hidden&&picking==='in'); fOut.classList.toggle('active',!pop.hidden&&picking==='out');
    hint.textContent=picking==='in'?X.pickIn:X.pickOut;
    sum.textContent=ci&&co?`${nights()} ${nights()>1?X.nights:X.night} · ${brF(ci)} ${X.to} ${brF(co)}`:(ci?`${X.entry} ${brF(ci)}`:'');
  }
  function render(){
    months.innerHTML='';
    for(let k=0;k<nMonths();k++){
      const first=new Date(view.getFullYear(), view.getMonth()+k, 1);
      const m=document.createElement('div'); m.className='cal-month';
      let h=`<p class="cal-title">${MES[first.getMonth()]} ${first.getFullYear()}</p><div class="cal-grid">`+SEM.map(s=>`<span class="cal-dow">${s}</span>`).join('');
      for(let i=0;i<first.getDay();i++) h+='<span></span>';
      const dim=new Date(first.getFullYear(), first.getMonth()+1, 0).getDate();
      for(let d=1; d<=dim; d++){
        const dt=new Date(first.getFullYear(), first.getMonth(), d);
        let cls='cal-day', dis=dt<today || (picking==='out'&&ci&&dt<=ci);
        if(same(dt,today)) cls+=' today';
        if(same(dt,ci)) cls+=' start';
        if(same(dt,co)) cls+=' end';
        if(ci&&co&&dt>ci&&dt<co) cls+=' range';
        h+=`<button type="button" class="${cls}" data-t="${dt.getTime()}" ${dis?'disabled':''} aria-label="${longF(dt)}">${d}</button>`;
      }
      m.innerHTML=h+'</div>'; months.appendChild(m);
    }
    const prevDisabled=view.getFullYear()===today.getFullYear()&&view.getMonth()===today.getMonth();
    document.getElementById('cal-prev').disabled=prevDisabled;
    labels();
  }
  function open(which){
    picking=which==='out'&&ci?'out':'in';
    const base=picking==='out'&&ci?ci:(ci||today);
    view=new Date(base.getFullYear(), base.getMonth(), 1);
    pop.hidden=false; fIn.setAttribute('aria-expanded','true'); fOut.setAttribute('aria-expanded','true');
    msg.hidden=true; render();
    if(window.innerWidth<760) pop.scrollIntoView({behavior:'smooth',block:'nearest'});
  }
  function close(){ pop.hidden=true; fIn.setAttribute('aria-expanded','false'); fOut.setAttribute('aria-expanded','false'); labels(); }
  fIn.addEventListener('click',e=>{ e.stopPropagation(); open('in'); });
  fOut.addEventListener('click',e=>{ e.stopPropagation(); open('out'); });
  months.addEventListener('click',e=>{
    const b=e.target.closest('.cal-day'); if(!b||b.disabled) return; e.stopPropagation();
    const dt=new Date(+b.dataset.t);
    if(picking==='in'){ ci=dt; if(co&&co<=ci) co=null; picking='out'; render(); }
    else { co=dt; render(); setTimeout(close,250); }
  });
  document.getElementById('cal-prev').addEventListener('click',e=>{ e.stopPropagation(); view=new Date(view.getFullYear(), view.getMonth()-1, 1); render(); });
  document.getElementById('cal-next').addEventListener('click',e=>{ e.stopPropagation(); view=new Date(view.getFullYear(), view.getMonth()+1, 1); render(); });
  document.getElementById('cal-clear').addEventListener('click',e=>{ e.stopPropagation(); ci=co=null; picking='in'; render(); });
  document.getElementById('cal-ok').addEventListener('click',e=>{ e.stopPropagation(); close(); });
  pop.addEventListener('click',e=>e.stopPropagation());
  document.addEventListener('click',()=>{ if(!pop.hidden) close(); });
  document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&!pop.hidden) close(); });
  window.addEventListener('resize',()=>{ if(!pop.hidden) render(); });
  document.getElementById('avail-submit').addEventListener('click',e=>{
    e.stopPropagation();
    if(!ci||!co){ msg.textContent=!ci?X.needIn:X.needOut; msg.hidden=false; open(!ci?'in':'out'); return; }
    const n=nights();
    const text=X.wa(longF(ci),longF(co),n,n>1?X.nights:X.night);
    // Medição: este botão abre o WhatsApp por script (não é um link), então avisa o GTM e o Pixel aqui
    window.dataLayer=window.dataLayer||[];
    window.dataLayer.push({event:'whatsapp_click',page_type:'home',item_name:'',button_location:'disponibilidade',link_text:'Continuar',nights:n});
    if(typeof window.fbq==='function') window.fbq('track','Contact');
    window.open('https://api.whatsapp.com/send?phone=5514991797722&text='+encodeURIComponent(text),'_blank','noopener');
  });
  labels();
})();

const topbar = document.querySelector('.topbar');
const onScroll = () => { topbar.classList.toggle('solid', window.scrollY > 60); };
window.addEventListener('scroll', onScroll); onScroll();

// Full nav toggle
const menuBtn = document.querySelector('.menu-btn');
const fullnav = document.querySelector('.fullnav');
menuBtn.addEventListener('click', () => {
  const open = fullnav.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', open);
});
fullnav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => fullnav.classList.remove('open')));

// Reel arrows
const reel = document.querySelector('.reel');
document.querySelector('.reel-prev').addEventListener('click', () => reel.scrollBy({left: -360, behavior:'smooth'}));
document.querySelector('.reel-next').addEventListener('click', () => reel.scrollBy({left: 360, behavior:'smooth'}));

// Reveal on scroll
const revealEls = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); } });
  }, { threshold: 0.15 });
  revealEls.forEach(el => io.observe(el));
} else { revealEls.forEach(el => el.classList.add('in')); }
