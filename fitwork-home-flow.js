(() => {
  const header = document.querySelector('.fc-header');
  const menu = header?.querySelector('.fc-menu');
  if (!header || !menu) return;
  menu.addEventListener('click', e => { if (e.target.closest('a')) menu.open = false; });
  document.addEventListener('click', e => { if (menu.open && !menu.contains(e.target)) menu.open = false; });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.open) {
      menu.open = false;
      menu.querySelector('summary')?.focus();
    }
  });
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let pending = false;
  const update = () => {
    header.toggleAttribute('data-scrolled', window.scrollY > 18);
    if (reduce.matches) header.style.removeProperty('--fw-scroll-progress');
    else {
      const distance = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      header.style.setProperty('--fw-scroll-progress', Math.min(1, scrollY / distance).toFixed(4));
    }
    pending = false;
  };
  window.addEventListener('scroll', () => {
    if (!pending) {
      pending = true;
      window.requestAnimationFrame(update);
    }
  }, {passive:true});
  update();
  const band = document.querySelector('.fc-facts');
  if (!band || !('IntersectionObserver' in window)) return;

  const hero = document.querySelector('.hero');
  let travelFrame = 0;
  let bandInView = false;
  let heroInView = false;
  const move = () => {
    travelFrame = 0;
    if (reduce.matches || document.hidden) return;
    if (bandInView) {
      const distance = innerHeight - band.getBoundingClientRect().top;
      band.style.setProperty('--fw-band-x', (-Math.max(0, distance) * .23 % 264).toFixed(2) + 'px');
    }
    if (heroInView && hero) {
      const shift = Math.max(-16, Math.min(22, -hero.getBoundingClientRect().top * .05));
      hero.style.setProperty('--fw-hero-y', shift.toFixed(2) + 'px');
    }
  };
  const queueMotion = () => {
    if (!travelFrame && !reduce.matches && (bandInView || heroInView)) travelFrame = requestAnimationFrame(move);
  };
  const visibility = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.target === band) bandInView = entry.isIntersecting;
      else if (entry.target === hero) heroInView = entry.isIntersecting;
    }
    queueMotion();
  });
  visibility.observe(band);
  if (hero) visibility.observe(hero);
  addEventListener('scroll', queueMotion, {passive:true});
  addEventListener('resize', queueMotion, {passive:true});
  document.addEventListener('visibilitychange', queueMotion);

  if (!Element.prototype.animate) return;
  const running = new Map();
  const reveals = new IntersectionObserver(entries => {
    let delay = 0;
    for (const {target,isIntersecting} of entries) {
      if (!isIntersecting) continue;
      reveals.unobserve(target);
      if (reduce.matches || target.matches(':focus-within')) continue;
      const anim = target.animate([
        {opacity:.46,translate:'0 14px'},
        {opacity:1,translate:'0 0px'}
      ], {duration:690,delay:Math.min(delay++ * 64,192),fill:'backwards',easing:'cubic-bezier(.18,.72,.24,1)'});
      running.set(target, anim);
      const forget = () => running.delete(target);
      anim.onfinish = forget;
      anim.oncancel = forget;
    }
  }, {threshold:.13,rootMargin:'0px 0px -20px 0px'});
  // No CSS hidden state: initial viewport, anchor jumps, and no-JS remain readable.
  document.querySelectorAll('main > #classes > .block-head,main > #week > div:first-child,main > .journal-row > .block-head,main > #about > *,main > #studios > .fc-heading,main .class-card,main .journal-card,main .fc-studio-grid a').forEach(el => {
    const r = el.getBoundingClientRect();
    if (r.top >= innerHeight - 35 || r.left >= innerWidth) reveals.observe(el);
  });
  const week = document.querySelector('.week-grid');
  if (week) {
    const followWeek = () => {
      if (week.childElementCount && week.getBoundingClientRect().top >= innerHeight - 35) {
        week.querySelectorAll('.week-card').forEach(el => reveals.observe(el));
      }
    };
    followWeek();
    new MutationObserver(followWeek).observe(week,{childList:true});
  }
  document.addEventListener('focusin', ({target}) => {
    for (const [element, animation] of running) if (element.contains(target)) animation.cancel();
  });
  const onPreference = () => {
    if (reduce.matches) {
      if (travelFrame) cancelAnimationFrame(travelFrame);
      travelFrame = 0;
      band.style.removeProperty('--fw-band-x');
      hero?.style.removeProperty('--fw-hero-y');
      for (const animation of running.values()) animation.cancel();
      running.clear();
    } else queueMotion();
    update();
  };
  if (reduce.addEventListener) reduce.addEventListener('change', onPreference);
  else reduce.addListener(onPreference);
})();
