(() => {
  const header = document.querySelector('.pid-header');
  const nav = header.querySelector('.pid-navigation nav');
  const trigger = nav.querySelector('.pid-mega-trigger');
  const panel = nav.querySelector('.pid-mega');
  const mobileToggle = header.querySelector('.pid-menu-toggle');
  nav.id = 'pid-primary-nav';
  mobileToggle.setAttribute('aria-controls', nav.id);
  trigger.setAttribute('role', 'button');
  trigger.setAttribute('aria-controls', panel.id);

  function setExpanded(expanded) {
    panel.hidden = !expanded;
    trigger.setAttribute('aria-expanded', String(expanded));
  }
  const categoryLinks = [...panel.querySelectorAll('.pid-mega-categories a')];
  const groups = [...panel.querySelectorAll('[data-mega-group]')];
  function preview(link) {
    const category = new URL(link.href).searchParams.get('category');
    groups.forEach(group => { group.hidden = group.dataset.megaGroup !== category; });
    categoryLinks.forEach(item => item.classList.toggle('is-preview', item === link));
  }
  categoryLinks.forEach(link => {
    link.addEventListener('pointerenter', () => preview(link));
    link.addEventListener('focus', () => preview(link));
    link.addEventListener('keydown', event => {
      if (event.key !== 'ArrowLeft' || !matchMedia('(min-width:801px)').matches) return;
      event.preventDefault();
      panel.querySelector('[data-mega-group]:not([hidden]) a')?.focus();
    });
  });
  const about = nav.querySelector('.pid-about-nav details');
  document.addEventListener('click', event => {
    if (about && !about.contains(event.target)) about.open = false;
  });
  if (categoryLinks.length) preview(categoryLinks[0]);
  setExpanded(false);

  trigger.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    setExpanded(panel.hidden);
  });
  trigger.addEventListener('keydown', event => {
    if (event.key !== ' ' && event.key !== 'ArrowDown') return;
    event.preventDefault();
    if (event.key === ' ') setExpanded(panel.hidden);
    else {
      setExpanded(true);
      panel.querySelector('a').focus();
    }
  });
  header.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (about?.open) {
      event.stopPropagation();
      about.open = false;
      about.querySelector('summary').focus();
    } else if (!panel.hidden) {
      event.preventDefault();
      event.stopPropagation();
      setExpanded(false);
      trigger.focus();
    } else if (nav.classList.contains('is-open')) {
      event.preventDefault();
      mobileToggle.click();
      mobileToggle.focus();
    }
  });
  mobileToggle.addEventListener('click', () => {
    if (mobileToggle.getAttribute('aria-expanded') === 'false') setExpanded(false);
  });
  panel.addEventListener('click', event => {
    if (event.target.closest('a')) setExpanded(false);
  });
  document.addEventListener('click', event => {
    if (!nav.contains(event.target)) setExpanded(false);
  });
  nav.addEventListener('focusout', event => {
    if (event.relatedTarget && !nav.contains(event.relatedTarget)) setExpanded(false);
  });
  new MutationObserver(() => {
    if (header.inert) setExpanded(false);
  }).observe(header, {attributes:true, attributeFilter:['inert']});
})();
