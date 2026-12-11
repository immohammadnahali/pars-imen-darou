(() => {
  'use strict';
  function init(root) {
    if (root.dataset.pidReady || document.body.classList.contains('elementor-editor-active')) return;
    root.dataset.pidReady = 'true';
    const $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)];
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const slides = $$('.pid-slide'), dots = $$('[data-slide]'), hero = $('.pid-hero');
    let heroVisible = true;
    let current = 0, paused = reduce.matches, hover = false, focused = false, timer;
    function showSlide(index, announce = false) {
      current = (index + slides.length) % slides.length;
      slides.forEach((s, i) => {s.classList.toggle('is-active', i === current);s.setAttribute('aria-hidden', String(i !== current));s.inert = i !== current;});
      dots.forEach((d, i) => d.setAttribute('aria-pressed', String(i === current)));
      if (announce) $('.pid-slide-status').textContent = `اسلاید ${current + 1} از ${slides.length}`;
    }
    const pauseButton = $('.pid-pause');
    function syncTimer() {
      clearInterval(timer);
      pauseButton.setAttribute('aria-pressed', String(paused));
      pauseButton.disabled = reduce.matches;
      pauseButton.setAttribute('aria-label', paused ? 'شروع پخش خودکار' : 'توقف پخش خودکار');
      pauseButton.textContent = paused ? '▷' : 'Ⅱ';
      if (!paused && !hover && !focused && !document.hidden && heroVisible && !reduce.matches) timer = setInterval(() => showSlide(current + 1), 6500);
    }
    new IntersectionObserver(entries => {
      heroVisible = entries[0].isIntersecting;
      syncTimer();
    }).observe(hero);
    showSlide(0); syncTimer();
    $$('[data-hero]').forEach(b => b.addEventListener('click', () => {showSlide(current + (b.dataset.hero === 'next' ? 1 : -1), true);syncTimer();}));
    dots.forEach(b => b.addEventListener('click', () => {showSlide(Number(b.dataset.slide), true);syncTimer();}));
    pauseButton.addEventListener('click', () => {paused = !paused;syncTimer();});
    hero.addEventListener('mouseenter', () => {hover = true;syncTimer();});
    hero.addEventListener('mouseleave', () => {hover = false;syncTimer();});
    hero.addEventListener('focusin', () => {focused = true;syncTimer();});
    hero.addEventListener('focusout', e => {if (!hero.contains(e.relatedTarget)) {focused = false;syncTimer();}});
    document.addEventListener('visibilitychange', syncTimer);
    reduce.addEventListener('change', () => {if(reduce.matches) paused = true;syncTimer();});
    let touchX;
    hero.addEventListener('touchstart', e => {touchX = e.changedTouches[0].clientX;}, {passive:true});
    hero.addEventListener('touchend', e => {const dx = e.changedTouches[0].clientX - touchX;if(Math.abs(dx)>60){showSlide(current+(dx>0?1:-1),true);syncTimer();}}, {passive:true});
    const menuButton = $('.pid-menu-toggle'), nav = $('.pid-navigation nav');
    const header=$('.pid-header');
    const backToTop = $('.research-back-top');
    function updateBackToTop() {
      if (backToTop) backToTop.hidden = window.scrollY < 240;
    }
    backToTop?.addEventListener('click', event => {
      event.preventDefault();
      window.scrollTo({top: 0, behavior: reduce.matches ? 'instant' : 'smooth'});
    });
    updateBackToTop();
    let previousY=window.scrollY, travel=0, lastDirection=0, scrollQueued=false;
    function revealHeader(){header.classList.remove('is-scroll-hidden');header.inert=false;header.removeAttribute('aria-hidden');}
    function updateHeader(){
      scrollQueued=false;
      updateBackToTop();
      const y=window.scrollY,delta=y-previousY;previousY=y;
      if(y<90||header.querySelector(':focus-visible')||nav.classList.contains('is-open')){travel=0;revealHeader();return;}
      const direction=Math.sign(delta);
      if(direction!==lastDirection){travel=0;lastDirection=direction;}
      travel+=Math.abs(delta);
      if(direction>0&&travel>28){header.classList.add('is-scroll-hidden');header.inert=true;header.setAttribute('aria-hidden','true');travel=0;}
      else if(direction<0&&travel>14){revealHeader();travel=0;}
    }
    window.addEventListener('scroll',()=>{if(!scrollQueued){scrollQueued=true;requestAnimationFrame(updateHeader);}},{passive:true});
    document.addEventListener('keydown',e=>{if(e.key==='Tab')revealHeader();});
    header.addEventListener('focusin',revealHeader);
    hero.addEventListener('keydown',e=>{
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        e.preventDefault();showSlide(current+(e.key==='ArrowLeft'?1:-1),true);syncTimer();
      }
    });
    function closeMenu(){nav.classList.remove('is-open');menuButton.setAttribute('aria-expanded','false');}
    menuButton.addEventListener('click', () => {const open=nav.classList.toggle('is-open');menuButton.setAttribute('aria-expanded',String(open));});
    nav.addEventListener('click',e=>{if(!e.defaultPrevented && e.target.closest('a'))closeMenu();});
    document.addEventListener('keydown',e=>{if(e.key==='Escape' && nav.classList.contains('is-open')){closeMenu();menuButton.focus();}});
    document.addEventListener('click',e=>{if(!e.target.closest('.pid-navigation'))closeMenu();});
    const cards = $$('.pid-product-card'), track = $('.pid-product-track');
    const categoryButtons = $$('[data-category]');
    const status = document.createElement('p'); status.className='pid-sr';status.setAttribute('role','status');track.after(status);
    function filter(key, announce=true) {
      categoryButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.category===key)));
      cards.forEach(c=>c.hidden=!c.classList.contains('pid-cat-'+key));
      track.scrollTo({left:0,behavior:'instant'});
      const selected = categoryButtons.find(b=>b.dataset.category===key);
      const label=selected.textContent.trim();
      $('.pid-category-destination').href='https://parsimendaru.com/fa/products/'+key;
      $('.pid-category-destination').textContent='مشاهده دسته '+label;
      if(announce)status.textContent=`${cards.filter(c=>!c.hidden).length.toLocaleString('fa-IR')} جایگاه نمونه برای محصولات ${label}`;
    }
    categoryButtons.forEach(b=>b.addEventListener('click',()=>filter(b.dataset.category)));
    filter('poultry',false);
    function syncTrackControls(){
      $$('[data-track]').forEach(b=>{
        const t=b.dataset.track.startsWith('products')?track:$('.pid-article-track');
        b.hidden=t.scrollWidth<=t.clientWidth+2;
      });
    }
    syncTrackControls();
    window.addEventListener('resize',syncTrackControls);
    $$('[data-track]').forEach(b=>b.addEventListener('click',()=>{
      const target=b.dataset.track.startsWith('products')?track:$('.pid-article-track');
      const next=b.dataset.track.endsWith('next');
      const step=(target.querySelector(':scope > :not([hidden])')?.getBoundingClientRect().width||250)+22;
      const max=target.scrollWidth-target.clientWidth;
      let left=target.scrollLeft+(next?-step:step);
      if(next && target.scrollLeft<=-max+3)left=0;
      if(!next && target.scrollLeft>=-3)left=-max;
      target.scrollTo({left,behavior:reduce.matches?'instant':'smooth'});
    }));
    $$('.pid-faq-item').forEach((item,i)=>{
      const h=item.querySelector('h3'),answer=item.querySelector('.pid-answer');
      const b=document.createElement('button');b.type='button';b.textContent=h.textContent;
      b.id=`pid-faq-button-${i}`;answer.id=`pid-faq-answer-${i}`;
      b.setAttribute('aria-controls',answer.id);b.setAttribute('aria-expanded','false');
      answer.setAttribute('role','region');answer.setAttribute('aria-labelledby',b.id);answer.hidden=true;
      h.replaceChildren(b);b.addEventListener('click',()=>{answer.hidden=!answer.hidden;b.setAttribute('aria-expanded',String(!answer.hidden));});
    });
    const dialog=document.createElement('dialog');dialog.className='pid-dialog';dialog.setAttribute('aria-labelledby','pid-dialog-title');
    document.body.append(dialog);
    dialog.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();dialog.close();}});
    function openDialog(title,build){
      dialog.replaceChildren();
      const close=document.createElement('button');close.className='pid-dialog-close';close.textContent='بستن';close.addEventListener('click',()=>dialog.close());dialog.append(close);
      const h=document.createElement('h2');h.id='pid-dialog-title';h.textContent=title;dialog.append(h);build(dialog);dialog.showModal();dialog.querySelector('input[type="search"]')?.focus();
    }
    root.addEventListener('click',e=>{
      const link=e.target.closest('a');if(!link)return;
      const href=link.getAttribute('href');
      if(href?.startsWith('#pid-detail-')||/^#pid-article-\d+$/.test(href)){
        e.preventDefault();const card=root.querySelector(href);if(!card)return;
        const isProduct=href.startsWith('#pid-detail-');
        openDialog(card.querySelector('h3').textContent,d=>{
          const p=document.createElement('p');p.textContent=isProduct && card.classList.contains('pid-supplied-product')?'تصویر بسته‌بندی این محصول در کاتالوگ درج شده است. برای دریافت مشخصات تکمیلی، با شرکت پارس ایمن دارو تماس بگیرید.':isProduct?'این کارت نمونه ساختار کاتالوگ است و محصول واقعی معرفی نمی‌کند. پس از دریافت اطلاعات تأییدشده شرکت، تصویر، نام، مشخصات فنی و لینک صفحه محصول از داخل Elementor قابل‌جایگزینی است.':({"گیاهان دارویی و سلامت طیور": "در کاتالوگ پارس ایمن دارو، برونکوفین به‌عنوان فرآورده‌ای گیاهی در حوزهٔ تنفس طیور معرفی شده است. اکالیپتوس، رزماری و آویشن باغی از گیاهان ذکرشده در ترکیبات آن هستند. صفحات ۶ و ۷ کاتالوگ، ترکیبات و گزارشی از بررسی این محصول را ارائه می‌کنند. این نوشته خلاصهٔ معرفی کاتالوگ است و راهنمای تجویز نیست.", "گیاهان دارویی در تغذیهٔ دام": "در صفحات ۲۴ و ۲۵ کاتالوگ، بیوهربال دامی در حوزهٔ اشتها و تغذیهٔ دام معرفی شده است. نعناع فلفلی، گشنیز، زیره سبز و علف لیمو از ترکیبات گیاهی ذکرشده‌اند. کاتالوگ همچنین گزارشی از بررسی این فرآورده ارائه می‌کند. اطلاعات کامل و نحوهٔ مصرف باید از راهنمای به‌روز محصول و دامپزشک دریافت شود.", "از گیاه دارویی تا فرآورده": "بر اساس تاریخچهٔ شرکت، پارس ایمن دارو از همکاری سه شرکت فعال در تولید و فرآوری گیاهان دارویی و مکمل‌های غذایی و دارویی شکل گرفته است. گروه تحقیق و توسعه از تخصص‌های گیاهان دارویی، دام، طیور، آبزیان، قارچ‌شناسی، ایمنی‌شناسی و فرمولاسیون بهره می‌گیرد. دانش این گروه، پایهٔ توسعهٔ فرآورده‌های مجموعه است."})[card.querySelector('h3').textContent];d.append(p);
          if(isProduct){const a=document.createElement('a');a.href=$('.pid-category-destination').href;a.textContent='مشاهده دسته در وب‌سایت شرکت';d.append(a);}
        });
      }
    });
    $('.pid-search-open').addEventListener('click',()=>openDialog('جستجو در این صفحه',d=>{
      const label=document.createElement('label');label.textContent='نام دسته یا بخش';label.htmlFor='pid-search-input';
      const input=document.createElement('input');input.id='pid-search-input';input.type='search';
      const results=document.createElement('div');results.className='pid-search-results';results.setAttribute('aria-live','polite');
      d.append(label,input,results);
      input.addEventListener('input',()=>{
        results.replaceChildren();const q=input.value.trim();if(!q)return;
        const links=[...nav.querySelectorAll('a'),...root.querySelectorAll('.pid-category-label a')];
        const matches=links.filter(a=>a.textContent.includes(q));
        if(!matches.length){results.textContent='نتیجه‌ای پیدا نشد.';return;}
        matches.forEach(a=>{const item=document.createElement('a');item.href=a.href;const icon=a.querySelector('img,svg');if(icon)item.append(icon.cloneNode(true));const text=document.createElement('span');text.textContent=(a.querySelector('span')?.textContent.trim() || a.textContent.trim()).replace(/[⌄←]/g,'').trim();item.append(text);item.addEventListener('click',()=>dialog.close());results.append(item);});
      });
    }));
  }
  const start=()=>document.querySelectorAll('.pid').forEach(init);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
  window.addEventListener('elementor/frontend/init',start);
})();
