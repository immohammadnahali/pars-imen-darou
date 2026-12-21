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

  let previewTimer;
  const cancelPreview = () => clearTimeout(previewTimer);
  function setExpanded(expanded) {
    cancelPreview();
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
  const productPane = panel.querySelector('.pid-mega-products');
  const schedulePreview = link => {
    cancelPreview();
    if (!link.classList.contains('is-preview')) {
      previewTimer = setTimeout(() => preview(link), 180);
    }
  };
  productPane.addEventListener('pointerenter', cancelPreview);
  panel.addEventListener('pointerleave', cancelPreview);
  categoryLinks.forEach(link => {
    link.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') schedulePreview(link);
    });
    link.addEventListener('pointermove', event => {
      // Moving left is crossing toward the product list, so wait for the pointer to settle.
      if (event.pointerType === 'mouse' && event.movementX < 0) schedulePreview(link);
    });
    link.addEventListener('focus', () => {
      cancelPreview();
      preview(link);
    });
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

(() => {
  const button = document.querySelector('.pid-search-open');
  const dialog = document.createElement('dialog');
  dialog.className = 'pid-dialog';
  dialog.setAttribute('aria-labelledby', 'pid-search-title');
  dialog.innerHTML = '<button class="pid-dialog-close" type="button">بستن</button><h2 id="pid-search-title">جست‌وجو در سایت</h2><form method="get" action="search.html"><label for="pid-search-input">نام محصول، مقاله یا بخش</label><input id="pid-search-input" type="search" name="q" maxlength="100" autofocus><button type="submit" class="pid-search-submit">همهٔ نتایج ←</button></form><div class="pid-search-results" aria-live="polite"></div>';
  document.body.append(dialog);
  const input = dialog.querySelector('input');
  const results = dialog.querySelector('.pid-search-results');
  const normalize = s => s.replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[\s\u200c\u064b-\u065f-]/g,'').toLowerCase();
  button.addEventListener('click', () => {
    input.value = '';
    results.replaceChildren();
    dialog.showModal();
    input.focus();
  });
  dialog.querySelector('.pid-dialog-close').onclick = () => dialog.close();
  dialog.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      dialog.close();
    }
  });
  results.onclick = () => dialog.close();
  input.oninput = () => {
    results.replaceChildren();
    const q = normalize(input.value);
    if (!q) return;
    const seen = new Set();
    function add(title, href) {
      if (!title || seen.has(href)) return;
      seen.add(href);
      const link = document.createElement('a');
      link.textContent = title;
      link.href = href;
      results.append(link);
    }
    for (const a of document.querySelectorAll('.pid-navigation nav a, .journal-card h3 a, .catalog-profile-link')) {
      const card = a.closest('article');
      const title = (card?.querySelector('h3') || a).textContent.replace(/[←⌄]/g,'').trim();
      if (normalize((card?.textContent || title) + (a.dataset.english || '')).includes(q)) add(title, a.href);
    }

  };
})();

// Keep navigation positions stable while these destinations are in preparation.
document.querySelectorAll('.pid-header [data-soon]').forEach(link => {
  link.setAttribute('aria-haspopup','dialog');
  link.addEventListener('click', event => {
    event.preventDefault();
    document.getElementById(link.hash.slice(1)).showModal();
  });
});
