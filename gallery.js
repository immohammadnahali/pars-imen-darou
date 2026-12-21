(() => {
  const tabs = document.querySelector('.gallery-tabs');
  const links = [...document.querySelectorAll('.gallery-grid a')];
  const viewer = document.querySelector('.gallery-view');
  const stage = viewer.querySelector('.gallery-stage');
  const controls = viewer.querySelectorAll('.gallery-controls button');
  const number = new Intl.NumberFormat('fa');
  const strip = viewer.querySelector('.album-strip');
  const zoom = viewer.querySelector('.album-zoom');
  const full = viewer.querySelector('.album-full');
  const captions = {
    story: ['مزرعهٔ آویشن در کوهپایه', 'گیاهان دارویی در کنار دامداری'],
    herb: ['گل بابونه زیر ذره‌بین', 'آویشن زیر عدسی میکروسکوپ'],
    hen: ['مرغ سفید در مرتع', 'جوجه‌ها میان علف‌ها'],
    leaf: ['رگبرگ‌های نعناع در نور صبح', 'قطرهٔ آب روی برگ مریم‌گلی', 'بافت برگ‌های اکالیپتوس', 'برگ‌های باریک رزماری'],
    sample: ['انتقال برگ به ظرف نمونه', 'مقایسهٔ نمونه‌های گیاهی'],
    food: ['تخم‌مرغ در سبد حصیری', 'شیر تازه در مزرعه'],
    prep: ['قطرهٔ عصاره بالای لوله‌های آزمایش', 'ظرف‌های نمونهٔ عصاره'],
    cow: ['گله در مه صبحگاهی', 'گوساله در میان گل‌های مرتع'],
    extract: ['عصاره و شاخه‌های آویشن', 'دستگاه تبخیر چرخشی']
  };
  const albums = new Map();
  let items = [];
  let index = 0;

  const topics = document.querySelector('.gallery-topics');
  const grid = document.querySelector('.gallery-grid');
  const empty = document.querySelector('.gallery-empty');
  const labels = new Map([...topics.children].map(tab => [tab.dataset.topic, tab.textContent]));
  links.forEach(link => {
    const badge = document.createElement('span');
    badge.className = 'gallery-badge';
    badge.textContent = labels.get(link.dataset.topic);
    const cover = link.querySelector('img');
    const key = link.dataset.album;
    const entries = [{src:link.href, thumb:cover.src, alt:cover.alt, movie:link.hasAttribute('data-video')}];
    captions[key].forEach((alt, i) => {
      const file = 'assets/albums/' + key + (i+1);
      entries.push({src:file+'.webp', thumb:file+'-sm.webp', alt});
    });
    albums.set(link, entries);
    const count = document.createElement('span');
    count.className = 'album-count';
    link.append(badge, count);
    if (link.dataset.date) {
      const date = document.createElement('time');
      date.dateTime = link.dataset.date;
      date.textContent = new Date(link.dataset.date).toLocaleDateString('fa-IR');
      link.querySelector('strong').append(date);
    }
    const preview = new Image();
    preview.alt = '';
    preview.className = 'album-preview';
    link.querySelector('.gallery-frame').append(preview);
    link.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const next = filtered(link)[1];
      if (next) preview.src = link.clientWidth > 380 ? next.src : next.thumb;
    });
  });

  function filtered(link) {
    const filter = tabs.querySelector('[aria-pressed=true]').dataset.filter;
    return albums.get(link).filter(entry => filter === 'all' || (entry.movie ? 'movie' : 'photo') === filter);
  }

  function update() {
    const type = tabs.querySelector('[aria-pressed=true]').dataset.filter;
    const topic = topics.querySelector('[aria-pressed=true]').dataset.topic;
    const visible = links.filter(link => {
      const entries = filtered(link);
      link.hidden = !entries.length || (topic !== 'all' && topic !== link.dataset.topic);
      link.classList.remove('lead', 'wide', 'visible-last');
      const photos = entries.filter(entry => !entry.movie).length;
      const videos = entries.length - photos;
      link.querySelector('.album-count').textContent = [
        photos && number.format(photos)+' عکس', videos && number.format(videos)+' ویدئو'
      ].filter(Boolean).join(' · ');
      link.querySelectorAll('.gallery-play,.gallery-duration,.gallery-caption small').forEach(el => el.hidden = !videos);
      link.querySelector('.album-preview').removeAttribute('src');
      if (entries.length) {
        const cover = link.querySelector('img');
        cover.src = entries[0].movie ? entries[0].thumb : entries[0].src;
        cover.alt = entries[0].alt;
        link.style.setProperty('--cover', 'url("' + cover.src + '")');
        link.href = entries[0].src;
      }
      return !link.hidden;
    });
    grid.hidden = !visible.length;
    empty.hidden = !!visible.length;
    if (!visible.length) {
      const hasTopic = links.some(link => link.dataset.topic === topic);
      empty.querySelector('p').textContent = hasTopic
        ? 'برای «' + labels.get(topic) + '» هنوز ' + (type === 'movie' ? 'ویدئویی' : 'تصویری') + ' منتشر نشده است.'
        : 'هنوز عکس یا ویدئویی از ' + labels.get(topic) + ' منتشر نشده است.';
      return;
    }
    grid.dataset.count = visible.length;
    grid.classList.toggle('even', visible.length % 2 === 0);
    visible.at(-1).classList.add('visible-last');
    if (visible.length >= 3) visible[0].classList.add('lead');
    if (visible.length % 3 === 2) visible.at(-1).classList.add('wide');
  }

  function select(group, button) {
    for (const tab of group.children) tab.setAttribute('aria-pressed', tab === button);
  }
  for (const group of [topics, tabs]) {
    group.hidden = false;
    group.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button) return;
      select(group, button);
      update();
    });
  }
  empty.querySelector('button').onclick = () => {
    for (const group of [topics, tabs]) select(group, group.firstElementChild);
    update();
    topics.firstElementChild.focus();
  };
  update();

  if (!viewer.showModal) return;
  // Measure the visible photo inside the object-fit: contain box.
  function photoBounds(img) {
    const box = img.getBoundingClientRect();
    const scale = Math.min(box.width / img.naturalWidth, box.height / img.naturalHeight);
    const width = img.naturalWidth * scale;
    const height = img.naturalHeight * scale;
    return {
      left: box.left + (box.width - width) / 2,
      top: box.top + (box.height - height) / 2,
      width, height
    };
  }

  function setZoom(active, point) {
    const img = stage.querySelector('img');
    let x = 0.5, y = 0.5;
    if (active && !img?.naturalWidth) return;
    if (active && point) {
      const bounds = photoBounds(img);
      x = (point.clientX - bounds.left) / bounds.width;
      y = (point.clientY - bounds.top) / bounds.height;
      if (x < 0 || x > 1 || y < 0 || y > 1) return;
    }
    stage.classList.toggle('zoomed', active);
    zoom.setAttribute('aria-pressed', active);
    if (!active) {
      stage.scrollTo({left: 0, top: 0, behavior: 'instant'});
      return;
    }
    const bounds = photoBounds(img);
    const frame = stage.getBoundingClientRect();
    stage.scrollBy({
      left: bounds.left + x * bounds.width - (point?.clientX ?? frame.left + stage.clientWidth / 2),
      top: bounds.top + y * bounds.height - (point?.clientY ?? frame.top + stage.clientHeight / 2),
      behavior: 'instant'
    });
  }
  zoom.onclick = () => setZoom(!stage.classList.contains('zoomed'));
  stage.addEventListener('click', event => {
    if (event.target.matches('img')) setZoom(!stage.classList.contains('zoomed'), event);
  });
  const panel = viewer.querySelector('.album-screen');
  full.hidden = !document.fullscreenEnabled;
  full.onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else {
        setZoom(false);
        await panel.requestFullscreen();
      }
    } catch { full.hidden = true; }
  };
  document.addEventListener('fullscreenchange', () => {
    const active = document.fullscreenElement === panel;
    full.setAttribute('aria-pressed', active);
    full.setAttribute('aria-label', active ? 'خروج از تمام‌صفحه' : 'تمام‌صفحه');
    if (!active) setZoom(false);
  });

  function show(next, play = false) {
    index = (next + items.length) % items.length;
    const entry = items[index];
    const media = document.createElement(entry.movie ? 'video' : 'img');
    setZoom(false);
    zoom.hidden = !!entry.movie;
    if (entry.movie) {
      media.controls = true;
      media.playsInline = true;
      media.poster = entry.thumb;
      media.setAttribute('aria-label', viewer.querySelector('strong').textContent + '، بدون صدا');
    } else media.alt = entry.alt;
    media.onerror = () => {
      if (stage.contains(media)) stage.textContent = 'بارگذاری رسانه انجام نشد.';
    };
    media.src = entry.src;
    stage.querySelector('video')?.pause();
    stage.replaceChildren(media);
    viewer.querySelector('small').textContent = number.format(index+1) + ' از ' + number.format(items.length) + ' · ' + (entry.movie ? 'ویدئو' : entry.alt);
    [...strip.children].forEach((el,i) => el.setAttribute('aria-pressed', i === index));
    if (document.fullscreenElement !== panel) strip.children[index].scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
    if (entry.movie && play) media.play().catch(() => {});
  }

  links.forEach(link => {
    link.setAttribute('aria-haspopup','dialog');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      items = filtered(link);
      viewer.querySelector('strong').textContent = link.querySelector('strong').textContent;
      strip.replaceChildren();
      items.forEach((entry,i) => {
        const thumb = document.createElement('button');
        thumb.type = 'button';
        const img = new Image();
        img.src = entry.thumb;
        img.alt = entry.movie ? 'پخش ویدئو' : entry.alt;
        thumb.append(img);
        thumb.classList.toggle('is-film', !!entry.movie);
        thumb.onclick = () => show(i,true);
        strip.append(thumb);
      });
      strip.hidden = items.length === 1;
      controls.forEach(button => button.hidden = strip.hidden);
      viewer.showModal();
      show(0,true);
    });
  });
  const albumKey = new URLSearchParams(location.search).get('album');
  if (albumKey) links.find(link => link.dataset.album === albumKey)?.click();

  controls[0].onclick = () => show(index - 1);
  controls[1].onclick = () => show(index + 1);
  viewer.querySelector('.gallery-close').onclick = () => viewer.close();
  viewer.addEventListener('close', () => {
    stage.querySelector('video')?.pause();
    stage.replaceChildren();
    if (document.fullscreenElement === panel) document.exitFullscreen();
  });
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener('keydown', event => {
    if (event.target.matches('video') || items.length === 1) return;
    if (event.key === 'ArrowLeft') show(index+1);
    if (event.key === 'ArrowRight') show(index-1);
  });
  let start;
  stage.addEventListener('touchstart', event => {
    start = event.target.matches('img') && event.touches.length === 1 ? event.touches[0] : null;
  }, {passive:true});
  stage.addEventListener('touchend', event => {
    if (stage.classList.contains('zoomed') || !start || window.visualViewport?.scale > 1) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    if (Math.abs(dx) > Math.max(50, Math.abs(end.clientY - start.clientY))) show(index + Math.sign(dx));
    start = null;
  });
})();
