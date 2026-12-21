// The ring itself is the clock. Finishing a lap advances the visible slide.
function pidSlideClock(section, button, advance) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false, paused = false;
  button.innerHTML = '<svg class="slide-clock" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" stroke="#1b90873d"/><circle cx="20" cy="20" r="18" pathLength="100" stroke="#48b69c" stroke-dasharray="100" transform="rotate(-90 20 20)"/></svg>';
  const ring = button.querySelector('circle:last-child');
  const lap = ring.animate([{strokeDashoffset:100}, {strokeDashoffset:0}], {
    duration: 10000, fill: 'both', easing: 'linear'
  });
  lap.pause();
  lap.onfinish = advance;
  function sync() {
    button.setAttribute('aria-pressed', String(paused || reduced.matches));
    button.disabled = reduced.matches;
    button.setAttribute('aria-label', paused || reduced.matches ? 'شروع پخش خودکار' : 'توقف پخش خودکار');
    if (paused || reduced.matches || !visible || document.hidden || section.querySelector('a:focus-visible')) lap.pause();
    else lap.play();
  }
  button.addEventListener('click', () => { paused = !paused; sync(); });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(section);
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
  section.addEventListener('focusin', sync);
  section.addEventListener('focusout', () => queueMicrotask(sync));
  sync();
  return () => { lap.currentTime = 0; sync(); };
}
