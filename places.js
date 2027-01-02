import {placeLabel,placeStats} from './logic.js';

const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

const ICONS={
  bed:'<path d="M3 18V7M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5"/><circle cx="7" cy="11" r="1.8"/>',
  sofa:'<path d="M5 11V8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3"/><path d="M3 12a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v6H3zM6 18v2M18 18v2"/>',
  shower:'<path d="M5 21V6a3 3 0 0 1 6 0v1M8 10a4 4 0 0 1 7 0zM9 13v1M12 14v2M15 13v1M11 18v1M16 17v1"/>',
  car:'<path d="M4 17v-4l2-5h12l2 5v4zM4 13h16M7 17v2M17 17v2"/><circle cx="7.5" cy="15" r=".6"/><circle cx="16.5" cy="15" r=".6"/>',
  pin:'<path d="M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/>'
};

export const placeIcon=k=>'<svg class="plc-i" viewBox="0 0 24 24" aria-hidden="true">'+(ICONS[k]||ICONS.pin)+'</svg>';

export function placeLine(p,places,names){
  const place=places.find(x=>x.id===p.place_id);
  return place?'<span class="plc-w">'+placeIcon(place.icon)+esc(placeLabel(p,places,names))+'</span>':'';
}

export function placePill(p,places,names,i,open){
  const place=places.find(x=>x.id===p.place_id);
  return '<button class="plc-pill'+(place?'':' none')+'" data-act="pl-open" data-i="'+i+'" aria-expanded="'+open+'">'+placeIcon(place?place.icon:'pin')+'<span>'+(place?esc(placeLabel(p,places,names)):'Dove?')+'</span></button>';
}

export function placePicker(p,places,names,i){
  const list=places.filter(x=>!x.archived||x.id===p.place_id);
  const cur=places.find(x=>x.id===p.place_id);
  let h='<div class="plc-pk"><div class="plc-list">'+list.map(x=>'<button class="plc-c" data-act="pl-set" data-i="'+i+'" data-v="'+x.id+'" aria-pressed="'+(x.id===p.place_id)+'">'+placeIcon(x.icon)+esc(x.name)+'</button>').join('')+'<button class="plc-c add" data-act="pl-manage">+ Nuovo</button></div>';
  if(cur){
    const other=p.place_who==='altro';
    h+='<div class="plc-who">'+(cur.owners.length?'<div class="plc-own">'+cur.owners.map(n=>'<button data-act="pl-who" data-i="'+i+'" data-v="p'+n+'" aria-pressed="'+(p.place_who==='p'+n)+'">'+esc(names[n])+'</button>').join('')+'</div>':'')
      +'<button class="plc-mini'+(other?' on':'')+'" data-act="pl-who" data-i="'+i+'" data-v="altro" aria-pressed="'+other+'">altro</button>'
      +(other?'<input class="note" type="text" maxlength="30" data-act="pla-'+i+'" data-plnote="'+i+'" value="'+esc(p.place_note||'')+'" placeholder="due parole, se vuoi (es. hotel)" aria-label="Dove, in due parole">':'')+'</div>';
  }
  return h+'<div class="plc-mng"><button class="plc-mini" data-act="pl-manage">Modifica luoghi</button></div></div>';
}

export function placeEditor(places,names,opt){
  const dis=opt.disabled?' disabled':'';
  const list=places.filter(x=>!x.archived);
  return '<div class="sh-hd"><div class="sh-tt">I vostri luoghi<small>Valgono per tutti e due</small></div><button class="sh-x" data-act="pl-close" aria-label="Chiudi">×</button></div><div class="sh-bd">'
    +list.map(x=>'<div class="plc-ed"><div class="plc-r"><span class="plc-box">'+placeIcon(x.icon)+'</span><input class="note" type="text" maxlength="24" data-act="pln-'+x.id+'" data-plname="'+x.id+'" value="'+esc(x.name)+'" aria-label="Nome del luogo"'+dis+'><button class="s-cn" data-act="pl-del" data-v="'+x.id+'" aria-label="Togli '+esc(x.name)+'"'+dis+'>×</button></div>'
      +'<div class="plc-ow">Di chi:'+[1,2].map(n=>'<button class="plc-c" data-act="pl-own" data-v="'+x.id+'" data-n="'+n+'" aria-pressed="'+x.owners.includes(n)+'"'+dis+'>'+esc(names[n])+'</button>').join('')+'</div></div>').join('')
    +'<div class="plc-ed"><div class="plc-r"><span class="plc-box">'+placeIcon('pin')+'</span><input class="note" type="text" maxlength="24" data-act="pl-new-name" data-plnew value="'+esc(opt.draft)+'" placeholder="Nuovo luogo" aria-label="Nuovo luogo"'+dis+'><button class="s-sv" data-act="pl-add"'+dis+'>Aggiungi</button></div></div>'
    +'<p class="hint-s">Un luogo tolto resta scritto negli atti già salvati.</p></div><div class="sh-ft"><button class="cta" data-act="pl-close">Fatto</button></div>';
}

export function placeCard(events,places,names,open){
  const stats=placeStats(events);
  const rows=stats.rows.filter(r=>places.some(x=>x.id===r.id));
  let h='<div class="s-card"><div class="lab">I vostri posti <span class="sub">sessioni</span></div>';
  if(!rows.length) return h+'<p class="empty">Scegli il luogo quando segni un atto e qui compare la classifica.</p></div>';
  const max=rows[0].total;
  h+=rows.map((r,i)=>{
    const place=places.find(x=>x.id===r.id);
    const on=open===r.id;
    const detail=[[names[1],r.who.p1],[names[2],r.who.p2],['Altro',r.who.altro],['Non indicato',r.who.none]].filter(d=>d[1]);
    return '<button class="plc-row'+(i?'':' mx')+'" data-act="pl-stat" data-v="'+r.id+'" aria-expanded="'+on+'">'+placeIcon(place.icon)+'<span class="nm">'+esc(place.name)+'</span><span class="bar"><i style="width:'+Math.round(r.total/max*100)+'%"></i></span><b>'+r.total+'</b><span aria-hidden="true">'+(on?'⌄':'›')+'</span></button>'
      +(on?'<div class="plc-sub">'+detail.map(d=>'<div><span>'+esc(d[0])+'</span><b>'+d[1]+'</b></div>').join('')+'</div>':'');
  }).join('');
  if(stats.none) h+='<div class="plc-none"><span>Non indicato</span><b>'+stats.none+'</b></div>';
  return h+'</div>';
}
