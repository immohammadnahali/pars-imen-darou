/* Native RTL scroll on narrow screens; rotate the three original desktop cards. */
(() => {
  'use strict';
  const section = document.getElementById('pid-articles');
  if (!section) return;
  const track = section.querySelector('.pid-knowledge-track');
  const cards = [...track.children];
  const previous = section.querySelector('[data-articles-direction="prev"]');
  const next = section.querySelector('[data-articles-direction="next"]');
  const pagination = section.querySelector('.pid-knowledge-pagination');
  const status = section.querySelector('.pid-knowledge-sr');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let positions = [], active = 0, frame = 0, allVisible = false;
  const offset = () => Math.abs(track.scrollLeft);
  function sync() {
    if (!allVisible) active = positions.reduce((best, position, index) =>
      Math.abs(position - offset()) < Math.abs(positions[best] - offset()) ? index : best, 0);
    [...pagination.children].forEach((dot, index) => dot.setAttribute('aria-current', String(index === active)));
    previous.disabled = !allVisible && active === 0;
    next.disabled = !allVisible && active === positions.length - 1;
    status.textContent = allVisible ? `شروع از مقاله: ${cards[active].querySelector('h3').textContent}` : `موقعیت ${(active + 1).toLocaleString('fa-IR')} از ${positions.length.toLocaleString('fa-IR')}`;
  }
  function go(index) {
    if (allVisible) {
      const direction = index >= active ? -1 : 1;
      active = (index + cards.length) % cards.length;
      // Move the actual nodes; article IDs, links and total count never change.
      track.replaceChildren(...cards.slice(active), ...cards.slice(0, active));
      if (!reduced.matches) [...track.children].forEach(card => card.animate([
        { opacity: .65, transform: `translateX(${direction * 24}px)` },
        { opacity: 1, transform: 'translateX(0)' }
      ], { duration: 560, easing: 'cubic-bezier(.22,1,.36,1)' }));
      sync();
      return;
    }
    const target = positions[Math.max(0, Math.min(positions.length - 1, index))];
    track.scrollTo({ left: -target, behavior: reduced.matches ? 'instant' : 'smooth' });
  }
  function measure() {
    const max = Math.max(0, track.scrollWidth - track.clientWidth);
    const desktop = max <= 2;
    if (desktop !== allVisible) {
      track.replaceChildren(...cards);
      track.scrollLeft = 0;
      active = 0;
    }
    allVisible = desktop;
    const step = cards[0].getBoundingClientRect().width + parseFloat(getComputedStyle(track).gap);
    positions = allVisible ? cards.map((_, index) => index) : [0];
    if (!allVisible) {
      for (let value = step; value < max - 2; value += step) positions.push(value);
      if (max > 2) positions.push(max);
    }
    pagination.replaceChildren(...positions.map((_, index) => {
      const dot = document.createElement('button');
      dot.type = 'button'; dot.className = 'pid-knowledge-dot';
      dot.setAttribute('aria-label', allVisible ? `شروع از مقاله: ${cards[index].querySelector('h3').textContent}` : `نمایش موقعیت ${(index + 1).toLocaleString('fa-IR')} مقالات`);
      dot.setAttribute('aria-controls', track.id);
      dot.addEventListener('click', () => go(index));
      return dot;
    }));
    sync();
  }
  previous.addEventListener('click', () => go(active - 1));
  next.addEventListener('click', () => go(active + 1));
  track.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault(); go(active + (event.key === 'ArrowLeft' ? 1 : -1));
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault(); go(event.key === 'Home' ? 0 : positions.length - 1);
    }
  });
  track.addEventListener('scroll', () => {
    cancelAnimationFrame(frame); frame = requestAnimationFrame(sync);
  }, { passive: true });
  new ResizeObserver(measure).observe(track);
  measure();
})();
