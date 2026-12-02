// Topbar solid state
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

// Reel arrows (only on pages that have a reel carousel)
const reel = document.querySelector('.reel');
if (reel) {
  const reelPrev = document.querySelector('.reel-prev');
  const reelNext = document.querySelector('.reel-next');
  if (reelPrev) reelPrev.addEventListener('click', () => reel.scrollBy({left: -360, behavior:'smooth'}));
  if (reelNext) reelNext.addEventListener('click', () => reel.scrollBy({left: 360, behavior:'smooth'}));
}

// Reveal on scroll
const revealEls = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); } });
  }, { threshold: 0.15 });
  revealEls.forEach(el => io.observe(el));
} else { revealEls.forEach(el => el.classList.add('in')); }

// Suite details modal
const suiteModalOverlay = document.getElementById('suite-modal-overlay');
const suiteModalImg = document.getElementById('suite-modal-img');
const suiteModalAmenity = document.getElementById('suite-modal-amenity');
const suiteModalName = document.getElementById('suite-modal-name');
const suiteModalSlogan = document.getElementById('suite-modal-slogan');
const suiteModalDesc = document.getElementById('suite-modal-desc');
const suiteModalBook = document.getElementById('suite-modal-book');

document.querySelectorAll('button.btn-details').forEach(btn => {
  btn.addEventListener('click', () => {
    const tile = btn.closest('.suite-tile');
    suiteModalImg.src = tile.dataset.img;
    var _L=(document.documentElement.lang||'pt').slice(0,2);
    suiteModalImg.alt = (_L==='en'?'':_L==='es'?'Suite ':'Suíte ')+ tile.dataset.name + (_L==='en'?' Suite':'');
    suiteModalAmenity.textContent = tile.dataset.amenity;
    suiteModalName.textContent = tile.dataset.name;
    suiteModalSlogan.textContent = tile.dataset.slogan;
    suiteModalDesc.textContent = tile.dataset.desc;
    suiteModalBook.href = 'https://api.whatsapp.com/send?phone=5514991797722&text=' + encodeURIComponent(_L==='en'?'Hello! I would like to book the '+tile.dataset.name+' Suite.':_L==='es'?'¡Hola! Me gustaría reservar la Suite '+tile.dataset.name+'.':'Olá! Gostaria de reservar a Suíte ' + tile.dataset.name + '.');
    suiteModalOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  });
});

function closeSuiteModal() {
  suiteModalOverlay.classList.remove('open');
  document.body.style.overflow = '';
}
document.querySelector('.suite-modal-close').addEventListener('click', closeSuiteModal);
suiteModalOverlay.addEventListener('click', (e) => { if (e.target === suiteModalOverlay) closeSuiteModal(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSuiteModal(); });
