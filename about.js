const menuButton = document.querySelector('.pid-menu-toggle');
const navigation = document.querySelector('.pid-navigation nav');
menuButton?.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  navigation?.classList.toggle('is-open', open);
});
navigation?.addEventListener('click', event => {
  if (event.target.closest('a')) {
    menuButton?.setAttribute('aria-expanded', 'false');
    navigation.classList.remove('is-open');
  }
});
document.querySelectorAll('.about-person-photo img').forEach(image => {
  image.addEventListener('error', () => { image.hidden = true; });
  if (image.complete && !image.naturalWidth) image.hidden = true;
});
const header = document.querySelector('.pid-header');
const backToTop = document.querySelector('.research-back-top');
function updateBackToTop() {
  if (backToTop) backToTop.hidden = scrollY < 240;
}
updateBackToTop();
let previousY = scrollY;
let travel = 0;
let lastDirection = 0;
let scrollQueued = false;
function revealHeader() {
  header.classList.remove('is-scroll-hidden');
  header.inert = false;
  header.removeAttribute('aria-hidden');
}
function updateHeader() {
  updateBackToTop();
  scrollQueued = false;
  const y = scrollY, delta = y - previousY;
  previousY = y;
  if (y < 90 || header.querySelector(':focus-visible') || navigation?.classList.contains('is-open')) {
    travel = 0; revealHeader(); return;
  }
  const direction = Math.sign(delta);
  if (direction !== lastDirection) { travel = 0; lastDirection = direction; }
  travel += Math.abs(delta);
  if (direction > 0 && travel > 28) {
    header.classList.add('is-scroll-hidden'); header.inert = true;
    header.setAttribute('aria-hidden', 'true'); travel = 0;
  } else if (direction < 0 && travel > 14) { revealHeader(); travel = 0; }
}
window.addEventListener('scroll', () => {
  if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(updateHeader); }
}, {passive: true});
document.addEventListener('keydown', event => { if (event.key === 'Tab') revealHeader(); });
header.addEventListener('focusin', revealHeader);

document.querySelectorAll('.research-details').forEach(details => {
  const summary = details.querySelector('summary');
  const panel = details.querySelector('.research-detail-grid');
  summary?.addEventListener('click', event => {
    event.preventDefault();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (details.open) {
      if (reduced) { details.removeAttribute('open'); return; }
      const animation = panel.animate([{height: `${panel.offsetHeight}px`, opacity: 1}, {height: '0px', opacity: .2}], {duration: 240, easing: 'ease-out'});
      animation.onfinish = () => { details.removeAttribute('open'); panel.style.height = ''; panel.style.opacity = ''; };
    } else {
      details.setAttribute('open', '');
      if (reduced) return;
      const height = panel.offsetHeight;
      panel.animate([{height: '0px', opacity: .2}, {height: `${height}px`, opacity: 1}], {duration: 300, easing: 'cubic-bezier(.2,.8,.2,1)'});
    }
  });
  details.addEventListener('toggle', () => {
    if (details.open && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      details.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  });
});
