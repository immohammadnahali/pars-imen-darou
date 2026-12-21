// A mobile browser resizing its address bar must not shift the page during a swipe.
function onHeroResize(callback) {
  let width = innerWidth;
  window.addEventListener('resize', () => {
    if (matchMedia('(pointer:coarse)').matches && innerWidth === width) return;
    width = innerWidth;
    callback();
  }, {passive:true});
}

/* Size only the opening Hero; keep the following sections untouched. */
(() => {
  const hero = document.querySelector('.pid-hero');
  const categories = hero?.nextElementSibling;
  if (!hero || !categories?.classList.contains('pid-categories')) return;
  let frame;
  const update = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const top = hero.getBoundingClientRect().top + window.scrollY;
      const fullCategoryHeight = categories.getBoundingClientRect().height;
      hero.style.setProperty('--hero-category-height', `${Math.ceil(fullCategoryHeight)}px`);
      const categoryHeight = window.innerWidth > 600 ? fullCategoryHeight : 0;
      hero.style.setProperty('--hero-screen-space', `${Math.ceil(window.innerHeight - top - categoryHeight)}px`);
    });
  };
  new ResizeObserver(update).observe(categories);
  onHeroResize(update);
  document.fonts.ready.then(update);
  update();
})();

// Keep the CTA on a shared baseline while headings wrap at different widths.
(() => {
  const hero = document.querySelector('.pid-hero');
  if (!hero) return;
  const copies = [...hero.querySelectorAll('.pid-hero-copy')];
  function alignButtons() {
    hero.style.removeProperty('--hero-copy-height');
    const height = Math.max(...copies.map(copy => copy.offsetHeight));
    hero.style.setProperty('--hero-copy-height', height + 'px');
  }
  const observer = new ResizeObserver(alignButtons);
  copies.forEach(copy => Array.from(copy.children).forEach(el => observer.observe(el)));
  document.fonts.ready.then(alignButtons);
  onHeroResize(alignButtons);
})();
