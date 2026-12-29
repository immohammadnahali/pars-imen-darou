(async () => {
  const profiles = window.pidProductProfiles || [];
  const slug = new URLSearchParams(location.search).get('product');
  const product = profiles.find(profile => profile.slug === (slug === 'puc-plus' ? 'puc' : slug === 'mycota' ? 'poultry-mycotoxifin' : slug));

  if (!product) {
    const title = !profiles.length ? 'اطلاعات محصول بارگذاری نشد' : slug ? 'محصول موردنظر پیدا نشد' : 'فهرست محصولات';
    document.title = title + ' | پارس ایمن دارو';
    const heading = document.createElement('h1');
    heading.textContent = title;
    document.getElementById('profile-message').prepend(heading);
    const robots = document.createElement('meta');
    robots.name = 'robots';
    robots.content = 'noindex,follow';
    document.head.append(robots);
    return;
  }

  const groups = {
    poultry: 'طیور', livestock: 'دام', aquatic: 'آبزیان', bees: 'زنبور عسل',
    horses: 'اسب', pets: 'حیوانات خانگی', 'ornamental-birds': 'پرندگان زینتی'
  };
  const labels = {
    flask: '<path d="M9 3h6m-5 0v7l-6 8a2 2 0 0 0 2 3h12a2 2 0 0 0 2-3l-6-8V3M7 15h10m-7 3h.01m4 0h.01"/>',
    sparkle: '<path d="M12 3l2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Zm7 0v4m-2-2h4"/>',
    clipboard: '<path d="M9 4H5v17h14V4h-4M9 3h6v4H9zM8 11h8m-8 4h6"/>',
    paw: '<ellipse cx="6" cy="10" rx="2" ry="3"/><ellipse cx="10" cy="6" rx="2" ry="3"/><ellipse cx="15" cy="6" rx="2" ry="3"/><ellipse cx="19" cy="10" rx="2" ry="3"/><path d="M7 18c0-2 3-5 5-5s5 3 5 5c0 3-3 3-5 2-2 1-5 1-5-2Z"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="m9 3-.8 2.5-2.5-.2-2.4 4.1 1.5 2.1-1.5 2.1 2.4 4.1 2.5-.2L9 20h5l.8-2.5 2.5.2 2.4-4.1-1.5-2.1 1.5-2.1-2.4-4.1-2.5.2L14 3Z"/>',
    capsule: '<path d="M6 19a4.5 4.5 0 0 1 0-6.4l7-7A4.5 4.5 0 0 1 19.4 12l-7 7A4.5 4.5 0 0 1 6 19Zm3.5-9.5 6 6"/>',
    warning: '<path d="m12 3 10 18H2L12 3Zm0 7v4m0 3h.01"/>',
    leaf: '<path d="M5 19C5 9 10 5 20 4c0 11-5 16-13 15m-4 2 11-10"/>',
    drop: '<path d="M12 3c3 5 7 9 7 13a7 7 0 0 1-14 0c0-4 4-8 7-13Z"/>',
    scope: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>',
    doc: '<path d="M6 3h8l4 4v14H6zM9 12h6m-6 4h6m-2-13v5h5"/>',
    phone: '<path d="M8 3H4c-2 10 7 19 17 17v-4l-6-2-2 2c-2-1-4-3-5-5l2-2z"/>',
    arrow: '<path d="M20 12H4m7-7-7 7 7 7"/>',
    download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>'
  };
  const icon = name => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + labels[name] + '</svg>';
  const escape = value => String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
  const paragraph = value => value ? '<p>' + escape(value) + '</p>' : '';
  const list = values => values?.length
    ? '<ul>' + values.map(value => '<li>' + escape(value) + '</li>').join('') + '</ul>'
    : '';
  const specCard = (title, symbol, body, style = '') => body
    ? '<div class="profile-card ' + style + '"><h3><span class="profile-spec-icon">' + icon(symbol) + '</span>' + escape(title) + '</h3>' + body + '</div>'
    : '';
  const name = escape(product.name);
  const groupName = groups[product.group];
  const groupUrl = 'products.html?category=' + product.group;
  const researchByProduct = {
    "bioherbal-poultry": [
      [
        "broiler-growth",
        "بیوهربال و رشد جوجه‌های گوشتی"
      ],
      [
        "broiler-gut",
        "مکمل‌های گیاهی و سلامت رودهٔ جوجه‌های گوشتی"
      ],
      [
        "early-feeding",
        "تغذیهٔ زودهنگام و افزودنی‌های خوراک جوجه‌های گوشتی"
      ],
      [
        "laying-hens",
        "بیوهربال در جیرهٔ مرغ‌های تخم‌گذار"
      ]
    ],
    "pi222": [
      [
        "crayfish",
        "بیهوشی شاه‌میگوی آب شیرین با PI222"
      ]
    ],
    "cattle-bioherbal": [
      [
        "calf-growth",
        "بیوهربال در خوراک آغازین گوساله‌های شیرخوار"
      ],
      [
        "lambs",
        "مقایسهٔ سه نوع مکمل در تغذیهٔ بره‌ها"
      ],
      [
        "fattening-calves",
        "بیوهربال و هضم خوراک در گوساله‌های پرواری"
      ]
    ],
    "calf-immunofin": [
      [
        "dairy-calves",
        "ایمونوفین در شیر گوساله‌های هلشتاین"
      ]
    ],
    "bioherbal-liquid": [
      [
        "newcastle",
        "بیوهربال و پاسخ به واکسن نیوکاسل"
      ]
    ],
    "antibiofin": [
      [
        "antibiofin",
        "آنتی‌بیوفین و عملکرد رشد جوجه‌های گوشتی"
      ]
    ],
    "vitagel": [
      [
        "early-feeding",
        "تغذیهٔ زودهنگام و افزودنی‌های خوراک جوجه‌های گوشتی"
      ]
    ],
    "immunofin": [
      [
        "egg-quality",
        "ایمونوفین و کیفیت تخم‌مرغ در مرغ‌های تخم‌گذار"
      ]
    ]
  };
  const papers = researchByProduct[product.slug] || [];
  const related = profiles.filter(item => item.group === product.group && item !== product).slice(0, 3);
  const isPackshot = !product.image.startsWith('assets/catalogs/');
  const catalogTitle = 'بروشور ' + name;
  const catalogUrl = escape(product.catalog);
  const contactUrl = 'contact.html';
  const downloadName = catalogUrl.split('/').pop().split('#')[0];

  document.title = product.name + ' | پارس ایمن دارو';
  document.querySelector('meta[name=description]').content = product.summary;
  const profile = document.querySelector('.profile');
  profile.dataset.group = product.group;
  profile.style.setProperty('--category-art', 'url("assets/product-hero-' + product.group + '.webp")');
  const content = document.querySelector('#profile-content');
  content.innerHTML = `
    <nav class="profile-path" aria-label="مسیر صفحه">
      <a href="index.html">خانه</a><a href="products.html">محصولات</a>
      <a href="${groupUrl}">${groupName}</a><span aria-current="page">${name}</span>
    </nav>
    <header class="profile-hero">
      <div class="profile-lead">
        <a class="profile-category" href="${groupUrl}"><img width="29" height="29" alt="" src="assets/category-reference-${product.group}.svg">${groupName}</a>
        <h1>${name}</h1>
        <p class="profile-english"><bdi lang="en" dir="ltr">${escape(product.englishName)}</bdi></p>
        <p>${escape(product.summary)}</p>
        <dl class="profile-facts">
          <div><dt>${icon('drop')} شکل فرآورده</dt><dd>${escape(product.form)}</dd></div>
          <div><dt>${icon('scope')} حیوانات هدف</dt><dd>${escape(product.targets)}</dd></div>
        </dl>
        <div class="profile-actions">
          <a class="profile-button profile-button-primary" href="#product-contact">استعلام و سفارش ${icon('arrow')}</a>
          ${catalogUrl ? `<a class="profile-button profile-button-outline" href="#product-catalog">کاتالوگ و بروشور ${icon('download')}</a>` : ''}
        </div>
      </div>
      <figure class="profile-pack ${isPackshot ? '' : 'profile-brochure'}">
        <div class="profile-pack-stage"><img width="${product.width}" height="${product.height}" src="${escape(product.image)}" alt="${isPackshot ? 'بسته‌بندی' : 'بروشور'} ${name}" fetchpriority="high"></div>
        <figcaption>${isPackshot ? 'بسته‌بندی محصول' : 'نمای بروشور محصول'} · ${name}</figcaption>
      </figure>
    </header>
    <div class="profile-workspace">
      <nav class="profile-jumps" aria-label="بخش‌های صفحه">
        <div class="profile-nav-product">
          <div class="profile-nav-thumb"><img width="37" height="43" src="${escape(isPackshot ? product.image : 'assets/category-reference-' + product.group + '.svg')}" alt=""></div>
          <div><strong>${name}</strong><span>محصولات ${groupName}</span></div>
        </div>
        <a href="#product-specs">${icon('scope')} مشخصات فرآورده</a>
        ${catalogUrl ? `<a href="#product-catalog">${icon('doc')} کاتالوگ و بروشور</a>` : ''}
        <a href="#product-contact">${icon('phone')} تماس برای سفارش</a>
        <a href="#product-related">${icon('leaf')} ${related.length ? 'محصولات مرتبط' : 'سایر گروه‌ها'}</a>
        <a class="profile-nav-back" href="${groupUrl}">
          <img class="profile-nav-logo" src="assets/logo-header-fit.svg" alt="" width="96" height="36">
          <span>همهٔ محصولات ${groupName} ${icon('arrow')}</span>
        </a>
      </nav>
      <div class="profile-information">
        <section id="product-specs" aria-labelledby="profile-specs-title">
          <h2 id="profile-specs-title">مشخصات فرآورده</h2>
          <div class="profile-spec-grid">
            <div class="profile-spec-column">
              ${specCard('ترکیبات', 'flask', list(product.composition), 'profile-composition')}
              ${specCard(product.activeTitle || (product.group === 'livestock' ? 'مواد مؤثره' : 'مواد فعال'), 'flask', list(product.active), 'profile-active')}
              ${specCard('توضیحات', 'doc', paragraph(product.overview), 'profile-description')}
              ${specCard('روش مصرف', 'drop', paragraph(product.route), 'profile-route')}
            </div>
            <div class="profile-spec-column">
              ${specCard(product.benefitsTitle || 'فواید', 'sparkle', list(product.benefits), 'profile-benefits')}
              ${specCard('دستورالعمل استفاده', 'clipboard', paragraph(product.directions), 'profile-directions')}
              ${specCard('حیوانات هدف', 'paw', paragraph(product.targets), 'profile-targets')}
            </div>
            <div class="profile-spec-column">
              ${specCard('مکانیسم عمل', 'gear', paragraph(product.mechanism), 'profile-mechanism')}
              ${specCard('دوز مصرف', 'capsule', list(product.dose) || paragraph('در بروشور موجود مقدار مشخصی درج نشده است.'), 'profile-dose')}
              ${product.hideContra ? '' : specCard('موارد منع مصرف', 'warning', paragraph(product.contra || 'در اطلاعات منتشرشده برای این فرآورده موردی درج نشده است.'), 'profile-contra')}
              ${specCard('درصدهای جذب', 'doc', product.absorption ? paragraph(product.absorption) : '', 'profile-absorption')}
            </div>
          </div>
        </section>

        ${catalogUrl ? `<section id="product-catalog" class="profile-download" aria-labelledby="profile-catalog-title">
          <div class="profile-download-icon">${icon('doc')}</div>
          <div>
            <h2 id="profile-catalog-title">کاتالوگ و بروشور</h2>
            <p>${catalogTitle}</p>
          </div>
          <div class="profile-download-actions">
            <a class="profile-button profile-button-outline" href="${catalogUrl}">مشاهدهٔ فایل</a>
            <a class="profile-button profile-button-primary" href="${catalogUrl}" download="${downloadName}">دانلود بروشور محصول ${icon('download')}</a>
          </div>
        </section>` : ''}

        <section id="product-contact" class="profile-contact" aria-labelledby="profile-contact-title">
          <div>
            <h2 id="profile-contact-title">سفارش و مشاورهٔ ${name}</h2>
            <p>برای استعلام موجودی، خرید و دریافت راهنمای انتخاب فرآورده با پارس ایمن دارو تماس بگیرید.</p>
          </div>
          <a class="profile-button profile-button-light" href="${contactUrl}">تماس با ما ${icon('arrow')}</a>
        </section>

        ${product.slug === 'bioherbal-poultry' ? `<section class="profile-catalog-pages" aria-labelledby="bioherbal-pages-title">
          <h2 id="bioherbal-pages-title">صفحه‌های کاتالوگ بیوهربال طیور</h2>
          <div class="profile-catalog-grid">
            ${[1, 2, 3].map(page => `<a href="assets/catalogs/bioherbal-poultry-catalog-${page}.webp" target="_blank" rel="noopener">
              <img src="assets/catalogs/bioherbal-poultry-catalog-${page}.webp" width="930" height="1280" loading="lazy" decoding="async" alt="صفحهٔ ${page.toLocaleString('fa-IR')} کاتالوگ بیوهربال طیور">
            </a>`).join('')}
          </div>
        </section>` : ''}

        ${papers.length ? `<section class="profile-papers" aria-labelledby="profile-papers-title">
          <h2 id="profile-papers-title">پژوهش‌های مرتبط</h2>
          ${papers.map(([id, title]) => `<a href="articles.html#paper-${id}">${escape(title)} <span aria-hidden="true">←</span></a>`).join('')}
        </section>` : ''}

        <section id="product-related" class="profile-related" aria-labelledby="profile-related-title">
          <div class="profile-related-heading">
            <h2 id="profile-related-title">${related.length ? 'محصولات مرتبط' : 'سایر گروه‌های محصول'}</h2>
            <a href="${related.length ? groupUrl : 'products.html'}">${related.length ? 'همهٔ محصولات ' + groupName : 'فهرست کامل محصولات'} ${icon('arrow')}</a>
          </div>
          <div class="profile-related-grid">
            ${related.length ? related.map(item => `
              <a class="profile-related-card" href="product.html?product=${item.slug}">
                <div class="profile-related-media${item.image.startsWith('assets/catalogs/') ? ' is-brochure' : ''}"><img width="${item.width}" height="${item.height}" src="${escape(item.image)}" alt="" loading="lazy"></div>
                <div class="profile-related-copy">
                  <h3>${escape(item.name)}</h3>
                  <bdi lang="en" dir="ltr">${escape(item.englishName)}</bdi>
                  <p>${escape(item.summary)}</p>
                  <span class="profile-related-action">مشاهدهٔ مشخصات ${icon('arrow')}</span>
                </div>
              </a>`).join('') : Object.entries(groups).filter(([key]) => key !== product.group).map(([key, title]) => `
              <a class="profile-related-card profile-related-group" href="products.html?category=${key}">
                <img src="assets/category-reference-${key}.svg" alt="" width="44" height="44"><h3>${title}</h3>${icon('arrow')}
              </a>`).join('')}
          </div>
        </section>
      </div>
    </div>`;
  // Avoid a temporary extra button row while the Persian font is loading.
  if (document.fonts && !document.fonts.check('16px Vazirmatn')) {
    await Promise.race([
      document.fonts.load('16px Vazirmatn').catch(() => {}),
      new Promise(resolve => setTimeout(resolve, 900))
    ]);
  }
  document.querySelector('#profile-message').hidden = true;
  document.getElementById('profile-loading').hidden = true;
  content.hidden = false;
  // Product section targets are rendered after the browser resolves the initial URL.
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();

  if (matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) {
    for (const card of content.querySelectorAll('.profile-spec-grid .profile-card')) {
      card.addEventListener('pointermove', event => {
        if (event.pointerType === 'touch') return;
        const bounds = card.getBoundingClientRect();
        const x = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
        const y = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));
        card.style.setProperty('--beam-x', `${x * 100}%`);
        card.style.setProperty('--beam-y', `${y * 100}%`);
        card.style.setProperty('--hue-shift', `${(x - y) * 32}deg`);
      });
    }
  }

  const jumps = content.querySelector('.profile-jumps');
  const tabs = [...jumps.querySelectorAll('a[href^="#"]')];
  const sections = tabs.map(tab => document.querySelector(tab.hash));
  const compact = matchMedia('(max-width:1050px)');
  const header = document.querySelector('.pid-header');
  let selected;
  let queued = false;
  function updateSection() {
    queued = false;
    const edge = (header.classList.contains('is-scroll-hidden') ? 0 : header.offsetHeight)
      + (compact.matches ? jumps.offsetHeight + 112 : 60);
    let index = 0;
    for (let i = 1; i < sections.length; i++) {
      if (sections[i].getBoundingClientRect().top <= edge) index = i;
    }
    const tab = tabs[index];
    if (tab === selected) return;
    selected?.removeAttribute('aria-current');
    tab.setAttribute('aria-current','location');
    selected = tab;
    if (compact.matches) {
      const area = jumps.getBoundingClientRect();
      const bounds = tab.getBoundingClientRect();
      jumps.scrollLeft += bounds.left + bounds.width/2 - area.left - area.width/2;
    }
  }
  function queueSection() {
    if (!queued) { queued = true; requestAnimationFrame(updateSection); }
  }
  window.addEventListener('scroll',queueSection,{passive:true});
  window.addEventListener('resize',queueSection);
  updateSection();
})();
