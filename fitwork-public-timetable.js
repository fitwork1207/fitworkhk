(() => {
 const source='https://fitmovehk.com/schedule';
 const date=/^\d{4}-\d{2}-\d{2}$/;
 const time=/^(?:[01]\d|2[0-3]):[0-5]\d$/;
 const specs=[['kwuntong','觀塘','dateInputKT'],['central','中環','dateInputCentral']];
 const clean=s=>String(s||'').trim().replace(/\s+/g,' ');
 function hkDay(){
  const parts = new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Hong_Kong',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts();
  return ['year','month','day'].map(k=>parts.find(p=>p.type===k).value).join('-');
 }
 function category(s){
  return /TRX/i.test(s)?'TRX':/pilates|普拉提|彼拉提/i.test(s)?'Pilates':s.includes('彈床')?'彈床':s.includes('踏板')?'踏板':/伸展|瑜伽|瑜珈/.test(s)?'伸展':'其他';
 }
 function parse(sourceText) {
  if (sourceText.length<5000||sourceText.length>1500000) throw Error('Unexpected timetable size');
  const doc=new DOMParser().parseFromString(sourceText,'text/html');
  const published=[],ranges=[];
  const seen=new Set();
  for(const [key,studio,inputId] of specs){
   const group=doc.querySelector('[data-branch-group="'+key+'"]'), input=doc.getElementById(inputId);
   if(!group||!input||!date.test(input.min)||!date.test(input.max)||input.min>input.max||input.min.slice(0,7)!==input.max.slice(0,7))throw Error('Unrecognised studio or published month');
   let count=0;ranges.push({start:input.min,end:input.max});
   for(const card of group.querySelectorAll('.day-card')){
    const num=Number(clean(card.querySelector('.day-head .dnum')?.textContent));
    if(!Number.isInteger(num)||num<1||num>31)continue;
    const iso=input.min.slice(0,8)+String(num).padStart(2,'0');
    if(iso<input.min||iso>input.max||!Number.isFinite(Date.parse(iso))||new Date(iso).toISOString().slice(0,10)!==iso) continue;
    for(const li of card.querySelectorAll('.slots > li')){
     const [start,end]=clean(li.querySelector(':scope > time')?.textContent).split(/\s*[–—-]\s*/);
     let name=clean(li.querySelector(':scope > span')?.textContent),floor=key==='kwuntong'?'21/F':'';
     const m=name.match(/^([14]\/F)\s*/);if(m){floor=m[1];name=name.slice(m[0].length);}
     if(!time.test(start)||!time.test(end)||start>=end||!name||name.length>64)continue;
     const uid=[iso,start,end,studio,floor,name].join('|');if(seen.has(uid))continue;seen.add(uid);
     published.push({date:iso,start,end,studio,floor,name,category:category(name)});count++;
    }
   }
   if(count<10)throw Error('Insufficient rows');
  }
  if(published.length>650)throw Error('Unexpected amount of rows');
  return {rows:published,range:{start:ranges.map(x=>x.start).sort()[0],end:ranges.map(x=>x.end).sort().at(-1)},mode:'public'};
 }
 const fallback={rows:Array.isArray(window.FITWORK_SCHEDULE)?window.FITWORK_SCHEDULE:[],range:window.FITWORK_SCHEDULE_RANGE,mode:'backup'};
 let ongoing;
 async function get(){
  if(ongoing) return ongoing;
  ongoing=(async()=>{
   try{
    const res=await fetch(source,{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(7000),referrerPolicy:'no-referrer'});
    if(!res.ok||new URL(res.url).origin!=='https://fitmovehk.com')throw Error('Source not available');
    const data=parse(await res.text());
    if(!fallback.range||data.range.end>=fallback.range.end)return data;
   }catch{}
   return fallback;
  })();
  return ongoing;
 }
 window.FitWorkPublicTimetable={get,fallback,hkDay};
})();
