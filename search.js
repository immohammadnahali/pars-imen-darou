(() => {
  const root = document.querySelector('#finder');
  const input = root.querySelector('input');
  const order = root.querySelector('select');
  const params = new URLSearchParams(location.search);
  const query = (params.get('q') || '').trim().slice(0,100);
  const types = {all:'همه', product:'محصولات',article:'مقالات',album:'گالری',page:'صفحات'};
  const names = {product:'محصول',article:'مقاله',album:'آلبوم',page:'صفحه'};
  const digits = new Intl.NumberFormat('fa');
  const format = n => digits.format(n);
  const perPage = 8;
  const type = Object.hasOwn(types,params.get('type')) ? params.get('type') : 'all';
  input.value = query;
  if (params.get('sort') === 'name') order.value = 'name';

  function normalize(value) {
    return value.normalize('NFKC').toLowerCase().replace(/[يى]/g,'ی').replace(/ك/g,'ک')
      .replace(/[آإأ]/g,'ا').replace(/[ۀة]/g,'ه').replace(/[ؤ]/g,'و')
      .replace(/[۰-۹٠-٩]/g,d=>String(d.charCodeAt(0)%16))
      .replace(/[^\p{L}\p{N}]/gu,'');
  }
  const phrase = normalize(query);
  const words = query.split(/\s+/).map(normalize).filter(Boolean);
  function score(row) {
    if (!query) return 1;
    if (!phrase) return 0;
    const titles = [row.title,row.english || ''].map(normalize);
    if (titles.includes(phrase)) return 200;
    if (row.kind === 'product' && normalize(row.label) === phrase) return 175;
    if (titles.some(t => t.startsWith(phrase))) return 150;
    if (titles.some(t => t.includes(phrase))) return 120;
    const fields = [row.label, row.summary, types[row.kind], row.terms].map(normalize);
    if (fields[0] === phrase) return 105;
    if (fields.some(t => t.includes(phrase))) return 90-fields.findIndex(t=>t.includes(phrase))*12;
    const all = [...titles,...fields.slice(0,3)];
    let points = 0;
    for (const word of words) {
      const i = all.findIndex(t=>t.includes(word));
      if (i<0) return 0;
      points += 6-i;
    }
    return points / words.length;
  }

  // Match normalized spelling but display the original text, including half-spaces.
  function excerpt(row) {
    if (!phrase || !['page','article'].includes(row.kind) ||
        [row.title,row.label,row.summary].some(text=>normalize(text).includes(phrase))) return row.summary;
    const start = normalize(row.terms).indexOf(phrase);
    if (start < 0) return row.summary;
    let offset = 0;
    const tokens = row.terms.split(/\s+/);
    const index = tokens.findIndex(token => (offset += normalize(token).length) > start);
    if (index < 0) return row.summary;
    const from = Math.max(0,index-6);
    const to = index+16;
    return (from ? '… ' : '') + tokens.slice(from,to).join(' ') + (to<tokens.length ? ' …' : '');
  }

  const hits = window.pidSearchData.map(row=>({row,rank:score(row)})).filter(item=>item.rank);
  const collator = new Intl.Collator('fa');
  hits.sort((a,b)=>order.value==='name' ? collator.compare(a.row.title,b.row.title) : b.rank-a.rank);
  const filtered = hits.filter(({row})=>type==='all'||row.kind===type);
  const total = Math.ceil(filtered.length / perPage);
  const page = Math.min(total || 1, Math.max(1,parseInt(params.get('p'),10)||1));
  function url(kind=type, n=1) {
    const next = new URLSearchParams();
    if (query) next.set('q',query);
    if (kind!=='all') next.set('type',kind);
    if (order.value==='name') next.set('sort','name');
    if (n>1) next.set('p',n);
    return 'search.html?'+next.toString();
  }
  order.onchange = () => location.assign(url());
  function node(parent, tag, text='', cls='') {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    el.textContent = text;
    parent.append(el);
    return el;
  }
  const tabs = root.querySelector('.find-tabs');
  for(const [key,title] of Object.entries(types)){
    const count = key==='all'?hits.length:hits.filter(({row})=>row.kind===key).length;
    const tab = node(tabs,'a',title);
    tab.href = url(key);
    if (type===key) tab.setAttribute('aria-current','page');
    node(tab,'span',format(count));
  }
  const heading = root.querySelector('h2');
  const prefix = query ? format(filtered.length)+' نتیجه برای ' : 'همهٔ '+(type==='all'?'محتوا':types[type])+' ('+format(filtered.length)+')';
  heading.textContent = prefix;
  if (query) node(heading,'bdi','«'+query+'»');
  document.title = (query?'نتایج جست‌وجوی «'+query+'»':'جست‌وجو')+' | پارس ایمن دارو';
  const empty = root.querySelector('.find-empty');
  if (!filtered.length) {
    order.parentNode.hidden = true;
    empty.hidden = false;
    empty.querySelector('p').textContent = hits.length
      ? 'در این بخش نتیجه‌ای پیدا نشد. نتایج بخش‌های دیگر را ببینید.'
      : 'نتیجه‌ای پیدا نشد. املای عبارت را بررسی کنید یا واژهٔ کوتاه‌تری بنویسید.';
    empty.querySelector('a').href = hits.length ? url('all') : 'search.html';
    if (hits.length) empty.querySelector('a').textContent = 'نمایش همهٔ نتایج';
  }
  const list = root.querySelector('.find-list');
  for (const {row} of filtered.slice((page-1)*perPage,page*perPage)){
    const link = node(list,'a','',row.kind);
    link.href = row.url;
    const img = node(link,'img');
    img.src = row.image || 'assets/logo-white-original.png';
    img.alt = '';
    img.width = 132;
    img.height = 106;
    img.loading = 'lazy';
    const copy = node(link,'div');
    const meta = node(copy,'div','','find-meta');
    node(meta,'span',names[row.kind]);
    if (row.label) node(meta,'span',row.label);
    const title = node(copy,'h3',row.title);
    if (row.english) node(title,'bdi',row.english).lang = 'en';
    node(copy,'p',excerpt(row));
    node(link,'span','←','find-arrow').setAttribute('aria-hidden','true');
  }
  const pager = root.querySelector('.find-pages');
  if (total>1) for(let n=1;n<=total;n++){
    const a = node(pager,'a',format(n));
    a.href = url(type,n);
    a.setAttribute('aria-label','صفحهٔ '+format(n));
    if(n===page) a.setAttribute('aria-current','page');
  }
})();
