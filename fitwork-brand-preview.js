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
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduce.matches || !window.IntersectionObserver || !Element.prototype.animate) return;
  const observer = new IntersectionObserver(items => {
    for (const item of items) {
      if (!item.isIntersecting) continue;
      observer.unobserve(item.target);
      if (!reduce.matches) item.target.animate(
        [{opacity:.88,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}],
        {duration:280,easing:'cubic-bezier(.2,.65,.3,1)'}
      );
    }
  }, {threshold:.12});
  for (const section of document.querySelectorAll('main > .editorial-row, main > .studio-section, main > .fc-locations, main > .fc-central-programs')) {
    if (section.getBoundingClientRect().top >= window.innerHeight) observer.observe(section);
  }
})();
