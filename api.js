import {createClient} from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm';
import {SUPABASE_URL,SUPABASE_KEY} from './config.js';

const sb=createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});

function fail(error,fallback){
  if(!error) return;
  const text=error.message||fallback;
  const e=new Error(text);
  e.cause=error;
  throw e;
}

export async function signIn(email,password){
  const {error}=await sb.auth.signInWithPassword({email,password});
  if(error){
    if(error.message&&error.message.toLowerCase().includes('invalid login')) throw new Error('Email o password non corrette');
    fail(error,'Accesso non riuscito');
  }
}

export async function signOut(){
  const {error}=await sb.auth.signOut();
  fail(error,'Uscita non riuscita');
}

export async function getSession(){
  const {data,error}=await sb.auth.getSession();
  fail(error,'Impossibile leggere la sessione');
  return data.session;
}

export function onAuthChange(cb){
  sb.auth.onAuthStateChange(()=>cb());
}

export async function loadMembers(){
  const {data,error}=await sb.from('members').select('user_id,couple_id,slot,display_name').order('slot');
  fail(error,'Impossibile caricare i membri');
  return data;
}

const EVENT_COLS='id,couple_id,event_date,type,who,note,moment,session_id,seq,came_p1,came_p2,place_id,place_who,place_note';
const PLACE_COLS='id,couple_id,name,icon,owners,archived';

export async function loadPlaces(){
  const {data,error}=await sb.from('places').select(PLACE_COLS).order('created_at').order('id');
  fail(error,'Impossibile caricare i luoghi');
  return data;
}

export async function addPlace(row){
  const {data,error}=await sb.from('places').insert(row).select(PLACE_COLS);
  fail(error,'Luogo non salvato');
  return data[0];
}

export async function updatePlace(id,patch){
  const {data,error}=await sb.from('places').update(patch).eq('id',id).select(PLACE_COLS);
  fail(error,'Luogo non salvato');
  if(!data.length) throw new Error('Luogo non salvato: non trovato');
  return data[0];
}

const CYCLE_COLS='id,couple_id,start_date,end_date';

export async function loadCycles(){
  const {data,error}=await sb.from('cycles').select(CYCLE_COLS).order('start_date');
  fail(error,'Impossibile caricare il ciclo');
  return data;
}

export async function addCycle(row){
  const {data,error}=await sb.from('cycles').insert(row).select(CYCLE_COLS);
  fail(error,'Ciclo non salvato');
  return data[0];
}

export async function updateCycle(id,patch){
  const {data,error}=await sb.from('cycles').update(patch).eq('id',id).select(CYCLE_COLS);
  fail(error,'Ciclo non salvato');
  if(!data.length) throw new Error('Ciclo non salvato: non trovato');
  return data[0];
}

export async function removeCycle(id){
  const {data,error}=await sb.from('cycles').delete().eq('id',id).select('id');
  fail(error,'Ciclo non eliminato');
  if(!data.length) throw new Error('Ciclo non eliminato: non trovato');
}

export async function loadEvents(from,to){
  const {data,error}=await sb.from('events').select(EVENT_COLS).gte('event_date',from).lt('event_date',to).order('created_at');
  fail(error,'Impossibile caricare gli eventi');
  return data;
}

export async function loadAllEvents(){
  const page=1000;
  const all=[];
  for(let from=0;;from+=page){
    const {data,error}=await sb.from('events').select(EVENT_COLS).order('event_date').order('id').range(from,from+page-1);
    fail(error,'Impossibile caricare le statistiche');
    all.push(...data);
    if(data.length<page) return all;
  }
}

export async function addEvents(rows){
  const {data,error}=await sb.from('events').insert(rows).select(EVENT_COLS);
  fail(error,'Salvataggio non riuscito');
  return data;
}

export async function updateEvents(ids,patch){
  const {data,error}=await sb.from('events').update(patch).in('id',ids).select(EVENT_COLS);
  fail(error,'Modifica non riuscita');
  if(data.length!==ids.length) throw new Error('Modifica non riuscita: evento non trovato');
  return data;
}

export async function removeEvent(id){
  const {data,error}=await sb.from('events').delete().eq('id',id).select('id');
  fail(error,'Rimozione non riuscita');
  if(!data.length) throw new Error('Rimozione non riuscita: evento non trovato');
}

export async function renameMember(userId,displayName){
  const {data,error}=await sb.from('members').update({display_name:displayName}).eq('user_id',userId).select('user_id');
  fail(error,'Nome non salvato');
  if(!data.length) throw new Error('Nome non salvato');
}

export async function loadSince(){
  const {data,error}=await sb.from('couples').select('together_since').limit(1);
  fail(error,'Impossibile leggere la data di coppia');
  if(!data.length||!data[0].together_since) throw new Error('Data di coppia non trovata');
  return data[0].together_since;
}

export async function setSince(coupleId,iso){
  const {data,error}=await sb.from('couples').update({together_since:iso}).eq('id',coupleId).select('id');
  fail(error,'Data non salvata');
  if(!data.length) throw new Error('Data non salvata');
}

export async function loadFolderPrefs(){
  const {data,error}=await sb.from('couples').select('idea_folders').limit(1);
  fail(error,'Impossibile leggere le cartelle');
  return data.length?data[0].idea_folders:null;
}

export async function setFolderPrefs(coupleId,prefs){
  const {data,error}=await sb.from('couples').update({idea_folders:prefs}).eq('id',coupleId).select('id');
  fail(error,'Cartelle non salvate');
  if(!data.length) throw new Error('Cartelle non salvate');
}

export async function changePassword(email,current,next){
  const {error:e1}=await sb.auth.signInWithPassword({email,password:current});
  if(e1){
    if(e1.message&&e1.message.toLowerCase().includes('invalid login')) throw new Error('La password attuale non è corretta');
    fail(e1,'Verifica della password non riuscita');
  }
  const {error}=await sb.auth.updateUser({password:next});
  fail(error,'Password non cambiata');
}

const IDEA_COLS='id,couple_id,title,note,emoji,cats,done_on,created_by,created_at';

export async function loadIdeas(){
  const {data,error}=await sb.from('ideas').select(IDEA_COLS).order('created_at',{ascending:false});
  fail(error,'Impossibile caricare le idee');
  return data;
}

export async function addIdea(row){
  const {data,error}=await sb.from('ideas').insert(row).select(IDEA_COLS);
  fail(error,'Idea non salvata');
  return data[0];
}

export async function updateIdea(id,patch){
  const {data,error}=await sb.from('ideas').update(patch).eq('id',id).select(IDEA_COLS);
  fail(error,'Modifica non riuscita');
  if(!data.length) throw new Error('Modifica non riuscita: idea non trovata');
  return data[0];
}

export async function removeIdea(id){
  const {data,error}=await sb.from('ideas').delete().eq('id',id).select('id');
  fail(error,'Rimozione non riuscita');
  if(!data.length) throw new Error('Rimozione non riuscita: idea non trovata');
}

let live=null;

export function subscribeLive(onEvents,onIdeas){
  unsubscribeLive();
  live=sb.channel('couple-live')
    .on('postgres_changes',{event:'*',schema:'public',table:'events'},onEvents)
    .on('postgres_changes',{event:'*',schema:'public',table:'ideas'},onIdeas)
    .on('postgres_changes',{event:'*',schema:'public',table:'cycles'},onEvents)
    .subscribe(status=>{
      if(status==='CHANNEL_ERROR'||status==='TIMED_OUT') console.warn('aggiornamento in tempo reale non attivo:',status);
    });
}

export function unsubscribeLive(){
  if(live){sb.removeChannel(live);live=null;}
}
