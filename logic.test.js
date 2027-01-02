import test from 'node:test';
import assert from 'node:assert/strict';
import {TYPES,pad,isoDate,flowOf,balance,monthKey,monthsStats,prevMonthKey,deltas,prevOf,daysTogether,togetherLabel,monthGrid,monthRange,typesOnDay,countsOnDay,monthStats,daysSince,agoLabel,whoLabel,whoFromChoice,MOMENTS,fasciaOf,whoOf,heatMap,weekdayCounts,records,momentCounts,searchNotes,searchIdeas,IDEA_CATS,IDEA_EMOJI,splitIdeas,lastEmoji,ideaFolders,pipFill,cleanFolderPrefs,folderOrder,reorderCats,arrangeFolders,groupSessions,cameStats,emptyPlace,stepPlaces,removeStep,pickPlace,pickWho,placeFields,placeLabel,placeStats,placeAllDefault,placeTargets,coinOf,ringSegments} from './logic.js';

test('pad aggiunge lo zero',()=>{
  assert.equal(pad(3),'03');
  assert.equal(pad(12),'12');
});

test('isoDate usa il mese da 0 a 11',()=>{
  assert.equal(isoDate(2026,10,7),'2026-11-07');
});

test('monthGrid novembre 2026 inizia di domenica: 6 celle vuote, 30 giorni',()=>{
  assert.deepEqual(monthGrid(2026,10),{offset:6,days:30});
});

test('monthGrid marzo 2027 inizia di lunedì: 0 celle vuote',()=>{
  assert.deepEqual(monthGrid(2027,2),{offset:0,days:31});
});

test('monthRange chiude sul primo del mese dopo, anche a dicembre',()=>{
  assert.deepEqual(monthRange(2026,10),{from:'2026-11-01',to:'2026-12-01'});
  assert.deepEqual(monthRange(2026,11),{from:'2026-12-01',to:'2027-01-01'});
});

test('typesOnDay ordina secondo TYPES e toglie i doppioni',()=>{
  const ev=[
    {event_date:'2026-11-14',type:'leccata'},
    {event_date:'2026-11-14',type:'sesso'},
    {event_date:'2026-11-14',type:'sesso'},
    {event_date:'2026-11-15',type:'anale'}
  ];
  assert.deepEqual(typesOnDay(ev,'2026-11-14'),['sesso','leccata']);
  assert.deepEqual(typesOnDay(ev,'2026-11-20'),[]);
});

test('monthStats conta totale, giorni diversi e per tipo',()=>{
  const ev=[
    {event_date:'2026-11-02',type:'pompino'},
    {event_date:'2026-11-02',type:'sesso'},
    {event_date:'2026-11-08',type:'sesso'}
  ];
  const s=monthStats(ev);
  assert.equal(s.total,3);
  assert.equal(s.activeDays,2);
  assert.deepEqual(s.counts,{sesso:2,pompino:1,leccata:0,anale:0,ditalini:0,spagnola:0});
});

test('monthStats su lista vuota',()=>{
  const s=monthStats([]);
  assert.equal(s.total,0);
  assert.equal(s.activeDays,0);
  assert.deepEqual(s.counts,{sesso:0,pompino:0,leccata:0,anale:0,ditalini:0,spagnola:0});
});

test('daysSince e agoLabel',()=>{
  assert.equal(daysSince('2026-11-16','2026-11-17'),1);
  assert.equal(daysSince('2026-11-17','2026-11-17'),0);
  assert.equal(daysSince(null,'2026-11-17'),null);
  assert.equal(agoLabel(null),'mai');
  assert.equal(agoLabel(0),'oggi');
  assert.equal(agoLabel(1),'ieri');
  assert.equal(agoLabel(5),'5 giorni fa');
});

test('whoLabel è relativo a chi guarda',()=>{
  const names={1:'Tomas',2:'Giulia'};
  assert.equal(whoLabel('p1',1,names),'Tu');
  assert.equal(whoLabel('p2',1,names),'Giulia');
  assert.equal(whoLabel('p1',2,names),'Tomas');
  assert.equal(whoLabel('p2',2,names),'Tu');
  assert.equal(whoLabel('both',1,names),'Insieme');
});

test('whoLabel usa "Lei/Lui" se manca il nome',()=>{
  assert.equal(whoLabel('p2',1,{1:'Tomas',2:''}),'L\'altro');
});

test('whoFromChoice traduce la scelta in assoluto',()=>{
  assert.equal(whoFromChoice('me',1),'p1');
  assert.equal(whoFromChoice('me',2),'p2');
  assert.equal(whoFromChoice('other',1),'p2');
  assert.equal(whoFromChoice('other',2),'p1');
  assert.equal(whoFromChoice('both',1),'both');
});

test('TYPES ha i 5 tipi nell\'ordine previsto',()=>{
  assert.deepEqual(TYPES,['sesso','pompino','leccata','anale','ditalini','spagnola']);
});

test('countsOnDay conta le ripetizioni dello stesso tipo nel giorno',()=>{
  const ev=[
    {event_date:'2026-11-14',type:'sesso'},{event_date:'2026-11-14',type:'sesso'},
    {event_date:'2026-11-14',type:'sesso'},{event_date:'2026-11-14',type:'pompino'},
    {event_date:'2026-11-15',type:'sesso'}
  ];
  assert.deepEqual(countsOnDay(ev,'2026-11-14'),{sesso:3,pompino:1});
  assert.deepEqual(countsOnDay(ev,'2026-11-20'),{});
});

test('flowOf: per Tomas pompino ricevuto, leccata e ditalini dati, sesso e anale insieme',()=>{
  assert.equal(flowOf('pompino',1),'ricevuto');
  assert.equal(flowOf('leccata',1),'dato');
  assert.equal(flowOf('ditalini',1),'dato');
  assert.equal(flowOf('sesso',1),'insieme');
  assert.equal(flowOf('anale',1),'insieme');
  assert.equal(flowOf('spagnola',1),'ricevuto');
});

test('flowOf: per lei dato e ricevuto si invertono, insieme resta',()=>{
  assert.equal(flowOf('pompino',2),'dato');
  assert.equal(flowOf('leccata',2),'ricevuto');
  assert.equal(flowOf('ditalini',2),'ricevuto');
  assert.equal(flowOf('spagnola',2),'dato');
  assert.equal(flowOf('sesso',2),'insieme');
});

test('balance somma dati, ricevuti, insieme e la differenza',()=>{
  const counts={sesso:4,pompino:2,leccata:3,anale:1,ditalini:2,spagnola:0};
  assert.deepEqual(balance(counts,1),{dati:5,ricevuti:2,insieme:5,diff:3});
  assert.deepEqual(balance(counts,2),{dati:2,ricevuti:5,insieme:5,diff:-3});
  assert.deepEqual(balance({},1),{dati:0,ricevuti:0,insieme:0,diff:0});
});

test('monthKey e prevMonthKey, anche a gennaio',()=>{
  assert.equal(monthKey('2026-11-17'),'2026-11');
  assert.equal(prevMonthKey(2026,10),'2026-10');
  assert.equal(prevMonthKey(2027,0),'2026-12');
});

test('monthsStats raggruppa per mese, dal più recente, con conteggi',()=>{
  const ev=[
    {event_date:'2026-10-30',type:'sesso'},
    {event_date:'2026-11-02',type:'pompino'},
    {event_date:'2026-11-02',type:'ditalini'},
    {event_date:'2026-11-08',type:'sesso'}
  ];
  const r=monthsStats(ev);
  assert.deepEqual(r.map(x=>x.key),['2026-11','2026-10']);
  assert.equal(r[0].y,2026);
  assert.equal(r[0].m,10);
  assert.equal(r[0].total,3);
  assert.equal(r[0].activeDays,2);
  assert.equal(r[0].counts.ditalini,1);
  assert.equal(r[1].total,1);
  assert.deepEqual(monthsStats([]),[]);
});

test('deltas confronta mese e mese prima',()=>{
  const cur={total:5,counts:{sesso:3,pompino:1,leccata:0,anale:0,ditalini:1,spagnola:0}};
  const prev={total:6,counts:{sesso:1,pompino:2,leccata:2,anale:0,ditalini:1,spagnola:0}};
  assert.deepEqual(deltas(cur,prev),{sesso:2,pompino:-1,leccata:-2,anale:0,ditalini:0,spagnola:0,total:-1});
});

test('daysTogether dal 22 aprile 2026',()=>{
  assert.equal(daysTogether('2026-04-22','2026-11-17'),209);
  assert.equal(daysTogether('2026-04-22','2026-04-22'),0);
});

test('togetherLabel in mesi e giorni',()=>{
  assert.equal(togetherLabel('2026-04-22','2026-11-17'),'6 mesi e 26 giorni');
  assert.equal(togetherLabel('2026-04-22','2026-11-22'),'7 mesi');
  assert.equal(togetherLabel('2026-04-22','2026-05-23'),'1 mese e 1 giorno');
  assert.equal(togetherLabel('2026-04-22','2026-04-30'),'8 giorni');
  assert.equal(togetherLabel('2026-04-22','2027-04-22'),'1 anno');
  assert.equal(togetherLabel('2026-04-22','2027-07-25'),'1 anno, 3 mesi e 3 giorni');
});

test('prevOf dà il mese prima, uno vuoto se c\'è un buco, niente per il primo mese',()=>{
  const ev=[
    {event_date:'2026-09-03',type:'sesso'},
    {event_date:'2026-10-03',type:'sesso'},
    {event_date:'2026-11-03',type:'sesso'},
    {event_date:'2026-07-03',type:'sesso'}
  ];
  const list=monthsStats(ev.filter(e=>e.event_date!=='2026-10-03'));
  assert.deepEqual(list.map(x=>x.key),['2026-11','2026-09','2026-07']);
  assert.equal(prevOf(list,1).total,0);
  assert.equal(prevOf(list,1).key,undefined);
  assert.equal(prevOf(list,0).total,0);
  assert.equal(prevOf(list,2),null);
  const full=monthsStats(ev);
  assert.equal(prevOf(full,0).key,'2026-10');
});

test('heatMap: una settimana, giorni futuri vuoti',()=>{
  const h=heatMap([{event_date:'2026-11-17'},{event_date:'2026-11-17'},{event_date:'2026-11-19'}],'2026-11-16','2026-11-19',26);
  assert.equal(h.cols,1);
  assert.deepEqual(h.cells,[0,2,0,1,null,null,null]);
  assert.deepEqual(h.labels,[{col:0,m:10}]);
});

test('heatMap: non supera maxWeeks e ignora i giorni prima dell inizio',()=>{
  const h=heatMap([],'2026-04-22','2026-11-19',26);
  assert.equal(h.cols,26);
  assert.equal(h.cells.length,26*7);
  const h2=heatMap([],'2026-11-18','2026-11-19',26);
  assert.deepEqual(h2.cells,[null,null,0,0,null,null,null]);
});

test('heatMap: isos allineati alle celle',()=>{
  const h=heatMap([],'2026-11-18','2026-11-19',26);
  assert.deepEqual(h.isos,[null,null,'2026-11-18','2026-11-19',null,null,null]);
});

test('weekdayCounts conta per giorno della settimana, anche solo di un mese',()=>{
  const ev=[{event_date:'2026-11-16'},{event_date:'2026-11-16'},{event_date:'2026-11-22'},{event_date:'2026-10-05'}];
  assert.deepEqual(weekdayCounts(ev,'2026-11'),[2,0,0,0,0,0,1]);
  assert.deepEqual(weekdayCounts(ev,null),[3,0,0,0,0,0,1]);
});

test('records: giorno top, serie piu lunga, giorno preferito',()=>{
  const ev=[{event_date:'2026-11-10'},{event_date:'2026-11-11'},{event_date:'2026-11-11'},{event_date:'2026-11-12'},{event_date:'2026-11-15'}];
  const r=records(ev,'2026-11-01','2026-11-19');
  assert.deepEqual(r.bestDay,{iso:'2026-11-11',n:2});
  assert.equal(r.longestStreak,3);
  assert.equal(r.activeDays,4);
  assert.equal(r.totalDays,19);
  assert.equal(r.favWeekday,2);
});

test('records senza eventi',()=>{
  const r=records([],'2026-11-01','2026-11-19');
  assert.equal(r.favWeekday,null);
  assert.equal(r.longestStreak,0);
  assert.equal(r.bestDay.n,0);
});

test('fasciaOf rispetta i confini 0-6, 6-12, 12-18, 18-24',()=>{
  const at=h=>fasciaOf(h);
  assert.deepEqual([0,2,5,6,11,12,17,18,23].map(at),['not','not','not','mat','mat','pom','pom','ser','ser']);
});

test('MOMENTS ha le 4 fasce in ordine',()=>{
  assert.deepEqual(MOMENTS.map(m=>m.k),['not','mat','pom','ser']);
});

test('whoOf: pompino e spagnola a p1, leccata e ditalini a p2, sesso e anale both',()=>{
  assert.deepEqual(TYPES.map(whoOf),['both','p1','p2','both','p2','p1']);
});

test('momentCounts conta per fascia, filtra per mese e tiene a parte gli atti senza fascia',()=>{
  const ev=[
    {event_date:'2026-11-10',moment:'mat'},
    {event_date:'2026-11-11',moment:'ser'},
    {event_date:'2026-11-12',moment:'ser'},
    {event_date:'2026-11-13',moment:null},
    {event_date:'2026-11-14'},
    {event_date:'2026-10-05',moment:'not'}
  ];
  assert.deepEqual(momentCounts(ev,'2026-11'),{mat:1,pom:0,ser:2,not:0,none:2,fav:'ser'});
  assert.deepEqual(momentCounts(ev,null),{mat:1,pom:0,ser:2,not:1,none:2,fav:'ser'});
});

test('momentCounts: parita = prima fascia in ordine, nessun atto con fascia = fav null',()=>{
  const tie=[{event_date:'2026-11-10',moment:'pom'},{event_date:'2026-11-11',moment:'not'}];
  assert.equal(momentCounts(tie,null).fav,'not');
  const none=[{event_date:'2026-11-10',moment:null}];
  assert.deepEqual(momentCounts(none,null),{mat:0,pom:0,ser:0,not:0,none:1,fav:null});
  assert.equal(momentCounts([],null).fav,null);
});

test('searchNotes ignora maiuscole e accenti, tiene solo atti con nota, ordina dal piu recente',()=>{
  const ev=[
    {id:'a',event_date:'2026-11-10',note:'Cena fuori'},
    {id:'b',event_date:'2026-11-14',note:'dopo la CENA, che serata'},
    {id:'c',event_date:'2026-11-12',note:''},
    {id:'d',event_date:'2026-11-13',note:null},
    {id:'e',event_date:'2026-11-15',note:'colazione'}
  ];
  assert.deepEqual(searchNotes(ev,'cena').map(r=>r.event.id),['b','a']);
  assert.deepEqual(searchNotes(ev,'  CENA ').map(r=>r.event.id),['b','a']);
});

test('searchNotes: accenti equivalenti e intervalli da evidenziare sul testo originale',()=>{
  const ev=[{id:'a',event_date:'2026-11-10',note:'Così è più bello'}];
  const r=searchNotes(ev,'piu');
  assert.equal(r.length,1);
  assert.deepEqual(r[0].ranges,[[7,10]]);
  assert.equal('Così è più bello'.slice(7,10),'più');
  assert.equal(searchNotes(ev,'COSI')[0].ranges[0][0],0);
});

test('searchNotes: tutte le occorrenze, query corta o vuota = nessun risultato',()=>{
  const ev=[{id:'a',event_date:'2026-11-10',note:'ababab'}];
  assert.deepEqual(searchNotes(ev,'ab')[0].ranges,[[0,2],[2,4],[4,6]]);
  assert.deepEqual(searchNotes(ev,'a'),[]);
  assert.deepEqual(searchNotes(ev,'   '),[]);
  assert.deepEqual(searchNotes(ev,''),[]);
});

test('records: serie attuale, pausa piu lunga, mese migliore',()=>{
  const ev=[{event_date:'2026-10-02'},{event_date:'2026-10-03'},{event_date:'2026-11-10'},{event_date:'2026-11-11'},{event_date:'2026-11-12'},{event_date:'2026-11-12'}];
  const r=records(ev,'2026-10-01','2026-11-13');
  assert.equal(r.currentStreak,3);
  assert.equal(r.longestGap,37);
  assert.deepEqual(r.bestMonth,{key:'2026-11',n:4});
  assert.equal(records(ev,'2026-10-01','2026-11-14').currentStreak,0);
  assert.equal(records(ev,'2026-10-01','2026-11-14').longestGap,37);
  const short=[{event_date:'2026-11-01'},{event_date:'2026-11-03'}];
  assert.equal(records(short,'2026-11-01','2026-11-04').longestGap,1);
  assert.equal(records(short,'2026-11-01','2026-11-20').longestGap,16);
});

test('records senza eventi: serie e pausa a zero',()=>{
  const r=records([],'2026-11-01','2026-11-19');
  assert.equal(r.currentStreak,0);
  assert.equal(r.longestGap,0);
  assert.equal(r.bestMonth.key,null);
});

test('IDEA_CATS e IDEA_EMOJI: 7 categorie, 11 emoji',()=>{
  assert.deepEqual(IDEA_CATS,['Atti','Posizioni','Luoghi','Fantasie','Kink','Esperienze','Altro']);
  assert.equal(IDEA_EMOJI.length,11);
});

test('splitIdeas: da fare per recenza, fatte per data, filtro per categoria multipla',()=>{
  const l=[
    {id:1,cats:['Luoghi','Atti'],created_at:'2026-11-01',done_on:null},
    {id:2,cats:['Kink'],created_at:'2026-11-03',done_on:null},
    {id:3,cats:['Luoghi'],created_at:'2026-11-02',done_on:'2026-11-20'},
    {id:4,cats:['Luoghi'],created_at:'2026-11-04',done_on:'2026-11-25'}
  ];
  const all=splitIdeas(l,null);
  assert.deepEqual(all.todo.map(i=>i.id),[2,1]);
  assert.deepEqual(all.done.map(i=>i.id),[4,3]);
  const luoghi=splitIdeas(l,'Luoghi');
  assert.deepEqual(luoghi.todo.map(i=>i.id),[1]);
  assert.deepEqual(luoghi.done.map(i=>i.id),[4,3]);
  assert.deepEqual(splitIdeas(l,'Atti').todo.map(i=>i.id),[1]);
  assert.equal(splitIdeas(l,'Posizioni').todo.length,0);
});

test('lastEmoji: prende l\'ultima emoji, anche composta, e ignora il testo',()=>{
  assert.equal(lastEmoji('ab🍑'),'🍑');
  assert.equal(lastEmoji('🍑🔥'),'🔥');
  assert.equal(lastEmoji('👩‍❤️‍👨'),'👩‍❤️‍👨');
  assert.equal(lastEmoji('abc'),'');
  assert.equal(lastEmoji(''),'');
});

import {periodBounds,prevPeriodKey,periodRecap,recapPeriods,dueRecaps,ideasRecap} from './logic.js';

const ev=(d,type='sesso',moment=null)=>({event_date:d,type,moment});

test('periodBounds mese e anno',()=>{
  assert.deepEqual(periodBounds('2026-02'),{kind:'month',y:2026,m:1,from:'2026-02-01',to:'2026-02-28'});
  assert.deepEqual(periodBounds('2026'),{kind:'year',y:2026,m:null,from:'2026-01-01',to:'2026-12-31'});
});

test('prevPeriodKey salta anno e mese',()=>{
  assert.equal(prevPeriodKey('2026-01'),'2025-12');
  assert.equal(prevPeriodKey('2026'),'2025');
});

test('periodRecap conta totale, giorni attivi e atto preferito',()=>{
  const e=[ev('2026-10-03'),ev('2026-10-03','pompino'),ev('2026-10-10'),ev('2026-09-01')];
  const r=periodRecap(e,'2026-10','2026-04-22','2026-11-02');
  assert.equal(r.total,3);
  assert.equal(r.activeDays,2);
  assert.equal(r.days,31);
  assert.deepEqual(r.fav,{type:'sesso',n:2,pct:67});
  assert.deepEqual(r.bestDay,{iso:'2026-10-03',n:2});
  assert.deepEqual(r.topDays,[{iso:'2026-10-10',n:1}]);
});

test('periodRecap: mese vuoto, nessun record',()=>{
  const r=periodRecap([],'2026-10','2026-04-22','2026-11-02');
  assert.equal(r.total,0);
  assert.equal(r.fav,null);
  assert.equal(r.bestDay,null);
  assert.equal(r.moments.fav,null);
  assert.equal(r.streak.len,0);
  assert.equal(r.prev,null);
});

test('periodRecap: pareggio del giorno record vince il primo',()=>{
  const e=[ev('2026-10-05'),ev('2026-10-02')];
  assert.equal(periodRecap(e,'2026-10','2026-04-22','2026-11-02').bestDay.iso,'2026-10-02');
});

test('periodRecap: fasce con null e percentuali sugli atti con fascia',()=>{
  const e=[ev('2026-10-01','sesso','ser'),ev('2026-10-02','sesso','ser'),ev('2026-10-03','sesso','mat'),ev('2026-10-04')];
  const m=periodRecap(e,'2026-10','2026-04-22','2026-11-02').moments;
  assert.equal(m.withMoment,3);
  assert.equal(m.none,1);
  assert.equal(m.fav,'ser');
  assert.equal(m.pct.ser,67);
  assert.equal(m.pct.mat,33);
});

test('periodRecap: serie piu lunga con inizio e fine',()=>{
  const e=[ev('2026-10-01'),ev('2026-10-05'),ev('2026-10-06'),ev('2026-10-07'),ev('2026-10-20')];
  assert.deepEqual(periodRecap(e,'2026-10','2026-04-22','2026-11-02').streak,{len:3,from:'2026-10-05',to:'2026-10-07'});
});

test('periodRecap: primo mese parziale parte da together_since e non ha confronto',()=>{
  const r=periodRecap([ev('2026-04-23')],'2026-04','2026-04-22','2026-05-02');
  assert.equal(r.days,9);
  assert.equal(r.prev,null);
  assert.equal(r.series.length,1);
});

test('periodRecap: confronto e ultimi mesi a zero',()=>{
  const e=[ev('2026-10-01'),ev('2026-08-01'),ev('2026-08-02')];
  const r=periodRecap(e,'2026-10','2026-04-22','2026-11-02');
  assert.equal(r.prev,null);
  const r2=periodRecap([...e,ev('2026-09-05')],'2026-10','2026-04-22','2026-11-02');
  assert.deepEqual(r2.prev,{key:'2026-09',total:1});
  assert.deepEqual(r2.series.map(x=>x.total),[0,0,0,2,1,1]);
});

test('periodRecap anno: mese migliore e anno prima assente',()=>{
  const e=[ev('2026-08-01'),ev('2026-08-02'),ev('2026-08-03'),ev('2026-05-01')];
  const r=periodRecap(e,'2026','2026-04-22','2026-12-31');
  assert.equal(r.total,4);
  assert.deepEqual(r.bestMonth,{m:7,n:3,pct:75});
  assert.equal(r.prev,null);
  assert.equal(r.days,254);
});

test('recapPeriods: solo periodi chiusi, anni prima dei suoi mesi',()=>{
  const e=[ev('2026-10-01'),ev('2026-11-05'),ev('2027-01-02')];
  const rows=recapPeriods(e,'2026-04-22','2027-02-10');
  assert.deepEqual(rows.map(r=>r.key),['2027-01','2026','2026-11','2026-10']);
  assert.deepEqual(recapPeriods(e,'2026-04-22','2026-11-20').map(r=>r.key),['2026-10']);
});

test('dueRecaps: a gennaio anno e dicembre',()=>{
  const rows=[{key:'2027-01'},{key:'2026'},{key:'2026-12'}];
  assert.deepEqual(dueRecaps(rows,'2027-01-01'),['2026','2026-12']);
  assert.deepEqual(dueRecaps(rows,'2027-02-01'),['2027-01']);
  assert.deepEqual(dueRecaps([],'2027-02-01'),[]);
});

test('ideasRecap: totale, fatte nel periodo, restano e gia fatte prima',()=>{
  const mk=(c,d)=>({created_at:c+'T10:00:00Z',done_on:d});
  const ideas=[mk('2026-09-01','2026-09-15'),mk('2026-09-02','2026-10-03'),mk('2026-09-03',null),mk('2026-10-20',null),mk('2026-11-05','2026-11-06')];
  const r=ideasRecap(ideas,'2026-10');
  assert.equal(r.total,4);
  assert.equal(r.done.length,1);
  assert.equal(r.before,1);
  assert.equal(r.left,2);
});

test('ideaFolders: una cartella per categoria, con da fare e fatte; un\'idea con piu categorie sta in piu cartelle',()=>{
  const ideas=[
    {id:1,cats:['Atti','Kink'],done_on:null,created_at:'2026-11-01'},
    {id:2,cats:['Atti'],done_on:'2026-11-05',created_at:'2026-11-02'},
    {id:3,cats:['Luoghi'],done_on:null,created_at:'2026-11-03'}
  ];
  const f=ideaFolders(ideas);
  assert.deepEqual(f.map(x=>x.cat),IDEA_CATS.filter(c=>c!=='Altro'));
  const atti=f.find(x=>x.cat==='Atti'), kink=f.find(x=>x.cat==='Kink');
  assert.equal(atti.todo.length,1);assert.equal(atti.done.length,1);assert.equal(atti.total,2);
  assert.equal(kink.total,1);
  assert.equal(ideaFolders([...ideas,{id:4,cats:['Altro'],done_on:null,created_at:'2026-11-04'}]).at(-1).cat,'Altro');
});

test('pipFill: un pallino per idea fino a 8, poi in proporzione ma mai tutto pieno o tutto vuoto se misto',()=>{
  assert.deepEqual(pipFill(2,1),{count:3,filled:1});
  assert.deepEqual(pipFill(0,0),{count:0,filled:0});
  assert.deepEqual(pipFill(0,3),{count:3,filled:3});
  assert.deepEqual(pipFill(19,1),{count:8,filled:1});
  assert.deepEqual(pipFill(1,19),{count:8,filled:7});
  assert.deepEqual(pipFill(10,10),{count:8,filled:4});
});

test('cleanFolderPrefs scarta valori strani, doppioni e cartelle sconosciute',()=>{
  assert.deepEqual(cleanFolderPrefs(null),{order:[],hidden:[]});
  assert.deepEqual(cleanFolderPrefs({order:'x',hidden:5}),{order:[],hidden:[]});
  assert.deepEqual(cleanFolderPrefs({order:['Kink','Kink','Pizza'],hidden:['Luoghi','Boh']}),{order:['Kink'],hidden:['Luoghi']});
});

test('folderOrder: senza scelte resta l\'ordine originale, le scelte vanno in testa e le nuove in coda',()=>{
  assert.deepEqual(folderOrder([]),IDEA_CATS);
  assert.deepEqual(folderOrder(['Kink','Atti']),['Kink','Atti','Posizioni','Luoghi','Fantasie','Esperienze','Altro']);
});

test('reorderCats sposta una cartella da un posto a un altro e ignora indici fuori misura',()=>{
  assert.deepEqual(reorderCats([],4,0).slice(0,3),['Kink','Atti','Posizioni']);
  assert.deepEqual(reorderCats([],0,2).slice(0,3),['Posizioni','Luoghi','Atti']);
  assert.deepEqual(reorderCats([],2,2),IDEA_CATS);
  assert.deepEqual(reorderCats([],-1,3),IDEA_CATS);
  assert.deepEqual(reorderCats([],1,9),IDEA_CATS);
});

test('searchIdeas cerca in titolo e nota senza badare a maiuscole e accenti, dalla più recente',()=>{
  const ideas=[
    {id:1,title:'Cena a lume di candela',note:'',created_at:'2026-11-01'},
    {id:2,title:'Weekend',note:'una CENA fuori',created_at:'2026-11-05'},
    {id:3,title:'Massaggio',note:'olio',created_at:'2026-11-09'},
    {id:4,title:'Città',note:null,created_at:'2026-11-10'}
  ];
  const r=searchIdeas(ideas,'cena');
  assert.deepEqual(r.map(x=>x.idea.id),[2,1]);
  assert.deepEqual(r[0].noteRanges,[[4,8]]);
  assert.deepEqual(r[1].titleRanges,[[0,4]]);
  assert.deepEqual(searchIdeas(ideas,'citta').map(x=>x.idea.id),[4]);
  assert.deepEqual(searchIdeas(ideas,'c'),[]);
});

test('arrangeFolders nasconde le scelte e rispetta l\'ordine, anche con Altro in mezzo',()=>{
  const folders=ideaFolders([{id:1,cats:['Altro'],done_on:null,created_at:'2026-11-01'}]);
  const r=arrangeFolders(folders,{order:['Altro','Kink'],hidden:['Luoghi']});
  assert.deepEqual(r.map(f=>f.cat),['Altro','Kink','Atti','Posizioni','Fantasie','Esperienze']);
});

const S=(id,type,x={})=>({id,type,event_date:'2026-12-31',session_id:'a',seq:0,came_p1:null,came_p2:null,...x});

test('groupSessions unisce gli atti della stessa sessione in ordine di seq',()=>{
  const g=groupSessions([S('2','sesso',{seq:1}),S('1','pompino',{seq:0}),S('3','anale',{seq:2})]);
  assert.equal(g.length,1);
  assert.deepEqual(g[0].items.map(e=>e.type),['pompino','sesso','anale']);
  assert.equal(g[0].key,'a');
});

test('groupSessions lascia da soli gli eventi vecchi senza sessione',()=>{
  const g=groupSessions([S('1','sesso',{session_id:null}),S('2','sesso',{session_id:null})]);
  assert.deepEqual(g.map(s=>s.key),['1','2']);
});

test('groupSessions chiede di lui e di lei solo per gli atti giusti',()=>{
  assert.deepEqual(groupSessions([S('1','anale')]).map(s=>[s.hasP1,s.hasP2]),[[true,false]]);
  assert.deepEqual(groupSessions([S('1','ditalini')]).map(s=>[s.hasP1,s.hasP2]),[[false,true]]);
});

test('cameStats conta una volta per sessione e salta quelle senza risposta',()=>{
  const r=cameStats([
    S('1','sesso',{came_p1:true}),S('2','anale',{seq:1,came_p1:true}),S('3','sesso',{seq:2,came_p1:true}),
    S('4','sesso',{session_id:'b',came_p1:false}),
    S('5','pompino',{session_id:'c'})
  ]);
  assert.deepEqual(r.p1,{yes:1,total:2});
  assert.deepEqual(r.byType.sesso,{yes:1,total:2});
  assert.deepEqual(r.byType.anale,{yes:1,total:1});
  assert.deepEqual(r.byType.pompino,{yes:0,total:0});
  assert.deepEqual(r.p2,{yes:0,total:0});
});

test('cameStats ignora la risposta se la sessione non ha più atti adatti',()=>{
  assert.deepEqual(cameStats([S('1','leccata',{came_p1:true,came_p2:true})]),{
    p1:{yes:0,total:0},p2:{yes:1,total:1},
    byType:{sesso:{yes:0,total:0},pompino:{yes:0,total:0},anale:{yes:0,total:0},spagnola:{yes:0,total:0}}
  });
});

const PL=[{id:'L',name:'Letto',owners:[1,2]},{id:'M',name:'Macchina',owners:[2]}];
const at=(id,who=null,note='')=>({place_id:id,place_who:who,place_note:note});

test('stepPlaces: gli atti successivi copiano il precedente',()=>{
  const r=stepPlaces([{type:'sesso',place:at('L','p2')},{type:'anale',place:null},{type:'leccata',place:at('M')},{type:'sesso',place:null}]);
  assert.deepEqual(r.map(p=>p.place_id),['L','L','M','M']);
});

test('stepPlaces: un luogo tolto a mano non viene ereditato da sopra',()=>{
  const r=stepPlaces([{place:at('L')},{place:emptyPlace()},{place:null}]);
  assert.deepEqual(r.map(p=>p.place_id),['L',null,null]);
});

test('removeStep: chi ereditava conserva il luogo',()=>{
  const r=removeStep([{type:'sesso',place:at('L')},{type:'anale',place:null}],0);
  assert.deepEqual(r,[{type:'anale',place:at('L')}]);
});

test('pickPlace: secondo tocco toglie, proprietario non ammesso cade',()=>{
  assert.deepEqual(pickPlace(at('L','p1'),PL[0]),emptyPlace());
  assert.deepEqual(pickPlace(at('L','p1'),PL[1]),at('M'));
  assert.deepEqual(pickPlace(at('L','p2'),PL[1]),at('M','p2'));
  assert.deepEqual(pickPlace(at('L','altro','hotel'),PL[1]),at('M','altro','hotel'));
});

test('pickWho: secondo tocco toglie e il testo resta solo con altro',()=>{
  assert.deepEqual(pickWho(at('L','altro','hotel'),'p1'),at('L','p1'));
  assert.deepEqual(pickWho(at('L','p1'),'p1'),at('L'));
});

test('placeFields ripulisce il testo',()=>{
  assert.deepEqual(placeFields(at('L','altro','  hotel ')),at('L','altro','hotel'));
  assert.deepEqual(placeFields(at(null,'p1','x')),emptyPlace());
  assert.deepEqual(placeFields(null),emptyPlace());
});

test('placeLabel',()=>{
  const n={1:'Tomas',2:'Giulia'};
  assert.equal(placeLabel(at('L','p2'),PL,n),'Letto · Giulia');
  assert.equal(placeLabel(at('L','altro'),PL,n),'Letto · altro');
  assert.equal(placeLabel(at('L','altro','hotel'),PL,n),'Letto · hotel');
  assert.equal(placeLabel(at('L'),PL,n),'Letto');
  assert.equal(placeLabel(emptyPlace(),PL,n),'');
});

test('placeStats conta le sessioni, anche con due posti',()=>{
  const ev=(s,id,who)=>({id:s+id+who,session_id:s,seq:0,type:'sesso',...at(id,who)});
  const r=placeStats([ev('a','L','p1'),ev('a','L','p1'),ev('a','L','p2'),ev('b','L',null),ev('b','M','p2'),ev('c',null,null)]);
  assert.equal(r.none,1);
  assert.deepEqual(r.rows,[
    {id:'L',total:2,who:{p1:1,p2:1,altro:0,none:1}},
    {id:'M',total:1,who:{p1:0,p2:1,altro:0,none:0}}
  ]);
});

const row=(id,place_id=null,place_who=null,place_note='')=>({id,place_id,place_who,place_note});

test('tutta la sessione: acceso se gli altri atti sono senza luogo o uguali',()=>{
  assert.equal(placeAllDefault([row('a','l'),row('b'),row('c')],'a'),true);
  assert.equal(placeAllDefault([row('a','l'),row('b','l'),row('c')],'a'),true);
  assert.equal(placeAllDefault([row('a'),row('b'),row('c')],'b'),true);
});

test('tutta la sessione: spento se gli altri hanno un luogo diverso o l\'atto è uno solo',()=>{
  assert.equal(placeAllDefault([row('a','l'),row('b','d'),row('c')],'a'),false);
  assert.equal(placeAllDefault([row('a','l'),row('b')],'b'),false);
  assert.equal(placeAllDefault([row('a','l','p1'),row('b','l','p2')],'a'),false);
  assert.equal(placeAllDefault([row('a','l')],'a'),false);
});

test('placeTargets dice quali atti vanno aggiornati',()=>{
  const rows=[row('a','l'),row('b'),row('c','d')];
  const letto={place_id:'l',place_who:null,place_note:''};
  assert.deepEqual(placeTargets(rows,'a',letto,true),['b','c']);
  assert.deepEqual(placeTargets(rows,'a',letto,false),[]);
  assert.deepEqual(placeTargets(rows,'b',letto,false),['b']);
});

const dayOf=(...types)=>types.map(type=>({event_date:'2027-01-02',type}));

test('coinOf: atto singolo e tipo ripetuto',()=>{
  assert.deepEqual(coinOf(dayOf('sesso'),'2027-01-02',null).items,[{type:'sesso',n:1}]);
  const c=coinOf(dayOf('sesso','sesso'),'2027-01-02',null);
  assert.deepEqual(c.items,[{type:'sesso',n:2}]);
  assert.equal(c.acts.length,2);
});

test('coinOf: quattro tipi interi, cinque diventano tre più due',()=>{
  const four=coinOf(dayOf('sesso','pompino','leccata','anale'),'2027-01-02',null);
  assert.equal(four.items.length,4);
  assert.equal(four.more,0);
  const five=coinOf(dayOf('sesso','pompino','leccata','anale','ditalini'),'2027-01-02',null);
  assert.equal(five.items.length,3);
  assert.equal(five.more,2);
  assert.equal(five.acts.length,5);
});

test('coinOf: il filtro conta solo quel tipo, se il giorno non lo ha resta tutto',()=>{
  const ev=dayOf('sesso','sesso','leccata');
  assert.deepEqual(coinOf(ev,'2027-01-02','sesso').acts,['sesso','sesso']);
  assert.deepEqual(coinOf(ev,'2027-01-02','anale').types,['sesso','leccata']);
  assert.deepEqual(coinOf(ev,'2027-01-03',null).types,[]);
});

test('ringSegments: un arco intero, e mai negativo con tanti atti',()=>{
  assert.equal(ringSegments(1,25)[0].rest,0);
  assert.equal(ringSegments(3,25).length,3);
  assert.ok(ringSegments(40,25).every(s=>s.dash>0));
});
