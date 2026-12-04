(() => {
 const form = document.getElementById('fit-contact-form'); if (!form) return;
 const params = new URLSearchParams(location.search);
 for (const key of ['studio','topic']) {
  const select=form.elements.namedItem(key), value=params.get(key);
  if ([...select.options].some(o=>o.value===value)) select.value=value;
 }
 const context=params.get('class');
 if(context)form.elements.namedItem('note').value='想查詢：'+context.slice(0,150);
 form.addEventListener('submit', ev => {
  ev.preventDefault();
  const f=new FormData(form);
  const note=String(f.get('note')||'').trim().slice(0,240);
  const message='你好，我想查詢 FitWork HK '+f.get('topic')+'。\n地點：'+f.get('studio')+(note?'\n補充：'+note:'');
  const recipient = f.get('topic') === '一對一健康飲食' ? '85266748491' : '85252262757';
  const url=new URL('https://wa.me/'+recipient);url.searchParams.set('text',message+'\n來源：FitWork HK 網站｜查詢表格');
  location.assign(url.href);
 });
})();