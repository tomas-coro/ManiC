import {periodRecap,recapPeriods,dueRecaps,ideasRecap,TYPES,MESI,GIORNI,DOW,isoDate,monthGrid,monthRange,typesOnDay,countsOnDay,monthStats,daysSince,agoLabel,flowOf,MOMENTS,fasciaOf,whoOf,TOGETHER_SINCE,balance,monthKey,monthsStats,prevMonthKey,prevOf,daysTogether,togetherLabel,heatMap,weekdayCounts,records,momentCounts,searchNotes,IDEA_CATS,IDEA_EMOJI,splitIdeas,lastEmoji,ideaFolders,pipFill,cleanFolderPrefs,folderOrder,reorderCats,arrangeFolders,emptyPlace,stepPlaces,removeStep,pickPlace,pickWho,placeFields,searchIdeas,groupSessions,cameStats,HIS_ACTS,placeAllDefault,placeTargets,coinOf,ringSegments} from './logic.js';
import {SPRITE} from './icons.js';
import {recapCards,recapEntry,recapRows,storyOpen,recapStoryInner} from './recap.js';
import * as api from './api.js';
import {bindCapsule} from './nav.js';
import {addDays as plusDays,coveredDays,cycleAt,cycleActions,needsEnd,estimate,cycleStats} from './cycle.js';
import {placeLine,placePill,placePicker,placeEditor,placeCard} from './places.js';
import {fetchSignature,shortVersion} from './update.js';
import {saveCache,loadCache,clearCache} from './cache.js';
import {validPin,hasPin,setPin,checkPin,pinLength,lockLeft,failsLeft,recordFail,clearFails} from './pin.js';

const root=document.getElementById('root');
const LOCK_KEY='manic-autolock';
const COVER_KEY='manic-cover';
const FOLD_KEY='manic-cartelle';
const LOCK_OPTS=[['subito','Subito',0],['1','1 min',60000],['5','5 min',300000]];
let now=new Date();
let todayIso=isoDate(now.getFullYear(),now.getMonth(),now.getDate());

const since=()=>st.since||TOGETHER_SINCE;
const lockOpt=()=>{let v=null;try{v=localStorage.getItem(LOCK_KEY);}catch(e){console.warn('preferenza illeggibile',e);}return LOCK_OPTS.find(o=>o[0]===v)||LOCK_OPTS[1];};
const coverOn=()=>{try{return localStorage.getItem(COVER_KEY)!=='0';}catch(e){console.warn('preferenza illeggibile',e);return true;}};
function setPref(k,v){
  try{localStorage.setItem(k,v);}catch(e){
    console.warn('preferenza non salvata',e);
    throw new Error('Impossibile salvare la preferenza su questo telefono');
  }
}

function tick(){
  now=new Date();
  const before=todayIso;
  todayIso=isoDate(now.getFullYear(),now.getMonth(),now.getDate());
  if(st.sel===before) st.sel=todayIso;
}

const st={
  screen:'boot',
  error:'',
  busy:false,
  session:null,
  members:[],
  me:null,
  events:[],
  all:null,
  allErr:'',
  allLoading:false,
  page:null,
  editName:null,
  since:null,
  editSince:false,
  pwOpen:false,
  statsView:'mese',
  statsMo:null,
  statsDay:null,
  heatF:null,
  heatMo:null,
  recapSeen:null,
  story:null,
  y:now.getFullYear(),
  m:now.getMonth(),
  sel:todayIso,
  sheet:null,
  steps:[],
  places:[],
  cycles:[],
  placeOpen:null,
  placeEdit:null,
  placeAll:false,
  placeBack:null,
  placeDraft:'',
  placeStat:null,
  ask:null,
  ideas:null,
  ideasErr:'',
  ideaF:null,
  ideaMan:false,
  ideaOrd:false,
  menu:false,
  focusQa:false,
  idea:null,
  addDate:null,
  editId:null,
  addMom:null,
  addAuto:null,
  addClock:'',
  addTouched:false,
  addOpen:null,
  open:null,
  undo:null,
  note:'',
  filter:null,
  pin:'',
  pinFirst:'',
  pinLen:4,
  pinBusy:false,
  forgot:false,
  gen:0,
  loading:false,
  loadErr:'',
  offline:false,
  fromCache:false,
  syncAt:null,
  updReady:false,
  updMsg:'',
  version:''
};

const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
document.body.insertAdjacentHTML('afterbegin',SPRITE);
const icon=(t,cls)=>'<svg class="ic '+(cls||'')+'" aria-hidden="true"><use href="#i-'+t+'"/></svg>';
const wm=full=>'<img class="wmi" src="assets/wordmark-'+(full?'completo':'lettere')+'.png" alt="ManiC">';
const LOCK='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
const LENS='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg>';
const HEART='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/></svg>';
const GEAR='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="f" d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/><circle class="d" cx="12" cy="12" r="3"/></svg>';

const BARS='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect class="f" x="3.5" y="11" width="4" height="9.5" rx="1.5"/><rect class="f" x="10" y="3.5" width="4" height="17" rx="1.5"/><rect class="f" x="16.5" y="14" width="4" height="6.5" rx="1.5"/></svg>';
const CAL='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect class="f" x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M8 3v4M16 3v4"/><path class="d" d="M3.5 10h17"/></svg>';
const BULB='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="f" d="M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/><path d="M9 18.5h6M10 21h4"/></svg>';
const RECAP_KEY='manic-recap';
const SEEN_KEY='manic-recap-seen';
const EMOJI_KEY='manic-emoji';

function names(){
  const n={1:'',2:''};
  st.members.forEach(m=>{n[m.slot]=m.display_name});
  return n;
}

let baseline=null;

async function checkUpdate(manual){
  try{
    const sig=await fetchSignature();
    if(baseline===null){baseline=sig;st.version=shortVersion(sig);}
    else if(sig!==baseline) st.updReady=true;
    if(manual) st.updMsg=st.updReady?'Nuova versione disponibile':'Sei aggiornato';
  }catch(e){
    console.warn('controllo aggiornamenti non riuscito',e);
    if(manual) st.updMsg='Controllo non riuscito: '+(e&&e.message?e.message:'errore di rete');
  }
  if(manual||st.page==='settings') render();
  else updateBar();
}

function updateBar(){
  const old=document.getElementById('upd');
  if(old) old.remove();
  if(!st.updReady||st.page==='settings') return;
  root.insertAdjacentHTML('beforeend','<div class="upd" id="upd" role="status"><span>C\'è una nuova versione</span><button data-act="upd-reload">Aggiorna</button></div>');
}

function banner(){
  return st.error?'<div class="banner" role="alert">'+esc(st.error)+'</div>':'';
}

function showError(e){
  st.error=e&&e.message?e.message:'Qualcosa è andato storto';
  st.busy=false;
  render();
}

function viewLogin(){
  return '<section class="screen">'+wm(true)+'<p>Accedi per continuare.</p>'+banner()
    +'<form id="f-login" class="screen-form">'
    +'<input class="field" type="email" name="email" placeholder="Email" autocomplete="username" required>'
    +'<input class="field" type="password" name="password" placeholder="Password" autocomplete="current-password" required>'
    +'<button class="cta" type="submit"'+(st.busy?' disabled':'')+'>'+(st.busy?'Accesso in corso':'Accedi')+'</button></form></section>';
}

const wait=ms=>new Promise(r=>setTimeout(r,ms));
const pinLen=()=>st.screen==='setpin'?st.pinLen:pinLength(localStorage);
const dotCount=()=>pinLen()||Math.min(6,Math.max(4,st.pin.length));
const dotsHtml=n=>'<i></i>'.repeat(n);
const pinLabel=()=>st.error||(st.screen==='setpin'?(st.pinFirst?'Ripeti lo stesso PIN':'Scegli un PIN'):'Inserisci il PIN');

function pinView(){
  const len=pinLen();
  const setup=st.screen==='setpin';
  let keys='';
  [1,2,3,4,5,6,7,8,9].forEach(n=>{keys+='<button data-act="pin-digit" data-v="'+n+'">'+n+'</button>'});
  keys+=len?'<button class="nil" tabindex="-1" aria-hidden="true"></button>':'<button class="ghost ok" data-act="pin-ok" aria-label="Conferma">OK</button>';
  keys+='<button data-act="pin-digit" data-v="0">0</button><button class="ghost" data-act="pin-back" aria-label="Cancella">&#9003;</button>';
  const seg=setup?'<div class="plen" id="plen" role="group" aria-label="Lunghezza del PIN"'+(st.pin||st.pinFirst?' hidden':'')+'>'
    +[4,6].map(n=>'<button data-act="pin-len" data-v="'+n+'" aria-pressed="'+(st.pinLen===n)+'">'+n+' cifre</button>').join('')+'</div>':'';
  const left=setup?0:lockLeft(localStorage,Date.now());
  const lock=setup?'':'<div class="plock" role="status"><span>Troppi tentativi</span><b id="pleft">'+pinLeftText(left||300000)+'</b><span id="pnote">'+esc(st.error||'Riprova tra qualche minuto')+'</span></div>';
  return '<section class="pinscr'+(left>0?' blk':'')+'">'+wm()+'<div class="prule"></div>'
    +'<p class="plab'+(st.error?' err':'')+'" id="plab" role="status">'+esc(pinLabel())+'</p>'
    +'<div class="pdots" id="pdots" aria-hidden="true">'+dotsHtml(dotCount())+'</div>'+seg+lock
    +'<div class="ppad">'+keys+'</div>'
    +'<div class="pfoot">'+(setup?'':'<button class="link" data-act="forgot">PIN dimenticato?</button>')+'</div></section>';
}

const pinLeftText=ms=>{const s=Math.ceil(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
let pinTimer;

function pinWatch(){
  clearInterval(pinTimer);
  const tick=()=>{
    const sec=document.querySelector('.pinscr');
    if(!sec||st.screen!=='lock'){clearInterval(pinTimer);return;}
    const left=lockLeft(localStorage,Date.now());
    if(left>0){
      sec.classList.add('blk');
      const t=document.getElementById('pleft');
      if(t) t.textContent=pinLeftText(left);
      return;
    }
    clearInterval(pinTimer);
    if(sec.classList.contains('blk')){
      sec.classList.remove('blk');
      Object.assign(st,{pin:'',error:'',pinBusy:false,forgot:false});
      pinSay(pinLabel(),false);
      pinPaint();
    }
  };
  tick();
  if(lockLeft(localStorage,Date.now())>0) pinTimer=setInterval(tick,1000);
}

function viewSetPin(){return pinView();}
function viewLock(){return pinView();}

function pinPaint(){
  const d=document.getElementById('pdots');
  if(!d) return;
  const n=dotCount();
  if(d.children.length!==n) d.innerHTML=dotsHtml(n);
  [...d.children].forEach((el,i)=>el.classList.toggle('on',i<st.pin.length));
  const seg=document.getElementById('plen');
  if(seg) seg.hidden=!!(st.pin||st.pinFirst);
}

function pinSay(text,err){
  const l=document.getElementById('plab');
  if(!l) return;
  l.textContent=text;
  l.classList.toggle('err',!!err);
}

function pinFail(msg){
  const d=document.getElementById('pdots');
  st.error=msg;
  pinSay(msg,true);
  if(d){d.classList.remove('shake');void d.offsetWidth;d.classList.add('shake');}
  setTimeout(()=>{st.pin='';st.pinBusy=false;if(d)d.classList.remove('shake');pinPaint();},450);
}

const MIC={
  mat:'<svg class="mi" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18h18M6 18a6 6 0 0 1 12 0M12 5v3M4.5 10.5l2 1.5M19.5 10.5l-2 1.5"/></svg>',
  pom:'<svg class="mi" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/></svg>',
  ser:'<svg class="mi" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18h18M6 18a6 6 0 0 1 12 0M12 8V5M9 6.5l1.2 1.2M15 6.5l-1.2 1.2"/></svg>',
  not:'<svg class="mi" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>',
  nd:'<svg class="mi" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17v.01"/></svg>'
};

const dayEvents=iso=>(st.all||st.events).filter(e=>e.event_date===iso);
const findEvent=id=>(st.all||st.events).find(e=>e.id===id)||st.events.find(e=>e.id===id);
const momLabel=k=>MOMENTS.find(m=>m.k===k).label;

function dateTitle(iso){
  const [y,m,d]=iso.split('-').map(Number);
  return GIORNI[new Date(y,m-1,d).getDay()]+' '+d+' '+MESI[m-1].toLowerCase();
}

function addDays(iso,n){
  const [y,m,d]=iso.split('-').map(Number);
  const dt=new Date(y,m-1,d+n);
  return isoDate(dt.getFullYear(),dt.getMonth(),dt.getDate());
}

function stripDays(iso){
  const days=[];
  for(let i=6;i>=0;i--) days.push(addDays(todayIso,-i));
  if(!days.includes(iso)) days[0]=iso;
  return days;
}

function evItem(e,num,solo){
  const open=st.open===e.id;
  const dis=st.offline?' disabled':'';
  const sub=flowOf(e.type,st.me.slot)+(solo&&e.note?' · '+esc(e.note):'');
  let h='<div class="di'+(open?' open':'')+'" style="--cc:var(--c-'+e.type+')"><button class="di-h'+(num?' num':'')+'" data-act="exp" data-id="'+e.id+'" aria-expanded="'+open+'">'+(num?'<span class="st-i">'+num+'</span>':'')+icon(e.type)+'<span class="di-t"><b>'+e.type+'</b><small>'+sub+'</small></span><span class="di-c" aria-hidden="true">&rsaquo;</span></button>'+placeLine(e,st.places,names());
  if(open){
    h+='<div class="di-x"><div class="mg">'+MOMENTS.map(m=>'<button class="chip" data-act="emom" data-id="'+e.id+'" data-k="'+m.k+'" aria-pressed="'+(e.moment===m.k)+'"'+dis+'>'+MIC[m.k]+'<span>'+m.label+'</span></button>').join('')+'</div>'
      +'<div class="di-r"><button class="lk" data-act="emom" data-id="'+e.id+'" data-k=""'+(e.moment?'':' aria-pressed="true"')+dis+'>Non ricordo</button><button class="lk" data-act="edit" data-id="'+e.id+'"'+dis+'>Modifica</button><button class="lk" data-act="del" data-id="'+e.id+'"'+dis+'>Rimuovi</button></div></div>';
  }
  return h+'</div>';
}

function cameLabel(slot){
  const mine=st.me.slot===slot;
  if(slot===1) return mine?'Sei venuto':'Lui è venuto';
  return mine?'Sei venuta':'Lei è venuta';
}

function cameRows(s,cls){
  const dis=st.offline?' disabled':'';
  return [[1,s.hasP1,s.came_p1],[2,s.hasP2,s.came_p2]].filter(r=>r[1]).map(([slot,,v])=>{
    const q=cameLabel(slot)+'?';
    const b=(val,txt)=>'<button'+(val?'':' class="no"')+' data-act="came" data-key="'+s.key+'" data-w="p'+slot+'" data-v="'+(val?1:0)+'" aria-pressed="'+(v===val)+'"'+dis+'>'+txt+'</button>';
    return '<div class="'+cls+'"><b>'+q+'</b><span class="yn" role="group" aria-label="'+q+'">'+b(true,'Sì')+b(false,'No')+'</span></div>';
  }).join('');
}

function sessionHtml(s){
  const many=s.items.length>1;
  const note=many&&s.items[0].note?'<p class="ss-n">'+esc(s.items[0].note)+'</p>':'';
  return '<div class="ss">'+(many?'<div class="ss-h">Sessione · '+s.items.length+' atti</div>':'')+s.items.map((e,i)=>evItem(e,many?i+1:0,!many)).join('')+note+cameRows(s,'cm')+'</div>';
}

const DROP='<svg class="cyc-drop" viewBox="0 0 10 13" aria-hidden="true"><path d="M5 0C7.5 3.8 10 6 10 8.4A5 4.6 0 0 1 0 8.4C0 6 2.5 3.8 5 0Z"/></svg>';
const CYC_LABEL={new:'Inizia questo giorno',end:'Finito questo giorno',start:'L\'inizio è qui',del:'Elimina'};

function cycleSoon(){
  const hit=cycleAt(st.cycles,todayIso,todayIso);
  if(hit) return 'ciclo, giorno '+hit.day;
  const next=estimate(st.cycles,todayIso);
  if(!next||next.start<=todayIso) return '';
  const left=Math.round((Date.parse(next.start)-Date.parse(todayIso))/86400000);
  return left>7?'':left===1?'ciclo domani':'ciclo tra '+left+' giorni';
}

function cycleRow(iso){
  const acts=cycleActions(st.cycles,iso,todayIso);
  const hit=cycleAt(st.cycles,iso,todayIso);
  const guess=!hit&&estimate(st.cycles,todayIso)?.days.includes(iso);
  if(!acts.length&&!guess) return '';
  const text=hit?'Ciclo, giorno '+hit.day:guess?'Ciclo previsto':'Ciclo';
  const off=st.offline||st.busy?' disabled':'';
  return '<div class="cyc-row'+(hit?' on':guess?' guess':'')+'">'+DROP+'<b>'+text+'</b>'+acts.map(a=>'<button data-act="cyc" data-k="'+a.kind+'" data-id="'+(a.id||'')+'"'+off+'>'+CYC_LABEL[a.kind]+'</button>').join('')+'</div>';
}

function cycleAsk(){
  const c=needsEnd(st.cycles,todayIso);
  if(!c||st.offline) return '';
  const next=st.cycles.map(x=>x.start_date).filter(d=>d>c.start_date).sort()[0];
  const max=next&&plusDays(next,-1)<todayIso?plusDays(next,-1):todayIso;
  const guess=plusDays(c.start_date,4);
  return '<div class="cyc-ask">'+DROP+'<span>Quando è finito il ciclo iniziato il '+ideaDate(c.start_date)+'?</span><div class="cyc-ask-f"><input type="date" id="cyc-date" data-act="cyc-date" min="'+c.start_date+'" max="'+max+'" value="'+(guess<max?guess:max)+'" aria-label="Giorno di fine del ciclo"><button data-act="cyc-save" data-id="'+c.id+'"'+(st.busy?' disabled':'')+'>Salva</button></div></div>';
}

function cycleCard(){
  const s=cycleStats(st.all,st.cycles,todayIso);
  if(!s) return '';
  const per=(n,d)=>d?(n/d).toFixed(2).replace('.',','):'-';
  const next=estimate(st.cycles,todayIso);
  const rows=s.types.map(t=>'<tr><th scope="row">'+icon(t.type,'sm')+t.type+'</th><td><b>'+per(t.inN,s.inDays)+'</b><small>'+t.inN+'</small></td><td><b>'+per(t.outN,s.outDays)+'</b><small>'+t.outN+'</small></td></tr>').join('');
  return '<div class="s-card"><div class="lab">Ciclo <span class="sub">dal '+ideaDate(s.from)+'</span></div>'
    +(rows?'<table class="cyc-tab"><thead><tr><td></td><th scope="col">Durante<small>'+s.inDays+(s.inDays===1?' giorno':' giorni')+'</small></th><th scope="col">Fuori<small>'+s.outDays+(s.outDays===1?' giorno':' giorni')+'</small></th></tr></thead><tbody>'+rows+'</tbody></table><p class="cyc-note">Media di atti al giorno; sotto, quanti in tutto.</p>':'<p class="cyc-note">Ancora nessun atto da quando segnate il ciclo.</p>')
    +(next?'<p class="cyc-note">'+(next.start>todayIso?'Prossimo stimato: intorno al ':'Era previsto intorno al ')+ideaDate(next.start)+'.</p>':'')+'</div>';
}

async function cycleDo(kind,id,iso){
  if(st.offline) throw new Error(OFFLINE_MSG);
  if(st.busy||iso>todayIso) return;
  st.busy=true;
  try{
    if(kind==='new'){
      st.cycles.push(await api.addCycle({couple_id:st.me.couple_id,start_date:iso}));
      toast('Ciclo segnato');
    }else if(kind==='del'){
      const old=st.cycles.find(c=>c.id===id);
      await api.removeCycle(id);
      st.cycles=st.cycles.filter(c=>c.id!==id);
      toast('Ciclo eliminato',{cycle:old});
    }else{
      const row=await api.updateCycle(id,kind==='end'?{end_date:iso}:{start_date:iso});
      st.cycles=st.cycles.map(c=>c.id===id?row:c);
      toast(kind==='end'?'Fine segnata':'Inizio spostato');
    }
    persist();
  }finally{
    st.busy=false;
  }
}

function detail(){
  const iso=st.sel;
  const list=dayEvents(iso);
  const lock=st.offline||iso>todayIso?' disabled':'';
  const sub=list.length?list.length+(list.length===1?' atto':' atti'):'Niente ancora';
  let h='<section class="det"><div class="det-hd"><h2>'+dateTitle(iso)+'</h2><small>'+sub+'</small></div>'+cycleRow(iso);
  MOMENTS.forEach(m=>{
    const li=list.filter(e=>e.moment===m.k);
    h+='<div class="fb'+(li.length?'':' empty')+'"><div class="fh"><span class="th">'+MIC[m.k]+'</span><b>'+m.label+'</b><small>'+m.range+'</small><span class="sp"></span>'+(li.length?'<span class="ct">'+li.length+'</span>':'')+'<button class="fp" data-act="addin" data-v="'+m.k+'" aria-label="Aggiungi in '+m.label.toLowerCase()+'"'+lock+'>+</button></div>'+groupSessions(li).map(sessionHtml).join('')+'</div>';
  });
  const nd=list.filter(e=>!e.moment);
  if(nd.length) h+='<div class="fb"><div class="fh"><span class="th">'+MIC.nd+'</span><b>Senza momento</b><span class="sp"></span><span class="ct">'+nd.length+'</span></div>'+groupSessions(nd).map(sessionHtml).join('')+'</div>';
  return h+'<button class="cta" data-act="goadd"'+lock+'>+ Aggiungi a questo giorno</button></section>';
}

const CAL_MI='<svg class="mi" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/></svg>';
const coin=(t,cls)=>'<span class="adc '+(cls||'')+'"><svg class="rg" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" stroke-width="2.4"/><circle cx="50" cy="50" r="41.5" stroke-width="1.4" stroke-dasharray="1.2 4.6" stroke-linecap="round"/></svg>'+icon(t)+'</span>';

function dayShort(iso){
  if(iso===todayIso) return 'Oggi';
  if(iso===addDays(todayIso,-1)) return 'Ieri';
  const [y,m,d]=iso.split('-').map(Number);
  return GIORNI[new Date(y,m-1,d).getDay()].slice(0,3)+' '+d+' '+MESI_BREVI[m-1].toLowerCase();
}

function addPanel(){
  const iso=st.addDate;
  const past=iso!==todayIso;
  const editing=st.editId?findEvent(st.editId):null;
  const total=editing?1:st.steps.length;
  const changed=!editing||iso!==editing.event_date||(st.addMom==='nd'?null:st.addMom)!==(editing.moment||null)||st.note.trim()!==(editing.note||'')||placeChanged(editing);
  const ok=total>0&&changed&&st.addMom!==null&&iso<=todayIso&&!st.busy&&!st.offline;
  const auto=!editing&&!past&&!st.addTouched&&st.addMom===st.addAuto;
  const hint=auto?'<i></i>Adesso sono le '+st.addClock+': scelta in automatico':st.addMom===null?'Scegli in che fascia è successo':st.addMom==='nd'?'Va in &ldquo;Senza momento&rdquo;':'Fascia scelta da te';
  const openM=st.addOpen==='m'||(st.addMom===null&&st.addOpen!=='d');
  const pill=(k,on,text)=>'<button data-act="ad-open" data-v="'+k+'" aria-expanded="'+on+'">'+text+'</button>';
  const momText=st.addMom===null?'Fascia?':st.addMom==='nd'?'Non ricordo':momLabel(st.addMom);
  let h='<div class="sh-hd ad-hd"><div class="sh-tt ad-tt"><small>'+(editing?'Modifica':'Aggiungi')+'</small>'+dateTitle(iso)+'</div><button class="sh-x" data-act="cancel" aria-label="Torna al giorno">×</button></div><div class="sh-bd ad">';
  h+='<div class="ad-when">'+pill('d',st.addOpen==='d',CAL_MI+'<span>'+dayShort(iso)+'</span>')+pill('m',openM,(MIC[st.addMom]||MIC.nd)+'<span'+(st.addMom===null?' class="warn"':'')+'>'+momText+'</span>'+(auto?'<i></i>':''))+'</div>';
  if(st.addOpen==='d'){
    h+='<div class="wk" role="group" aria-label="Giorno">'+stripDays(iso).map(d=>{
      const [y,m,n]=d.split('-').map(Number);
      return '<button data-act="date" data-v="'+d+'" aria-pressed="'+(d===iso)+'"><span>'+GIORNI[new Date(y,m-1,n).getDay()].slice(0,3)+'</span><b>'+n+'</b></button>';
    }).join('')+'</div>';
    h+='<label class="mnd more">Altro giorno<input type="date" class="dpk" data-act="datepick" max="'+todayIso+'" value="'+iso+'" aria-label="Scegli un altro giorno"></label>';
  }
  if(openM){
    h+='<div class="hint'+(st.addMom===null?' warn':'')+'" role="status">'+hint+'</div>';
    h+='<div class="mseg" role="group" aria-label="Fascia">'+MOMENTS.map(m=>'<button data-act="mom" data-v="'+m.k+'" aria-pressed="'+(st.addMom===m.k)+'">'+MIC[m.k]+m.label+'<small>'+m.range+'</small></button>').join('')+'</div>';
    h+='<button class="mnd" data-act="mom" data-v="nd" aria-pressed="'+(st.addMom==='nd')+'">Non ricordo</button>';
  }
  if(editing){
    const n=sessionRows(editing.session_id||editing.id).length;
    h+='<div class="ar-list"><div class="ar on" style="--cc:var(--c-'+editing.type+')">'+icon(editing.type)+'<span class="ar-n">'+editing.type+'<small>'+flowOf(editing.type,st.me.slot)+'</small></span></div></div>';
    if(n>1) h+='<p class="hint-s">Giorno, fascia e nota valgono per tutta la sessione ('+n+' atti).</p>';
    h+='<div class="sh-lab">Dove (facoltativo)</div>';
    if(n>1) h+='<button class="plc-all" role="switch" aria-checked="'+st.placeAll+'" data-act="pl-all"><span>Luogo a tutta la sessione<small>'+(st.placeAll?'Vale per tutti i '+n+' atti':'Solo per questo atto')+'</small></span><i aria-hidden="true"></i></button>';
    h+='<ol class="steps"><li>'+placePicker(st.placeEdit||emptyPlace(),st.places,names(),'edit')+'</li></ol>';
  }else{
    h+='<div class="coins">'+TYPES.map(t=>{
      const at=st.steps.map((x,i)=>x.type===t?i+1:0).filter(Boolean);
      return '<button class="'+(at.length?'sel':'')+'" style="--cc:var(--c-'+t+')" data-act="inc" data-v="'+t+'"><span class="cw">'+coin(t)+(at.length?'<b class="no">'+(at.length>2?'×'+at.length:at.join('·'))+'</b>':'')+'</span><em>'+t+'</em></button>';
    }).join('')+'</div>';
    h+='<div class="ad-rule">La sessione</div>'+(st.steps.length?'<ol class="steps th">'+stepPlaces(st.steps).map((p,i)=>{const t=st.steps[i].type;return '<li style="--cc:var(--c-'+t+')">'+coin(t,'sm')+'<span class="st-n">'+t+'<small>'+flowOf(t,st.me.slot)+'</small></span><button data-act="dec" data-v="'+i+'" aria-label="Togli '+t+'">×</button>'+placePill(p,st.places,names(),i,st.placeOpen===i)+(st.placeOpen===i?placePicker(p,st.places,names(),i):'')+'</li>';}).join('')+'</ol>':'<div class="ad-ghost" aria-hidden="true"><i>1</i><i>2</i><i>3</i></div><p class="ad-void">Tocca i medaglioni nell&rsquo;ordine in cui è successo</p>');
  }
  h+='<input class="note ad-note" type="text" maxlength="80" placeholder="Una nota, se vuoi" value="'+esc(st.note)+'" data-act="note" aria-label="Nota">';
  const label=st.busy?'Salvataggio':editing?(st.addMom===null?'Scegli la fascia':changed?'Salva modifica':'Nessuna modifica'):!total?'Scegli un atto':st.addMom===null?'Scegli la fascia':'Salva &middot; '+total+(total===1?' atto':' atti');
  return h+'</div><div class="sh-ft"><button class="cta ghost" data-act="cancel">Annulla</button><button class="cta" data-act="save"'+(ok?'':' disabled')+'>'+label+'</button></div>';
}

function sessionRows(key){
  const map=new Map();
  [st.ask&&st.ask.rows,st.all,st.events].forEach(a=>{if(a) a.forEach(e=>{if((e.session_id||e.id)===key) map.set(e.id,e);});});
  return [...map.values()];
}

function askPanel(){
  const list=sessionRows(st.ask.key);
  let h='<div class="sh-hd"><div class="sh-tt">Com&rsquo;è andata?<small>Salvato · puoi anche saltare</small></div><button class="sh-x" data-act="ask-close" aria-label="Chiudi">×</button></div><div class="sh-bd">';
  if(list.length) h+=cameRows(groupSessions(list)[0],'ask');
  return h+'</div><div class="sh-ft"><button class="cta ghost" data-act="ask-close">Salta</button><button class="cta" data-act="ask-close">Fatto</button></div>';
}

function cameCards(events){
  const r=cameStats(events);
  const big=c=>'<span class="came-big">'+c.yes+'<small>'+(c.total===1?'sessione':'sessioni')+' su '+c.total+'</small></span>';
  if(!r.p1.total&&!r.p2.total) return '<div class="s-card"><div class="lab">'+cameLabel(1)+'</div><p class="empty">Rispondi Sì o No dopo aver salvato e qui compare il conto.</p></div>';
  let h='';
  if(r.p1.total){
    h+='<div class="s-card"><div class="lab">'+cameLabel(1)+'</div>'+big(r.p1)+'</div>';
    h+='<div class="s-card"><div class="lab">Quando c&rsquo;è <span class="sub">sessioni con quell&rsquo;atto</span></div>'+HIS_ACTS.filter(t=>r.byType[t].total).map(t=>{
      const c=r.byType[t];
      return '<div class="cr" style="--cc:var(--c-'+t+')">'+icon(t)+'<b>'+t+'</b><span class="v">'+c.yes+'<small>su '+c.total+'</small></span><span class="track"><i style="width:'+Math.round(c.yes/c.total*100)+'%"></i></span></div>';
    }).join('')+'</div>';
  }
  if(r.p2.total) h+='<div class="s-card"><div class="lab">'+cameLabel(2)+'</div>'+big(r.p2)+'</div>';
  return h;
}

const SET_ICO={
  pin:'<svg viewBox="0 0 24 24"><path d="M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/></svg>',
  lock:'<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  shield:'<svg viewBox="0 0 24 24"><path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/></svg>',
  clock:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 8v4l3 2"/></svg>',
  sync:'<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v5h-5"/></svg>',
  heart:'<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/></svg>',
  timer:'<svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 3h6"/></svg>',
  eye:'<svg viewBox="0 0 24 24"><path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z"/><circle cx="12" cy="12" r="2.6"/><path d="M4 4l16 16"/></svg>',
  key:'<svg viewBox="0 0 24 24"><circle cx="8" cy="15" r="4"/><path d="M11 12l8-8M16 7l3 3"/></svg>',
  down:'<svg viewBox="0 0 24 24"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg>'
};

function setRow(act,ico,label,right,extra){
  return '<button class="s-r'+(extra||'')+'" data-act="'+act+'"><span class="s-ico">'+ico+'</span><span class="s-l">'+label+'</span>'+(right?'<span class="s-v">'+right+'</span>':'')+'<span class="s-c">&rsaquo;</span></button>';
}

function nameRow(who,label,name,slot){
  const ini=esc((name||'?').trim().charAt(0).toUpperCase()||'?');
  const av='<span class="s-av'+(slot===2?' two':'')+'">'+ini+'</span>';
  if(st.editName===who){
    return '<div class="s-edit">'+av+'<input class="note" type="text" maxlength="30" value="'+esc(name)+'" data-name="'+who+'" autofocus aria-label="'+label+'"><button class="s-sv" data-act="save-name" data-v="'+who+'">Salva</button><button class="s-cn" data-act="cancel-name" aria-label="Annulla">&times;</button></div>';
  }
  return '<button class="s-r" data-act="edit-name" data-v="'+who+'">'+av+'<span class="s-l">'+label+'</span><span class="s-v">'+esc(name)+'</span><span class="s-c">&rsaquo;</span></button>';
}

function sinceRow(){
  const [y,m,d]=since().split('-').map(Number);
  if(st.editSince){
    return '<div class="s-edit"><span class="s-ico">'+SET_ICO.heart+'</span><input class="note" type="date" max="'+todayIso+'" value="'+since()+'" data-since aria-label="Insieme da"><button class="s-sv" data-act="save-since">Salva</button><button class="s-cn" data-act="cancel-since" aria-label="Annulla">&times;</button></div>';
  }
  return setRow('edit-since',SET_ICO.heart,'Insieme da',d+' '+MESI_BREVI[m-1].toLowerCase()+' '+y);
}
function lockBlock(){
  const cur=lockOpt();
  return '<div class="s-r col"><div class="s-rr"><span class="s-ico">'+SET_ICO.timer+'</span><span class="s-l">Blocco automatico</span><span class="s-v">'+cur[1]+'</span></div>'
    +'<div class="s-sg" role="group" aria-label="Blocco automatico">'+LOCK_OPTS.map(o=>'<button data-act="autolock" data-v="'+o[0]+'" aria-pressed="'+(o[0]===cur[0])+'">'+o[1]+'</button>').join('')+'</div>'
    +'<small class="s-hint">Quanto tempo può stare in background prima di chiedere il PIN.</small></div>';
}
function coverRow(){
  return '<div class="s-r"><span class="s-ico">'+SET_ICO.eye+'</span><span class="s-l">Copri schermata<small class="s-sub">Nel selettore app dell\'iPhone non si vede il calendario</small></span><button class="s-tgl" role="switch" aria-checked="'+coverOn()+'" data-act="toggle-cover" aria-label="Copri schermata in background"><i></i></button></div>';
}
function pwBlock(){
  if(!st.pwOpen) return setRow('edit-pw',SET_ICO.key,'Cambia password','');
  const f=(k,ph,ac)=>'<input class="note" type="password" data-pw="'+k+'" placeholder="'+ph+'" autocomplete="'+ac+'" aria-label="'+ph+'">';
  return '<div class="s-pw">'+f('pw-cur','Password attuale','current-password')+f('pw-new','Nuova password (almeno 8 caratteri)','new-password')+f('pw-rep','Ripeti la nuova password','new-password')
    +'<div class="s-pwb"><button class="s-sv" data-act="save-pw">Cambia password</button><button class="s-cn" data-act="cancel-pw" aria-label="Annulla">&times;</button></div></div>';
}
function settings(){
  const n=names();
  const other=st.members.find(x=>x.user_id!==st.me.user_id);
  const mySlot=st.me.slot;
  const ini=v=>esc((v||'?').trim().charAt(0).toUpperCase()||'?');
  const [y,m,d]=since().split('-').map(Number);
  const hero='<div class="s-hero"><span class="s-avs"><span class="s-av big">'+ini(n[1])+'</span><span class="s-av big two">'+ini(n[2])+'</span></span><div class="s-ht"><b>'+esc(n[1])+' e '+esc(n[2])+'</b><small>insieme dal '+d+' '+MESI[m-1].toLowerCase()+' '+y+'</small></div><div class="s-hn"><b>'+daysTogether(since(),todayIso)+'</b><small>giorni</small></div></div>';
  const upd=st.updReady
    ?'<button class="s-r gold" data-act="upd-reload"><span class="s-ico">'+SET_ICO.sync+'</span><span class="s-l">Aggiorna ora</span><span class="s-v">'+esc(st.updMsg||'Nuova versione')+'</span></button>'
    :setRow('check-update',SET_ICO.sync,'Controlla aggiornamenti',esc(st.updMsg));
  return hero
    +'<div class="s-gl">Profilo</div><div class="s-grp">'+nameRow('me','Il tuo nome',n[mySlot],mySlot)+nameRow('other','Il suo nome',other?other.display_name:'',mySlot===1?2:1)+sinceRow()+setRow('pl-manage',SET_ICO.pin,'I vostri luoghi',String(st.places.filter(p=>!p.archived).length))+'</div>'
    +'<div class="s-gl">Sicurezza</div><div class="s-grp">'+setRow('change-pin',SET_ICO.lock,'Cambia PIN',pinLength(localStorage)?pinLength(localStorage)+' cifre':'')+lockBlock()+coverRow()+pwBlock()+setRow('lock-now',SET_ICO.shield,'Blocca ora','')+'</div>'
    +'<div class="s-gl">Dati</div><div class="s-grp">'+setRow('export',SET_ICO.down,'Esporta backup','File JSON')+'</div>'
    +'<div class="s-gl">App</div><div class="s-grp"><div class="s-r static"><span class="s-ico">'+SET_ICO.clock+'</span><span class="s-l">Versione</span><span class="s-v">'+esc(st.version||'...')+'</span></div>'+upd+'</div>'
    +'<div class="s-gl">Account</div><div class="s-grp"><button class="s-r red" data-act="logout">Esci dall\'account</button></div>'
    +'<p class="s-ft">ManiC &middot; solo per voi due</p>';
}

function seenRecaps(){
  if(st.recapSeen) return st.recapSeen;
  let l=[];
  try{
    const v=JSON.parse(localStorage.getItem(SEEN_KEY)||'[]');
    if(Array.isArray(v)) l=v.filter(x=>typeof x==='string');
    if(localStorage.getItem(RECAP_KEY)===monthKey(todayIso)) l.push(prevMonthKey(now.getFullYear(),now.getMonth()));
  }catch(err){
    console.warn('riepiloghi visti illeggibili',err);
  }
  st.recapSeen=l;
  return l;
}

function markRecapSeen(key){
  const l=seenRecaps();
  if(l.includes(key)) return;
  l.push(key);
  try{localStorage.setItem(SEEN_KEY,JSON.stringify(l.slice(-40)));}catch(err){console.warn('riepilogo non memorizzato',err);}
}

function recapState(){
  if(!st.all||!st.me) return {rows:[],due:[]};
  const rows=recapPeriods(st.all,since(),todayIso);
  const seen=seenRecaps();
  return {rows,due:dueRecaps(rows,todayIso).filter(k=>!seen.includes(k))};
}

function dl(a,b){
  if(b===null) return '';
  if(a>b) return '<span class="dl up">&#9650; '+(a-b)+'</span>';
  if(a<b) return '<span class="dl dn">&#9660; '+(b-a)+'</span>';
  return '<span class="dl dn">=</span>';
}

function rowsHtml(c,p){
  return TYPES.map(t=>'<div class="row">'+icon(t)+'<span class="nm">'+t+'</span>'+(p?dl(c[t],p.counts[t]):'')+'<span class="n">'+c[t]+'</span></div>').join('');
}

function balHtml(c){
  const b=balance(c,st.me.slot);
  const s=b.dati+b.ricevuti;
  if(!s) return '';
  const txt=b.diff>0?'Hai dato <b>'+b.diff+' in più</b> di quanto hai ricevuto.':b.diff<0?'Hai ricevuto <b>'+(-b.diff)+' in più</b> di quanto hai dato.':'Ricevuto e dato <b>in pari</b>.';
  return '<div class="bal"><p>'+txt+'</p><div class="bb"><i class="r" style="width:'+(b.ricevuti/s*100)+'%"></i><i class="g" style="width:'+(b.dati/s*100)+'%"></i></div><div class="bl"><span>Ricevuti '+b.ricevuti+'</span><span>Dati '+b.dati+'</span></div></div>';
}

function stackHtml(s){
  return '<span class="stk">'+TYPES.filter(t=>s.counts[t]).map(t=>'<i style="width:'+(s.counts[t]/s.total*100)+'%;background:var(--c-'+t+')"></i>').join('')+'</span>';
}

function togetherHtml(){
  const [y,m,d]=since().split('-').map(Number);
  return '<div class="tg"><b>'+daysTogether(since(),todayIso)+'</b><span><i>giorni insieme</i>dal '+d+' '+MESI[m-1].toLowerCase()+' '+y+' · '+togetherLabel(since(),todayIso)+'</span></div>';
}

const MESI_BREVI=['Gen','Feb','Mar','Apr','Mag','Giu','Lug','Ago','Set','Ott','Nov','Dic'];
const DOW_FULL=['Lunedì','Martedì','Mercoledì','Giovedì','Venerdì','Sabato','Domenica'];
const HEAT_WEEKS=53;
const HEAT_MONTHS=12;

function monthEntry(key,list){
  const f=list.find(x=>x.key===key);
  if(f) return f;
  const [y,m]=key.split('-').map(Number);
  const counts={};
  TYPES.forEach(t=>{counts[t]=0});
  return {key,y,m:m-1,total:0,activeDays:0,counts};
}

function monthKeysFrom(startIso,endIso){
  const out=[];
  let [y,m]=startIso.split('-').map(Number);
  const [ey,em]=endIso.split('-').map(Number);
  while(y<ey||(y===ey&&m<=em)){
    out.push(y+'-'+String(m).padStart(2,'0'));
    m++;
    if(m>12){m=1;y++;}
  }
  return out;
}

function gitMap(h,sel){
  const lv=n=>n>=3?'l3':n===2?'l2':n===1?'l1':'';
  const cells=h.cells.map((n,i)=>n===null?'<i class="n"></i>':'<i class="'+lv(n)+(sel&&monthKey(h.isos[i])===sel?' sel':'')+'"></i>').join('');
  const labels=h.labels.filter((l,i)=>!h.labels[i+1]||h.labels[i+1].col-l.col>=3).map(l=>'<span style="grid-column:'+(l.col+1)+'">'+MESI_BREVI[l.m]+'</span>').join('');
  const cols='repeat('+h.cols+',14px)';
  return '<div class="gm" role="img" aria-label="Mappa dei giorni con atti, ultime '+h.cols+' settimane"><div class="gm-d"><span>Lun</span><span>Mer</span><span>Ven</span></div><div class="gm-s"><div class="gm-m" style="grid-template-columns:'+cols+'">'+labels+'</div><div class="gm-g" style="grid-template-columns:'+cols+'">'+cells+'</div></div></div><div class="scale"><span>meno</span><i></i><i class="l1"></i><i class="l2"></i><i class="l3"></i><span>più</span></div>';
}

function recentMap(){
  const h=heatMap(st.all,since(),todayIso,HEAT_WEEKS);
  return '<div class="s-card"><div class="lab">Mappa dei giorni <span class="sub">ultime '+h.cols+' settimane</span></div>'+gitMap(h,null)+'</div>';
}

function heatHtml(){
  const f=st.heatF;
  const evs=f?st.all.filter(e=>e.type===f):st.all;
  const h=heatMap(evs,since(),todayIso,HEAT_WEEKS);
  const list=monthsStats(st.all);
  const keys=monthKeysFrom(since(),todayIso).slice(-HEAT_MONTHS);
  const sel=st.heatMo&&keys.includes(st.heatMo)?st.heatMo:keys[keys.length-1];
  const cur=monthEntry(sel,list);
  const pk=prevMonthKey(cur.y,cur.m);
  const prev=keys.includes(pk)?monthEntry(pk,list):null;
  const lv=n=>n>=3?'l3':n===2?'l2':n===1?'l1':'';
  const chips='<div class="hfl" role="group" aria-label="Filtra per tipo"><button data-act="hf" data-v="" aria-pressed="'+(f===null)+'">Tutti</button>'+TYPES.map(t=>'<button data-act="hf" data-v="'+t+'" aria-pressed="'+(f===t)+'">'+icon(t,'sm')+t+'</button>').join('')+'</div>';
  const strip='<div class="hms" role="group" aria-label="Mese">'+keys.map(k=>{const e=monthEntry(k,list);return '<button data-act="hmo" data-v="'+k+'" aria-pressed="'+(k===sel)+'"><span>'+MESI_BREVI[e.m]+'</span><b>'+(f?e.counts[f]:e.total)+'</b></button>';}).join('')+'</div>';
  const big=f?cur.counts[f]:cur.total;
  const pbig=prev?(f?prev.counts[f]:prev.total):null;
  const det='<div class="hdet"><div class="hdt">'+MESI[cur.m]+' '+cur.y+'</div><div class="hdn"><span class="hbig">'+big+'</span><span class="hsub">'+(f||'atti')+' '+dl(big,pbig)+'</span></div><div class="hsub" style="margin:2px 0 10px">'+cur.activeDays+(cur.activeDays===1?' giorno attivo':' giorni attivi')+'</div>'+(f||!cur.total?'':stackHtml(cur))+rowsHtml(cur.counts,prev)+'</div>';
  const wd=weekdayCounts(evs,sel);
  const mx=Math.max(...wd,1);
  const wdh='<div class="lab" style="margin-top:18px">Giorni della settimana, '+MESI[cur.m].toLowerCase()+'</div><div class="hwd">'+wd.map((v,i)=>'<div'+(v===mx&&v>0?' class="mx"':'')+'><b>'+v+'</b><i style="height:'+Math.round(v/mx*54)+'px"></i><span>'+DOW[i]+'</span></div>').join('')+'</div>';
  return '<div class="hmb"'+(f?' style="--c:var(--c-'+f+')"':'')+'>'+chips
    +gitMap(h,sel)+strip+det+wdh+'</div>';
}

function favMomentTile(){
  const c=momentCounts(st.all,null);
  return '<div class="wide"><small>MOMENTO PREFERITO</small><b>'+(c.fav?momLabel(c.fav):'-')+'</b><small>'+(c.fav?c[c.fav]+' atti':'nessun atto con momento')+'</small></div>';
}

function recHtml(){
  const r=records(st.all,since(),todayIso);
  const bd=r.bestDay.iso?Number(r.bestDay.iso.slice(8))+' '+MESI_BREVI[Number(r.bestDay.iso.slice(5,7))-1].toLowerCase():'-';
  return '<div class="hrec"><div><small>GIORNO RECORD</small><b>'+bd+'</b><small>'+r.bestDay.n+' atti</small></div><div><small>SERIE PIÙ LUNGA</small><b>'+r.longestStreak+(r.longestStreak===1?' giorno':' giorni')+'</b><small>di fila</small></div><div><small>GIORNO PREFERITO</small><b>'+(r.favWeekday===null?'-':DOW_FULL[r.favWeekday])+'</b><small>'+r.favCount+' atti</small></div><div><small>GIORNI CON ATTI</small><b>'+Math.round(r.activeDays/Math.max(r.totalDays,1)*100)+'%</b><small>'+r.activeDays+' su '+r.totalDays+'</small></div>'+favMomentTile()+'</div>';
}

function statsKeys(){
  return monthKeysFrom(since(),todayIso);
}

function statsSel(keys){
  return st.statsMo&&keys.includes(st.statsMo)?st.statsMo:keys[keys.length-1];
}

function typeDonut(c,size,th){
  const total=TYPES.reduce((a,t)=>a+c[t],0);
  const r=(size-th)/2;
  const C=2*Math.PI*r;
  const h=size/2;
  let off=0;
  let s='<svg class="dnut" width="'+size+'" height="'+size+'" viewBox="0 0 '+size+' '+size+'" role="img" aria-label="Ripartizione per tipo, '+total+' atti"><circle class="bg" cx="'+h+'" cy="'+h+'" r="'+r+'" fill="none" stroke-width="'+th+'"/>';
  TYPES.forEach(t=>{
    const len=total?c[t]/total*C:0;
    if(len>0){
      const v=Math.max(len-2,1);
      s+='<circle cx="'+h+'" cy="'+h+'" r="'+r+'" fill="none" style="stroke:var(--c-'+t+')" stroke-width="'+th+'" stroke-dasharray="'+v+' '+(C-v)+'" stroke-dashoffset="'+(-off)+'" transform="rotate(-90 '+h+' '+h+')"/>';
      off+=len;
    }
  });
  return s+'<text x="'+h+'" y="'+(h+1)+'" text-anchor="middle" dominant-baseline="middle" font-size="'+Math.round(size*.26)+'">'+total+'</text></svg>';
}

function typeLegend(c){
  return TYPES.map(t=>'<div class="s-lg">'+icon(t,'sm')+'<span>'+t+'</span><b>'+c[t]+'</b></div>').join('');
}

function splitCard(title,c){
  return '<div class="s-card"><div class="lab">'+title+'</div><div class="s-split">'+typeDonut(c,116,16)+'<div class="s-lgs">'+typeLegend(c)+'</div></div></div>';
}

function weekdayHtml(wd,title){
  const mx=Math.max(...wd,1);
  return '<div class="s-card"><div class="lab">'+title+'</div><div class="hwd">'+wd.map((v,i)=>'<div'+(v===mx&&v>0?' class="mx"':'')+'><b>'+v+'</b><i style="height:'+Math.round(v/mx*54)+'px"></i><span>'+DOW[i]+'</span></div>').join('')+'</div></div>';
}

function momentHtml(c){
  const tot=MOMENTS.reduce((a,m)=>a+c[m.k],0);
  const mx=Math.max(...MOMENTS.map(m=>c[m.k]),1);
  let h='<div class="s-card"><div class="lab">Momento della giornata</div><div class="mom">'+MOMENTS.map(m=>{
    const n=c[m.k];
    return '<div class="mrow'+(c.fav===m.k?' mx':'')+'">'+MIC[m.k]+'<span class="mn">'+m.label+'<small>'+m.range+'</small></span><span class="mbar"><i style="width:'+Math.round(n/mx*100)+'%"></i></span><b>'+n+'</b><em>'+(tot?Math.round(n/tot*100):0)+'%</em></div>';
  }).join('')+'</div>';
  if(c.none) h+='<div class="mnone">'+MIC.nd+'<span>Senza momento</span><b>'+c.none+'</b></div>';
  return h+'</div>';
}

function dayCells(y,m,sel){
  const {offset,days}=monthGrid(y,m);
  const key=y+'-'+String(m+1).padStart(2,'0');
  const per={};
  st.all.forEach(e=>{
    if(monthKey(e.event_date)!==key) return;
    const c=per[e.event_date]=per[e.event_date]||{};
    c[e.type]=(c[e.type]||0)+1;
  });
  let h='<div class="s-hm">'+DOW.map(d=>'<span class="dw">'+d+'</span>').join('');
  for(let i=0;i<offset;i++) h+='<span class="e pad"></span>';
  for(let d=1;d<=days;d++){
    const iso=isoDate(y,m,d);
    if(iso>todayIso||iso<since()){h+='<span class="e nx">'+d+'</span>';continue;}
    const n=per[iso]?TYPES.reduce((a,t)=>a+(per[iso][t]||0),0):0;
    const lv=n>=3?'l3':n===2?'l2':n===1?'l1':'';
    h+='<button class="'+lv+(iso===todayIso?' td':'')+(iso===sel?' sl':'')+'" data-act="sd" data-v="'+iso+'" aria-pressed="'+(iso===sel)+'" aria-label="'+d+' '+MESI[m]+': '+n+' atti">'+d+'</button>';
  }
  h+='</div>';
  let info='<div class="s-day">Tocca un giorno per vedere cosa è successo.</div>';
  if(sel&&sel.slice(0,7)===key){
    const [sy,sm,sd]=sel.split('-').map(Number);
    const g=DOW_FULL[(new Date(sy,sm-1,sd).getDay()+6)%7];
    const c=per[sel];
    info='<div class="s-day"><b>'+g+' '+sd+'</b> · '+(c?TYPES.filter(t=>c[t]).map(t=>icon(t,'sm')+' '+t+(c[t]>1?' x'+c[t]:'')).join(' &nbsp; '):'niente in questo giorno.')+'</div>';
  }
  return h+info;
}

function monthView(list){
  const keys=statsKeys();
  const sel=statsSel(keys);
  const idx=keys.indexOf(sel);
  const cur=monthEntry(sel,list);
  const isNow=sel===monthKey(todayIso);
  const pk=prevMonthKey(cur.y,cur.m);
  const prev=!isNow&&keys.includes(pk)?monthEntry(pk,list):null;
  const per=cur.activeDays?(cur.total/cur.activeDays).toFixed(1).replace('.',','):'0';
  let h='<div class="s-mn"><button data-act="smp" aria-label="Mese precedente"'+(idx===0?' disabled':'')+'>&lsaquo;</button><div>'+MESI[cur.m]+'<i>'+cur.y+'</i></div><button data-act="smn" aria-label="Mese successivo"'+(idx===keys.length-1?' disabled':'')+'>&rsaquo;</button></div>';
  h+='<div class="s-card"><div class="s-kp"><div><b>'+cur.total+'</b><small>atti '+dl(cur.total,prev?prev.total:null)+'</small></div><div><b>'+cur.activeDays+'</b><small>giorni attivi '+dl(cur.activeDays,prev?prev.activeDays:null)+'</small></div><div><b>'+per+'</b><small>per giorno attivo</small></div></div></div>';
  h+=recentMap();
  h+=splitCard('Tipi',cur.counts);
  h+=cameCards(st.all.filter(e=>monthKey(e.event_date)===sel));
  h+=placeCard(st.all.filter(e=>monthKey(e.event_date)===sel),st.places,names(),st.placeStat);
  h+=cycleCard();
  h+='<div class="s-card"><div class="lab">Giorni</div>'+dayCells(cur.y,cur.m,st.statsDay)+'</div>';
  const bal=balHtml(cur.counts);
  if(bal) h+='<div class="s-card"><div class="lab">Bilancio del mese</div>'+bal+'</div>';
  h+=weekdayHtml(weekdayCounts(st.all,sel),'Giorni della settimana');
  h+=momentHtml(momentCounts(st.all,sel));
  return h;
}

function monthBars(list,keys,sel){
  const es=keys.map(k=>monthEntry(k,list));
  const mx=Math.max(...es.map(x=>x.total),1);
  return '<div class="s-cols">'+es.map(x=>'<button class="s-col'+(x.key===sel?' on':'')+'" data-act="scol" data-v="'+x.key+'" aria-pressed="'+(x.key===sel)+'" aria-label="'+MESI[x.m]+': '+x.total+' atti"><span class="bar"><span class="cb" style="height:'+(x.total/mx*100)+'%">'+TYPES.slice().reverse().map(t=>x.counts[t]?'<i style="flex:'+x.counts[t]+';background:var(--c-'+t+')"></i>':'').join('')+'</span></span><span class="cl">'+MESI_BREVI[x.m]+'</span><span class="cv">'+x.total+'</span></button>').join('')+'</div>';
}

function allView(list){
  const keys=statsKeys().slice(-HEAT_MONTHS);
  const sel=statsSel(keys);
  const cur=monthEntry(sel,list);
  const tot=monthStats(st.all);
  let h='<div class="s-card">'+togetherHtml()+'</div>';
  h+='<div class="s-card"><div class="lab">Mappa dei giorni</div>'+heatHtml()+'</div>';
  h+='<div class="s-card"><div class="lab">Mese per mese <span class="sub">tocca una colonna</span></div>'+monthBars(list,keys,sel)+'<div class="s-day s-go"><span><b>'+MESI[cur.m]+'</b> · '+cur.total+' atti in '+cur.activeDays+(cur.activeDays===1?' giorno':' giorni')+'</span><button class="link" data-act="sgo" data-v="'+sel+'">Apri</button></div></div>';
  h+=splitCard('Totali',tot.counts);
  h+=cameCards(st.all);
  h+=placeCard(st.all,st.places,names(),st.placeStat);
  h+=cycleCard();
  const bal=balHtml(tot.counts);
  if(bal) h+='<div class="s-card"><div class="lab">Bilancio da sempre</div>'+bal+'</div>';
  h+=momentHtml(momentCounts(st.all,null));
  h+='<div class="s-card"><div class="lab">Record e abitudini</div>'+recHtml()+'</div>';
  return h;
}

const skb=(h,w)=>'<i class="sk" style="height:'+h+'px'+(w?';width:'+w+'px':'')+'"></i>';
const skCard=(lab,inner)=>'<div class="s-card" aria-hidden="true">'+(lab?'<div class="lab">'+skb(10,70)+'</div>':'')+inner+'</div>';
const skSplit=()=>'<div class="s-split"><i class="sk sk-donut"></i><div class="s-lgs">'+[0,1,2,3,4].map(()=>skb(16)).join('')+'</div></div>';

function statsSkeleton(v){
  if(v==='mese'){
    return '<div class="s-mn" aria-hidden="true"><span></span>'+skb(44,130)+'<span></span></div>'
      +skCard(false,'<div class="s-kp">'+[0,1,2].map(()=>'<div>'+skb(32,46)+skb(10,64)+'</div>').join('')+'</div>')
      +skCard(true,skb(150))
      +skCard(true,skSplit())
      +skCard(true,skb(220))
      +skCard(true,skb(70))
      +skCard(true,skb(120))
      +skCard(true,skb(120));
  }
  return skCard(false,skb(38,150)+skb(12,200))
    +skCard(true,skb(130))
    +skCard(true,skb(178)+skb(44))
    +skCard(true,skSplit())
    +skCard(true,skb(60))
    +skCard(true,skb(120))
    +skCard(true,skb(90));
}

function statsSeg(v){
  return '<div class="s-seg" role="group" aria-label="Periodo"><button data-act="sv" data-v="mese" aria-pressed="'+(v==='mese')+'">Questo mese</button><button data-act="sv" data-v="sempre" aria-pressed="'+(v==='sempre')+'">Da sempre</button></div>';
}

function statsBody(){
  const v=st.statsView;
  if(!st.all){
    const err=st.allErr?'<div class="banner" role="alert">'+esc(st.allErr)+'<button class="link" data-act="retry-stats">Riprova</button></div>':'';
    return err+statsSeg(v)+statsSkeleton(v);
  }
  if(!st.all.length) return togetherHtml()+'<p class="empty">Ancora niente da contare: segna il primo giorno dal calendario.</p>';
  const list=monthsStats(st.all);
  return statsSeg(v)+streakCard()+(v==='mese'?monthView(list):allView(list));
}

function recapPending(){
  return recapState().due.length>0;
}

function customEmoji(){
  try{
    const l=JSON.parse(localStorage.getItem(EMOJI_KEY)||'[]');
    return Array.isArray(l)?l.filter(x=>typeof x==='string'&&x&&!IDEA_EMOJI.includes(x)).slice(0,4):[];
  }catch(e){
    console.warn('emoji personali illeggibili',e);
    return [];
  }
}

function rememberEmoji(e){
  if(!e||IDEA_EMOJI.includes(e)) return;
  try{localStorage.setItem(EMOJI_KEY,JSON.stringify([e,...customEmoji().filter(x=>x!==e)].slice(0,4)));}catch(err){console.warn('emoji non memorizzata',err);}
}

function ideaGrid(sel){
  let l=[...customEmoji(),...IDEA_EMOJI].slice(0,11);
  if(sel&&!l.includes(sel)) l=[sel,...l.slice(0,10)];
  return l;
}

function ideaAuthor(i){
  const m=st.members.find(x=>x.user_id===i.created_by);
  return m&&m.display_name?m.display_name:'';
}

function ideaDate(iso){
  return Number(iso.slice(8))+' '+MESI_BREVI[Number(iso.slice(5,7))-1].toLowerCase();
}

function ideaCard(i){
  const who=ideaAuthor(i);
  const done=!!i.done_on;
  const meta=i.cats.map(c=>'<span class="tag">'+esc(c)+'</span>').join('')+(who||done?'<span class="by">'+esc(who)+(who&&done?' · ':'')+(done?'fatta il '+ideaDate(i.done_on):'')+'</span>':'');
  return '<div class="idc'+(done?' done':'')+'"><button class="ck" data-act="idea-done" data-id="'+i.id+'" aria-pressed="'+done+'" aria-label="'+(done?'Rimetti da fare: ':'Segna come fatta: ')+esc(i.title)+'"><i>✓</i></button>'
    +'<button class="ib" data-act="idea-edit" data-id="'+i.id+'" aria-label="Modifica: '+esc(i.title)+'">'+(i.emoji?'<span class="em">'+esc(i.emoji)+'</span>':'')+'<span class="bd"><b>'+esc(i.title)+'</b>'+(i.note?'<span class="nt">'+esc(i.note)+'</span>':'')+'<span class="meta">'+meta+'</span></span></button>'
    +(done?'<button class="icl" data-act="idea-cal" data-id="'+i.id+'">Aggiungi al calendario</button>':'')+'</div>';
}

function ideasSkeleton(){
  return [0,1,2].map(()=>'<div class="idc" aria-hidden="true"><i class="sk" style="height:16px;width:'+(50+Math.floor(Math.random()*30))+'%"></i><i class="sk" style="height:10px;width:35%;margin-top:8px"></i></div>').join('');
}

const FOLDER_EMO={'Atti':'💋','Posizioni':'🤸','Luoghi':'📍','Fantasie':'💭','Kink':'⛓️','Esperienze':'🌟','Altro':'➕'};
const FOLDER_CLR={'Atti':'var(--c-sesso)','Posizioni':'var(--c-pompino)','Luoghi':'var(--c-ditalini)','Fantasie':'var(--c-anale)','Kink':'var(--c-leccata)','Esperienze':'var(--gold)','Altro':'var(--dm)'};
const CHECK_SVG='<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg>';

let foldPrefs=null;
function localFolderPrefs(){
  let raw=null;
  try{raw=JSON.parse(localStorage.getItem(FOLD_KEY)||'null');}catch(e){console.warn('cartelle illeggibili',e);}
  return cleanFolderPrefs(raw);
}
function mirrorFolderPrefs(p){
  try{localStorage.setItem(FOLD_KEY,JSON.stringify(p));}catch(e){console.warn('cartelle non copiate sul telefono',e);}
}
function folderPrefs(){
  if(!foldPrefs) foldPrefs=localFolderPrefs();
  return foldPrefs;
}
async function saveFolderPrefs(next){
  if(st.offline) throw new Error(OFFLINE_MSG);
  const prev=folderPrefs();
  foldPrefs=next;
  mirrorFolderPrefs(next);
  render();
  try{
    await api.setFolderPrefs(st.me.couple_id,next);
  }catch(e){
    foldPrefs=prev;
    mirrorFolderPrefs(prev);
    throw e;
  }
}
async function loadFolders(){
  if(!st.me) return;
  try{
    const remote=cleanFolderPrefs(await api.loadFolderPrefs());
    const local=localFolderPrefs();
    if(!remote.order.length&&!remote.hidden.length&&(local.order.length||local.hidden.length)){
      await api.setFolderPrefs(st.me.couple_id,local);
      foldPrefs=local;
    }else{
      foldPrefs=remote;
      mirrorFolderPrefs(remote);
    }
  }catch(e){
    console.warn('cartelle non sincronizzate',e);
    if(!st.offline) toast('Cartelle non sincronizzate: '+(e&&e.message?e.message:'errore'));
  }
  if(st.screen==='app') render();
}

const FM_GRIP='<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.7"/><circle cx="15" cy="6" r="1.7"/><circle cx="9" cy="12" r="1.7"/><circle cx="15" cy="12" r="1.7"/><circle cx="9" cy="18" r="1.7"/><circle cx="15" cy="18" r="1.7"/></svg>';
const FM_SLIDERS='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></svg>';

function foldersManage(){
  const p=folderPrefs();
  const ord=st.ideaOrd;
  const rows=folderOrder(p.order).map(cat=>{
    const {todo,done}=splitIdeas(st.ideas,cat);
    const n=todo.length+done.length;
    const hid=p.hidden.includes(cat);
    const sub=hid?(n?n+(n===1?' idea nascosta':' idee nascoste'):'Nascosta'):cat==='Altro'&&!n?'Compare da sola quando ha idee':n+(n===1?' idea':' idee');
    return '<div class="fmr'+(hid?' off':'')+'" data-cat="'+cat+'">'
      +(ord?'<span class="fmgrip" role="img" aria-label="Trascina per spostare: '+cat+'">'+FM_GRIP+'</span>':'')
      +'<span class="fmg" aria-hidden="true">'+FOLDER_EMO[cat]+'</span><span class="fmn"><b>'+cat+'</b><small>'+sub+'</small></span>'
      +(ord?'':'<button class="fmt" data-act="fm-hide" data-v="'+cat+'" aria-pressed="'+hid+'">'+(hid?'Mostra':'Nascondi')+'</button>')+'</div>';
  }).join('');
  const hint=ord?'Trascina il simbolo a sinistra su o giù. Quando hai finito tocca Fine.':'Nascondere una cartella non cancella le idee: tornano visibili quando la mostri. Per cambiare l\'ordine tocca Riordina.';
  return '<div class="fm'+(ord?' ord':'')+'"><p class="fm-hint">'+hint+'</p>'+rows+'</div>';
}

function folderCard(f){
  const t=f.total, all=t>0&&!f.todo.length;
  const {count,filled}=pipFill(f.todo.length,f.done.length);
  const pips='<span class="pips" aria-hidden="true">'+Array.from({length:count},(_,x)=>'<i class="'+(x<filled?'d':'')+'"></i>').join('')+'</span>';
  const txt=!t?'<small>Vuota</small>':all?'<small class="ok">Tutte fatte</small>':'<small>'+(f.done.length?f.done.length+' su '+t:'Da iniziare')+'</small>';
  const num=all?'<span class="fcw ok">'+CHECK_SVG+'</span>':'<span class="fcw'+(t?'':' mt')+'"><b>'+f.todo.length+'</b><small>da fare</small></span>';
  const shown=(f.todo.length?f.todo:f.done).slice(0,2);
  const prev=shown.map(i=>'<i class="'+(all?'dn':'')+'">'+esc(i.title)+'</i>').join('')||'';
  const label=f.cat+': '+(!t?'vuota':all?'tutte fatte':f.todo.length+' da fare, '+f.done.length+(f.done.length===1?' fatta':' fatte'));
  return '<button class="fo'+(all?' alld':'')+'" data-act="if" data-v="'+f.cat+'" style="--cc:'+(all?'var(--gold)':FOLDER_CLR[f.cat])+'" aria-label="'+label+'"><span class="ft"></span><span class="fh"><span class="gi" aria-hidden="true">'+FOLDER_EMO[f.cat]+'</span>'+num+'</span><b>'+f.cat+'</b><span class="fv">'+prev+'</span><span class="pf">'+(t?pips:'')+txt+'</span></button>';
}

function ideasBody(){
  if(!st.ideas){
    if(st.ideasErr) return '<div class="banner" role="alert">'+esc(st.ideasErr)+'<button class="link" data-act="retry-ideas">Riprova</button></div>';
    return ideasSkeleton();
  }
  if(st.ideaMan) return foldersManage();
  if(!st.ideaF){
    let h=st.ideas.length?'':'<p class="ids-empty">Ancora nessuna idea: scrivi la prima.</p>';
    const shown=arrangeFolders(ideaFolders(st.ideas),folderPrefs());
    h+=shown.length?'<div class="fgr">'+shown.map(folderCard).join('')+'</div>':'<p class="ids-empty">Hai nascosto tutte le cartelle: riattivane una dal pulsante in alto a destra.</p>';
    return h+'<div class="ids-end" aria-hidden="true"></div>';
  }
  const {todo,done}=splitIdeas(st.ideas,st.ideaF);
  let h='<div class="ids-lab">Da fare <em>'+todo.length+'</em></div>'+(todo.length?todo.map(ideaCard).join(''):'<p class="ids-empty">Niente da fare qui: scrivi la prima idea.</p>');
  if(done.length) h+='<div class="ids-lab">Fatte <em>'+done.length+'</em></div>'+done.map(ideaCard).join('');
  return h+'<div class="ids-end" aria-hidden="true"></div>';
}

function ideasHead(){
  if(st.ideaMan) return '<div class="hd hd-back hd-fm"><button class="gear" data-act="fm-back" aria-label="Torna alle cartelle">&lsaquo;</button><h1 class="pg-t">Cartelle</h1><button class="fmrio" data-act="fm-ord">'+(st.ideaOrd?'Fine':'Riordina')+'</button></div>';
  if(!st.ideaF) return '<div class="hd hd-back"><button class="gear" data-act="tab-cal" aria-label="Torna al calendario">&lsaquo;</button><h1 class="pg-t">Idee</h1><button class="gear fmo" data-act="fm-open" aria-label="Gestisci le cartelle">'+FM_SLIDERS+'</button></div>';
  return '<div class="hd hd-back"><button class="gear" data-act="idea-back" aria-label="Torna alle cartelle">&lsaquo;</button><h1 class="pg-t">'+st.ideaF+'</h1><span></span></div>';
}

function quickIdea(){
  if(!st.ideas) return '';
  const ph=st.ideaF?'Nuova idea in '+st.ideaF:'Scrivi un\'idea e premi invio';
  return '<div class="qaw"><div class="qa"><input id="qi" type="text" maxlength="60" data-act="qi" placeholder="'+esc(ph)+'" autocomplete="off" enterkeyhint="done" aria-label="Nuova idea"><button data-act="qi-add" aria-label="Aggiungi idea" disabled><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></div><button class="qa-full" data-act="plus-idea-full">Idea completa, con emoji e nota</button></div>';
}

function ideasParts(){
  return [['hd',ideasHead()],['banner',banner()],['offline',offlineBar()],['qa',st.ideaMan?'':quickIdea()],['body',body(ideasBody())]];
}

function ideaPanel(){
  const d=st.idea;
  const editing=!!d.id;
  const cur=editing?st.ideas.find(x=>x.id===d.id):null;
  const ok=d.title.trim().length>0&&!st.busy&&!st.offline;
  let h='<div class="sh-hd"><div class="sh-tt">'+(editing?'Modifica idea':'Nuova idea')+'</div><button class="sh-x" data-act="cancel-idea" aria-label="Chiudi">×</button></div><div class="sh-bd">';
  h+='<input class="inp" type="text" maxlength="60" placeholder="Cosa vorreste fare?" value="'+esc(d.title)+'" data-act="it-t" aria-label="Titolo" autocomplete="off">';
  h+='<input class="inp" type="text" maxlength="80" placeholder="Nota (facoltativa)" value="'+esc(d.note)+'" data-act="it-n" aria-label="Nota" autocomplete="off">';
  h+='<div class="sh-lab">Emoji (facoltativa)</div><div class="egrid" role="group" aria-label="Emoji">'+ideaGrid(d.emoji).map(e=>'<button data-act="ie" data-v="'+esc(e)+'" aria-pressed="'+(d.emoji===e)+'" aria-label="Emoji '+esc(e)+'">'+esc(e)+'</button>').join('')+'<button class="more" data-act="it-more" aria-label="Scegli un\'altra emoji dalla tastiera">+</button></div>';
  h+='<input class="eo" type="text" data-act="it-emo" aria-label="Altra emoji dalla tastiera" autocomplete="off" tabindex="-1">';
  h+='<div class="sh-lab">Categorie (anche più di una)</div><div class="cats" role="group" aria-label="Categorie">'+IDEA_CATS.map(c=>'<button class="cchip" data-act="ic" data-v="'+c+'" aria-pressed="'+d.cats.includes(c)+'">'+c+'</button>').join('')+'</div>';
  h+='<p class="hint-s">Se non ne scegli nessuna, va in &ldquo;Altro&rdquo;.</p>';
  if(cur&&cur.done_on) h+='<div class="sh-lab">Fatta il</div><input class="inp" type="date" max="'+todayIso+'" value="'+esc(d.doneOn||cur.done_on)+'" data-act="it-d" aria-label="Data in cui è stata fatta">';
  h+='</div><div class="sh-ft">'+(editing?'<button class="cta ghost del" data-act="idea-del">'+(d.confirmDel?'Tocca ancora':'Elimina')+'</button>':'')+'<button class="cta" data-act="idea-save"'+(ok?'':' disabled')+'>'+(st.busy?'Salvataggio':editing?'Salva modifica':'Aggiungi')+'</button></div>';
  return h;
}

function openIdea(i){
  st.idea=i?{id:i.id,title:i.title,note:i.note,emoji:i.emoji,cats:[...i.cats],doneOn:i.done_on||'',confirmDel:false}:{id:null,title:'',note:'',emoji:'',cats:st.ideaF?[st.ideaF]:[],doneOn:'',confirmDel:false};
  st.sheet='idea';st.error='';
}

function putIdea(saved){
  st.ideas=st.ideas.map(x=>x.id===saved.id?saved:x);
}

async function loadIdeas(quiet){
  if(!quiet){st.ideas=null;st.ideasErr='';render();}
  try{
    st.ideas=await api.loadIdeas();
    st.ideasErr='';
  }catch(e){
    console.warn('idee non caricate',e);
    if(!quiet||!st.ideas) st.ideasErr=isNetErr(e)?'Sei offline: le idee si leggono solo con la rete':(e&&e.message?e.message:'Idee non caricate');
  }
  if(st.screen==='app') render();
}

function streakCard(){
  const r=records(st.all,since(),todayIso);
  const mb=r.bestMonth.key?MESI[Number(r.bestMonth.key.slice(5))-1]+' '+r.bestMonth.key.slice(0,4):'-';
  const plural=(n,a,b)=>n+' '+(n===1?a:b);
  return '<div class="s-card"><div class="lab">Serie e record</div><div class="stz"><b>'+r.currentStreak+'</b><span>'+(r.currentStreak===1?'giorno':'giorni')+' di fila<small>'+(r.currentStreak?'serie in corso':'nessuna serie in corso')+'</small></span></div>'
    +'<div class="hrec"><div><small>SERIE PIÙ LUNGA</small><b>'+plural(r.longestStreak,'giorno','giorni')+'</b><small>di fila</small></div><div><small>PAUSA PIÙ LUNGA</small><b>'+plural(r.longestGap,'giorno','giorni')+'</b><small>senza atti</small></div>'
    +'<div class="wide"><small>MESE MIGLIORE</small><b>'+mb+'</b><small>'+(r.bestMonth.n?r.bestMonth.n+' atti':'nessun atto')+'</small></div></div></div>';
}

let liveTimer=null;

function liveEvents(){
  clearTimeout(liveTimer);
  liveTimer=setTimeout(refreshQuiet,700);
}

function liveIdeas(){
  if(st.ideas) loadIdeas(true);
}

async function refreshQuiet(){
  if(!st.me||!st.session||st.busy||st.offline||!navigator.onLine) return;
  const y=st.y,m=st.m;
  try{
    const {from,to}=monthRange(y,m);
    const [events,all,places,cycles]=await Promise.all([api.loadEvents(from,to),api.loadAllEvents(),api.loadPlaces(),api.loadCycles()]);
    if(y!==st.y||m!==st.m||!st.session) return;
    st.events=events;st.all=all;st.places=places;st.cycles=cycles;st.syncAt=Date.now();
    persist();
    if(st.screen==='app') render();
  }catch(e){
    console.warn('aggiornamento in tempo reale non riuscito',e);
  }
}

function tabs(){
  const cur=st.page==='settings'?'settings':st.page==='stats'?'stats':st.page==='ideas'?'ideas':st.page==='search'?'':'cal';
  const b=(id,act,svg,label,dot)=>'<button class="tab" data-act="'+act+'" aria-current="'+(cur===id)+'">'+svg+(dot?'<i class="dot"></i>':'')+'<span>'+label+'</span></button>';
  const open=st.menu||st.sheet==='places'||st.sheet==='add'||st.sheet==='ask'||st.sheet==='idea';
  const plus='<button class="plus'+(open?' x':'')+'" data-act="plus" aria-expanded="'+st.menu+'" aria-label="'+(st.menu?'Chiudi il menu':open?'Chiudi':'Aggiungi')+'"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>';
  return '<nav class="tabs full" aria-label="Sezioni"><span class="nav-cap" aria-hidden="true"></span>'+b('cal','tab-cal',CAL,'Calendario',false)+b('ideas','ideas',BULB,'Idee',false)+plus+b('stats','stats',BARS,'Statistiche',recapPending())+b('settings','settings',GEAR,'Impostazioni',false)+'</nav>';
}

const menuBack=()=>st.menu?'<div class="amb" data-act="plus-close"></div>':'';

const MENU_RING='<svg class="crn-r" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="47" stroke-width="2.5"/><circle cx="50" cy="50" r="49.5" stroke-width=".7" stroke-dasharray="1 5" opacity=".7"/></svg>';

const MENU=[
  ['quick','atto','Atto','Segna un atto','<path d="M12 20.5S3.5 15.2 3.5 9.2A4.6 4.6 0 0 1 12 6.7a4.6 4.6 0 0 1 8.5 2.5c0 6-8.5 11.3-8.5 11.3z" fill="currentColor" stroke="none"/>'],
  ['plus-idea','idea','Idea','Nuova idea','<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.3 1 2.1h5c0-.8.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>'],
  ['plus-cycle','cycle','Ciclo','Segna il ciclo','<path d="M12 3s6.5 7 6.5 11.5a6.5 6.5 0 0 1-13 0C5.5 10 12 3 12 3z" fill="currentColor" stroke="none"/>']
];

function menuHtml(){
  if(!st.menu) return '';
  return '<div class="am" role="menu">'+MENU.map(([act,cls,label,name,path])=>'<button class="crn-b crn-'+cls+'" role="menuitem" data-act="'+act+'" aria-label="'+name+'"><span class="crn">'+MENU_RING+'<svg class="crn-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+path+'</svg></span><b>'+label+'</b></button>').join('')+'</div>';
}

const BACK=t=>'<div class="hd hd-back"><button class="gear" data-act="tab-cal" aria-label="Torna al calendario">&lsaquo;</button><h1 class="pg-t">'+t+'</h1><span></span></div>';
const body=h=>h?'<div class="sb">'+h+'</div>':'';

function statsParts(){
  return [['hd',BACK('Statistiche')],['banner',banner()],['offline',offlineBar()],['recap',recapHtml()],['body',body(statsBody())],['rows',recapListHtml()]];
}

function hl(note,ranges){
  let out='';
  let at=0;
  ranges.forEach(([a,b])=>{out+=esc(note.slice(at,a))+'<mark>'+esc(note.slice(a,b))+'</mark>';at=b;});
  return out+esc(note.slice(at));
}

const SEARCH_BAR='<div class="srch"><label class="srch-f">'+LENS+'<input id="q" type="search" data-act="q" placeholder="Cerca nelle note e nelle idee" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="search" aria-label="Cerca nelle note e nelle idee"></label><button class="srch-x" data-act="tab-cal">Annulla</button></div>';

function resultRow(r){
  const e=r.event;
  const [y,m,d]=e.event_date.split('-').map(Number);
  const when=DOW_FULL[(new Date(y,m-1,d).getDay()+6)%7].slice(0,3).toLowerCase()+' '+d+' '+MESI_BREVI[m-1].toLowerCase();
  return '<button class="sr" data-act="sres" data-iso="'+e.event_date+'">'+icon(e.type)+'<span class="sr-b"><span class="sr-m"><b>'+when+'</b> · '+e.type+(e.moment?' · '+momLabel(e.moment).toLowerCase():'')+'</span><span class="sr-n">'+hl(e.note,r.ranges)+'</span></span></button>';
}

function ideaResultRow(r){
  const i=r.idea;
  const meta='<b>'+esc(i.cats.join(', '))+'</b>'+(i.done_on?' · fatta il '+ideaDate(i.done_on):'');
  return '<button class="sr" data-act="idea-edit" data-id="'+i.id+'"><span class="sr-e" aria-hidden="true">'+(i.emoji?esc(i.emoji):'💡')+'</span><span class="sr-b"><span class="sr-m">'+meta+'</span><span class="sr-n">'+hl(i.title,r.titleRanges)+'</span>'+(i.note?'<span class="sr-t">'+hl(i.note,r.noteRanges)+'</span>':'')+'</span></button>';
}

function searchBody(){
  if(!st.all){
    return st.allErr?'<p class="empty">Non riesco a leggere i dati.</p><button class="link" data-act="retry-stats">Riprova</button>':'<p class="empty">Carico i dati…</p>';
  }
  const hasNotes=st.all.some(e=>e.note&&e.note.trim());
  const hasIdeas=!!(st.ideas&&st.ideas.length);
  if(!hasNotes&&!hasIdeas){
    return !st.ideas&&!st.ideasErr?'<p class="empty">Carico i dati…</p>':'<p class="empty">Ancora nessuna nota né idea: scrivile quando segni un atto o ne aggiungi una.</p>';
  }
  const q=(st.q||'').trim();
  if(q.length<2) return '<p class="empty">Scrivi almeno 2 lettere per cercare.</p>';
  const notes=searchNotes(st.all,q);
  const ideas=st.ideas?searchIdeas(st.ideas,q):[];
  const tot=notes.length+ideas.length;
  if(!tot) return '<p class="empty">Niente con «'+esc(q)+'».</p>'+(!st.ideas&&st.ideasErr?'<p class="empty">Le idee non si sono caricate: '+esc(st.ideasErr)+'</p>':'');
  let h='<div class="sr-c" role="status">'+tot+(tot===1?' risultato':' risultati')+'</div>';
  if(notes.length) h+='<div class="sr-g">Note del calendario</div><div class="sr-l">'+notes.map(resultRow).join('')+'</div>';
  if(ideas.length) h+='<div class="sr-g">Idee</div><div class="sr-l">'+ideas.map(ideaResultRow).join('')+'</div>';
  return h;
}

function searchParts(){
  return [['hd',BACK('Cerca')],['banner',banner()],['offline',offlineBar()],['bar',SEARCH_BAR],['body',body(searchBody())]];
}

function settingsParts(){
  return [['hd',BACK('Impostazioni')],['banner',banner()],['body',body(settings())]];
}

function recapHtml(){
  const {due}=recapState();
  return due.length?recapEntry(periodRecap(st.all,due[0],since(),todayIso)):'';
}

function recapListHtml(){
  const {rows,due}=recapState();
  return recapRows(rows,due);
}

function storyCards(){
  if(!st.story||!st.all||!st.me) return [];
  const key=st.story.key;
  const r=periodRecap(st.all,key,since(),todayIso);
  if(!r.total) return [];
  const ideas=st.ideas?{status:'ok',data:ideasRecap(st.ideas,key)}:st.ideasErr?{status:'off',msg:st.ideasErr}:{status:'loading'};
  const end=key.length===4&&todayIso>key+'-12-31'?key+'-12-31':todayIso;
  return recapCards(r,{ideas,together:daysTogether(since(),end)});
}

function skFilters(){
  return '<div class="filters" aria-hidden="true">'+[64,92,86,84,74].map(w=>'<span class="fl"><i class="sk sk-p" style="width:'+w+'px"></i></span>').join('')+'</div>';
}

function retryBar(){
  return st.loadErr?'<div class="banner" role="alert">'+esc(st.loadErr)+'<button class="link" data-act="retry">Riprova</button></div>':'';
}

function coinHtml(iso){
  const c=coinOf(st.events,iso,st.filter);
  const ring=ringSegments(c.acts.length,25.5).map((g,i)=>'<circle cx="27" cy="27" r="25.5" stroke="'+(c.acts.length>1?'var(--c-'+c.acts[i]+')':'var(--gold)')+'" stroke-dasharray="'+g.dash.toFixed(2)+' '+g.rest.toFixed(2)+'" stroke-dashoffset="'+g.offset.toFixed(2)+'"/>').join('');
  const items=c.items.map(x=>'<span class="it">'+icon(x.type)+(x.n>1?'<em>'+x.n+'</em>':'')+'</span>').join('')+(c.more?'<span class="it more">+'+c.more+'</span>':'');
  return '<span class="coin" style="--cc:var(--c-'+c.types[0]+');--c2:var(--c-'+(c.types[1]||c.types[0])+')"><svg class="ring" viewBox="0 0 54 54" aria-hidden="true">'+ring+'</svg><span class="set s'+Math.min(c.items.length+(c.more?1:0),4)+'">'+items+'</span></span>';
}

function calParts(){
  const sk=!st.fromCache&&(st.loading||!!st.loadErr);
  const stats=monthStats(sk?[]:st.events);
  const {offset,days}=monthGrid(st.y,st.m);
  const lastType=st.filter||'sesso';
  const ago=st.all?agoLabel(daysSince(lastOf(lastType),todayIso)):'...';
  const away=st.y!==now.getFullYear()||st.m!==now.getMonth();
  const P=[['hd','<div class="hd">'+wm()+'<span class="hd-r"><span class="dchip" aria-label="'+daysTogether(since(),todayIso)+' giorni insieme">'+HEART+'<b>'+daysTogether(since(),todayIso)+'</b><small>giorni</small></span>'+'<span class="hpill"><button class="gear" data-act="search" aria-label="Cerca nelle note">'+LENS+'</button></span></span></div>'],['banner',banner()],['offline',offlineBar()],['retry',retryBar()],['cyc-ask',cycleAsk()]];
  P.push(['mnav','<div class="mnav"><button data-act="prev" aria-label="Mese precedente">‹</button><h1>'+MESI[st.m]+' <i>'+st.y+'</i></h1>'+(away?'<button class="today-btn" data-act="today">Oggi</button>':'')+'<button data-act="next" aria-label="Mese successivo">›</button></div>']);
  const [ty,tm,td]=todayIso.split('-').map(Number);
  const wdName=DOW_FULL[(new Date(ty,tm-1,td).getDay()+6)%7].toLowerCase();
  const todayN=st.events.filter(e=>e.event_date===todayIso).length;
  const line=away
    ?'<b>'+stats.total+'</b> atti<em>·</em><b>'+stats.activeDays+'</b> giorni attivi'
    :'<span class="td"><b class="g">Oggi</b> '+wdName+' '+td+'<em>·</em>'+(cycleSoon()||(todayN?'segnato'+(todayN>1?' ('+todayN+')':''):'niente ancora'))+'</span><span class="pill" style="--cc:var(--c-'+lastType+')" aria-label="Ultima volta: '+lastType+', '+ago+'">'+icon(lastType,'sm')+'<b>'+ago+'</b></span>';
  P.push(['stats',(sk?'<p class="tl" aria-hidden="true"><i class="sk sk-tl"></i></p>':'<p class="tl'+(away?'':' tl-pill')+'">'+line+'</p>')]);
  P.push(['filters',(sk?skFilters():'<div class="filters" role="group" aria-label="Filtra per tipo"><button class="fl" data-act="filter" data-v="" aria-pressed="'+(st.filter===null)+'" aria-label="Tutti, '+stats.total+'">Tutti</button>'
    +TYPES.map(t=>'<button class="fl" style="--cc:var(--c-'+t+')" data-act="filter" data-v="'+t+'" aria-pressed="'+(st.filter===t)+'" aria-label="'+t+', '+stats.counts[t]+'">'+icon(t,'sm')+'</button>').join('')+'</div>')]);
  P.push(['dow','<div class="dow">'+DOW.map(d=>'<span>'+d+'</span>').join('')+'</div>']);
  let h='<div class="grid" style="--rows:'+Math.ceil((offset+days)/7)+'">';
  for(let i=0;i<offset;i++) h+='<span class="cell pad"></span>';
  const cycDays=coveredDays(st.cycles,todayIso);
  const guessDays=estimate(st.cycles,todayIso)?.days||[];
  for(let d=1;d<=days&&!sk;d++){
    const id=isoDate(st.y,st.m,d);
    const types=typesOnDay(st.events,id);
    const cnt=countsOnDay(st.events,id);
    const dim=st.filter&&types.length&&!types.includes(st.filter);
    const cls=(types.length?' has':'')+(id===todayIso?' today':'')+(id>todayIso?' fut':'')+(dim?' dim':'');
    const drop=cycDays.has(id)?'on':guessDays.includes(id)?'guess':'';
    h+='<button class="cell'+cls+'" data-act="day" data-iso="'+id+'" aria-label="'+d+' '+MESI[st.m]+(types.length?': '+types.map(t=>t+(cnt[t]>1?' x'+cnt[t]:'')).join(', '):'')+(drop==='on'?', ciclo':drop?', ciclo previsto':'')+'">'+(drop?DROP.replace('cyc-drop','cyc-drop '+drop):'')+(types.length?coinHtml(id):'')+'<span class="num">'+d+'</span></button>';
  }
  if(sk) for(let d=1;d<=days;d++) h+='<span class="cell sk-cell"><span class="num">'+d+'</span><span class="sk sk-ic"></span></span>';
  h+='</div>';
  P.push(['grid',h]);
  const {from,to}=monthRange(st.y,st.m);
  if(!sk&&st.sel&&st.sel>=from&&st.sel<to) P.push(['det',detail()]);
  return P;
}

function mk(html){
  const t=document.createElement('template');
  t.innerHTML=html;
  return t.content.firstElementChild;
}

function sync(parent,parts,first){
  const have=new Map();
  for(const c of parent.children) if(c.dataset.r) have.set(c.dataset.r,c);
  const keep=new Set();
  let prev=first||null;
  for(const [key,html] of parts){
    if(!html) continue;
    keep.add(key);
    let el=have.get(key);
    if(!el||el._h!==html){
      const n=mk(html);
      n.dataset.r=key;
      n._h=html;
      if(el) el.replaceWith(n);
      el=n;
    }
    const want=prev?prev.nextSibling:parent.firstChild;
    if(want!==el) parent.insertBefore(el,want);
    prev=el;
  }
  have.forEach((el,key)=>{if(!keep.has(key)) el.remove();});
}

let toastTimer;
function toast(msg,undo){
  const ph=root.querySelector('.phone');
  if(!ph) return;
  ph.querySelector('.toast')?.remove();
  st.undo=undo||null;
  ph.insertAdjacentHTML('beforeend','<div class="toast'+(undo?' act':'')+'" role="status"><span>'+esc(msg)+'</span>'+(undo?'<button data-act="undo">Annulla</button>':'')+'</div>');
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>{
    st.undo=null;
    const el=ph.querySelector('.toast');
    if(!el) return;
    el.classList.add('out');
    setTimeout(()=>el.remove(),220);
  },undo?5000:2200);
}

function hideToast(){
  clearTimeout(toastTimer);
  st.undo=null;
  root.querySelector('.toast')?.remove();
}

let shellPage;
let shownMonth;
let slideDir=0;
const EASE='cubic-bezier(.22,.8,.3,1)';
const reduceMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;

function anim(el,frames,ms,fill){
  if(!el||!el.animate||reduceMotion()) return Promise.resolve();
  return el.animate(frames,{duration:ms||250,easing:EASE,fill:fill||'backwards'}).finished.catch(()=>{});
}

const fadeIn=el=>anim(el,[{opacity:0},{opacity:1}],150);

function closeSheet(sheet){
  sheet.classList.add('closing');
  sheet.style.pointerEvents='none';
  const from=sheet.style.transform||'translateY(0)';
  anim(sheet,[{transform:from},{transform:'translateY(100%)'}],220,'forwards').then(()=>sheet.remove());
}

function appShell(){
  let phone=root.querySelector(':scope > .phone');
  if(!phone){
    root.innerHTML='<div class="phone"><div class="main"></div></div>';
    phone=root.firstElementChild;
    shellPage=undefined;
  }
  return phone;
}

function syncStory(phone,main){
  const cards=storyCards();
  if(st.story&&!cards.length) st.story=null;
  let node=phone.querySelector(':scope > .story');
  [main,phone.querySelector(':scope > .tabs'),phone.querySelector(':scope > .am')].forEach(n=>{if(n) n.inert=!!st.story;});
  if(!st.story){
    if(node){
      node.remove();
      const back=main.querySelector('[data-act="story-open"]');
      if(back) back.focus({preventScroll:true});
    }
    return;
  }
  st.story.i=Math.max(0,Math.min(st.story.i,cards.length-1));
  if(!node){
    phone.insertAdjacentHTML('beforeend',storyOpen(st.story.key)+'</div>');
    node=phone.lastElementChild;
  }
  const h=recapStoryInner(st.story.key,cards,st.story.i);
  if(node._h!==h){
    node.innerHTML=h;
    node._h=h;
    if(st.story.focus){
      const to=node.querySelector('[data-act="'+(st.story.act||'story-next')+'"]')||node.querySelector('[data-act="story-close"]');
      if(to) to.focus({preventScroll:true});
      st.story.focus=false;
    }
  }
}

function renderApp(){
  const phone=appShell();
  const main=phone.firstElementChild;
  const page=st.page==='stats'&&st.me?'stats':st.page==='ideas'&&st.me?'ideas':st.page==='settings'&&st.me?'settings':st.page==='search'&&st.me?'search':'cal';
  const changed=shellPage!==undefined&&page!==shellPage;
  if(page!==shellPage){
    main.replaceChildren();
    main.className=page==='cal'?'main med':'main sx';
    main.scrollTop=0;
    shellPage=page;
  }
  phone.classList.toggle('locked',!!st.sheet&&(page!=='settings'||st.sheet==='places'));
  phone.classList.toggle('still',(page==='cal'&&!!st.loadErr)||(page==='stats'&&!st.all&&!!st.allErr));
  phone.classList.toggle('med',page==='cal');
  sync(main,page==='stats'?statsParts():page==='ideas'?ideasParts():page==='settings'?settingsParts():page==='search'?searchParts():calParts());
  if(changed) fadeIn(main);
  const mKey=st.y+'-'+st.m;
  if(page==='cal'){
    if(shownMonth!==undefined&&shownMonth!==mKey){
      fadeIn(main.querySelector('.mnav h1'));
      const g=main.querySelector('.grid');
      if(slideDir) anim(g,[{transform:'translateX('+slideDir*36+'px)',opacity:0},{transform:'none',opacity:1}],230);
      else fadeIn(g);
      slideDir=0;
    }
    shownMonth=mKey;
  }
  root.querySelectorAll('.gm-s').forEach(e=>{if(!e._s){e._s=1;e.scrollLeft=e.scrollWidth;}});
  sync(phone,[['amb',menuBack()],['menu',menuHtml()]],main);
  navSync(phone);
  const tb=phone.querySelector(':scope > .tabs');
  phone.style.setProperty('--tabh',phone.classList.contains('locked')?'0px':(phone.clientHeight-tb.offsetTop)+'px');
  root.querySelectorAll('.cell.sel').forEach(c=>c.classList.remove('sel'));
  const open=(page==='cal'&&(st.sheet==='add'||st.sheet==='ask')&&st.sel)||(st.sheet==='idea'&&!!st.idea)||st.sheet==='places';
  if(page!=='stats') st.story=null;
  syncStory(phone,main);
  if(st.focusQa){
    const qi=root.querySelector('#qi');
    if(qi){st.focusQa=false;qi.focus();}
    else if(page!=='ideas') st.focusQa=false;
  }
  let sheet=phone.querySelector(':scope > .sheet:not(.closing)');
  if(open){
    if(!sheet){
      phone.querySelectorAll(':scope > .sheet.closing').forEach(x=>x.remove());
      phone.insertAdjacentHTML('beforeend','<div class="sheet"></div>');
      sheet=phone.lastElementChild;
    }
    const h=st.sheet==='places'?placeEditor(st.places,names(),{disabled:st.offline||st.busy,draft:st.placeDraft}):st.sheet==='idea'?ideaPanel():st.sheet==='add'?addPanel():st.ask?askPanel():'';
    if(sheet._h!==h){
      const same=sheet._k===st.sheet;
      const act=document.activeElement;
      const typing=same&&!!act&&sheet.contains(act)&&act.tagName==='INPUT'&&act.type!=='date'&&!act.classList.contains('eo');
      const typingKey=typing?act.dataset.act:'';
      const caret=typing?act.selectionStart:0;
      const old=sheet.querySelector('.sh-bd');
      const scroll=same&&old?old.scrollTop:0;
      sheet.innerHTML=h;
      sheet._h=h;
      const bd=sheet.querySelector('.sh-bd');
      if(bd&&scroll) bd.scrollTop=scroll;
      if(typing){
        const n=sheet.querySelector('input[data-act="'+typingKey+'"]');
        if(n){
          n.focus({preventScroll:true});
          n.setSelectionRange(caret,caret);
        }
      }
      if(sheet._k!==undefined&&!same) anim(sheet,[{transform:'translateY(24px)',opacity:.5},{transform:'none',opacity:1}],220);
      sheet._k=st.sheet;
    }
  }else if(sheet) closeSheet(sheet);
  if(page==='cal') markDay(main,mKey);
}

let poppedMonth;
function markDay(main,mKey){
  const c=main.querySelector('.cell[data-iso="'+st.sel+'"]');
  if(c) c.classList.add('sel');
  if(poppedMonth!==mKey&&main.querySelector('.coin')){
    main.querySelector('.grid').classList.add('pop');
    poppedMonth=mKey;
  }
  if(!st.showDet) return;
  const det=main.querySelector('.det');
  if(!det) return;
  st.showDet=false;
  const box=main.getBoundingClientRect();
  const r=det.getBoundingClientRect();
  const hidden=Math.min(r.bottom-box.bottom+parseFloat(getComputedStyle(main).paddingBottom),r.top-box.top-8);
  if(hidden>0) main.scrollBy({top:hidden,behavior:reduceMotion()?'auto':'smooth'});
}

function hideSplash(){
  const sp=document.getElementById('splash');
  if(!sp||sp.classList.contains('out')) return;
  sp.classList.add('out');
  setTimeout(()=>sp.remove(),300);
}

let placeCap=null;

function navSync(phone){
  const fresh=mk(tabs());
  let nav=phone.querySelector(':scope > .tabs');
  if(!nav){
    phone.appendChild(fresh);
    placeCap=bindCapsule(fresh);
    nav=fresh;
  }else{
    const old=[...nav.querySelectorAll(':scope > button')];
    [...fresh.querySelectorAll(':scope > button')].forEach((b,i)=>{
      const o=old[i];
      for(const a of ['class','aria-current','aria-label','aria-expanded']){
        if(b.hasAttribute(a)&&o.getAttribute(a)!==b.getAttribute(a)) o.setAttribute(a,b.getAttribute(a));
      }
      const dot=o.querySelector('.dot');
      if(b.querySelector('.dot')&&!dot) o.appendChild(b.querySelector('.dot'));
      else if(!b.querySelector('.dot')&&dot) dot.remove();
    });
  }
  requestAnimationFrame(placeCap);
}

function render(){
  if(st.screen!=='boot') hideSplash();
  if(st.screen!=='app') st.story=null;
  if(st.screen==='app'){
    renderApp();
  }else{
    const views={boot:'<p class="boot">Caricamento</p>',login:viewLogin,setpin:viewSetPin,lock:viewLock};
    const v=views[st.screen];
    root.innerHTML=typeof v==='function'?v():v;
    if(st.screen==='lock') pinWatch();
  }
  updateBar();
}

const isNetErr=e=>!navigator.onLine||/fetch|network|load failed/i.test(String(e&&e.message||e));

function monthFromAll(){
  const {from,to}=monthRange(st.y,st.m);
  return st.all.filter(e=>e.event_date>=from&&e.event_date<to);
}

function lastOf(type){
  let best=null;
  for(const e of st.all) if(e.type===type&&e.event_date<=todayIso&&(!best||e.event_date>best)) best=e.event_date;
  return best;
}

function persist(){
  if(st.me&&st.all&&st.session) saveCache(localStorage,{uid:st.session.user.id,me:st.me,places:st.places,cycles:st.cycles,members:st.members,all:st.all,since:st.since,at:st.syncAt});
}

function goOffline(){
  st.offline=true;st.loadErr='';
  if(st.all) st.events=monthFromAll();
}

function syncLabel(ts){
  if(!ts) return 'ultimo accesso';
  const d=new Date(ts);
  const hm=d.toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'});
  return d.toDateString()===now.toDateString()?'oggi alle '+hm:d.getDate()+'/'+(d.getMonth()+1)+' alle '+hm;
}

function offlineBar(){
  return st.offline?'<div class="offbar" role="status">Sei offline · dati di '+esc(syncLabel(st.syncAt))+'</div>':'';
}

async function loadAll(){
  const gen=++st.gen;
  st.loading=true;st.loadErr='';
  if(!navigator.onLine&&st.all&&st.me){
    goOffline();
    st.loading=false;
    if(st.screen==='app') render();
    return;
  }
  try{
    if(!st.me||st.fromCache){
      const members=await api.loadMembers();
      const me=members.find(x=>x.user_id===st.session.user.id)||null;
      if(!me) throw new Error('Questo account non è collegato a nessuna coppia');
      if(gen!==st.gen) return;
      st.members=members;st.me=me;
      st.since=await api.loadSince();
    }
    const {from,to}=monthRange(st.y,st.m);
    const [events,places,cycles]=await Promise.all([api.loadEvents(from,to),api.loadPlaces(),api.loadCycles()]);
    if(gen!==st.gen) return;
    st.events=events;st.places=places;st.cycles=cycles;
    st.offline=false;st.fromCache=false;st.syncAt=Date.now();
  }catch(e){
    console.warn('caricamento dati non riuscito',e);
    if(gen!==st.gen) return;
    if(st.all&&st.me&&isNetErr(e)) goOffline();
    else st.loadErr=e&&e.message?e.message:'Caricamento non riuscito';
  }
  st.loading=false;
  if(st.screen==='app') render();
}

let allGen=0;

async function loadStats(){
  if(!navigator.onLine&&st.all){st.offline=true;return;}
  const g=++allGen;
  st.allLoading=true;st.allErr='';
  try{
    const all=await api.loadAllEvents();
    if(g!==allGen) return;
    st.all=all;
    st.syncAt=Date.now();
    persist();
  }catch(e){
    console.warn('statistiche non caricate',e);
    if(g!==allGen) return;
    if(st.all&&isNetErr(e)) st.offline=true;
    else st.allErr=e&&e.message?e.message:'Statistiche non caricate';
  }
  st.allLoading=false;
  if(st.screen==='app') render();
}

async function enterApp(){
  st.screen=hasPin(localStorage)?'lock':'setpin';
  st.pinLen=pinLength(localStorage)||4;
  st.pin='';
  st.pinFirst='';
  st.error='';
  const c=loadCache(localStorage,st.session.user.id);
  if(c){
    Object.assign(st,{me:c.me,places:c.places||[],cycles:c.cycles||[],members:c.members,all:c.all,since:c.since||null,syncAt:c.at,fromCache:true});
    st.events=monthFromAll();
  }
  render();
  loadAll();
  loadStats();
  api.subscribeLive(liveEvents,liveIdeas);
}

async function boot(){
  let err=null;
  try{
    st.session=await api.getSession();
  }catch(e){
    err=e;
  }
  if(!st.session&&(!navigator.onLine||(err&&isNetErr(err)))){
    const c=loadCache(localStorage);
    if(c) st.session={user:{id:c.uid},offline:true};
    else{
      st.screen='login';
      st.error='Sei offline: serve la rete per accedere';
      render();
      return;
    }
  }
  if(!st.session){
    st.screen='login';
    if(err) showError(err); else render();
    return;
  }
  try{
    await enterApp();
  }catch(e){
    st.screen='login';
    showError(e);
  }
}

async function submitPin(){
  st.pinBusy=true;
  const d=document.getElementById('pdots');
  try{
    if(st.screen==='lock'){
      if(lockLeft(localStorage,Date.now())>0){
        Object.assign(st,{pin:'',pinBusy:false});
        pinPaint();
        pinWatch();
        return;
      }
      if(await checkPin(st.pin,localStorage)){
        clearFails(localStorage);
        if(d) d.classList.add('ok');
        await wait(260);
        Object.assign(st,{screen:'app',error:'',pin:'',pinBusy:false});
        render();
        return;
      }
      if(recordFail(localStorage,Date.now())>0){
        pinFail('Troppi tentativi');
        setTimeout(()=>{st.error='';pinWatch();},470);
        return;
      }
      const n=failsLeft(localStorage);
      pinFail('PIN sbagliato, ancora '+n+(n===1?' tentativo':' tentativi'));
      return;
    }
    if(!st.pinFirst){
      if(!validPin(st.pin)){pinFail('Il PIN deve avere da 4 a 6 cifre');return;}
      st.pinFirst=st.pin;st.pin='';st.error='';st.pinBusy=false;
      pinSay('Ripeti lo stesso PIN',false);
      pinPaint();
      return;
    }
    if(st.pin===st.pinFirst){
      await setPin(st.pin,localStorage);
      if(d) d.classList.add('ok');
      await wait(260);
      Object.assign(st,{screen:'app',error:'',pin:'',pinFirst:'',pinBusy:false});
      render();
      return;
    }
    st.pinFirst='';
    pinFail('I due PIN non coincidono, riparti');
  }catch(e){st.pinBusy=false;showError(e);}
}

async function signOutNow(){
  api.unsubscribeLive();
  st.ideas=null;st.ideasErr='';st.ideaF=null;st.idea=null;
  st.gen++;st.loading=false;st.loadErr='';
  await api.signOut();
  clearCache(localStorage);
  localStorage.removeItem('manic-pin');
  localStorage.removeItem('manic-pin-len');
  clearFails(localStorage);
  allGen++;
  Object.assign(st,{screen:'login',session:null,offline:false,fromCache:false,syncAt:null,places:[],cycles:[],placeStat:null,members:[],me:null,events:[],all:null,allErr:'',allLoading:false,page:null,editName:null,since:null,editSince:false,pwOpen:false,statsView:'mese',statsMo:null,statsDay:null,heatF:null,heatMo:null,recapSeen:null,story:null,sheet:null,pin:'',pinFirst:'',pinBusy:false,forgot:false,error:''});
}

function autoMom(){
  tick();
  st.addAuto=fasciaOf(now.getHours());
  st.addClock=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');
}

function startAdd(iso,mom){
  autoMom();
  st.steps=[];st.ask=null;st.placeOpen=null;st.placeEdit=null;st.placeAll=false;
  st.note='';st.error='';st.open=null;st.editId=null;
  st.sheet='add';st.addDate=iso;st.addOpen=null;
  st.addTouched=!!mom;
  st.addMom=mom||(iso===todayIso?st.addAuto:null);
}

function startEdit(ev){
  autoMom();
  st.editId=ev.id;
  st.placeEdit=placeFields(ev);
  st.placeAll=placeAllDefault(sessionRows(ev.session_id||ev.id),ev.id);
  st.note=ev.note||'';st.error='';st.open=null;
  st.sheet='add';st.addDate=ev.event_date;st.addOpen=null;
  st.addTouched=true;
  st.addMom=ev.moment||'nd';
}

const placeChanged=ev=>placeTargets(sessionRows(ev.session_id||ev.id),ev.id,placeFields(st.placeEdit),st.placeAll).length>0;

async function applyEdit(id,patch,places){
  const ev=findEvent(id);
  if(!ev) throw new Error('Modifica non riuscita: evento non trovato');
  const rows=await api.updateEvents(sessionRows(ev.session_id||ev.id).map(e=>e.id),patch);
  rows.forEach(r=>patchEvent(r.id,r));
  for(const {ids,place} of places) (await api.updateEvents(ids,place)).forEach(r=>patchEvent(r.id,r));
  persist();
  const date=rows[0].event_date;
  st.sel=date;st.sheet=null;st.open=null;st.editId=null;
  const {from,to}=monthRange(st.y,st.m);
  if(date<from||date>=to){
    const [yy,mm]=date.split('-').map(Number);
    st.y=yy;st.m=mm-1;
    loadAll();
  }
}

function patchEvent(id,patch){
  [st.events,st.all].forEach(a=>{if(a) a.forEach(e=>{if(e.id===id) Object.assign(e,patch);});});
}

const OFFLINE_MSG='Sei offline: serve la rete per modificare';

function closePlaces(){
  st.sheet=st.placeBack;st.placeBack=null;st.placeDraft='';
}

async function savePlace(id,patch){
  const row=await api.updatePlace(id,patch);
  st.places=st.places.map(p=>p.id===id?row:p);
  persist();
}

async function exportBackup(){
  if(!st.all){
    await loadStats();
    if(!st.all) throw new Error(st.allErr||'Dati non ancora caricati');
  }
  const data={app:'ManiC',exportedAt:new Date().toISOString(),togetherSince:since(),cycles:st.cycles.map(c=>({start:c.start_date,end:c.end_date})),places:st.places.map(p=>({id:p.id,name:p.name,owners:p.owners,archived:p.archived})),members:st.members.map(m=>({slot:m.slot,name:m.display_name})),events:st.all.slice().sort((a,b)=>a.event_date<b.event_date?-1:a.event_date>b.event_date?1:0).map(e=>({date:e.event_date,type:e.type,who:e.who,placeId:e.place_id||null,placeWho:e.place_who||null,placeNote:e.place_note||'',moment:e.moment||null,note:e.note||'',session:e.session_id||null,order:e.seq??null,camePartner1:e.came_p1??null,camePartner2:e.came_p2??null}))};
  const name='manic-backup-'+todayIso+'.json';
  const file=new File([JSON.stringify(data,null,2)],name,{type:'application/json'});
  if(navigator.canShare&&navigator.canShare({files:[file]})){
    try{
      await navigator.share({files:[file],title:'Backup ManiC'});
      toast('Backup pronto');
      return;
    }catch(e){
      if(e&&e.name==='AbortError') return;
      console.warn('condivisione non riuscita, scarico il file',e);
    }
  }
  const url=URL.createObjectURL(file);
  const a=document.createElement('a');
  a.href=url;a.download=name;
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),4000);
  toast('Backup scaricato');
}

async function handle(act,t){
  if(st.menu&&!['plus','quick','plus-idea','plus-cycle'].includes(act)) st.menu=false;
  if(act==='pin-digit'){
    if(st.pinBusy||lockLeft(localStorage,Date.now())>0) return;
    const max=pinLen()||6;
    if(st.pin.length<max){
      st.pin+=t.dataset.v;st.error='';st.forgot=false;
      pinSay(pinLabel(),false);
      pinPaint();
      if(pinLen()&&st.pin.length===max) await submitPin();
    }
    return;
  }
  if(act==='pin-back'){
    if(st.pinBusy) return;
    st.pin=st.pin.slice(0,-1);st.error='';
    pinSay(pinLabel(),false);
    pinPaint();
    return;
  }
  if(act==='pin-ok'){if(!st.pinBusy&&st.pin.length>=4) await submitPin();return;}
  if(act==='pin-len'){st.pinLen=Number(t.dataset.v);st.pin='';st.error='';render();return;}
  if(act==='forgot'){
    if(!st.forgot){st.forgot=true;st.error='Tocca ancora per uscire: ti chiederò email e password';render();return;}
    await signOutNow();
    render();
    return;
  }
  if(act==='day'){st.sel=t.dataset.iso;st.open=null;st.error='';st.showDet=true;}
  else if(act==='close'){st.sheet=null;st.open=null;st.error='';}
  else if(act==='settings'){st.page='settings';st.sheet=null;st.error='';st.editName=null;}
  else if(act==='prev'||act==='next'){
    const dt=new Date(st.y,st.m+(act==='prev'?-1:1),1);
    slideDir=act==='prev'?-1:1;
    st.y=dt.getFullYear();st.m=dt.getMonth();st.error='';
    const {from,to}=monthRange(st.y,st.m);
    if(todayIso>=from&&todayIso<to&&!(st.sel>=from&&st.sel<to)) st.sel=todayIso;
    loadAll();
  }
  else if(act==='today'){
    const cur=st.y*12+st.m;
    const tgt=now.getFullYear()*12+now.getMonth();
    if(cur===tgt) return;
    st.y=now.getFullYear();st.m=now.getMonth();st.error='';st.sel=todayIso;
    loadAll();
  }
  else if(act==='plus'){
    if(st.sheet==='places') closePlaces();
    else if(st.sheet==='add'||st.sheet==='ask'){st.sheet=null;st.open=null;st.ask=null;st.error='';}
    else if(st.sheet==='idea'){st.sheet=null;st.idea=null;st.error='';}
    else st.menu=!st.menu;
  }
  else if(act==='plus-idea'){
    if(!st.me) return;
    st.menu=false;st.page='ideas';st.sheet=null;st.error='';st.focusQa=true;
    loadFolders();
    if(!st.ideas) await loadIdeas(false);
  }
  else if(act==='plus-cycle'){
    if(!st.me) return;
    tick();
    const moved=st.y!==now.getFullYear()||st.m!==now.getMonth();
    st.menu=false;st.page=null;st.sheet=null;st.error='';st.open=null;
    st.y=now.getFullYear();st.m=now.getMonth();st.sel=todayIso;st.showDet=true;
    if(moved) loadAll();
  }
  else if(act==='cyc'){await cycleDo(t.dataset.k,t.dataset.id,st.sel);}
  else if(act==='cyc-save'){
    const inp=root.querySelector('#cyc-date');
    if(!inp||!inp.value||inp.value<inp.min||inp.value>inp.max) throw new Error('Scegli un giorno tra l\'inizio del ciclo e oggi');
    await cycleDo('end',t.dataset.id,inp.value);
  }
  else if(act==='plus-idea-full'){
    if(!st.me) return;
    st.menu=false;
    if(!st.ideas) await loadIdeas(true);
    if(!st.ideas){showError(new Error(st.ideasErr||'Idee non caricate'));return;}
    openIdea(null);
    if(st.page!=='ideas') st.idea.cats=[];
  }
  else if(act==='qi-add'){
    if(st.offline){showError(new Error(OFFLINE_MSG));return;}
    const inp=root.querySelector('#qi');
    const title=inp?inp.value.trim():'';
    if(!title||st.busy) return;
    st.busy=true;
    try{
      st.ideas.unshift(await api.addIdea({couple_id:st.me.couple_id,title,note:'',emoji:'',cats:[st.ideaF||'Altro']}));
    }finally{
      st.busy=false;
    }
    if(inp){inp.value='';const b=root.querySelector('[data-act="qi-add"]');if(b) b.disabled=true;}
    toast('Idea aggiunta');
  }
  else if(act==='quick'){
    st.menu=false;
    if(st.sheet==='add'){st.sheet=null;st.open=null;st.error='';}
    else{
      if(st.offline){showError(new Error(OFFLINE_MSG));return;}
      tick();
      const cur=st.y*12+st.m;
      const tgt=now.getFullYear()*12+now.getMonth();
      st.page=null;st.sel=todayIso;
      startAdd(todayIso,null);
      if(cur!==tgt){
        st.y=now.getFullYear();st.m=now.getMonth();
        loadAll();
      }
    }
  }
  else if(act==='retry'){loadAll();}
  else if(act==='stats'){
    if(!st.me) return;
    st.page='stats';st.sheet=null;st.error='';
    if(!st.all&&!st.allLoading) loadStats();
  }
  else if(act==='tab-cal'){st.page=null;st.sheet=null;st.error='';}
  else if(act==='search'){
    if(!st.me) return;
    st.page='search';st.sheet=null;st.error='';st.q='';
    if(!st.all&&!st.allLoading) loadStats();
    if(!st.ideas) loadIdeas(true);
  }
  else if(act==='sres'){
    const [yy,mm]=t.dataset.iso.split('-').map(Number);
    st.page=null;st.sel=t.dataset.iso;st.sheet=null;st.showDet=true;st.open=null;st.error='';
    if(st.y!==yy||st.m!==mm-1){st.y=yy;st.m=mm-1;loadAll();}
  }
  else if(act==='retry-stats'){loadStats();}
  else if(act==='story-open'){
    st.story={key:t.dataset.v,i:0,focus:true,act:'story-next'};
    markRecapSeen(t.dataset.v);
    if(!st.ideas){st.ideasErr='';loadIdeas(true);}
  }
  else if(act==='story-close'){st.story=null;}
  else if(act==='story-next'&&st.story){st.story.i++;st.story.focus=true;st.story.act='story-next';}
  else if(act==='story-prev'&&st.story){st.story.i=Math.max(0,st.story.i-1);st.story.focus=true;st.story.act='story-prev';}
  else if(act==='recap-x'){
    const k=recapState().due[0];
    if(k) markRecapSeen(k);
  }
  else if(act==='sv'){st.statsView=t.dataset.v;}
  else if(act==='smp'||act==='smn'){
    const keys=statsKeys();
    const i=keys.indexOf(statsSel(keys))+(act==='smp'?-1:1);
    if(i>=0&&i<keys.length){st.statsMo=keys[i];st.statsDay=null;}
  }
  else if(act==='sd'){st.statsDay=st.statsDay===t.dataset.v?null:t.dataset.v;}
  else if(act==='scol'){st.statsMo=t.dataset.v;}
  else if(act==='sgo'){st.statsView='mese';st.statsMo=t.dataset.v;st.statsDay=null;}
  else if(act==='hf'){st.heatF=t.dataset.v||null;}
  else if(act==='hmo'){st.heatMo=t.dataset.v;}
  else if(act==='filter'){st.filter=t.dataset.v||null;}
  else if(act==='goadd'||act==='addin'){
    if(st.offline){showError(new Error(OFFLINE_MSG));return;}
    tick();
    if(st.sel>todayIso) return;
    startAdd(st.sel,act==='addin'?t.dataset.v:null);
  }
  else if(act==='cancel'){st.sheet=null;st.open=null;st.editId=null;st.error='';}
  else if(act==='edit'){
    const ev=findEvent(t.dataset.id);
    if(ev) startEdit(ev);
  }
  else if(act==='exp'){st.open=st.open===t.dataset.id?null:t.dataset.id;}
  else if(act==='inc'){if(st.steps.length<20) st.steps.push({type:t.dataset.v,place:null});}
  else if(act==='dec'){st.steps=removeStep(st.steps,Number(t.dataset.v));st.placeOpen=null;}
  else if(act==='pl-open'){const i=Number(t.dataset.i);st.placeOpen=st.placeOpen===i?null:i;}
  else if(act==='pl-set'||act==='pl-who'){
    const key=t.dataset.i;
    const i=Number(key);
    const cur=key==='edit'?st.placeEdit||emptyPlace():stepPlaces(st.steps)[i];
    const place=st.places.find(p=>p.id===t.dataset.v);
    const next=act==='pl-who'?pickWho(cur,t.dataset.v):place?pickPlace(cur,place):cur;
    if(key==='edit') st.placeEdit=next;
    else st.steps[i]={...st.steps[i],place:next};
  }
  else if(act==='pl-all'){st.placeAll=!st.placeAll;}
  else if(act==='pl-manage'){
    st.placeBack=st.sheet;st.sheet='places';st.placeDraft='';
    if(!st.offline) st.places=await api.loadPlaces();
  }
  else if(act==='pl-close'){closePlaces();}
  else if(act==='pl-stat'){st.placeStat=st.placeStat===t.dataset.v?null:t.dataset.v;}
  else if(act==='ask-close'){st.sheet=null;st.open=null;st.ask=null;}
  else if(act==='ad-open'){
    const shown=t.getAttribute('aria-expanded')==='true';
    st.addOpen=shown?null:t.dataset.v;
  }
  else if(act==='date'){
    st.addDate=t.dataset.v;st.addOpen=null;
    if(!st.addTouched){autoMom();st.addMom=st.addDate===todayIso?st.addAuto:null;}
  }
  else if(act==='mom'){
    st.addTouched=true;
    st.addMom=t.dataset.v;
    st.addOpen=null;
  }
  else if(st.offline&&(act==='idea-save'||act==='qi-add'||act==='idea-done'||act==='idea-del'||act==='save'||act==='del'||act==='save-name'||act==='save-since'||act==='save-pw'||act==='emom'||act==='came'||act==='undo'||act==='pl-add'||act==='pl-del'||act==='pl-own'||act==='cyc'||act==='cyc-save')){
    showError(new Error(OFFLINE_MSG));
    return;
  }
  else if(act==='save'&&st.editId){
    const ev=findEvent(st.editId);
    if(!ev||st.addMom===null||st.addDate>todayIso) return;
    const before={id:ev.id,event_date:ev.event_date,moment:ev.moment||null,note:ev.note||'',places:[]};
    const rows=sessionRows(ev.session_id||ev.id);
    const place=placeFields(st.placeEdit);
    const ids=placeTargets(rows,ev.id,place,st.placeAll);
    before.places=rows.filter(r=>ids.includes(r.id)).map(r=>({ids:[r.id],place:placeFields(r)}));
    st.busy=true;render();
    await applyEdit(ev.id,{event_date:st.addDate,moment:st.addMom==='nd'?null:st.addMom,note:st.note.trim()},ids.length?[{ids,place}]:[]);
    st.busy=false;
    toast('Modificato',{revert:before});
  }
  else if(act==='save'){
    const list=st.steps.slice();
    const where=stepPlaces(list);
    if(!list.length||st.addMom===null||st.addDate>todayIso) return;
    const date=st.addDate;
    const mom=st.addMom==='nd'?null:st.addMom;
    const note=st.note.trim();
    st.busy=true;render();
    const session=crypto.randomUUID();
    const saved=await api.addEvents(list.map(({type:ty},i)=>({...placeFields(where[i]),couple_id:st.me.couple_id,event_date:date,type:ty,who:whoOf(ty),note,moment:mom,session_id:session,seq:i})));
    if(st.all) st.all.push(...saved);
    persist();
    st.sel=date;st.ask={key:session,rows:saved};st.sheet='ask';st.open=null;st.busy=false;
    const {from,to}=monthRange(st.y,st.m);
    if(date>=from&&date<to) st.events.push(...saved);
    else{
      const [yy,mm]=date.split('-').map(Number);
      st.y=yy;st.m=mm-1;
      loadAll();
    }
  }
  else if(act==='came'){
    const key=t.dataset.key;
    const rows=sessionRows(key);
    if(!rows.length) return;
    const field='came_'+t.dataset.w;
    const val=t.dataset.v==='1';
    const next=(rows[0][field]??null)===val?null:val;
    const saved=await api.updateEvents(rows.map(e=>e.id),{[field]:next});
    saved.forEach(r=>{
      patchEvent(r.id,r);
      if(st.ask) st.ask.rows.forEach(e=>{if(e.id===r.id) Object.assign(e,r);});
    });
    persist();
  }
  else if(act==='ideas'){
    if(!st.me) return;
    st.page='ideas';st.sheet=null;st.error='';st.ideaMan=false;st.ideaOrd=false;
    loadFolders();
    if(!st.ideas) await loadIdeas(false);
  }
  else if(act==='retry-ideas'){await loadIdeas(false);}
  else if(act==='if'){st.ideaF=t.dataset.v||null;}
  else if(act==='idea-back'){st.ideaF=null;}
  else if(act==='fm-open'){st.ideaMan=true;}
  else if(act==='fm-back'){st.ideaMan=false;st.ideaOrd=false;}
  else if(act==='fm-ord'){st.ideaOrd=!st.ideaOrd;}
  else if(act==='fm-hide'){
    const p=folderPrefs();
    const c=t.dataset.v;
    await saveFolderPrefs({order:folderOrder(p.order),hidden:p.hidden.includes(c)?p.hidden.filter(x=>x!==c):[...p.hidden,c]});
  }
  else if(act==='idea-edit'){
    const i=st.ideas&&st.ideas.find(x=>x.id===t.dataset.id);
    if(!i) return;
    openIdea(i);
  }
  else if(act==='cancel-idea'){st.sheet=null;st.idea=null;st.error='';}
  else if(act==='ie'){st.idea.emoji=st.idea.emoji===t.dataset.v?'':t.dataset.v;}
  else if(act==='ic'){
    const c=t.dataset.v;
    st.idea.cats=st.idea.cats.includes(c)?st.idea.cats.filter(x=>x!==c):[...st.idea.cats,c];
  }
  else if(act==='it-more'){
    const eo=document.querySelector('.sheet .eo');
    if(eo){eo.value='';eo.focus();}
    return;
  }
  else if(act==='idea-save'){
    const d=st.idea;
    if(!d||!d.title.trim()) return;
    const title=d.title.trim();
    const cats=d.cats.length?IDEA_CATS.filter(c=>d.cats.includes(c)):['Altro'];
    st.busy=true;render();
    try{
      if(d.id){
        const cur=st.ideas.find(x=>x.id===d.id);
        const patch={title,note:d.note.trim(),emoji:d.emoji,cats};
        if(cur&&cur.done_on&&d.doneOn&&d.doneOn<=todayIso) patch.done_on=d.doneOn;
        putIdea(await api.updateIdea(d.id,patch));
      }else{
        st.ideas.unshift(await api.addIdea({couple_id:st.me.couple_id,title,note:d.note.trim(),emoji:d.emoji,cats}));
      }
    }finally{
      st.busy=false;
    }
    rememberEmoji(d.emoji);
    st.sheet=null;st.idea=null;
    toast(d.id?'Idea modificata':'Idea aggiunta');
  }
  else if(act==='idea-done'){
    const i=st.ideas.find(x=>x.id===t.dataset.id);
    if(!i) return;
    putIdea(await api.updateIdea(i.id,{done_on:i.done_on?null:todayIso}));
    toast(i.done_on?'Rimessa da fare':'Segnata come fatta');
  }
  else if(act==='idea-del'){
    if(!st.idea.confirmDel){st.idea.confirmDel=true;}
    else{
      await api.removeIdea(st.idea.id);
      st.ideas=st.ideas.filter(x=>x.id!==st.idea.id);
      st.sheet=null;st.idea=null;
      toast('Idea eliminata');
    }
  }
  else if(act==='idea-cal'){
    const i=st.ideas.find(x=>x.id===t.dataset.id);
    if(!i) return;
    if(st.offline){showError(new Error(OFFLINE_MSG));return;}
    const date=i.done_on||todayIso;
    const [yy,mm]=date.split('-').map(Number);
    st.page=null;st.sel=date;
    startAdd(date,null);
    if(date!==todayIso) st.addMom='nd';
    st.note=i.title.slice(0,80);
    if(st.y!==yy||st.m!==mm-1){st.y=yy;st.m=mm-1;loadAll();}
  }
  else if(act==='emom'){
    const id=t.dataset.id;
    const k=t.dataset.k||null;
    const ev=findEvent(id);
    if(!ev||(ev.moment||null)===k) return;
    const rows=await api.updateEvents(sessionRows(ev.session_id||ev.id).map(e=>e.id),{moment:k});
    rows.forEach(r=>patchEvent(r.id,r));
    persist();
    st.open=null;
    toast(k?'Spostato in '+momLabel(k).toLowerCase():'Spostato in senza momento');
  }
  else if(act==='del'){
    const ev=findEvent(t.dataset.id);
    await api.removeEvent(t.dataset.id);
    st.events=st.events.filter(e=>e.id!==t.dataset.id);
    if(st.all) st.all=st.all.filter(e=>e.id!==t.dataset.id);
    persist();
    st.open=null;
    toast('Rimosso: '+ev.type,ev);
  }
  else if(act==='undo'){
    const ev=st.undo;
    if(!ev) return;
    hideToast();
    if(ev.cycle){
      const c=ev.cycle;
      st.cycles.push(await api.addCycle({couple_id:c.couple_id,start_date:c.start_date,end_date:c.end_date}));
      persist();
      toast('Ripristinato');
    }else if(ev.placeId){
      await savePlace(ev.placeId,{archived:false});
      toast('Luogo ripristinato');
    }else if(ev.revert){
      const r=ev.revert;
      await applyEdit(r.id,{event_date:r.event_date,moment:r.moment,note:r.note},r.places);
      toast('Modifica annullata');
    }else{
      const [back]=await api.addEvents([{couple_id:ev.couple_id,event_date:ev.event_date,type:ev.type,who:ev.who,note:ev.note,moment:ev.moment||null,session_id:ev.session_id||null,seq:ev.seq??null,came_p1:ev.came_p1??null,came_p2:ev.came_p2??null,...placeFields(ev)}]);
      const {from,to}=monthRange(st.y,st.m);
      if(back.event_date>=from&&back.event_date<to) st.events.push(back);
      if(st.all) st.all.push(back);
      persist();
      toast('Ripristinato');
    }
  }
  else if(act==='pl-add'){
    const name=st.placeDraft.trim();
    if(!name){showError(new Error('Scrivi il nome del luogo'));return;}
    const row=await api.addPlace({couple_id:st.me.couple_id,name});
    st.places.push(row);st.placeDraft='';
    persist();
  }
  else if(act==='pl-del'){
    await savePlace(t.dataset.v,{archived:true});
    toast('Luogo tolto',{placeId:t.dataset.v});
  }
  else if(act==='pl-own'){
    const p=st.places.find(x=>x.id===t.dataset.v);
    if(!p) return;
    const n=Number(t.dataset.n);
    await savePlace(p.id,{owners:p.owners.includes(n)?p.owners.filter(x=>x!==n):[...p.owners,n].sort()});
  }
  else if(act==='edit-name'){st.editName=t.dataset.v;st.editSince=false;st.pwOpen=false;}
  else if(act==='edit-since'){st.editSince=true;st.editName=null;st.pwOpen=false;}
  else if(act==='cancel-since'){st.editSince=false;}
  else if(act==='save-since'){
    const v=root.querySelector('[data-since]').value;
    if(!/^\d{4}-\d{2}-\d{2}$/.test(v)||v>todayIso){showError(new Error('Scegli una data valida, non nel futuro'));return;}
    if(!st.all){showError(new Error('Dati non ancora caricati, riprova tra un attimo'));return;}
    const first=st.all.reduce((mn,e)=>!mn||e.event_date<mn?e.event_date:mn,null);
    if(first&&first<v){showError(new Error('Hai già degli atti prima di questa data: il primo è del '+first.split('-').reverse().join('/')));return;}
    await api.setSince(st.me.couple_id,v);
    st.since=v;st.editSince=false;
    persist();
    toast('Data salvata');
  }
  else if(act==='edit-pw'){st.pwOpen=true;st.editName=null;st.editSince=false;}
  else if(act==='cancel-pw'){st.pwOpen=false;}
  else if(act==='save-pw'){
    const [cur,nw,rep]=['pw-cur','pw-new','pw-rep'].map(k=>root.querySelector('[data-pw="'+k+'"]').value);
    if(!cur){showError(new Error('Scrivi la password attuale'));return;}
    if(nw.length<8){showError(new Error('La nuova password deve avere almeno 8 caratteri'));return;}
    if(nw!==rep){showError(new Error('Le due password nuove non coincidono'));return;}
    if(nw===cur){showError(new Error('La nuova password deve essere diversa da quella attuale'));return;}
    await api.changePassword(st.session.user.email,cur,nw);
    st.pwOpen=false;
    toast('Password cambiata');
  }
  else if(act==='autolock'){setPref(LOCK_KEY,t.dataset.v);}
  else if(act==='toggle-cover'){setPref(COVER_KEY,coverOn()?'0':'1');}
  else if(act==='export'){await exportBackup();return;}
  else if(act==='cancel-name'){st.editName=null;}
  else if(act==='save-name'){
    const who=t.dataset.v;
    const val=root.querySelector('[data-name="'+who+'"]').value.trim();
    if(!val){showError(new Error('Scrivi un nome'));return;}
    const target=who==='me'?st.me:st.members.find(x=>x.user_id!==st.me.user_id);
    if(!target) return;
    await api.renameMember(target.user_id,val);
    st.members=await api.loadMembers();
    st.me=st.members.find(x=>x.user_id===st.session.user.id);
    st.editName=null;
    persist();
    toast('Nome salvato');
  }
  else if(act==='change-pin'){st.screen='setpin';st.pin='';st.pinFirst='';st.pinLen=pinLength(localStorage)||4;st.sheet=null;st.page=null;}
  else if(act==='lock-now'){st.screen='lock';st.pin='';st.sheet=null;st.page=null;}
  else if(act==='check-update'){st.updMsg='Controllo in corso';render();await checkUpdate(true);return;}
  else if(act==='upd-reload'){location.reload();return;}
  else if(act==='logout') await signOutNow();
  render();
  if(act==='search'){const q=document.getElementById('q');if(q) q.focus();}
}

root.addEventListener('click',async e=>{
  if(st.screen==='app'&&st.sheet&&!e.target.closest('.sheet')&&!e.target.closest('[data-act="close"]')&&!e.target.closest('.upd')&&!e.target.closest('.tabs')&&!e.target.closest('.am')&&!e.target.closest('.amb')&&!e.target.closest('.toast')){
    e.preventDefault();e.stopPropagation();
    if(st.sheet==='places') closePlaces();
    else st.sheet=null;
    st.open=null;render();return;
  }
  const t=e.target.closest('[data-act]');
  if(!t||['note','datepick','cyc-date','q','qi','it-t','it-n','it-d','it-emo','pl-new-name'].includes(t.dataset.act)||/^pl[an]-/.test(t.dataset.act)) return;
  try{await handle(t.dataset.act,t);}catch(err){showError(err);}
},true);

function backAct(){
  if(st.page==='ideas') return st.ideaMan?'fm-back':st.ideaF?'idea-back':'tab-cal';
  return 'tab-cal';
}

let touch=null;
const SWIPE=60;
const CLOSE_DRAG=90;

function springBack(el){
  if(!el) return;
  const from=el.style.transform||'none';
  el.style.transform='';
  el.style.opacity='';
  anim(el,[{transform:from},{transform:'none'}],200);
}

let fmDrag=null;
root.addEventListener('pointerdown',e=>{
  const g=e.target.closest('.fmgrip');
  if(!g||!st.ideaMan||!st.ideaOrd) return;
  const rows=[...root.querySelectorAll('.fmr')];
  const row=g.closest('.fmr');
  const from=rows.indexOf(row);
  if(from<0||rows.length<2) return;
  fmDrag={row,rows,from,to:from,y:e.clientY,id:e.pointerId,step:rows[1].getBoundingClientRect().top-rows[0].getBoundingClientRect().top};
  g.setPointerCapture(e.pointerId);
  row.classList.add('lift');
  e.preventDefault();
});
root.addEventListener('pointermove',e=>{
  const d=fmDrag;
  if(!d||e.pointerId!==d.id) return;
  const mv=Math.max(-d.from*d.step,Math.min((d.rows.length-1-d.from)*d.step,e.clientY-d.y));
  d.row.style.transform='translateY('+mv+'px)';
  d.to=d.from+Math.round(mv/d.step);
  d.rows.forEach((r,i)=>{
    if(r===d.row) return;
    const shift=d.to>d.from&&i>d.from&&i<=d.to?-d.step:d.to<d.from&&i>=d.to&&i<d.from?d.step:0;
    r.style.transform=shift?'translateY('+shift+'px)':'';
  });
});
async function endFmDrag(e,commit){
  const d=fmDrag;
  if(!d||e.pointerId!==d.id) return;
  fmDrag=null;
  const move=commit&&d.to!==d.from&&d.row.isConnected;
  d.rows.forEach(r=>{
    if(move) r.style.transition='none';
    r.style.transform='';
    r.classList.remove('lift');
  });
  if(!move) return;
  try{
    const p=folderPrefs();
    await saveFolderPrefs({order:reorderCats(p.order,d.from,d.to),hidden:p.hidden});
  }catch(err){showError(err);}
}
root.addEventListener('pointerup',e=>endFmDrag(e,true));
root.addEventListener('pointercancel',e=>endFmDrag(e,false));

root.addEventListener('touchstart',e=>{
  const p=e.touches[0];
  touch=e.touches.length===1&&!e.target.closest('input,.gm-s,.hfl,.hms,.s-cols,.fmgrip')?{x:p.clientX,y:p.clientY,sheet:!!e.target.closest('.sheet'),top:(e.target.closest('.sh-bd')||{}).scrollTop||0,drag:null}:null;
},{passive:true});
root.addEventListener('touchmove',e=>{
  if(!touch||st.screen!=='app') return;
  const p=e.touches[0];
  const dx=p.clientX-touch.x;
  const dy=p.clientY-touch.y;
  if(!touch.drag&&touch.sheet&&touch.top===0&&dy>8&&dy>Math.abs(dx)) touch.drag='sheet';
  if(touch.drag==='sheet'){
    const sh=root.querySelector('.sheet:not(.closing)');
    if(sh) sh.style.transform='translateY('+Math.max(0,dy)+'px)';
  }
},{passive:true});
root.addEventListener('touchend',async e=>{
  if(!touch||st.screen!=='app') return;
  const p=e.changedTouches[0];
  const dx=p.clientX-touch.x;
  const dy=p.clientY-touch.y;
  const t0=touch;
  touch=null;
  let act=null;
  if(t0.sheet){
    if(dy>CLOSE_DRAG&&dy>Math.abs(dx)*1.5&&t0.top===0) act=st.sheet==='places'?'pl-close':st.sheet==='add'?'cancel':st.sheet==='ask'?'ask-close':'close';
    else if(t0.drag==='sheet') springBack(root.querySelector('.sheet:not(.closing)'));
  }else if(st.page&&!st.sheet&&!st.story&&dx>SWIPE&&dx>Math.abs(dy)*1.5) act=backAct();
  else if(!st.page&&!st.sheet&&!st.menu&&Math.abs(dx)>SWIPE&&Math.abs(dx)>Math.abs(dy)*1.5) act=dx>0?'prev':'next';
  if(!act) return;
  try{await handle(act,null);}catch(err){showError(err);}
},{passive:true});

root.addEventListener('change',async e=>{
  const t=e.target;
  if(t.dataset&&t.dataset.plname){
    const name=t.value.trim();
    try{
      if(!name) throw new Error('Il nome del luogo non può essere vuoto');
      if(st.offline) throw new Error(OFFLINE_MSG);
      await savePlace(t.dataset.plname,{name});
      render();
    }catch(err){showError(err);}
    return;
  }
  if(!t.dataset||t.dataset.act!=='datepick'||!t.value||t.value>todayIso) return;
  try{await handle('date',{dataset:{v:t.value}});}catch(err){showError(err);}
});

root.addEventListener('input',e=>{
  if(!e.target.dataset) return;
  if(e.target.dataset.act==='note') st.note=e.target.value;
  else if(e.target.dataset.plnew!==undefined) st.placeDraft=e.target.value;
  else if(e.target.dataset.plnote!==undefined){
    const key=e.target.dataset.plnote;
    if(key==='edit'){
      st.placeEdit={...st.placeEdit,place_note:e.target.value};
      const b=root.querySelector('[data-act="save"]');
      if(b) render();
    }else{
      const i=Number(key);
      st.steps[i]={...st.steps[i],place:{...stepPlaces(st.steps)[i],place_note:e.target.value}};
    }
  }
  else if(e.target.dataset.act==='q'){st.q=e.target.value;render();}
  else if(e.target.dataset.act==='qi'){
    const b=root.querySelector('[data-act="qi-add"]');
    if(b) b.disabled=!e.target.value.trim()||st.busy||st.offline;
  }
  else if(!st.idea) return;
  else if(e.target.dataset.act==='it-t'||e.target.dataset.act==='it-n'||e.target.dataset.act==='it-d'){
    const k=e.target.dataset.act;
    if(k==='it-t'){
      st.idea.title=e.target.value;
      const b=root.querySelector('[data-act="idea-save"]');
      if(b) b.disabled=!e.target.value.trim()||st.busy||st.offline;
    }else if(k==='it-n') st.idea.note=e.target.value;
    else if(e.target.value&&e.target.value<=todayIso) st.idea.doneOn=e.target.value;
  }
  else if(e.target.dataset.act==='it-emo'){
    const em=lastEmoji(e.target.value);
    e.target.value='';
    if(!em) return;
    st.idea.emoji=em;
    rememberEmoji(em);
    render();
  }
});

root.addEventListener('submit',async e=>{
  if(e.target.id!=='f-login') return;
  e.preventDefault();
  const f=new FormData(e.target);
  st.busy=true;st.error='';render();
  try{
    await api.signIn(String(f.get('email')).trim(),String(f.get('password')));
    st.session=await api.getSession();
    st.busy=false;
    await enterApp();
  }catch(err){showError(err);}
});

window.addEventListener('online',async()=>{
  if(!st.session) return;
  if(st.session.offline){
    const fresh=await api.getSession().catch(()=>null);
    if(!fresh){
      await signOutNow();
      st.error='Sessione scaduta: accedi di nuovo';
      render();
      return;
    }
    st.session=fresh;
  }
  loadAll();
  loadStats();
  liveIdeas();
});

window.addEventListener('offline',()=>{
  if(!st.all||!st.me) return;
  goOffline();
  if(st.screen==='app') render();
});

if('serviceWorker' in navigator){
  navigator.serviceWorker.register('sw.js').catch(()=>{});
}

setInterval(()=>{if(!document.hidden) checkUpdate(false);},120000);
let hiddenAt=0;
root.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&e.target.dataset&&e.target.dataset.act==='qi'){
    e.preventDefault();
    handle('qi-add',null).then(render).catch(showError);
  }
});

document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&st.menu&&st.screen==='app'){st.menu=false;render();return;}
  if(!st.story||st.screen!=='app') return;
  const act=e.key==='Escape'?'story-close':e.key==='ArrowRight'?'story-next':e.key==='ArrowLeft'?'story-prev':null;
  if(!act) return;
  e.preventDefault();
  handle(act,null).catch(showError);
});

document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
    hiddenAt=Date.now();
    if(coverOn()) document.documentElement.classList.add('covered');
    return;
  }
  document.documentElement.classList.remove('covered');
  const away=hiddenAt?Date.now()-hiddenAt:0;
  hiddenAt=0;
  const was=todayIso;
  tick();
  if(st.screen==='app'&&hasPin(localStorage)&&away>=lockOpt()[2]){
    st.screen='lock';st.pin='';st.sheet=null;st.page=null;
    render();
    return;
  }
  if(was!==todayIso&&st.screen==='app') render();
  refreshQuiet();
  liveIdeas();
  checkUpdate(false);
});
checkUpdate(false);
boot();
