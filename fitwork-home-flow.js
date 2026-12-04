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
  let pending = false;
  const update = () => {
    header.toggleAttribute('data-scrolled', window.scrollY > 18);
    pending = false;
  };
  window.addEventListener('scroll', () => {
    if (!pending) {
      pending = true;
      window.requestAnimationFrame(update);
    }
  }, {passive:true});
  update();
  const hero = document.querySelector('.hero');
  const photo = hero?.querySelector('.hero-photo');
  const band = document.querySelector('.fc-facts');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  if (!hero || !photo || !band || !('IntersectionObserver' in window)) return;

  let travelFrame = 0;
  let heroInView = false;
  let bandInView = false;
  const syncHero = () => {
    hero.toggleAttribute('data-flow-active', heroInView && !reduce.matches && !document.hidden);
  };
  const move = () => {
    travelFrame = 0;
    if (reduce.matches || document.hidden) return;
    // Read geometry once, then write transform tokens. Do no work off-screen.
    const y = Math.min(13, Math.max(0, -hero.getBoundingClientRect().top * .055));
    const distance = window.innerHeight - band.getBoundingClientRect().top;
    if (heroInView) photo.style.setProperty('--fw-photo-y', y.toFixed(2) + 'px');
    if (bandInView) band.style.setProperty('--fw-band-x', (-Math.max(0, distance) * .23 % 264).toFixed(2) + 'px');
  };
  const queueMotion = () => {
    if (!travelFrame && !reduce.matches && (heroInView || bandInView)) travelFrame = requestAnimationFrame(move);
  };
  const visibility = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.target === hero) heroInView = entry.isIntersecting;
      else bandInView = entry.isIntersecting;
    }
    syncHero();
    queueMotion();
  });
  visibility.observe(hero);
  visibility.observe(band);
  addEventListener('scroll', queueMotion, {passive:true});
  addEventListener('resize', queueMotion, {passive:true});
  document.addEventListener('visibilitychange', () => { syncHero(); queueMotion(); });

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
    syncHero();
    if (reduce.matches) {
      if (travelFrame) cancelAnimationFrame(travelFrame);
      travelFrame = 0;
      photo.style.removeProperty('--fw-photo-y');
      band.style.removeProperty('--fw-band-x');
      for (const animation of running.values()) animation.cancel();
      running.clear();
    } else queueMotion();
  };
  if (reduce.addEventListener) reduce.addEventListener('change', onPreference);
  else reduce.addListener(onPreference);
})();
