/* One wheel step moves between the page's main sections. Taller sections remain scrollable. */
(() => {
  const root = document.querySelector('.pid');
  if (!root) return;
  const sections = document.body.classList.contains('about-page')
    ? [...document.querySelectorAll('main > section, .pid-footer')]
    : [...root.querySelectorAll(':scope > #home-main > section, :scope > .pid-footer')].filter(el =>
      el.matches('.pid-hero, .pid-categories, .pid-mission-v4, .pid-purpose, .pid-products, .pid-articles, .pid-faq, .pid-footer')
    );
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  // Group adjacent short panels, and add intermediate stops for tall content.
  function stops() {
    const height = innerHeight;
    const max = document.documentElement.scrollHeight - height;
    const points = [0];
    for (const section of sections) {
      if (!section.offsetHeight || section.matches('.pid-hero')) continue;
      const start = section.getBoundingClientRect().top + scrollY;
      if (section.matches('.pid-mission-v4') && start + section.offsetHeight - points.at(-1) <= height) continue;
      if (start >= max - 60) break;
      points.push(start);
    }
    points.push(max);
    return points.flatMap((end,i) => {
      if (!i) return [0];
      const start = points[i-1];
      const count = Math.ceil((end-start)/(height+80));
      return Array.from({length:count},(_,j)=>start+(end-start)*(j+1)/count);
    });
  }

  let last = -Infinity, direction = 0, distance = 0, consumed = false;
  let frame = 0;
  function cancel() {
    cancelAnimationFrame(frame);
    frame = 0;
  }
  for (const type of ['pointerdown','touchstart','keydown','hashchange','resize'])
    window.addEventListener(type, cancel, {passive:true});

  function move(to) {
    cancel();
    const from = scrollY;
    if (reduced.matches) return window.scrollTo({top:to,behavior:'instant'});
    const start = performance.now();
    function step(now) {
      const t = Math.min(1, Math.max(0,(now-start)/510));
      window.scrollTo({top:from+(to-from)*t*t*(3-2*t),behavior:'instant'});
      frame = t < 1 ? requestAnimationFrame(step) : 0;
    }
    frame = requestAnimationFrame(step);
  }

  window.addEventListener('wheel', event => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey ||
        Math.abs(event.deltaX) > Math.abs(event.deltaY) || !event.deltaY) return;
    if (document.querySelector('dialog[open], [role="dialog"][aria-modal="true"]') ||
        event.target.closest('input, textarea, select, [contenteditable="true"], .pid-header nav.is-open, .pid-header details[open], .pid-header:has([aria-expanded="true"])')) return;
    // Allow native scrolling in short landscape windows and scrollable panels.
    if (innerHeight < 520 || !sections.length || !event.cancelable) return;
    for (let node = event.target; node && node !== root && node !== document.body; node = node.parentElement) {
      if (node.scrollHeight > node.clientHeight + 1 && /^(auto|scroll)$/.test(getComputedStyle(node).overflowY)) return;
    }
    if (event.target.closest('.pid-mega-products')) return;
    event.preventDefault();
    const now = performance.now();
    const sign = Math.sign(event.deltaY);
    // Treat a continuous trackpad gesture and its momentum as a single request.
    if (now-last > 155 || sign !== direction) {
      consumed = false;
      distance = 0;
    }
    last = now;
    direction = sign;
    if (consumed || frame) return;
    distance += Math.abs(event.deltaY) * (event.deltaMode === 1 ? 18 : event.deltaMode === 2 ? innerHeight : 1);
    if (distance < 12) return;
    consumed = true;
    const points = stops();
    const to = (sign > 0 ? points : points.reverse()).find(y => (y-scrollY)*sign > 3);
    if (to != null) move(to);
  }, {passive:false});
})();
