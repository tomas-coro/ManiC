import {TYPES} from './logic.js';

const DAY=86400000;
const MAX_OPEN=10;
const NEAR=14;

const num=iso=>Date.parse(iso+'T00:00:00Z')/DAY;
export const addDays=(iso,n)=>new Date((num(iso)+n)*DAY).toISOString().slice(0,10);
const gap=(a,b)=>num(b)-num(a);
const sorted=list=>list.slice().sort((a,b)=>a.start_date<b.start_date?-1:1);
const min=list=>list.reduce((a,b)=>a<b?a:b);
const mean=list=>Math.round(list.reduce((a,b)=>a+b,0)/list.length);

function spans(list,today){
  const all=sorted(list);
  return all.map((cycle,i)=>{
    const next=all[i+1];
    let end=cycle.end_date;
    if(!end){
      end=min([today,addDays(cycle.start_date,MAX_OPEN-1)]);
      if(next) end=min([end,addDays(next.start_date,-1)]);
    }
    return {cycle,start:cycle.start_date,end};
  });
}

export function coveredDays(list,today){
  const days=new Map();
  spans(list,today).forEach(s=>{
    for(let d=s.start;d<=s.end;d=addDays(d,1)) days.set(d,s.cycle.id);
  });
  return days;
}

export function cycleAt(list,iso,today){
  const s=spans(list,today).find(x=>iso>=x.start&&iso<=x.end);
  return s?{cycle:s.cycle,day:gap(s.start,iso)+1,end:s.end}:null;
}

export function cycleActions(list,iso,today){
  if(iso>today) return [];
  const hit=cycleAt(list,iso,today);
  if(hit){
    const c=hit.cycle;
    const out=[];
    if(iso!==c.end_date) out.push({kind:'end',id:c.id});
    if(iso!==c.start_date) out.push({kind:'start',id:c.id});
    out.push({kind:'del',id:c.id});
    return out;
  }
  const all=sorted(list);
  const prev=all.filter(c=>c.start_date<iso).pop();
  const next=all.find(c=>c.start_date>iso);
  const out=[];
  if(prev){
    const far=gap(prev.start_date,iso);
    if(far<(prev.end_date?NEAR:NEAR*2)) out.push({kind:'end',id:prev.id});
  }
  if(next&&gap(iso,next.start_date)<MAX_OPEN) out.push({kind:'start',id:next.id});
  out.push({kind:'new'});
  return out;
}

export function needsEnd(list,today){
  return sorted(list).reverse().find(c=>!c.end_date&&gap(c.start_date,today)>=MAX_OPEN)||null;
}

export function estimate(list,today){
  const all=sorted(list);
  const lengths=all.filter(c=>c.end_date).slice(-6).map(c=>gap(c.start_date,c.end_date)+1);
  if(all.length<2||!lengths.length) return null;
  const between=all.slice(1).map((c,i)=>gap(all[i].start_date,c.start_date)).slice(-6);
  const start=addDays(all[all.length-1].start_date,mean(between));
  const days=Array.from({length:mean(lengths)},(_,i)=>addDays(start,i)).filter(d=>d>today);
  return {start,days};
}

export function cycleStats(events,list,today){
  if(!list.length) return null;
  const from=sorted(list)[0].start_date;
  if(from>today) return null;
  const days=coveredDays(list,today);
  const inDays=[...days.keys()].filter(d=>d<=today).length;
  const count={};
  events.forEach(e=>{
    if(e.event_date<from||e.event_date>today) return;
    const row=count[e.type]||(count[e.type]={inN:0,outN:0});
    row[days.has(e.event_date)?'inN':'outN']++;
  });
  return {from,inDays,outDays:gap(from,today)+1-inDays,types:TYPES.filter(t=>count[t]).map(t=>({type:t,...count[t]}))};
}
