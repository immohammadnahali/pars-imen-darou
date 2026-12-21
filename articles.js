(() => {
  let query = '';
  const filters = document.querySelector('.journal-filters');
  const grid = document.querySelector('.journal-grid');
  const cards = [...grid.querySelectorAll('.journal-card')];
  const count = document.querySelector('.journal-count');
  const empty = document.querySelector('.journal-empty');
  const library = document.querySelector('#library');
  const buttons = [...filters.querySelectorAll('[data-topic]')];
  const categoriesFor = card => (card.dataset.category || '').split(/\s+/);
  const inTopic = (card, button) => button.dataset.topic === 'all' || categoriesFor(card).includes(button.dataset.topic) || card.dataset.category === button.dataset.categoryName;
  buttons.forEach(button => { button.querySelector('small').textContent = cards.filter(card => inTopic(card, button)).length.toLocaleString('fa-IR'); });
  // Unknown publication dates remain after dated entries, in their original order.
  cards.sort((a, b) => (Date.parse(b.dataset.published) || 0) - (Date.parse(a.dataset.published) || 0));
  grid.append(...cards);
  // Reserve the remaining first screen for the lead article without hiding later posts.
  function sizeFeature() {
    const top = grid.getBoundingClientRect().top + window.scrollY;
    grid.style.setProperty('--feature-height', Math.max(215, window.innerHeight - top - 12) + 'px');
  }
  window.addEventListener('resize', sizeFeature);
  document.fonts.ready.then(sizeFeature);
  new ResizeObserver(sizeFeature).observe(document.querySelector('.journal-hero'));
  sizeFeature();
  let topic = 'all';
  const normalize = text => text.replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/[\u064B-\u065F\u0670]/g, '').replace(/[\s\u200c]+/g, ' ').trim().toLowerCase();
  function render(save = true) {
    const words = normalize(query).split(' ').filter(Boolean);
    const selected = buttons.find(button => button.dataset.topic === topic) || buttons[0];
    let total = 0;
    for (const card of cards) {
      const match = inTopic(card, selected) && words.every(word => normalize(card.textContent).includes(word));
      card.hidden = !match;
      card.classList.toggle('is-featured', match && total === 0);
      if (match) total++;
    }
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.topic === topic)));
    count.textContent = `${total.toLocaleString('fa-IR')} مطلب`;
    empty.hidden = total !== 0;
    if (save) {
      const url = new URL(location.href);
      query.trim() ? url.searchParams.set('q', query.trim()) : url.searchParams.delete('q');
      topic !== 'all' ? url.searchParams.set('topic', topic) : url.searchParams.delete('topic');
      if (location.protocol !== 'file:') history.replaceState(null, '', url);
    }
  }
  function restore() {
    const params = new URLSearchParams(location.search);
    query = params.get('q') || '';
    topic = buttons.some(button => button.dataset.topic === params.get('topic')) ? params.get('topic') : 'all';
    render(false);
  }
  function showResults() { library.scrollIntoView({block:'start', behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'}); }
  buttons.forEach(button => button.addEventListener('click', () => {
    topic = button.dataset.topic; render();
    if (library.getBoundingClientRect().top < 0) showResults();
  }));
  document.querySelector('.journal-reset').addEventListener('click', () => { topic = 'all'; query = ''; render(); });
  window.addEventListener('popstate', restore);
  window.addEventListener('pageshow', restore);
  restore();
})();

(() => {
  const toolbar = document.querySelector('.paper-filters');
  if (!toolbar) return;
  const buttons = [...toolbar.querySelectorAll('button')];
  const papers = [...document.querySelectorAll('.paper-grid .paper')];
  function select(button) {
    for (const option of buttons) option.setAttribute('aria-pressed', String(option === button));
    for (const paper of papers) {
      paper.hidden = button !== buttons[0] && paper.dataset.field !== button.dataset.field;
    }
  }
  for (const button of buttons) button.addEventListener('click', () => select(button));
  toolbar.hidden = false;
  window.addEventListener('hashchange', () => {
    const target = document.querySelector('.paper:target');
    if (target?.hidden) {
      select(buttons[0]);
      target.scrollIntoView();
    }
  });
})();
