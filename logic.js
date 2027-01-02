export const TYPES=['sesso','pompino','leccata','anale','ditalini','spagnola'];
export const TOGETHER_SINCE='2026-04-22';
export const MESI=['Gennaio','Febbraio','Marzo','Aprile','Maggio','Giugno','Luglio','Agosto','Settembre','Ottobre','Novembre','Dicembre'];
export const GIORNI=['Domenica','Lunedì','Martedì','Mercoledì','Giovedì','Venerdì','Sabato'];
export const DOW=['L','M','M','G','V','S','D'];

export function pad(n){
  return String(n).padStart(2,'0');
}

export function isoDate(y,m,d){
  return y+'-'+pad(m+1)+'-'+pad(d);
}

export function monthGrid(y,m){
  const first=new Date(y,m,1);
  return {offset:(first.getDay()+6)%7,days:new Date(y,m+1,0).getDate()};
}

export function monthRange(y,m){
  const next=new Date(y,m+1,1);
  return {from:isoDate(y,m,1),to:isoDate(next.getFullYear(),next.getMonth(),1)};
}

export function typesOnDay(events,iso){
  const here=new Set(events.filter(e=>e.event_date===iso).map(e=>e.type));
  return TYPES.filter(t=>here.has(t));
}

export function countsOnDay(events,iso){
  const c={};
  events.filter(e=>e.event_date===iso).forEach(e=>{c[e.type]=(c[e.type]||0)+1});
  return c;
}

export function monthStats(events){
  const counts={};
  TYPES.forEach(t=>{counts[t]=0});
  events.forEach(e=>{if(e.type in counts) counts[e.type]++});
  return {total:events.length,activeDays:new Set(events.map(e=>e.event_date)).size,counts};
}

function toDate(iso){
  const [y,m,d]=iso.split('-').map(Number);
  return new Date(y,m-1,d);
}

export function daysSince(lastIso,todayIso){
  if(!lastIso) return null;
  return Math.round((toDate(todayIso)-toDate(lastIso))/86400000);
}

export function agoLabel(n){
  if(n===null) return 'mai';
  if(n===0) return 'oggi';
  if(n===1) return 'ieri';
  return n+' giorni fa';
}

export function whoLabel(who,mySlot,names){
  if(who==='both') return 'Insieme';
  const slot=who==='p1'?1:2;
  if(slot===mySlot) return 'Tu';
  return names[slot]||'L\'altro';
}

export function whoFromChoice(choice,mySlot){
  if(choice==='both') return 'both';
  const slot=choice==='me'?mySlot:(mySlot===1?2:1);
  return slot===1?'p1':'p2';
}

const FLOW_SLOT1={sesso:'insieme',anale:'insieme',pompino:'ricevuto',leccata:'dato',ditalini:'dato',spagnola:'ricevuto'};

export function flowOf(type,mySlot){
  const f=FLOW_SLOT1[type];
  if(f==='insieme'||mySlot===1) return f;
  return f==='dato'?'ricevuto':'dato';
}

export const MOMENTS=[
  {k:'not',label:'Notte',range:'00-6'},
  {k:'mat',label:'Mattina',range:'6-12'},
  {k:'pom',label:'Pomeriggio',range:'12-18'},
  {k:'ser',label:'Sera',range:'18-23:59'}
];

export function fasciaOf(hour){
  if(hour>=6&&hour<12) return 'mat';
  if(hour>=12&&hour<18) return 'pom';
  if(hour>=18) return 'ser';
  return 'not';
}

export function whoOf(type){
  const f=FLOW_SLOT1[type];
  if(f==='insieme') return 'both';
  return f==='ricevuto'?'p1':'p2';
}

export function balance(counts,mySlot){
  const b={dati:0,ricevuti:0,insieme:0};
  TYPES.forEach(t=>{
    const n=counts[t]||0;
    const f=flowOf(t,mySlot);
    if(f==='dato') b.dati+=n;
    else if(f==='ricevuto') b.ricevuti+=n;
    else b.insieme+=n;
  });
  b.diff=b.dati-b.ricevuti;
  return b;
}

export function monthKey(iso){
  return iso.slice(0,7);
}

export function monthsStats(events){
  const byKey={};
  events.forEach(e=>{
    const k=monthKey(e.event_date);
    (byKey[k]=byKey[k]||[]).push(e);
  });
  return Object.keys(byKey).sort().reverse().map(key=>{
    const [y,m]=key.split('-').map(Number);
    return {key,y,m:m-1,...monthStats(byKey[key])};
  });
}

export function prevMonthKey(y,m){
  const d=new Date(y,m-1,1);
  return d.getFullYear()+'-'+pad(d.getMonth()+1);
}

export function deltas(cur,prev){
  const d={};
  TYPES.forEach(t=>{d[t]=cur.counts[t]-prev.counts[t]});
  d.total=cur.total-prev.total;
  return d;
}

export function daysTogether(startIso,todayIso){
  return daysSince(startIso,todayIso);
}

export function togetherLabel(startIso,todayIso){
  const a=toDate(startIso);
  const b=toDate(todayIso);
  let months=(b.getFullYear()-a.getFullYear())*12+b.getMonth()-a.getMonth();
  let anchor=new Date(a.getFullYear(),a.getMonth()+months,a.getDate());
  if(anchor>b){
    months--;
    anchor=new Date(a.getFullYear(),a.getMonth()+months,a.getDate());
  }
  const days=Math.round((b-anchor)/86400000);
  const parts=[];
  if(months>=12){
    const y=Math.floor(months/12);
    parts.push(y+(y===1?' anno':' anni'));
    months%=12;
  }
  if(months) parts.push(months+(months===1?' mese':' mesi'));
  if(days||!parts.length) parts.push(days+(days===1?' giorno':' giorni'));
  return parts.join(parts.length>2?', ':' e ').replace(/, ([^,]*)$/,' e $1');
}

export function prevOf(list,i){
  const cur=list[i];
  const next=list[i+1];
  if(next&&next.key===prevMonthKey(cur.y,cur.m)) return next;
  return next?monthStats([]):null;
}

export function heatMap(events,startIso,todayIso,maxWeeks){
  const DAY=864e5;
  const day=iso=>{const [y,m,d]=iso.split('-').map(Number);return Date.UTC(y,m-1,d);};
  const monday=t=>t-((new Date(t).getUTCDay()+6)%7)*DAY;
  const counts={};
  events.forEach(e=>{counts[e.event_date]=(counts[e.event_date]||0)+1;});
  const first=day(startIso);
  const end=day(todayIso);
  const endWeek=monday(end);
  const startWeek=Math.max(monday(first),endWeek-(maxWeeks-1)*7*DAY);
  const cols=Math.round((endWeek-startWeek)/(7*DAY))+1;
  const cells=[];
  const isos=[];
  const labels=[];
  let lastM=-1;
  for(let w=0;w<cols;w++){
    const ws=startWeek+w*7*DAY;
    const m=new Date(ws+3*DAY).getUTCMonth();
    if(m!==lastM){labels.push({col:w,m});lastM=m;}
    for(let i=0;i<7;i++){
      const t=ws+i*DAY;
      const iso=new Date(t).toISOString().slice(0,10);
      const inside=t>=first&&t<=end;
      cells.push(inside?(counts[iso]||0):null);
      isos.push(inside?iso:null);
    }
  }
  return {cols,cells,isos,labels};
}

export function weekdayCounts(events,key){
  const w=[0,0,0,0,0,0,0];
  events.forEach(e=>{
    if(key&&monthKey(e.event_date)!==key) return;
    const [y,m,d]=e.event_date.split('-').map(Number);
    w[(new Date(Date.UTC(y,m-1,d)).getUTCDay()+6)%7]++;
  });
  return w;
}

export function momentCounts(events,key){
  const c={mat:0,pom:0,ser:0,not:0,none:0};
  events.forEach(e=>{
    if(key&&monthKey(e.event_date)!==key) return;
    if(e.moment&&e.moment in c) c[e.moment]++;
    else c.none++;
  });
  const max=Math.max(...MOMENTS.map(m=>c[m.k]));
  c.fav=max>0?MOMENTS.find(m=>c[m.k]===max).k:null;
  return c;
}

const foldChar=c=>c.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();

function fold(str){
  let s='';
  const map=[];
  for(let i=0;i<str.length;i++){
    const f=foldChar(str[i]);
    for(let j=0;j<f.length;j++){s+=f[j];map.push(i);}
  }
  return {s,map};
}

function findRanges(text,q){
  const {s,map}=fold(String(text||''));
  const ranges=[];
  let at=s.indexOf(q);
  while(at!==-1){
    ranges.push([map[at],map[at+q.length-1]+1]);
    at=s.indexOf(q,at+q.length);
  }
  return ranges;
}

export function searchIdeas(ideas,query){
  const q=fold(String(query)).s.trim();
  if(q.length<2) return [];
  const out=[];
  ideas.forEach(i=>{
    const titleRanges=findRanges(i.title,q);
    const noteRanges=findRanges(i.note,q);
    if(titleRanges.length||noteRanges.length) out.push({idea:i,titleRanges,noteRanges});
  });
  return out.sort((a,b)=>a.idea.created_at<b.idea.created_at?1:a.idea.created_at>b.idea.created_at?-1:0);
}

export function searchNotes(events,query){
  const q=fold(String(query)).s.trim();
  if(q.length<2) return [];
  const out=[];
  events.forEach(e=>{
    if(!e.note) return;
    const ranges=findRanges(e.note,q);
    if(ranges.length) out.push({event:e,ranges});
  });
  return out.sort((a,b)=>a.event.event_date<b.event.event_date?1:a.event.event_date>b.event.event_date?-1:0);
}

export function records(events,startIso,todayIso){
  const DAY=864e5;
  const day=iso=>{const [y,m,d]=iso.split('-').map(Number);return Date.UTC(y,m-1,d);};
  const perDay={};
  events.forEach(e=>{perDay[e.event_date]=(perDay[e.event_date]||0)+1;});
  const dates=Object.keys(perDay).sort();
  let best={iso:null,n:0};
  let streak=0;
  let longest=0;
  let prev=null;
  dates.forEach(iso=>{
    if(perDay[iso]>best.n) best={iso,n:perDay[iso]};
    streak=prev!==null&&day(iso)-prev===DAY?streak+1:1;
    if(streak>longest) longest=streak;
    prev=day(iso);
  });
  let current=0;
  if(dates.length){
    const last=day(dates[dates.length-1]);
    const today=day(todayIso);
    if(today-last<=DAY){
      current=1;
      for(let i=dates.length-1;i>0&&day(dates[i])-day(dates[i-1])===DAY;i--) current++;
    }
  }
  let gap=0;
  for(let i=1;i<dates.length;i++) gap=Math.max(gap,(day(dates[i])-day(dates[i-1]))/DAY-1);
  if(dates.length) gap=Math.max(gap,Math.max(0,(day(todayIso)-day(dates[dates.length-1]))/DAY-1));
  const perMonth={};
  events.forEach(e=>{const k=monthKey(e.event_date);perMonth[k]=(perMonth[k]||0)+1;});
  let bestMonth={key:null,n:0};
  Object.keys(perMonth).sort().forEach(k=>{if(perMonth[k]>bestMonth.n) bestMonth={key:k,n:perMonth[k]};});
  const wd=weekdayCounts(events,null);
  const max=Math.max(...wd);
  return {currentStreak:current,longestGap:gap,bestMonth,bestDay:best,longestStreak:longest,favWeekday:max>0?wd.indexOf(max):null,favCount:max,activeDays:dates.length,totalDays:Math.round((day(todayIso)-day(startIso))/DAY)+1};
}

export const IDEA_CATS=['Atti','Posizioni','Luoghi','Fantasie','Kink','Esperienze','Altro'];
export const IDEA_EMOJI=['❤️','🔥','😈','🛏️','🚿','🍷','🕯️','🎭','🪢','💋','🌙'];

export function splitIdeas(ideas,cat){
  const vis=cat?ideas.filter(i=>i.cats.includes(cat)):ideas;
  const byNew=(a,b)=>a.created_at<b.created_at?1:a.created_at>b.created_at?-1:0;
  const todo=vis.filter(i=>!i.done_on).sort(byNew);
  const done=vis.filter(i=>i.done_on).sort((a,b)=>a.done_on<b.done_on?1:a.done_on>b.done_on?-1:byNew(a,b));
  return {todo,done};
}

export function ideaFolders(ideas){
  return IDEA_CATS.map(cat=>{
    const {todo,done}=splitIdeas(ideas,cat);
    return {cat,todo,done,total:todo.length+done.length};
  }).filter(f=>f.cat!=='Altro'||f.total>0);
}

export function cleanFolderPrefs(raw){
  const ok=a=>Array.isArray(a)?a.filter((c,i)=>IDEA_CATS.includes(c)&&a.indexOf(c)===i):[];
  return {order:ok(raw&&raw.order),hidden:ok(raw&&raw.hidden)};
}

export function folderOrder(order){
  const rank=c=>{const i=order.indexOf(c);return i<0?order.length+IDEA_CATS.indexOf(c):i;};
  return [...IDEA_CATS].sort((a,b)=>rank(a)-rank(b));
}

export function reorderCats(order,from,to){
  const full=folderOrder(order);
  if(from===to||from<0||to<0||from>=full.length||to>=full.length) return full;
  const [c]=full.splice(from,1);
  full.splice(to,0,c);
  return full;
}

export function arrangeFolders(folders,prefs){
  const pos=folderOrder(prefs.order);
  return folders.filter(f=>!prefs.hidden.includes(f.cat)).sort((a,b)=>pos.indexOf(a.cat)-pos.indexOf(b.cat));
}

export function pipFill(todoN,doneN,max=8){
  const total=todoN+doneN;
  const count=Math.min(total,max);
  if(total<=max) return {count,filled:doneN};
  let filled=Math.round(doneN/total*count);
  if(doneN&&!filled) filled=1;
  if(todoN&&filled>=count) filled=count-1;
  return {count,filled};
}

export function lastEmoji(text){
  const seg=typeof Intl!=='undefined'&&Intl.Segmenter?[...new Intl.Segmenter('it',{granularity:'grapheme'}).segment(String(text))].map(x=>x.segment):[...String(text)];
  const found=seg.filter(x=>/\p{Extended_Pictographic}/u.test(x));
  return found.length?found[found.length-1]:'';
}

const DAY_MS=864e5;
const utcDay=iso=>{const [y,m,d]=iso.split('-').map(Number);return Date.UTC(y,m-1,d);};
const isoOfDay=t=>new Date(t).toISOString().slice(0,10);
const pctOf=(n,tot)=>tot?Math.round(n/tot*100):0;

export function periodBounds(key){
  const [y,m]=key.split('-').map(Number);
  if(m===undefined) return {kind:'year',y,m:null,from:y+'-01-01',to:y+'-12-31'};
  return {kind:'month',y,m:m-1,from:isoDate(y,m-1,1),to:isoDate(y,m-1,new Date(y,m,0).getDate())};
}

export function prevPeriodKey(key){
  const [y,m]=key.split('-').map(Number);
  return m===undefined?String(y-1):prevMonthKey(y,m-1);
}

function inPeriod(iso,key){
  return iso.startsWith(key);
}

function longestRun(dates){
  let best={len:0,from:null,to:null};
  let run=0;
  let start=null;
  let prev=null;
  dates.forEach(iso=>{
    const t=utcDay(iso);
    if(prev!==null&&t-prev===DAY_MS) run++;
    else{run=1;start=iso;}
    if(run>best.len) best={len:run,from:start,to:iso};
    prev=t;
  });
  return best;
}

export function periodRecap(events,key,sinceIso,todayIso){
  const b=periodBounds(key);
  const evs=events.filter(e=>inPeriod(e.event_date,key));
  const from=b.from<sinceIso?sinceIso:b.from;
  const to=b.to>todayIso?todayIso:b.to;
  const days=Math.max(0,Math.round((utcDay(to)-utcDay(from))/DAY_MS)+1);
  const st=monthStats(evs);
  const perDay={};
  evs.forEach(e=>{perDay[e.event_date]=(perDay[e.event_date]||0)+1;});
  const dates=Object.keys(perDay).sort();
  const byCount=dates.slice().sort((a,c)=>perDay[c]-perDay[a]||(a<c?-1:1));
  const bestDay=byCount.length?{iso:byCount[0],n:perDay[byCount[0]]}:null;
  const topDays=byCount.slice(1,4).map(iso=>({iso,n:perDay[iso]}));
  const favType=TYPES.reduce((a,t)=>st.counts[t]>(a?st.counts[a]:0)?t:a,null);
  const mom={mat:0,pom:0,ser:0,not:0};
  let none=0;
  evs.forEach(e=>{if(e.moment&&e.moment in mom) mom[e.moment]++;else none++;});
  const withMoment=mom.mat+mom.pom+mom.ser+mom.not;
  const momMax=Math.max(mom.mat,mom.pom,mom.ser,mom.not);
  const momFav=momMax>0?MOMENTS.find(x=>mom[x.k]===momMax).k:null;
  const momPct={};
  MOMENTS.forEach(x=>{momPct[x.k]=pctOf(mom[x.k],withMoment);});
  const perMonth=Array(12).fill(0);
  if(b.kind==='year') evs.forEach(e=>{perMonth[Number(e.event_date.slice(5,7))-1]++;});
  const bestM=Math.max(...perMonth);
  const bestMonth=b.kind==='year'&&bestM>0?{m:perMonth.indexOf(bestM),n:bestM,pct:pctOf(bestM,st.total)}:null;
  const prevKey=prevPeriodKey(key);
  const prevTotal=events.filter(e=>inPeriod(e.event_date,prevKey)).length;
  const hasPrev=prevTotal>0&&prevKey+(b.kind==='year'?'-12-31':'-31')>=sinceIso;
  let series=null;
  if(b.kind==='month'){
    series=[];
    let k=key;
    for(let i=0;i<6&&periodBounds(k).to>=sinceIso;i++){
      series.unshift({key:k,m:periodBounds(k).m,total:events.filter(e=>inPeriod(e.event_date,k)).length});
      k=prevPeriodKey(k);
    }
  }
  return {key,kind:b.kind,y:b.y,m:b.m,from,to,days,total:st.total,activeDays:st.activeDays,counts:st.counts,
    fav:favType&&st.counts[favType]>0?{type:favType,n:st.counts[favType],pct:pctOf(st.counts[favType],st.total)}:null,
    bestDay,topDays,
    moments:{...mom,none,withMoment,fav:momFav,pct:momPct},
    streak:longestRun(dates),perMonth,bestMonth,
    prev:hasPrev?{key:prevKey,total:prevTotal}:null,series,dayCounts:perDay};
}

export function recapPeriods(events,sinceIso,todayIso){
  const thisMonth=monthKey(todayIso);
  const thisYear=todayIso.slice(0,4);
  const months=new Set();
  const years=new Set();
  events.forEach(e=>{
    const k=monthKey(e.event_date);
    if(k<thisMonth) months.add(k);
    if(k.slice(0,4)<thisYear) years.add(k.slice(0,4));
  });
  const rows=[];
  months.forEach(k=>rows.push({key:k,kind:'month',sort:k,total:events.filter(e=>inPeriod(e.event_date,k)).length}));
  years.forEach(k=>rows.push({key:k,kind:'year',sort:k+'-13',total:events.filter(e=>inPeriod(e.event_date,k)).length}));
  return rows.sort((a,b)=>a.sort<b.sort?1:-1);
}

export function dueRecaps(rows,todayIso){
  const [y,m]=todayIso.split('-').map(Number);
  const wanted=[];
  if(m===1) wanted.push(String(y-1));
  wanted.push(prevMonthKey(y,m-1));
  return wanted.filter(k=>rows.some(r=>r.key===k));
}

export function ideasRecap(ideas,key){
  const b=periodBounds(key);
  const made=ideas.filter(i=>i.created_at.slice(0,10)<=b.to);
  const doneBy=made.filter(i=>i.done_on&&i.done_on<=b.to);
  const done=made.filter(i=>i.done_on&&i.done_on>=b.from&&i.done_on<=b.to).sort((a,c)=>a.done_on<c.done_on?1:a.done_on>c.done_on?-1:0);
  return {total:made.length,done,left:made.length-doneBy.length,before:doneBy.length-done.length};
}

export const HIS_ACTS=['sesso','pompino','anale','spagnola'];
export const HER_ACTS=['leccata','ditalini'];

export function groupSessions(events){
  const map=new Map();
  events.forEach(e=>{
    const key=e.session_id||e.id;
    if(!map.has(key)) map.set(key,[]);
    map.get(key).push(e);
  });
  return [...map].map(([key,list])=>{
    const items=list.slice().sort((a,b)=>(a.seq||0)-(b.seq||0));
    return {
      key,
      items,
      hasP1:items.some(e=>HIS_ACTS.includes(e.type)),
      hasP2:items.some(e=>HER_ACTS.includes(e.type)),
      came_p1:items[0].came_p1??null,
      came_p2:items[0].came_p2??null
    };
  });
}

export function cameStats(events){
  const zero=()=>({yes:0,total:0});
  const out={p1:zero(),p2:zero(),byType:{}};
  HIS_ACTS.forEach(t=>{out.byType[t]=zero()});
  const add=(c,yes)=>{c.total++;if(yes) c.yes++;};
  groupSessions(events).forEach(s=>{
    if(s.hasP1&&s.came_p1!==null){
      add(out.p1,s.came_p1);
      HIS_ACTS.forEach(t=>{if(s.items.some(e=>e.type===t)) add(out.byType[t],s.came_p1);});
    }
    if(s.hasP2&&s.came_p2!==null) add(out.p2,s.came_p2);
  });
  return out;
}

export const emptyPlace=()=>({place_id:null,place_who:null,place_note:''});

export function stepPlaces(steps){
  let last=emptyPlace();
  return steps.map(s=>{
    if(s.place) last=s.place;
    return last;
  });
}

export function removeStep(steps,i){
  const gone=steps[i];
  const out=steps.filter((_,k)=>k!==i);
  if(gone&&gone.place&&out[i]&&!out[i].place) out[i]={...out[i],place:gone.place};
  return out;
}

export function pickPlace(cur,place){
  if(cur.place_id===place.id) return emptyPlace();
  const who=cur.place_who;
  const keep=who==='altro'||(who&&place.owners.includes(Number(who.slice(1))));
  return {place_id:place.id,place_who:keep?who:null,place_note:who==='altro'?cur.place_note:''};
}

export function pickWho(cur,who){
  const next=cur.place_who===who?null:who;
  return {place_id:cur.place_id,place_who:next,place_note:next==='altro'?cur.place_note:''};
}

export function placeFields(p){
  if(!p||!p.place_id) return emptyPlace();
  return {place_id:p.place_id,place_who:p.place_who||null,place_note:p.place_who==='altro'?(p.place_note||'').trim():''};
}

export function placeLabel(p,places,names){
  const place=p&&places.find(x=>x.id===p.place_id);
  if(!place) return '';
  const who=p.place_who==='altro'?(p.place_note||'').trim()||'altro':p.place_who?names[Number(p.place_who.slice(1))]:'';
  return place.name+(who?' · '+who:'');
}

export function placeStats(events){
  const map=new Map();
  let none=0;
  groupSessions(events).forEach(s=>{
    const here=new Map();
    s.items.forEach(e=>{
      if(!e.place_id) return;
      if(!here.has(e.place_id)) here.set(e.place_id,new Set());
      here.get(e.place_id).add(e.place_who||'none');
    });
    if(!here.size) none++;
    here.forEach((whos,id)=>{
      if(!map.has(id)) map.set(id,{id,total:0,who:{p1:0,p2:0,altro:0,none:0}});
      const row=map.get(id);
      row.total++;
      whos.forEach(w=>row.who[w]++);
    });
  });
  return {rows:[...map.values()].sort((a,b)=>b.total-a.total),none};
}

export const samePlace=(a,b)=>a.place_id===b.place_id&&a.place_who===b.place_who&&a.place_note===b.place_note;

export function placeAllDefault(rows,id){
  const own=placeFields(rows.find(r=>r.id===id));
  return rows.length>1&&rows.every(r=>{
    const p=placeFields(r);
    return r.id===id||!p.place_id||samePlace(p,own);
  });
}

export function placeTargets(rows,id,place,all){
  return rows.filter(r=>(all||r.id===id)&&!samePlace(placeFields(r),place)).map(r=>r.id);
}

export function coinOf(events,iso,filter){
  const day=countsOnDay(events,iso);
  const only=filter&&day[filter]?filter:null;
  const types=TYPES.filter(t=>day[t]&&(!only||t===only));
  const shown=types.length>4?types.slice(0,3):types;
  return {
    types,
    items:shown.map(t=>({type:t,n:day[t]})),
    more:types.length-shown.length,
    acts:types.flatMap(t=>Array(day[t]).fill(t))
  };
}

export function ringSegments(count,radius){
  const length=2*Math.PI*radius;
  const step=length/count;
  const gap=count>1?Math.min(6,step*.35):0;
  return Array.from({length:count},(_,i)=>({dash:step-gap,rest:length-step+gap,offset:-step*i}));
}
