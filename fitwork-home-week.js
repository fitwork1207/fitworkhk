(() => {
 const show=document.querySelector('.week-grid'), status=document.getElementById('fit-home-source'), source=window.FitWorkPublicTimetable;
 if(!show||!status||!source)return;
 source.get().then(data=>{
  const today=source.hkDay();const days=[...new Set(data.rows.map(r=>r.date).filter(d=>d>=today))].sort().slice(0,5);
  const seen=new Set();
  if(!days.length){status.textContent='暫未有可顯示嘅未來課堂，請開啟完整課表。';show.replaceChildren();return;}
  status.textContent=data.mode==='public'?'資料來自 FitMove 公開課表，並非即時名額。':'顯示已備份公開課表，名額請另行確認。';
  show.replaceChildren(...days.map(d=>{
   const forDay=data.rows.filter(r=>r.date===d).sort((a,b)=>a.start.localeCompare(b.start));
   const row=forDay.find(r=>!seen.has(r.category))||forDay[0];seen.add(row.category);
   const a=document.createElement('a');a.className='week-card';a.href='/class-schedule?'+new URLSearchParams({date:d,studio:row.studio,category:row.category});
   for(const [tag,value] of [['small',d.slice(5).replace('-','.')+' · '+row.studio],['strong',row.name],['time',row.start]]){const e=document.createElement(tag);e.textContent=value;a.append(e);}
   return a;
  }));
 });
})();
