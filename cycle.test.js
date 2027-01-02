import {test} from 'node:test';
import assert from 'node:assert/strict';
import {addDays,coveredDays,cycleAt,cycleActions,needsEnd,estimate,cycleStats} from './cycle.js';

const c=(id,start_date,end_date=null)=>({id,start_date,end_date});
const kinds=(list,iso,today)=>cycleActions(list,iso,today).map(a=>a.kind);

test('addDays passa il mese e l\'anno',()=>{
  assert.equal(addDays('2026-12-31',1),'2027-01-01');
  assert.equal(addDays('2027-03-01',-1),'2027-02-28');
});

test('un ciclo aperto si riempie fino a oggi, al massimo 10 giorni',()=>{
  assert.equal(coveredDays([c('a','2027-01-02')],'2027-01-04').size,3);
  assert.equal(coveredDays([c('a','2027-01-02')],'2027-01-30').size,10);
  assert.equal(coveredDays([c('a','2027-01-01'),c('b','2027-01-05','2027-01-06')],'2027-01-30').get('2027-01-05'),'b');
  assert.equal(coveredDays([c('a','2027-01-01'),c('b','2027-01-05','2027-01-06')],'2027-01-30').size,6);
});

test('cycleAt trova il ciclo e il numero del giorno',()=>{
  const hit=cycleAt([c('a','2027-01-02','2027-01-06')],'2027-01-04','2027-01-20');
  assert.equal(hit.cycle.id,'a');
  assert.equal(hit.day,3);
  assert.equal(cycleAt([c('a','2027-01-02','2027-01-06')],'2027-01-07','2027-01-20'),null);
});

test('le azioni dipendono dal giorno scelto',()=>{
  assert.deepEqual(kinds([],'2027-01-02','2027-01-02'),['new']);
  assert.deepEqual(kinds([],'2027-01-03','2027-01-02'),[]);
  assert.deepEqual(kinds([c('a','2027-01-02')],'2027-01-02','2027-01-02'),['end','del']);
  assert.deepEqual(kinds([c('a','2027-01-02','2027-01-06')],'2027-01-04','2027-01-20'),['end','start','del']);
  assert.deepEqual(kinds([c('a','2027-01-02','2027-01-06')],'2027-01-08','2027-01-20'),['end','new']);
  assert.deepEqual(kinds([c('a','2027-01-10','2027-01-14')],'2027-01-08','2027-01-20'),['start','new']);
  assert.deepEqual(kinds([c('a','2027-01-02')],'2027-01-15','2027-01-20'),['end','new']);
  assert.deepEqual(kinds([c('a','2027-01-02','2027-01-06')],'2027-02-01','2027-02-02'),['new']);
});

test('needsEnd chiede la fine solo dopo 10 giorni',()=>{
  assert.equal(needsEnd([c('a','2027-01-02')],'2027-01-11'),null);
  assert.equal(needsEnd([c('a','2027-01-02')],'2027-01-12').id,'a');
  assert.equal(needsEnd([c('a','2027-01-02','2027-01-06')],'2027-03-01'),null);
});

test('la stima vuole due cicli e mostra solo giorni futuri',()=>{
  assert.equal(estimate([c('a','2027-01-01','2027-01-05')],'2027-01-10'),null);
  const e=estimate([c('a','2027-01-01','2027-01-05'),c('b','2027-01-29','2027-02-02')],'2027-02-10');
  assert.equal(e.start,'2027-02-26');
  assert.equal(e.days.length,5);
  assert.deepEqual(estimate([c('a','2027-01-01','2027-01-05'),c('b','2027-01-29','2027-02-02')],'2027-02-27').days,['2027-02-28','2027-03-01','2027-03-02']);
});

test('le statistiche partono dal primo ciclo segnato',()=>{
  const ev=(event_date,type)=>({event_date,type});
  const s=cycleStats([ev('2026-12-01','sesso'),ev('2027-01-01','sesso'),ev('2027-01-04','anale')],[c('a','2027-01-01','2027-01-02')],'2027-01-04');
  assert.equal(s.inDays,2);
  assert.equal(s.outDays,2);
  assert.deepEqual(s.types,[{type:'sesso',inN:1,outN:0},{type:'anale',inN:0,outN:1}]);
  assert.equal(cycleStats([],[],'2027-01-04'),null);
});
