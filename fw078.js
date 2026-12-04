(() => {
 const el = id=>document.getElementById(id);
 const type=el('type'),datesEl=el('dates'), classesEl=el('classes')||document.querySelector('.schedule-results');
 const rowsEl=el('events')||el('scheduleRows')||el('dayRows')||el('results')||el('classList')||classesEl;
 const header=el('dateTitle'), filter=el('studio'), status=el('fit-source-status');
 if(!type||!datesEl||!rowsEl||!header||!filter||!status)return;
 const p=new URLSearchParams(location.search);
 let studio=['觀塘','中環'].includes(p.get('studio'))?p.get('studio'):'全部';
 if([...type.options].some(o=>o.value===p.get('category')))type.value=p.get('category');
 let selected=p.get('date'), ready=window.FitWorkPublicTimetable.fallback, days=[];
 const labels=['日','一','二','三','四','五','六'];
 const weekday=d=>labels[new Date(d+'T12:00:00+08:00').getUTCDay()];
 function tag(t,c,v){const e=document.createElement(t);if(c)e.className=c;if(v)e.textContent=v;return e;}
 function renderSource(data,checking){
  ready=data;
  const today=window.FitWorkPublicTimetable.hkDay(), range=data.range;
  if(!range){status.textContent='暫時未有可顯示課程，請睇 FitMove 公開課表或 WhatsApp 查詢。';return;}
  const past=today>range.end;
  status.textContent=(checking?'正在讀取公開來源；暫顯備份':data.mode==='public'?'已讀取 FitMove 公開課表':'未能讀取公開來源；顯示備份')+' · '+range.start+' 至 '+range.end+(past?'。此課表已過期，唔代表而家有堂。':'。時間及名額請另行確認。');
  let cursor=new Date(range.start+'T12:00:00Z'),finish=new Date(range.end+'T12:00:00Z');
  days=[];while(cursor<=finish&&days.length<62){days.push(cursor.toISOString().slice(0,10));cursor.setUTCDate(cursor.getUTCDate()+1);}
  if(!days.includes(selected))selected=days.includes(today)?today:days.find(x=>x>=today)||days[0];
  render();
 }
 function render(){
  if(!selected)return;
  datesEl.replaceChildren(...days.map(d=>{
   const b=tag('button','datebtn'+(d===selected?' active':'')); b.type='button';b.setAttribute('aria-pressed',String(d===selected));
   b.append(tag('small','','星期'+weekday(d)),tag('b','',String(Number(d.slice(-2)))));b.onclick=()=>{selected=d;render();};return b;
  }));
  filter.querySelectorAll('button').forEach(b=>{b.classList.toggle('active',b.dataset.value===studio);b.setAttribute('aria-pressed',String(b.dataset.value===studio));});
  header.textContent=Number(selected.slice(5,7))+'月'+Number(selected.slice(-2))+'日 · 星期'+weekday(selected);
  const rows=ready.rows.filter(r=>r.date===selected&&(studio==='全部'||r.studio===studio)&&(type.value==='全部'||r.category===type.value)).sort((a,b)=>a.start.localeCompare(b.start));
  if(el('n'))el('n').textContent=rows.length+' 堂';
  if(!rows.length){rowsEl.replaceChildren(tag('p','empty','呢日未有符合篩選條件嘅公開課堂。'));return;}
  rowsEl.replaceChildren(...rows.map(r=>{
   const row=tag('article','event'), tm=tag('div','event-time',r.start+'–'+r.end), info=tag('div','');
   info.append(tag('div','meta',[r.studio,r.floor,r.category].filter(Boolean).join(' · ')),tag('h3','',r.name));
   const link=tag('a','btn out','查詢 ↗');
   const qs=new URLSearchParams({studio:r.studio,topic:'最新課程時間及名額',class:r.name+' · '+r.date+' '+r.start+'–'+r.end});
   link.href='/contact?'+qs.toString();link.setAttribute('aria-label','查詢 '+r.name);
   row.append(tm,info,link);return row;
  }));
 }
 for(const b of filter.querySelectorAll('button'))b.addEventListener('click',()=>{studio=b.dataset.value;render();});
 type.addEventListener('change',render);
 renderSource(ready,true);
 window.FitWorkPublicTimetable.get().then(data=>renderSource(data,false));
})();
