import {db,load,el,lang,t,store,button,link,row,h,info,icon} from './core.js';
import {help,guest} from './guest.js';
const page=document.body.dataset.page,main=document.querySelector('main');
document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';
const names=[t('الرئيسية','Home'),t('رحلة الخريج','Graduate journey'),t('دليل الضيف','Guest guide'),t('الخريطة','Map')];
function shell(){
 const nav=el('nav',{'aria-label':t('التنقل الرئيسي','Main navigation')});
 ['index','graduate','guest','map'].forEach((p,i)=>nav.append(el('a',{href:p+'.html','aria-current':page===p?'page':null},names[i])));
 const open=help();nav.append(button(t('المساعدة','Help'),open));
 const menu=button(icon('menu'),()=>{menu.setAttribute('aria-expanded',nav.classList.toggle('open'))},{class:'menu','aria-expanded':'false','aria-label':t('القائمة','Menu')});
 document.querySelector('header').append(el('a',{class:'skip',href:'#main'},t('انتقل إلى المحتوى','Skip to content')),el('div',{class:'top'},el('a',{href:'index.html',class:'brand','aria-label':'KFUPath'},el('img',{src:'assets/logo.webp',alt:'KFUPath'})),nav,menu,button(t('English','العربية'),()=>{store.put('language',lang==='ar'?'en':'ar');location.reload()},{class:'lang'})));
 document.title='KFUPath | '+names[['index','graduate','guest','map'].indexOf(page)];
}
function home(){
 const card=(p,i,ar,en,action)=>el('a',{href:p+'.html',class:'role'},icon(i),el('strong',{},i==='graduate'?t('أنا خريج','I am a graduate'):t('أنا ضيف','I am a guest')),el('p',{},t(ar,en)),el('b',{},action));
 main.replaceChildren(el('section',{class:'hero'},el('div',{class:'tower-art','aria-hidden':'true'}),el('div',{class:'hero-copy'},h(t('رحلتك، بكل وضوح','Your journey, in focus'),1),el('p',{},t('من أول خطوة إلى لحظة اللقاء','From your first step to the moment you meet.')),link(t('ابدأ رحلتك','Start your journey'),'#roles','btn lime')),el('small',{},t('تصوّر فني لبرج الجامعة','Illustrated KFUPM tower'))),
 el('section',{class:'landing',id:'roles','aria-label':t('اختر دورك','Choose your role')},el('div',{class:'roles',dir:document.documentElement.dir},card('graduate','graduate','دليلك من موعد الزي إلى مقعدك ولحظة التخرج.','Find your gown appointment, seat and next step.',t('ادخل رحلة الخريج','Open my journey')),card('guest','guest','اعرف أين توقف سيارتك، ومن أين تدخل، وأين تلتقي بالخريج.','Find your parking, entrance and meeting point.',t('افتح دليل الضيف','Open guest guide'))),el('a',{class:'preview',dir:document.documentElement.dir,href:'map.html'},el('span',{},icon('map'),' ',t('استكشف الحرم الجامعي · خريطة توضيحية','Explore campus · Illustrated map')))));
}
try{
 await load();shell();
 if(page==='index')home();
 else{
 main.className='wrap';main.replaceChildren(el('p',{class:'eyebrow'},t('الدفعة 57 · تجربة توضيحية','Batch 57 · Demonstration')),h(names[['index','graduate','guest','map'].indexOf(page)],1));
 if(page==='graduate')(await import('./journey.js')).graduate(main);
 if(page==='guest')guest(main);
 if(page==='map')(await import('./map.js')).mapPage(main);
 }
}catch(error){console.error(error);main.replaceChildren(h(t('تعذّر تحميل الدليل','The guide could not load')),info(t('تحقق من ملفات JSON وافتح الموقع عبر خادم محلي، ثم أعد المحاولة.','Check the JSON files and open the site through a static HTTP server, then retry.')),button(t('إعادة المحاولة','Retry'),()=>location.reload()),link(t('خريطة البوابات','Stadium gate plan'),'assets/gates.png'))}
