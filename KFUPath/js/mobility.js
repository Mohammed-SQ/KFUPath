import {db,t,name,store,place,profile,allowance,el,h,row,link,button,select,info,panel} from './core.js';
import {simulation as sim,fleetAt,occupancy,interpolate} from './simulation.js';
import {meeting,meetingPicker} from './guest.js';
export const simLabel=()=>t('محاكاة محلية · بيانات افتراضية','Local simulation · Fictional data');
export const stamp=sec=>new Date((17*3600+Math.floor(sec))*1000).toISOString().slice(11,19);
export function controls(){
 const pause=button('',()=>{sim.paused=!sim.paused;sim.emit()});sim.subscribe(()=>{pause.textContent=sim.paused?t('استئناف المحاكاة','Resume simulation'):t('إيقاف مؤقت','Pause simulation')});
 return row(pause,button(t('إعادة المحاكاة','Replay simulation'),()=>sim.reset()),select(t('سرعة المحاكاة','Simulation speed'),[1,3,10].map(n=>[n,n+'×']),sim.speed,n=>sim.speed=Number(n)));
}
export function transport(container,selectPlace,setRoute){
 const saved=store.get('parking','p59');let pickup=place(saved)?saved:'p59';
 const ret=panel(h(t('طريق العودة','ReturnPath')),info(t('احفظ اسم موقف أو محطة للعودة إليه.','Save a parking or pickup label to find it again.')));
 ret.id='return';const savedText=el('output');
 function showSaved(){savedText.textContent=t('المحفوظ: ','Saved: ')+(place(store.get('parking',''))?name(place(store.get('parking','')).label):t('لم يُحدّد','None selected'))}showSaved();
 ret.append(select(t('موقف العودة','Return stop'),db.campus.places.filter(p=>['stop','parking'].includes(p.category)).map(p=>[p.id,name(p.label)]),pickup,v=>pickup=v),row(button(t('حفظ المكان','Save place'),()=>{store.put('parking',pickup);showSaved()}),button(t('أظهر على الخريطة','Show on map'),()=>selectPlace(place(store.get('parking',''))?.id||pickup))),savedText);
 const parking=panel(h(t('المواقف الذكية','SmartPark')),info(simLabel()),info(t('السعات من خطة سابقة. الأعداد المتغيرة تجريبية فقط.','Capacities come from a historical plan. Changing counts are simulated.')));parking.id='transport';
 const items=db.parking.map(lot=>{const out=el('output');parking.append(el('p',{},el('b',{},lot.id+' · '+name(lot.label)),' ',out));return out});
 parking.append(info(t('البديل التاريخي: المواقف الإضافية P74 حسب توجيه الأمن.','Historical alternative: P74 overflow, subject to security guidance.')),link(t('حفظ موقف العودة','Save a return point'),'#return'),controls());
 const shuttle=panel(h(t('تتبّع الحافلات','ShuttleSync')),info(simLabel()+' · '+t('54 حافلة افتراضية','54 virtual buses')));
 let route=db.routes[0],stopIndex=0,busId='B01';
 const picks=el('div'),status=el('output'),busInfo=el('p');
 function choices(){const buses=fleetAt(0).filter(b=>b.route===route.id);busId=buses[0].id;picks.replaceChildren(row(select(t('المحطة','Stop'),route.stops.map((id,i)=>[i,name(place(id).label)]),stopIndex,v=>{stopIndex=Number(v);sim.emit()}),select(t('الحافلة','Bus'),buses.map(b=>[b.id,b.id]),busId,v=>{busId=v;sim.emit()})))}
 choices();shuttle.append(select(t('خط الحافلات','Shuttle route'),db.routes.map(r=>[r.id,name(r.label)]),route.id,v=>{route=db.routes.find(r=>r.id===v);choices();setRoute(v);sim.emit()}),picks,status,busInfo,link(t('خطة النقل للدفعة 56','Batch 56 shuttle plan'),'assets/shuttle.pdf'),controls());
 sim.subscribe(sec=>{db.parking.forEach((lot,i)=>{const n=occupancy(lot,sec);items[i].textContent=t('مشغول ','Occupied ')+n+' / '+lot.capacity+' · '+t('متاح ','Free ')+(lot.capacity-n)+' · '+(n/lot.capacity>=.8?t('مزدحم','Busy'):t('متاح تجريبيًا','Simulated availability'))});
 const buses=fleetAt(sec).filter(b=>b.route===route.id).sort((a,b)=>a.eta[stopIndex]-b.eta[stopIndex]);
 const b=buses.find(b=>b.id===busId),next=buses[0];status.textContent=t('الحافلة التالية ','Next bus ')+next.id+' · '+(next.eta[stopIndex]===0?t('في المحطة','At stop'):Math.ceil(next.eta[stopIndex])+t(' ثانية',' sec'))+' · '+stamp(sec);
 busInfo.textContent=b.id+' · '+(b.docked?t('متوقفة','Dwelling'):t('في الطريق','In transit'))+' · '+t('الوجهة ','Destination ')+name(place(b.to).label);parking.dataset.updated=stamp(sec);});
 const update=el('small');parking.append(update);sim.subscribe(s=>update.textContent=t('آخر تحديث تجريبي ','Simulation update ')+stamp(s));
 container.append(parking,shuttle,ret);
}
export function radar(container){
 const p=profile(),limit=p?allowance(p):2;
 const block=panel(h(t('رادار الضيوف','Guest Radar')),info(simLabel()),info(t('تجربة على جهاز واحد. لا تُشارك مواقع حقيقية.','One-device demonstration. All participant locations are simulated.')));block.id='radar';
 const meetingBox=el('div'),body=el('div');let released=false,view=0,start=sim.sec;const consent=new Set();
 const labels=[t('الخريج','Graduate'),...Array.from({length:limit},(_,i)=>t('الضيف ','Guest ')+(i+1))];
 const scene=el('canvas',{width:519,height:310,class:'media','aria-label':t('خريطة المشاركين الموافقين','Map of consenting participants')}),ctx=scene.getContext('2d'),detail=el('p');
 function draw(sec){if(!released)return;ctx.fillStyle='#173e32';ctx.fillRect(0,0,519,310);const mp=place(meeting()),scale=.54,center=[260,155],origin=place(['east','north','south'][view]);
 const pos=i=>{const a=place(['east','north','south'][i]);const f=(1-Math.cos(Math.max(0,sec-start)*.07))/2;return interpolate([[a.x,a.y],[mp.x,mp.y]],f)};
 const focus=consent.has(view)?pos(view):[origin.x,origin.y],point=xy=>xy.map((v,j)=>center[j]+(v-focus[j])*scale*5);
 function marker(pos,label,color){const [x,y]=point(pos);ctx.beginPath();ctx.arc(x,y,7,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();ctx.fillStyle='white';ctx.font='15px sans-serif';ctx.fillText(label,x+9,y-8)}
 marker([mp.x,mp.y],name(mp.label),'#d4ab64');if(consent.has(view))for(const i of consent)marker(pos(i),labels[i],['#baf566','#8ed9ff','#f6abbb'][i]);
 detail.textContent=t('مرئي من منظور ','Visible from ')+labels[view]+': '+(consent.has(view)?[...consent].map(i=>labels[i]).join(' · '):t('الموافقة مطلوبة','Consent required'))+' · '+stamp(sec)}
 function refresh(){body.replaceChildren();
 if(!released){body.append(button(t('محاكاة إعلان انتهاء الحفل','Simulate organizer release'),()=>{released=true;start=sim.sec;refresh()}));return}
 body.append(info(t('اختر من يوافق على الظهور في الجلسة.','Choose who consents to appear in this session.')),row(...labels.map((s,i)=>button((consent.has(i)?t('إيقاف مشاركة ','Stop sharing · '):t('موافقة ','Opt in · '))+s,()=>{if(consent.has(i))consent.delete(i);else consent.add(i);refresh()},{'aria-pressed':String(consent.has(i))}))),select(t('منظور المشارك','Participant viewpoint'),labels.map((s,i)=>[i,s]),view,v=>{view=Number(v);draw(sim.sec)}),scene,detail,controls(),button(t('إنهاء الجلسة','Reset session'),()=>{released=false;consent.clear();view=0;refresh()}));draw(sim.sec)}
 refresh();meetingBox.append(meetingPicker(()=>draw(sim.sec)));block.append(meetingBox,body);container.append(block);sim.subscribe(draw);
}
