/* Barra fixa de reservas (celular): o botão Menu abre o menu do próprio site. */
(function () {
  var dock = document.getElementById('mdock');
  var btn = document.getElementById('mdock-menu');
  if (!dock || !btn) return;
  // pacotes têm a própria barra de preço: não duplica
  if (document.getElementById('lp-sticky')) document.body.classList.add('no-mdock');
  var site = document.querySelector('.menu-btn');
  var full = document.querySelector('.fullnav');
  if (!site || !full) { dock.hidden = true; return; }
  btn.addEventListener('click', function () { site.click(); });
  var sync = function () { btn.setAttribute('aria-expanded', full.classList.contains('open') ? 'true' : 'false'); };
  if ('MutationObserver' in window) new MutationObserver(sync).observe(full, { attributes: true, attributeFilter: ['class'] });
  sync();
})();
