import {TYPES,MOMENTS,MESI,GIORNI,monthGrid,periodBounds} from './logic.js';

const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const mese=m=>MESI[m].toLowerCase();
const breve=m=>MESI[m].slice(0,3).toLowerCase();
const plural=(n,one,many)=>n===1?one:many;
const num=n=>n.toLocaleString('it-IT');
const GO='<svg class="go" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
const MOM_IS={mat:'è mattina',pom:'è pomeriggio',ser:'è sera',not:'è notte'};
const MOM_RANGE={mat:'tra le 6 e le 12',pom:'tra le 12 e le 18',ser:'tra le 18 e mezzanotte',not:'tra mezzanotte e le 6'};
const MONTH_LETTERS='GFMAMGLASOND';

function dateParts(iso){
  const [y,m,d]=iso.split('-').map(Number);
  return {y,m:m-1,d,dow:new Date(y,m-1,d).getDay()};
}

function longDate(iso){
  const p=dateParts(iso);
  return GIORNI[p.dow].toLowerCase()+' '+p.d+' '+mese(p.m);
}

function shortDay(iso){
  const p=dateParts(iso);
  return GIORNI[p.dow].toLowerCase()+' '+p.d;
}

function dayMonth(iso){
  const p=dateParts(iso);
  return p.d+' '+breve(p.m);
}

export function periodTitle(key){
  const b=periodBounds(key);
  return b.kind==='year'?'Anno '+b.y:MESI[b.m]+' '+b.y;
}

export function periodLabel(key){
  const b=periodBounds(key);
  return b.kind==='year'?'del '+b.y:'di '+mese(b.m);
}

function max(items){
  return Math.max(1,...items.map(x=>x.v));
}

function hero(big,unit,cls){
  return '<div class="hero'+(cls?' '+cls:'')+'">'+big+(unit?'<small>'+unit+'</small>':'')+'</div>';
}

function line(t){
  return '<p class="ln">'+t+'</p>';
}

function bars(items,fat){
  const m=max(items);
  return items.map(x=>{
    const sw=x.c?'<i class="sd" style="background:var('+x.c+')"></i>':'';
    return '<div class="sbar'+(x.hi?' hi':'')+'"><span class="al">'+sw+x.n+'</span><span class="tr'+(fat?' fat':'')+'"><i style="--w:'+(x.v/m)+'"></i></span><span class="av">'+x.v+'</span></div>';
  }).join('');
}

function cols(items){
  const m=max(items);
  return '<div class="cols">'+items.map(x=>'<div class="cc'+(x.hi?' hi':'')+'"><span class="cv">'+x.v+'</span><span class="cb"><i style="--h:'+(x.v/m)+'"></i></span><span class="cl">'+x.n+'</span></div>').join('')+'</div>';
}

function pctBar(items,hiIdx){
  return '<div class="sk2">'+items.map((x,k)=>'<i style="flex:'+Math.max(x.v,1)+';background:'+(k===hiIdx?'var(--gold)':'var(--ln)')+'"></i>').join('')+'</div>'
    +'<div class="lg">'+items.map((x,k)=>'<span'+(k===hiIdx?' class="hi"':'')+'>'+x.n+' '+x.v+'%</span>').join('')+'</div>';
}

function calendar(y,m,cell,flat){
  const g=monthGrid(y,m);
  let c='';
  for(let k=0;k<g.offset;k++) c+='<i class="p"></i>';
  for(let d=1;d<=g.days;d++){
    const v=cell(d);
    c+='<i class="'+v.cls+'">'+d+'</i>';
  }
  return '<div class="hw">'+'LMMGVSD'.split('').map(x=>'<span>'+x+'</span>').join('')+'</div><div class="hg'+(flat?' flat':'')+'">'+c+'</div>';
}

function card(eb,head,body){
  return '<article class="sc"><div class="eb">'+eb+'</div>'+head+'<div class="vis">'+body+'</div></article>';
}

function actBars(r){
  const list=TYPES.map(t=>({n:cap(t),v:r.counts[t],c:'--c-'+t,type:t})).sort((a,b)=>b.v-a.v||TYPES.indexOf(a.type)-TYPES.indexOf(b.type));
  list[0].hi=1;
  return bars(list);
}

function totalCard(r){
  const b=periodBounds(r.key);
  const rec=r.bestDay?Number(r.bestDay.iso.slice(8)):0;
  const grid=calendar(b.y,b.m,d=>{
    const iso=r.key+'-'+String(d).padStart(2,'0');
    const n=r.dayCounts[iso]||0;
    return {cls:(n?'l'+Math.min(n,4):'')+(d===rec?' rec':'')};
  });
  return card('Il totale',hero(r.total,plural(r.total,'atto','atti'))+line('in '+r.activeDays+' '+plural(r.activeDays,'giorno','giorni')+' su '+r.days),grid);
}

function favCard(r,whole){
  if(!r.fav) return null;
  return card('Atto preferito',hero(r.fav.pct+'%','sono '+cap(r.fav.type)+', '+r.fav.n+' '+plural(r.fav.n,'volta','volte')+' su '+r.total)+line('tutti gli atti '+(whole?'dell\'anno':'del mese')),actBars(r));
}

function recordCard(r){
  if(!r.bestDay) return null;
  const n=r.bestDay.n;
  const dots='<div class="big4">'+Array(Math.min(n,10)).fill('<i></i>').join('')+'</div>';
  const others=r.topDays.length?'<p class="cap">Altri giorni forti</p><ul class="rec3">'+r.topDays.map(x=>'<li>'+shortDay(x.iso)+'<small>'+x.n+' '+plural(x.n,'atto','atti')+'</small></li>').join('')+'</ul>':'';
  return card('Giorno record',hero(n,plural(n,'atto','atti')+' in un solo giorno')+line(longDate(r.bestDay.iso)),dots+others);
}

function momentCard(r,title){
  const m=r.moments;
  if(!m.fav) return null;
  const items=MOMENTS.map(x=>({n:x.label,v:m[x.k],hi:x.k===m.fav?1:0}));
  const pcts=MOMENTS.map(x=>({n:x.label,v:m.pct[x.k]}));
  const hiIdx=MOMENTS.findIndex(x=>x.k===m.fav);
  const senza=m.none?' · '+m.none+' senza fascia':'';
  return card(title,hero(m.pct[m.fav]+'%','delle volte '+MOM_IS[m.fav])+line(m[m.fav]+' su '+m.withMoment+' '+plural(m.withMoment,'atto','atti')+' con la fascia, '+MOM_RANGE[m.fav]+senza),cols(items)+'<div class="gap"></div>'+pctBar(pcts,hiIdx));
}

function compareMonthCard(r){
  if(!r.prev) return null;
  const diff=r.total-r.prev.total;
  const pm=periodBounds(r.prev.key).m;
  const sign=diff>0?'+'+diff:diff<0?'-'+(-diff):'0';
  const text=diff===0?'uguale a '+mese(pm):'rispetto a '+mese(pm);
  const series=r.series.map(x=>({n:breve(x.m),v:x.total,hi:x.key===r.key?1:0}));
  return card('Confronto',hero(sign,text)+line(r.prev.total+' '+plural(r.prev.total,'atto','atti')+' a '+mese(pm)+', '+r.total+' a '+mese(r.m)),cols(series));
}

function ideasCard(ideas,r){
  const head=hero('…','','h5');
  if(!ideas||ideas.status==='loading') return card('Idee fatte',head+line('Carico le idee…'),'');
  if(ideas.status==='off') return card('Idee fatte',head+line(esc(ideas.msg||'Le idee si leggono solo con la rete')),'');
  const d=ideas.data;
  if(!d.done.length) return null;
  const when=r.kind==='year'?'dell\'anno':'del mese';
  const extra=d.before?' · altre '+d.before+' già '+plural(d.before,'fatta','fatte')+' prima':'';
  const shown=d.done.slice(0,5);
  const rest=d.done.length-shown.length;
  const list='<ul class="idl">'+shown.map(i=>'<li><i>&#10003;</i><b>'+esc(i.title)+'</b><small>'+dayMonth(i.done_on)+'</small></li>').join('')+(rest?'<li class="mut"><b>e altre '+rest+' '+plural(rest,'fatta','fatte')+'</b></li>':'')+'</ul>';
  const w=d.total?d.done.length/d.total:0;
  return card('Idee fatte',hero(d.done.length+'/'+d.total,'idee fatte '+when,'h5')+line(d.left===0?'non ne resta nessuna da fare':'ne '+plural(d.left,'resta','restano')+' '+d.left+' da fare'+extra),
    '<div class="sbar hi one"><span class="tr fat"><i style="--w:'+w+'"></i></span></div>'+list);
}

function yearCard(r){
  const head=hero(r.total,plural(r.total,'atto','atti')+' nel '+r.y);
  let t='in '+r.activeDays+' '+plural(r.activeDays,'giorno','giorni')+' su '+r.days;
  let body='';
  if(r.prev){
    const diff=r.total-r.prev.total;
    t+=diff===0?', come nel '+(r.y-1):', '+Math.abs(diff)+(diff>0?' più':' meno')+' del '+(r.y-1);
    body=bars([{n:String(r.y),v:r.total,hi:1},{n:String(r.y-1),v:r.prev.total}],1);
  }else{
    body='<div class="sbar hi one"><span class="tr fat"><i style="--w:'+(r.days?r.activeDays/r.days:0)+'"></i></span></div><p class="cap">'+Math.round(r.days?r.activeDays/r.days*100:0)+'% dei giorni con almeno un atto</p>';
  }
  return card('Il vostro anno',head+line(t),body);
}

function bestMonthCard(r){
  if(!r.bestMonth) return null;
  const bm=r.bestMonth;
  const strip='<div class="mst">'+r.perMonth.map((v,k)=>'<div class="'+(k===bm.m?'g':'')+'" style="flex:'+(v||.2)+'"><i></i><span>'+MONTH_LETTERS[k]+'</span></div>').join('')+'</div>';
  const items=r.perMonth.map((v,k)=>({n:MONTH_LETTERS[k],v,hi:k===bm.m?1:0}));
  return card('Mese migliore',hero(bm.pct+'%','dell\'anno è stato '+mese(bm.m),'h4')+line(bm.n+' '+plural(bm.n,'atto','atti')+' su '+r.total),strip+cols(items));
}

function streakCard(r){
  const s=r.streak;
  if(s.len<2) return null;
  const a=dateParts(s.from);
  const b=dateParts(s.to);
  const same=a.m===b.m&&a.y===b.y;
  const text=same?'dal '+a.d+' al '+b.d+' '+mese(a.m):'dal '+a.d+' '+mese(a.m)+' al '+b.d+' '+mese(b.m);
  const lastInMonth=same?b.d:new Date(a.y,a.m+1,0).getDate();
  const grid=calendar(a.y,a.m,d=>({cls:d>=a.d&&d<=lastInMonth?'on':''}),true);
  return card('Serie più lunga',hero(s.len,'giorni di fila')+line(text),grid);
}

function togetherCard(r,together){
  const dots=[];
  const start=new Date(r.from+'T00:00:00Z').getTime();
  for(let k=0;k<r.days;k++){
    const iso=new Date(start+k*864e5).toISOString().slice(0,10);
    dots.push('<i class="'+(r.dayCounts[iso]?'a':'')+'"></i>');
  }
  return card('Giorni insieme',hero(num(together),'giorni insieme','h5')+line(r.activeDays+' '+plural(r.activeDays,'giorno','giorni')+' con un atto su '+r.days),'<div class="dm">'+dots.join('')+'</div>');
}

export function recapCards(r,ctx){
  const ideas=ctx&&ctx.ideas;
  const list=r.kind==='year'
    ?[yearCard(r),bestMonthCard(r),favCard(r,true),streakCard(r),momentCard(r,'Fascia preferita'),ideasCard(ideas,r),togetherCard(r,ctx.together)]
    :[totalCard(r),favCard(r,false),recordCard(r),momentCard(r,'Fascia oraria'),compareMonthCard(r),ideasCard(ideas,r)];
  return list.filter(Boolean);
}

export function storyOpen(key){
  return '<div class="story" role="dialog" aria-modal="true" aria-label="Riepilogo '+periodTitle(key)+'">';
}

export function recapStoryInner(key,cards,i){
  const n=cards.length;
  let segs='';
  for(let k=0;k<n;k++) segs+='<i'+(k<=i?' class="on"':'')+'></i>';
  return '<div class="seg">'+segs+'</div>'
    +'<div class="sh"><span class="st">'+periodTitle(key)+'</span><button class="x" data-act="story-close" aria-label="Chiudi riepilogo">&times;</button></div>'
    +cards[i]
    +(i>0?'<button class="zl" data-act="story-prev" aria-label="Scheda precedente"></button>':'')
    +(i<n-1?'<button class="zr" data-act="story-next" aria-label="Scheda successiva"></button>':'<div class="fin"><button data-act="story-close">Chiudi</button></div>')
    +(i===0&&n>1?'<p class="shint">Tocca a destra per andare avanti</p>':'');
}

export function recapStory(key,cards,i){
  return storyOpen(key)+recapStoryInner(key,cards,i)+'</div>';
}

export function recapEntry(r){
  let d='';
  if(r.prev){
    const diff=r.total-r.prev.total;
    const b=periodBounds(r.prev.key);
    d='<span class="dl">'+(diff>0?'+'+diff:diff<0?'-'+(-diff):'=')+' su '+(b.kind==='year'?b.y:mese(b.m))+'</span>';
  }
  return '<div class="rcx"><button class="x" data-act="recap-x" aria-label="Chiudi riepilogo">&times;</button><button class="rc-main" data-act="story-open" data-v="'+r.key+'"><div class="eb">Riepilogo '+periodLabel(r.key)+'</div>'
    +'<div class="rc-top"><span class="big">'+r.total+'</span><span class="rc-l">'+plural(r.total,'atto','atti')+' in '+r.activeDays+' '+plural(r.activeDays,'giorno','giorni')+'</span>'+d+'</div>'
    +'<span class="rc-go">Vedi il riepilogo'+GO+'</span></button></div>';
}

export function recapRows(rows,dueKeys){
  if(!rows.length) return '';
  return '<div class="rcl"><div class="lab">Riepiloghi</div>'+rows.map(r=>'<button class="rw" data-act="story-open" data-v="'+r.key+'"><span>'+periodTitle(r.key)+'</span>'+(dueKeys.includes(r.key)?'<em>nuovo</em>':'')+'<b>'+r.total+'<small>'+plural(r.total,'atto','atti')+'</small></b>'+GO+'</button>').join('')+'</div>';
}
