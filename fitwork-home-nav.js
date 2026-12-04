(() => {
  const menu = document.querySelector('.fw-home-header .top-menu');
  if (menu) {
    menu.addEventListener('click', (event) => {
      if (event.target.closest('a')) menu.open = false;
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menu.open) {
        menu.open = false;
        menu.querySelector('summary')?.focus();
      }
    });
  }

  // All content is visible by default. Add a small reveal only below the first viewport.
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!('IntersectionObserver' in window) || !window.Element?.prototype?.animate || reduce.matches) return;
  const running = new Set();
  const mediaChange = () => {
    if (reduce.matches) {
      observers.disconnect();
      for (const animation of running) animation.cancel();
      running.clear();
    }
  };
  const observers = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      observers.unobserve(target);
      if (reduce.matches) return;
      const a = target.animate(
        [{ opacity: 0.84, transform: 'translateY(8px)' }, { opacity: 1, transform: 'translateY(0)' }],
        { duration: 320, easing: 'cubic-bezier(.2,.7,.3,1)' }
      );
      running.add(a);
      a.onfinish = a.oncancel = () => running.delete(a);
    });
  }, { threshold: 0.12 });
  reduce.addEventListener?.('change', mediaChange);
  for (const section of document.querySelectorAll('main > .editorial-row, main > #about')) {
    if (section.getBoundingClientRect().top >= window.innerHeight) observers.observe(section);
  }
})();
