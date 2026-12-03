/* Zine pages: highlighter swipes and doodle strokes draw on once as they enter the view. */
(function () {
  'use strict';

  // Every stroke gets its own length so the draw-on is exact.
  document.querySelectorAll('.doodle path, .doodle line, .doodle polyline').forEach((el) => {
    if (typeof el.getTotalLength === 'function') {
      el.style.setProperty('--len', Math.ceil(el.getTotalLength()) + 1);
    }
  });

  const targets = document.querySelectorAll('.swipe, .doodle');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Automated captures (navigator.webdriver) and reduced motion get the static, fully drawn page.
  if (reduce || navigator.webdriver || !('IntersectionObserver' in window)) return;

  // Only now opt in to the hidden start state, so a blocked script still ships drawn strokes.
  document.documentElement.classList.add('js-anim');

  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('on');
        io.unobserve(entry.target);
      }
    }
  }, { rootMargin: '0px 0px -12% 0px' });
  targets.forEach((el) => io.observe(el));
})();
