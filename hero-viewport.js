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
  window.addEventListener('resize', update, {passive:true});
  document.fonts.ready.then(update);
  update();
})();
