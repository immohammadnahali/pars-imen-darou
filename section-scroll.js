/* One wheel step moves between the page's main sections. Taller sections remain scrollable. */
(() => {
  const root = document.querySelector('.pid');
  if (!root) return;
  const sections = document.body.classList.contains('about-page')
    ? [...document.querySelectorAll('main > section, .pid-footer')]
    : [...root.children].filter(el =>
      el.matches('.pid-hero, .pid-categories, .pid-mission-v4, .pid-purpose, .pid-products, .pid-articles, .pid-faq, .pid-footer')
    );
  let lockedUntil = 0;
  const top = el => el.getBoundingClientRect().top + window.scrollY;
  const bottom = el => top(el) + el.getBoundingClientRect().height;

  window.addEventListener('wheel', event => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || Math.abs(event.deltaX) > Math.abs(event.deltaY) || !event.deltaY) return;
    if (document.querySelector('dialog[open], [role="dialog"][aria-modal="true"]')) return;
    if (event.target.closest('input, textarea, select, [contenteditable="true"], .pid-products-slider, .pid-articles-slider')) return;
    if (performance.now() < lockedUntil) { event.preventDefault(); return; }

    const direction = Math.sign(event.deltaY);
    const y = window.scrollY;
    const viewport = window.innerHeight;
    const index = sections.findIndex((section, i) =>
      y < bottom(section) - 2 && (i === sections.length - 1 || y < top(sections[i + 1]) - 2)
    );
    if (index < 0) return;
    const section = sections[index];
    const start = top(section);
    const end = bottom(section);
    let destination;

    if (direction > 0) {
      if (end > y + viewport + 2) {
        event.preventDefault();
        window.scrollTo(0, Math.min(y + event.deltaY, end - viewport));
        return;
      }
      destination = sections[index + 1] && top(sections[index + 1]);
    } else {
      if (y > start + 2) {
        event.preventDefault();
        window.scrollTo(0, Math.max(y + event.deltaY, start));
        return;
      }
      else if (index > 0) {
        const previous = sections[index - 1];
        destination = Math.max(top(previous), bottom(previous) - viewport);
      }
    }
    if (destination == null || Math.abs(destination - y) < 2) return;
    event.preventDefault();
    lockedUntil = performance.now() + 520;
    window.scrollTo({top: destination, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  }, {passive: false});
})();
