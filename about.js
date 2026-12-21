const menuButton = document.querySelector('.pid-menu-toggle');
const navigation = document.querySelector('.pid-navigation nav');
menuButton?.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  navigation?.classList.toggle('is-open', open);
});
navigation?.addEventListener('click', event => {
  if (!event.defaultPrevented && event.target.closest('a')) {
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
backToTop?.addEventListener('click', event => {
  event.preventDefault();
  window.scrollTo({top:0, behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
});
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
  if (y < 90 || header.querySelector(':focus-visible, .pid-mega-trigger[aria-expanded=true], .pid-about-nav details[open]') || navigation?.classList.contains('is-open')) {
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
  if (CSS.supports('selector(details::details-content)') && CSS.supports('interpolate-size: allow-keywords')) return;
  const summary = details.querySelector('summary');
  let animation;
  let expanding = details.open;
  let finishTimer;
  summary.addEventListener('click', event => {
    event.preventDefault();
    expanding = !expanding;
    const startHeight = details.getBoundingClientRect().height;
    animation?.cancel();
    clearTimeout(finishTimer);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      details.open = expanding;
      details.style.height = '';
      return;
    }
    details.style.height = '';
    details.open = true;
    const endHeight = expanding ? details.getBoundingClientRect().height : summary.getBoundingClientRect().height;
    details.style.overflow = 'hidden';
    animation = details.animate(
      { height: [startHeight + 'px', endHeight + 'px'] },
      { duration: 460, easing: 'cubic-bezier(.22,1,.36,1)' }
    );
    const finish = () => {
      details.open = expanding;
      details.style.height = '';
      details.style.overflow = '';
      animation = null;
    };
    animation.onfinish = finish;
    finishTimer = setTimeout(finish, 480);
  });
});
