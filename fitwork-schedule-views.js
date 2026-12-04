(() => {
  const views = document.getElementById('fit-schedule-views');
  const photo = document.getElementById('fit-photo-view');
  const list = document.getElementById('fit-list-view');
  if (!views || !photo || !list) return;
  const showPhoto = views.querySelector('[aria-controls="fit-photo-view"]');
  const showList = views.querySelector('[aria-controls="fit-list-view"]');
  const studios = photo.querySelector('.fit-photo-studios');
  const params = new URLSearchParams(location.search);
  const now = window.FitWorkPublicTimetable?.hkDay?.() || new Intl.DateTimeFormat('sv-SE', {timeZone: 'Asia/Hong_Kong', year: 'numeric', month: '2-digit', day: '2-digit'}).format(new Date());
  const current = now >= photo.dataset.start && now <= photo.dataset.end;
  const preselected = ['date', 'studio', 'category'].some(key => params.has(key));
  function setMode(mode) {
    photo.hidden = mode !== 'photo';
    list.hidden = mode !== 'list';
    showPhoto.setAttribute('aria-pressed', String(mode === 'photo'));
    showList.setAttribute('aria-pressed', String(mode === 'list'));
  }
  function selectStudio(studio) {
    studios.querySelectorAll('[data-branch]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.branch === studio)));
    photo.querySelectorAll('[data-photo-studio]').forEach(poster => { poster.hidden = poster.dataset.photoStudio !== studio; });
  }
  if (!current) {
    showPhoto.textContent = '圖片存檔';
    document.getElementById('fit-photo-note').textContent = '呢批圖片係 2026 年 12 月存檔，唔係最新課表。請用「按日搵堂」睇已公布時間。';
  }
  selectStudio(params.get('studio') === '中環' ? '中環' : '觀塘');
  studios.hidden = false;
  views.hidden = false;
  setMode(current && !preselected ? 'photo' : 'list');
  showPhoto.addEventListener('click', () => setMode('photo'));
  showList.addEventListener('click', () => setMode('list'));
  studios.addEventListener('click', event => {
    const button = event.target.closest('button[data-branch]');
    if (button) selectStudio(button.dataset.branch);
  });
})();
