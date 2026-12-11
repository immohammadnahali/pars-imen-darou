(() => {
  const search = document.querySelector('#journal-search');
  const filters = document.querySelector('.journal-filters');
  const grid = document.querySelector('.journal-grid');
  const cards = [...grid.querySelectorAll('.journal-card')];
  const count = document.querySelector('.journal-count');
  const empty = document.querySelector('.journal-empty');
  const library = document.querySelector('#library');
  // Product data is the category source. The HTML buttons are the no-JS fallback.
  const known = new Map([...filters.querySelectorAll('[data-category-name]')].map(button => [button.dataset.categoryName, button]));
  const names = [...new Set((window.pidProductsData || []).map(product => product.category || 'طیور'))];
  if (names.length) {
    filters.querySelectorAll('[data-category-name]').forEach(button => { if (!names.includes(button.dataset.categoryName)) button.remove(); });
    for (const name of names) {
      let button = known.get(name);
      if (!button) {
        button = document.createElement('button');
        button.type = 'button';
        button.dataset.topic = name;
        button.dataset.categoryName = name;
        button.setAttribute('aria-pressed', 'false');
        const label = document.createElement('span'); label.textContent = name;
        button.append(label, document.createElement('small'));
      }
      filters.append(button);
    }
  }
  const buttons = [...filters.querySelectorAll('[data-topic]')];
  const categoriesFor = card => (card.dataset.category || '').split(/\s+/);
  const inTopic = (card, button) => button.dataset.topic === 'all' || categoriesFor(card).includes(button.dataset.topic) || card.dataset.category === button.dataset.categoryName;
  buttons.forEach(button => { button.querySelector('small').textContent = cards.filter(card => inTopic(card, button)).length.toLocaleString('fa-IR'); });
  // Unknown publication dates remain after dated entries, in their original order.
  cards.sort((a, b) => (Date.parse(b.dataset.published) || 0) - (Date.parse(a.dataset.published) || 0));
  grid.append(...cards);
  let topic = 'all';
  const normalize = text => text.replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/[\u064B-\u065F\u0670]/g, '').replace(/[\s\u200c]+/g, ' ').trim().toLowerCase();
  function render(save = true) {
    const words = normalize(search.value).split(' ').filter(Boolean);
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
      search.value.trim() ? url.searchParams.set('q', search.value.trim()) : url.searchParams.delete('q');
      topic !== 'all' ? url.searchParams.set('topic', topic) : url.searchParams.delete('topic');
      if (location.protocol !== 'file:') history.replaceState(null, '', url);
    }
  }
  function restore() {
    const params = new URLSearchParams(location.search);
    search.value = params.get('q') || '';
    topic = buttons.some(button => button.dataset.topic === params.get('topic')) ? params.get('topic') : 'all';
    render(false);
  }
  function showResults() { library.scrollIntoView({block:'start', behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'}); }
  buttons.forEach(button => button.addEventListener('click', () => {
    topic = button.dataset.topic; render();
    if (library.getBoundingClientRect().top < 0) showResults();
  }));
  search.addEventListener('input', () => render());
  document.querySelector('.journal-search').addEventListener('submit', event => { event.preventDefault(); render(); showResults(); });
  document.querySelector('.journal-reset').addEventListener('click', () => { topic = 'all'; search.value = ''; render(); search.focus(); });
  window.addEventListener('popstate', restore);
  window.addEventListener('pageshow', restore);
  document.querySelector('.pid-search-open')?.addEventListener('click', () => { search.scrollIntoView({block:'center'}); search.focus({preventScroll:true}); });
  restore();
  if (location.hash === "#journal-search") search.focus();
})();
