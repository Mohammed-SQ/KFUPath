import {db,el,t,lang,name,store,profile,allowance,female,gather,college,degree,query,time,clock,fmt,riyadh,done,recommendation,button,link,select,row,panel,info,disclosure,h,facts} from './core.js';
import {invitations,meetingPicker} from './guest.js';
import {viewer,stadiumKey} from './map.js';
import {moment} from './moment.js';
const title=s=>lang==='ar'?s.title:db.english[s.id].title;
const exit=p=>lang==='ar'?p.stadium_exit:female(p)?'Female graduates’ exit':'Male graduates’ exit';
function pass(p){return facts([[t('الاسم','Name'),p.name],[t('الكلية','College'),college(p)],[t('الدرجة','Degree'),degree(p)],[t('التجمع','Gathering'),gather(p)],[t('بوابة الاستاد','Stadium gate'),t('الشرقية 3','East 3')],[t('المنطقة','Zone'),p.seat_zone],[t('الصف','Row'),p.seat_row],[t('المقعد','Seat'),p.seat_number],[t('ترتيب الكلية','College march order'),p.college_order_in_march],[t('عدد الضيوف','Guest allowance'),allowance(p)]])}
function picker(choose){const container=panel(h(t('اختر ملف خريج تجريبي','Choose a fictional graduate')),info(t('ابحث بالاسم أو الرقم التجريبي.','Search by name or sample ID.'))),results=el('div',{class:'resultlist'}),count=el('output',{'aria-live':'polite'}),filters={gender:'',college_code:'',degree:''};
 const input=el('input',{type:'search',placeholder:t('اسم الخريج أو رقمه','Graduate name or ID'),'aria-label':t('البحث في الخريجين','Search graduates'),oninput:draw});
 function draw(){const term=input.value.trim().toLowerCase();const found=db.mock_graduates.filter(p=>[p.name,p.graduate_id,p.student_id].join(' ').toLowerCase().includes(term)&&Object.entries(filters).every(([k,v])=>!v||p[k]===v));count.textContent=found.length+' / '+db.mock_graduates.length;results.replaceChildren(...found.map(p=>button(p.name+' · '+p.graduate_id+' · '+p.college_code,()=>choose(p))));if(!found.length)results.append(info(t('لا توجد نتائج مطابقة','No matching graduates')))}
 const f=(key,label,opts)=>select(label,[['',label],...opts],'',v=>{filters[key]=v;draw()});
 container.append(input,row(f('gender',t('كل الفئات','All genders'),[['ذكر',t('خريج','Male')],['أنثى',t('خريجة','Female')]]),f('college_code',t('كل الكليات','All colleges'),Object.entries(db.scenario.colleges).map(([c,n])=>[c,name(n)])),f('degree',t('كل الدرجات','All degrees'),[...new Set(db.mock_graduates.map(p=>p.degree))].map(v=>[v,degree({degree:v})]))),count,results);draw();return container}
export function graduate(main){
 const area=el('div');main.append(area);let selected=Number(query.get('station'))||null,timer=0;const ss=db.stations.stations;
 function pick(){clearInterval(timer);area.replaceChildren(picker(p=>{store.put('profile',p.graduate_id);selected=Number(query.get('station'))||null;show()}))}
 function stationView(p,n,completed){const s=ss[n-1],en=db.english[s.id],gender=s[female(p)?'female':'male'];
 const article=panel(el('span',{class:'tag'},t('المحطة ','Station ')+n+' / 11'),h(title(s)),info(p.name+' · '+college(p)+' · '+degree(p)));article.id='station';
 const summary=n===5?t('البروفة في 14 أبريل 2027 من 20:30 إلى 22:30. اتبع توجيهات المنظمين عند التجمع.',en.summary):lang==='ar'?s.summary:en.summary;
 article.append(el('p',{},summary));
 let locationText=lang==='ar'?s.location:en.location;
 const pickup=lang==='ar'?p.gown_pickup_location:female(p)?'B68 · Room 1-002':'B54 · Room 004';
 const detail=[];
 switch(n){
 case 1:locationText=t('إلكتروني · مراجعة تجريبية','Online · demo review');break;
 case 2:case 3:locationText=pickup;detail.push([t('يومك المحدد','Your collection day'),p.gown_pickup_date],[t('ساعات الاستلام','Pickup window'),female(p)?'09:00–16:00':'08:30–17:00']);break;
 case 4:detail.push([t('الدعوات المسموحة','Guest allowance'),allowance(p)]);break;
 case 5:case 8:locationText=gather(p)+' · '+t('بوابة الاستاد الشرقية 3','Stadium east gate 3');detail.push([t('الموعد','Time'),n===5?'14/04 · 20:30–22:30':'15/04 · 17:00']);break;
 case 6:locationText=lang==='ar'?gender.parking:female(p)?'P1 · Off-campus female students':'P71 · Off-campus male students';break;
 case 7:locationText=lang==='ar'?gender.pickup:female(p)?'University schools parking':'Station 303';break;
 case 9:detail.push([t('منطقة الجلوس','Seating zone'),p.seat_zone],[t('الصف','Row'),p.seat_row],[t('المقعد','Seat'),p.seat_number]);break;
 case 10:detail.push([t('ترتيب كليتك','Your college order'),p.college_order_in_march],[t('مجموعة المسيرة','March group'),lang==='ar'?p.march_group:female(p)?(p.degree==='بكالوريوس'?'Female undergraduates':'Female postgraduates'):'Male graduates']);break;
 case 11:locationText=exit(p)+' · '+(female(p)?'P54':'P60');break;
 }
 if(locationText)detail.unshift([t('المكان','Where'),locationText]);
 if(s.bring.length)detail.push([t('أحضر معك','Bring'),lang==='ar'?s.bring.join('، '):n===3?'University ID':'Full graduation attire']);
 if(detail.length)article.append(facts(detail));
 const steps=lang==='ar'?(n===4?s.steps.slice(0,2):s.steps):en.steps;
 const extra=disclosure(t('التعليمات والمصدر','Instructions and source'),el('ol',{},steps.map(v=>el('li',{},v))));
 if(n===3)extra.append(el('p',{},lang==='ar'?[gender.dress_code,...gender.not_allowed.map(v=>'يُمنع: '+v),s.note].join(' '):female(p)?'Gown, cap, stole, black hijab covering the hair, loose long black clothing and formal black shoes. Avoid coloured hijabs, tight or short clothing, high heels and bags. Dress compliance is required.':'White thobe and white ghutra or white shemagh, black agal, university bisht and formal shoes. Red shemaghs and unapproved headwear are excluded. Dress compliance is required.'));
 if(n===4)extra.append(el('p',{},lang==='ar'?s.rules.join(' '):'Admission requires an invitation. Children under eight, including infants, cannot enter. Other university students need an invitation.'));
 if(s.next_deadline)extra.append(info(t('الموعد التالي في المصدر: ','Next source deadline: ')+fmt(time(s.next_deadline.at))));
 extra.append(info(t('نافذة المحطة: ','Station window: ')+fmt(time(s.opens_at))+' – '+fmt(time(s.closes_at))),info(t('المصدر: ','Source: ')+(lang==='ar'?s.source:en.source)));article.append(extra);
 if(n===4)article.append(invitations(p));
 if([5,6,7,8].includes(n))article.append(row(link(t('عرض الموقع','View location'),'map.html?place='+({5:female(p)?'b60':'b54',6:female(p)?'schools':'s303',7:female(p)?'schools':'s303',8:'east'}[n])),link(t('الخطة المرجعية','Reference plan'),'assets/'+({5:'gates.png',6:'vehicle-in.jpg',7:'shuttle.pdf',8:'gates.png'}[n]))));
 if([9,10].includes(n))article.append(viewer('stadium',stadiumKey(p)).root);
 if(n===10)article.append(link(t('ترتيب الاصطفاف','Lineup reference'),'assets/lineup-'+(female(p)?'f':'m')+'.jpg'));
 if(n===11)article.append(info(t('انتظر إعلان انتهاء الحفل قبل المغادرة واتبع توجيه المنظم عند المخرج.','Wait for organizer release and follow exit directions.')),meetingPicker(),row(link(t('رادار الضيوف','Guest Radar'),'map.html#radar'),link(t('طريق العودة','ReturnPath'),'map.html#return')),moment(p));
 const toggle=button(completed.includes(n)?t('إلغاء علامة الإنجاز','Undo completion'):t('تحديد كمكتملة','Mark complete'),()=>{const old=done(p);store.put('done.'+p.graduate_id,old.includes(n)?old.filter(i=>i!==n):[...old,n]);show(true)},{class:'primary'});
 article.append(row(toggle,button(t('السابق','Back'),()=>navigate(n-1),{disabled:n===1}),button(t('التالي','Next'),()=>navigate(n+1),{disabled:n===11})),info(n<11?t('بعد ذلك: ','Up next: ')+title(ss[n]):t('هذه آخر محطة في الرحلة.','This is the final station.')));
 let touch=null;article.addEventListener('touchstart',e=>{touch=e.target.closest('button,input,select,.mapframe,a,canvas')?null:[e.touches[0].clientX,e.touches[0].clientY]},{passive:true});article.addEventListener('touchend',e=>{if(!touch)return;const x=e.changedTouches[0].clientX-touch[0],y=e.changedTouches[0].clientY-touch[1];if(Math.abs(x)>75&&Math.abs(y)<32)navigate(n+(x*(lang==='ar'?1:-1)>0?1:-1))},{passive:true});return article;
 }
 function navigate(n){if(n<1||n>11)return;selected=n;history.replaceState(null,'','?station='+n);show(true)}
 function show(scroll=false){
 clearInterval(timer);const p=profile();if(!p){pick();return}const ms=clock(),c=done(p),r=recommendation(ss,ms,c,db.scenario);if(!ss[selected-1])selected=r.pick;
 const head=panel(h(p.name),info(college(p)+' · '+degree(p)+' · '+p.graduate_id),row(button(t('تغيير الملف التجريبي','Switch fictional profile'),pick),link(t('خريطة الحرم','Campus map'),'map.html')),disclosure(t('بطاقة الخريج الإرشادية','Graduate information pass'),info(t('للاسترشاد فقط. يتطلب الدخول الدعوة الرسمية.','For guidance only. Admission requires the official invitation.')),pass(p)));
 const panelTime=panel(),count=el('output');function tick(){const cur=clock(),remain=Math.max(0,time(db.scenario.ceremony)-cur);count.textContent=remain?Math.floor(remain/86400000)+t(' يوم · ',' days · ')+new Date(remain%86400000).toISOString().slice(11,19):riyadh(cur).slice(0,10)===db.scenario.ceremony.slice(0,10)?t('يوم الحفل','Ceremony day'):t('بعد موعد الحفل','After the ceremony date');if(riyadh(cur)!==riyadh(ms))show()}tick();timer=setInterval(tick,1000);
 const inp=el('input',{type:'datetime-local',value:riyadh(ms),'aria-label':t('وقت الرياض التجريبي','Demo time in Riyadh')});
 function setTime(v){store.put('demoTime',v);selected=null;show()}
 panelTime.append(h(t('خطوتك التالية','Your next step')),button(title(ss[r.pick-1]),()=>navigate(r.pick),{class:'primary'}),el('p',{},t('الوقت المتبقي للحفل: ','Time to ceremony: '),count),info((store.get('demoTime','')?t('وقت تجريبي · ','Demo time · '):t('الآن · ','Now · '))+fmt(ms)+' · '+t('الرياض','Riyadh')),info(t('المحطات المفتوحة: ','Active stations: ')+(r.active.map(title).join(' · ')||t('لا توجد حاليًا','None now'))));
 if(r.overdue.length)panelTime.append(info(t('محطات سابقة غير مكتملة: ','Outstanding earlier stations: ')+r.overdue.map(s=>s.order).join(', ')));
 panelTime.append(disclosure(t('تغيير التاريخ التجريبي','Change demo date'),inp,row(button(t('تطبيق','Apply'),()=>{if(inp.value&&Number.isFinite(time(inp.value)))setTime(inp.value)}),button(t('أسبوع التجهيز','Preparation week'),()=>setTime('2027-04-05T10:00')),button(t('يوم الحفل','Ceremony day'),()=>setTime('2027-04-15T17:00')),button(t('الوقت الفعلي','Real time'),()=>setTime('')))));
 if(r.day){const day=el('div',{class:'box'},h(t('وضع يوم التخرج','Graduation Day Mode'),3),info(t('تسلسل إرشادي تجريبي بتوقيت الرياض. المغادرة بعد إذن المنظم فقط.','Illustrative Riyadh schedule. Leave only after organizer release.')));for(const [at,n] of db.scenario.day){day.append(button(at+' · '+title(ss[n-1])+' · '+(at>riyadh(ms).slice(11)?t('قادم','Upcoming'):c.includes(n)?t('مكتمل','Complete'):t('حان موعده','Due')),()=>navigate(n),{class:r.pick===n?'current':''}))}panelTime.append(day)}
 const nav=panel(h(t('محطات رحلتك','Your journey stations')),info(c.length+' / 11 '+t('مكتملة','complete')),el('progress',{class:'meter',value:c.length,max:11,'aria-label':t('الإنجاز','Completion')}),el('div',{class:'steps'},ss.map(s=>button((c.includes(s.order)?'✓ ':'')+s.order,()=>navigate(s.order),{class:s.order===selected?'current':'',title:title(s),'aria-label':s.order+' '+title(s),'aria-current':s.order===selected?'step':null}))));
 area.replaceChildren(head,panelTime,nav,stationView(p,selected,c),disclosure(t('إعادة ضبط التجربة','Reset demo'),button(t('مسح إنجاز هذا الملف','Clear this profile’s progress'),()=>{store.put('done.'+p.graduate_id,[]);show()}),button(t('مسح جميع إعدادات التجربة','Clear all demo settings'),()=>{if(confirm(t('مسح جميع الإعدادات والإنجازات المحلية؟','Clear all local demo settings and progress?'))){store.reset();location.assign('index.html')}})));
 if(scroll){const st=document.getElementById('station');st.tabIndex=-1;st.focus({preventScroll:true});st.scrollIntoView({block:'start'})}
 }
 show();
}
