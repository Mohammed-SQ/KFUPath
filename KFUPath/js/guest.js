import {el,t,name,db,store,profile,female,place,query,allowance,h,button,panel,info,link,row,select,icon} from './core.js';
export function meetingKey(){const p=profile();return 'meeting.'+(p?.graduate_id||'guest')}
export function meeting(){const supplied=document.body.dataset.page==='guest'?query.get('meet'):null;const id=supplied||store.get(meetingKey(),'west');return db.scenario.meetings.includes(id)?id:'west'}
export function meetingPicker(onchange=()=>{}){
 return el('label',{},t('نقطة اللقاء المتفق عليها','Agreed meeting point'),select(t('نقطة اللقاء','Meeting point'),db.scenario.meetings.map(id=>[id,name(place(id).label)]),meeting(),id=>{store.put(meetingKey(),id);if(document.body.dataset.page==='guest'&&query.has('meet')){query.set('meet',id);history.replaceState(null,'','?'+query)}onchange()}));
}
export function invitations(p){
 const area=panel(h(t('روابط دليل الضيوف','Guest guide links')),info(t('شارك إرشادات الوصول ونقطة اللقاء. يتطلب الدخول الدعوة الرسمية.','Share arrival guidance and the meeting point. Admission requires an official invitation.')),meetingPicker());
 for(let i=1;i<=allowance(p);i++){
  const status=el('output',{'aria-live':'polite'}),input=el('input',{maxlength:32,'aria-label':t('اسم اختياري','Optional name'),placeholder:t('اسم اختياري على هذا الجهاز','Optional name on this device')});
  const url=()=>{const u=new URL('guest.html',location.href);u.searchParams.set('meet',meeting());return u.href};
  area.append(el('div',{class:'box'},h(t('الضيف ','Guest ')+i,3),input,row(button(t('مشاركة الدليل','Share guide'),async()=>{try{if(navigator.share){await navigator.share({title:'KFUPath',url:url()});return}await navigator.clipboard.writeText(url());status.textContent=t('نُسخ الرابط','Link copied')}catch(e){if(e.name!=='AbortError')status.replaceChildren(el('input',{readonly:true,value:url(),'aria-label':t('انسخ الرابط','Copy link'),onfocus:e=>e.target.select()}))}}),button(t('فتح الدليل','Open guide'),()=>location.assign(url()))),status));
 }
 return area;
}
const qs=[['أين أوقف سيارتي؟','Where do I park?'],['من أين أدخل؟','Which entrance do I use?'],['أين أجلس؟','Where do I sit?'],['متى يبدأ الحفل؟','When does the ceremony start?'],['خدمات كبار السن','Services for older guests'],['أين أقابل الخريج؟','Where do I meet the graduate?']];
function response(i,grad){
 const p=grad?profile():null;
 return [
 p?(female(p)?t('للطالبات من خارج الجامعة: P1.','Off-campus female students use P1.'):t('للطلاب من خارج الجامعة: P71.','Off-campus male students use P71.')):t('مواقف الضيوف تشمل P59 وP42 وP64. اتبع توجيهات أمن الجامعة.','Guest lots include P59, P42 and P64. Follow campus security directions.'),
 grad?t('تجمع في المبنى المخصص لك ثم ادخل مع مجموعتك من بوابة الاستاد الشرقية 3.','Gather at your assigned building and use stadium east gate 3 with your group.'):t('بوابات الاستاد: العوائل من الغربية 1، والأفراد من الشمالية 2، وذوو الإعاقة من الجنوبية 4.','Stadium gates: family groups use west 1, individual guests north 2 and guests with disabilities south 4.'),
 p?(p.seat_zone+' · '+t('الصف ','Row ')+p.seat_row+' · '+t('المقعد ','Seat ')+p.seat_number):t('تشير ملاحظات الفريق إلى جلوس حر للضيوف. يرجى التأكد من المنظمين.','Team notes describe open guest seating. Confirm with the organizers.'),
 t('الموعد التجريبي 15 أبريل 2027 الساعة 20:00 بتوقيت الرياض. وقت استقبال الضيوف قيد التأكيد (16:00 أو 17:00).','The demo ceremony starts at 20:00 Riyadh on 15 April 2027. Guest arrival is awaiting confirmation (16:00 or 17:00).'),
 t('تشير الإرشادات إلى عربات لكبار السن من مواقف الضيوف ومواقف ميسّرة عند إبراز الوثائق الداعمة. تحقق من الخدمة يوم الحفل.','The guidance lists carts from guest parking for older visitors and disability parking with supporting documents. Confirm availability on the day.'),
 t('نقطة اللقاء المختارة: ','Selected meeting point: ')+name(place(meeting()).label)
 ][i];
}
export function help(){
 const dialog=el('dialog',{'aria-labelledby':'help-title'}),content=el('div'),reply=el('div',{'aria-live':'polite'});
 const close=button(t('إغلاق','Close'),()=>dialog.close(),{class:'close'});
 const grad=document.body.dataset.page==='graduate';
 function answer(i){reply.replaceChildren(el('p',{class:'answer'},response(i,grad)),link(t('عرض الإرشادات','View guidance'),grad?'graduate.html?station='+[6,8,9,10,6,11][i]:'guest.html#q'+i))}
 const find=el('input',{type:'search',placeholder:t('ابحث عن موقف أو بوابة…','Search parking, gates…'),'aria-label':t('بحث في الأسئلة','Search questions')});
 const results=el('div');function filter(){let q=find.value.trim().toLowerCase();results.replaceChildren();qs.forEach((v,i)=>{if([...v,response(i,grad)].join(' ').toLowerCase().includes(q))results.append(button(name(v),()=>answer(i)))});if(!results.children.length)results.append(info(t('لا توجد إجابة مطابقة. راجع المرشد.','No matching answer. Check with a guide.')))}
 find.oninput=filter;filter();
 const drawerTitle=h(t('كيف يمكننا مساعدتك؟','How can we help?'));drawerTitle.id='help-title';
 dialog.append(close,drawerTitle,info(t('نحن هنا لمساعدتك في كل خطوة من رحلتك','We are here to help at every step of your journey.')),button(t('اسأل المساعد الذكي','Ask the smart assistant'),()=>{find.focus();filter()}),info(t('بحث محلي في دليل الحفل','Local search of the ceremony guide')),find,results,reply,button(t('تواصل مع المرشد','Contact a guide'),()=>{const phone=db.scenario.guidePhone;content.replaceChildren(typeof phone==='string'&&/^\+?[0-9]{7,15}$/.test(phone)?link(t('اتصل الآن','Call now'),'tel:'+phone):info(t('لم ينشر الفريق رقمًا معتمدًا بعد. استعن بفريق التنظيم في الموقع.','A verified guide number is pending. Ask an on-site organizer.')))}),content);
 let opener;function open(){opener=document.activeElement;dialog.showModal();close.focus()}dialog.onclose=()=>opener?.focus();
 document.querySelector('#support').append(button(icon('help'),open,{class:'helpfab','aria-label':t('هل تحتاج إلى مساعدة؟','Need help?')}),dialog);
 return open;
}
export function guest(main){
 main.append(info(t('من الوصول إلى اللقاء بعد الحفل.','From arrival to meeting after the ceremony.')),panel(h(t('الوصول إلى الاستاد','Arriving at the stadium')),info(response(3,false)),row(link(t('خطة دخول المركبات','Vehicle entry plan'),'assets/vehicle-in.jpg'),link(t('خطة خروج المركبات','Vehicle exit plan'),'assets/vehicle-out.jpg'))));
 const grid=el('div',{class:'grid'});qs.forEach((q,i)=>{const a=panel(h(name(q),3),el('p',{},response(i,false)));a.id='q'+i;if(i===5)a.append(meetingPicker(()=>location.reload()));grid.append(a)});main.append(grid,row(link(t('خريطة البوابات','Stadium gate plan'),'assets/gates.png'),link(t('الحافلات والمواقف','Shuttles and parking'),'map.html#transport'),link(t('رادار الضيوف','Guest Radar'),'map.html#radar'),link(t('طريق العودة','ReturnPath'),'map.html#return')));
}
