const prefix = 'kfupath.v3.';
const memory = new Map();
export const store = {
  get(key,fallback){try{return JSON.parse(localStorage.getItem(prefix+key)) ?? memory.get(key) ?? fallback}catch{return memory.get(key) ?? fallback}},
  put(key,value){memory.set(key,value);try{localStorage.setItem(prefix+key,JSON.stringify(value))}catch{}},
  reset(){memory.clear();try{for(const k of Object.keys(localStorage))if(k.startsWith(prefix))localStorage.removeItem(k)}catch{}}
};
export const lang = store.get('language','ar')==='en'?'en':'ar';
export const t = (ar,en)=>lang==='ar'?ar:en;
export const name = pair=>pair[lang==='ar'?0:1];
export const el = (tag,attrs={},...children)=>{
  const node=document.createElement(tag);
  for(const [key,value] of Object.entries(attrs)){
    if(value===null||value===undefined||value===false)continue;
    if(key.startsWith('on'))node.addEventListener(key.slice(2),value);
    else node.setAttribute(key,value===true?'':value);
  }
  node.append(...children.flat().filter(v=>v!==null&&v!==undefined&&v!==false));return node;
};
export const button=(label,fn,attrs={})=>el('button',{type:'button',onclick:fn,...attrs},label);
export const link=(label,href,cls='btn')=>el('a',{href,class:cls},label);
export const panel=(...children)=>el('section',{class:'panel'},...children);
export const row=(...children)=>el('div',{class:'tools'},...children);
export const info=s=>el('p',{class:'subtle'},s);
export const h=(s,n=2)=>el('h'+n,{},s);
export const disclosure=(title,...content)=>el('details',{},el('summary',{},title),...content);
export const select=(label,items,value,fn)=>{
  const s=el('select',{'aria-label':label,onchange:e=>fn(e.target.value)},items.map(([id,txt])=>el('option',{value:id},txt)));
  s.value=value;return s;
};
export const facts=pairs=>el('dl',{class:'facts'},pairs.map(([a,b])=>el('div',{},el('dt',{},a),el('dd',{},String(b)))));
export const db={};
export async function load(){
  const files=['stations','mock_graduates','scenario','campus','routes','parking','stadium','english','words'];
  await Promise.all(files.map(async key=>{
    const res=await fetch('data/'+key+'.json');if(!res.ok)throw Error(key);db[key]=await res.json();
  }));
  const g=db.mock_graduates, ss=db.stations.stations, pp=db.campus.places;
  const ids=new Set(pp.map(p=>p.id));
  if(!Array.isArray(g)||!g.length||new Set(g.map(p=>p.graduate_id)).size!==g.length||g.some(p=>!p.name||!db.scenario.colleges[p.college_code]||!Number.isInteger(p.guest_tickets)||!p.seat_zone||!p.gown_pickup_location)||ss.length!==11||ss.some((s,i)=>s.order!==i+1||!db.english[s.id]||!Number.isFinite(time(s.opens_at))||!Array.isArray(s.steps))||ids.size!==pp.length||pp.some(p=>!p.label||!Number.isFinite(p.x+p.y))||db.routes.some(r=>r.stops.some(id=>!ids.has(id))||r.travel<=0)||db.scenario.meetings.some(id=>!ids.has(id))||db.parking.some(p=>p.capacity<1||(p.place&&!ids.has(p.place)))||db.scenario.buses!==54||!db.stadium.blocks.length)throw Error('data');
}
export const profile=()=>db.mock_graduates.find(p=>p.graduate_id===store.get('profile',''));
export const place=id=>db.campus.places.find(p=>p.id===id);
export const allowance=p=>Math.max(0,Math.min(db.scenario.guestLimit,p.guest_tickets));
export const female=p=>p.gender==='أنثى';
export const gather=p=>p.gathering_point||('B'+(female(p)?60:54));
export const degree=p=>lang==='ar'?p.degree:({'بكالوريوس':'Bachelor’s','ماجستير':'Master’s','دكتوراه':'Doctorate'}[p.degree]||p.degree);
export const college=p=>name(db.scenario.colleges[p.college_code]);
export const time=s=>Date.parse(s+'+03:00');
export const riyadh=ms=>new Date(ms+10800000).toISOString().slice(0,16);
export const clock=()=>{const v=store.get('demoTime','');return v&&Number.isFinite(time(v))?time(v):Date.now()};
export const fmt=ms=>new Intl.DateTimeFormat(lang==='ar'?'ar-SA-u-ca-gregory':'en-GB',{timeZone:'Asia/Riyadh',dateStyle:'medium',timeStyle:'short'}).format(ms);
export const done=p=>{const a=store.get('done.'+p.graduate_id,[]);return Array.isArray(a)?[...new Set(a.filter(v=>Number.isInteger(v)&&v>=1&&v<=11))]:[]};
export function recommendation(stations,ms,completed,scenario){
  const active=stations.filter(s=>time(s.opens_at)<=ms&&ms<time(s.closes_at)+60000);
  const future=stations.filter(s=>time(s.opens_at)>ms&&!completed.includes(s.order));
  const pending=stations.filter(s=>!completed.includes(s.order));
  const overdue=pending.filter(s=>time(s.closes_at)+60000<=ms);
  const day=riyadh(ms).slice(0,10)===scenario.ceremony.slice(0,10);
  let pick;
  if(day){
    const schedule=scenario.day.filter(([,n])=>!completed.includes(n));
    pick=schedule.filter(([at])=>at<=riyadh(ms).slice(11)).at(-1)?.[1]??schedule[0]?.[1];
  }
  const deadline=s=>Math.min(time(s.closes_at),s.next_deadline&&time(s.next_deadline.at)>=ms?time(s.next_deadline.at):Infinity);
  pick??=active.filter(s=>!completed.includes(s.order)).sort((a,b)=>deadline(a)-deadline(b)||a.order-b.order)[0]?.order;
  return {active,overdue,day,pick:pick??future.sort((a,b)=>time(a.opens_at)-time(b.opens_at)||a.order-b.order)[0]?.order??(ms>time(stations.at(-1).closes_at)?11:pending[0]?.order??11)};
}
export const query=new URLSearchParams(location.search);
export function icon(key){
 const paths={graduate:'M2 9l10-5 10 5-10 5z M6 11v6q6 5 12 0v-6 M22 9v7',guest:'M15 20v-2a5 5 0 00-10 0v2 M10 11a4 4 0 100-8 4 4 0 000 8 M17 4a4 4 0 010 7 M18 14q4 0 4 6',help:'M4 14v-3a8 8 0 0116 0v3 M4 12h3v7H5q-2 0-2-3v-2q0-2 1-2 M20 12h-3v7h2q2 0 2-3v-2q0-2-1-2 M19 19q0 3-6 3',map:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3z M9 2v17 M15 5v17',menu:'M3 6h18 M3 12h18 M3 18h18'};
 const ns='http://www.w3.org/2000/svg',s=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path');
 for(const [k,v] of Object.entries({viewBox:'0 0 24 24',class:'icon',fill:'none',stroke:'currentColor','stroke-width':'1.6','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}))s.setAttribute(k,v);
 p.setAttribute('d',paths[key]);s.append(p);return s;
}
