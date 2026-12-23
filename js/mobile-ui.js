/* Menu do site no celular (folha que sobe de baixo) e barra fixa de reservas. */
(function () {
  var sheet = document.getElementById('msheet');
  var panel = document.getElementById('msheet-panel');
  var trigger = document.querySelector('.menu-btn');
  if (!sheet || !panel || !trigger) return;
  var root = document.documentElement;

  // pacotes têm a própria barra de preço: não duplica
  if (document.getElementById('lp-sticky')) document.body.classList.add('no-mdock');

  // Natal expirado sai do menu
  sheet.querySelectorAll('[data-fim]').forEach(function (e) {
    if (Date.now() > new Date(e.getAttribute('data-fim')).getTime()) e.remove();
  });

  // página atual destacada (ignora o prefixo de idioma)
  var atual = location.pathname.replace(/^\/(en|es)(?=\/|$)/, '').replace(/\.html$/, '').replace(/\/$/, '') || '/';
  sheet.querySelectorAll('.msheet-tile').forEach(function (a) {
    var h = (a.getAttribute('href') || '').replace(/^\/(en|es)(?=\/|$)/, '').replace(/\/$/, '');
    if (h && (atual === h || (h !== '/' && h !== '/pacotes' && atual.indexOf(h + '/') === 0))) a.setAttribute('aria-current', 'page');
  });

  var aberto = false;
  function abrir() {
    if (aberto) return;
    aberto = true;
    // fecha o menu de tela cheia do topo, se estiver aberto
    var full = document.querySelector('.fullnav.open');
    if (full) { full.classList.remove('open'); var mb = document.querySelector('.menu-btn'); if (mb) mb.setAttribute('aria-expanded', 'false'); }
    sheet.hidden = false;
    root.classList.add('msheet-lock');
    trigger.setAttribute('aria-expanded', 'true');
    requestAnimationFrame(function () { requestAnimationFrame(function () { sheet.classList.add('open'); }); });
    var f = sheet.querySelector('.msheet-close'); if (f) setTimeout(function () { f.focus(); }, 60);
  }
  function fechar() {
    if (!aberto) return;
    aberto = false;
    sheet.classList.remove('open', 'drag');
    panel.style.transform = '';
    root.classList.remove('msheet-lock');
    trigger.setAttribute('aria-expanded', 'false');
    setTimeout(function () { if (!aberto) sheet.hidden = true; }, 380);
    trigger.focus({ preventScroll: true });
  }

  // o hambúrguer do topo abre este menu (e não o antigo de tela cheia)
  document.addEventListener('click', function (e) {
    if (!(e.target.closest && e.target.closest('.menu-btn'))) return;
    e.stopPropagation(); e.preventDefault();
    aberto ? fechar() : abrir();
  }, true);
  sheet.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('[data-close]')) fechar();
    else if (e.target.closest && e.target.closest('a.msheet-tile')) { aberto = false; root.classList.remove('msheet-lock'); }
  });
  document.addEventListener('keydown', function (e) {
    if (!aberto) return;
    if (e.key === 'Escape') { fechar(); return; }
    if (e.key === 'Tab') { // mantém o foco dentro da folha
      var els = panel.querySelectorAll('a[href],button');
      if (!els.length) return;
      var first = els[0], last = els[els.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  // se a tela crescer (girar o aparelho), fecha
  window.addEventListener('resize', function () { if (aberto && window.innerWidth > 1100) fechar(); });

  // arrastar para baixo fecha
  var y0 = null, dy = 0;
  panel.addEventListener('touchstart', function (e) {
    if (panel.scrollTop > 0) { y0 = null; return; }
    y0 = e.touches[0].clientY; dy = 0;
  }, { passive: true });
  panel.addEventListener('touchmove', function (e) {
    if (y0 === null) return;
    dy = e.touches[0].clientY - y0;
    if (dy > 0) { sheet.classList.add('drag'); panel.style.transform = 'translateY(' + dy + 'px)'; }
  }, { passive: true });
  panel.addEventListener('touchend', function () {
    if (y0 === null) return;
    sheet.classList.remove('drag');
    if (dy > 90) fechar(); else panel.style.transform = '';
    y0 = null; dy = 0;
  });
})();

// Desempenho: pausa animações infinitas (zoom do hero, brilhos, pulso do mapa) quando estão fora da tela.
(function(){
  if(!('IntersectionObserver' in window)) return;
  var io=new IntersectionObserver(function(es){es.forEach(function(e){e.target.style.animationPlayState=e.isIntersecting?'running':'paused';});},{rootMargin:'80px'});
  document.querySelectorAll('.hero-photo,.glow-orb,.loc-pin,.scroll-hint .line,.subhero-photo').forEach(function(el){io.observe(el);});
})();
