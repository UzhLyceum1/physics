// Small, independent catalogue. Individual scenes load only when needed.
(()=>{
'use strict';
const $=id=>document.getElementById(id);
const rows=window.P3TopicRows;
const tests={},byId=new Map(),q=$('query');
let grade=0,toastID,shareItem,series=[];
const astroSections=[[1,'Вступ до астрономії'],[8,'Небесна сфера'],[11,'Методи досліджень'],[18,'Сонячна система'],[21,'Сонце'],[26,'Зорі та їх еволюція'],[27,'Молочний Шлях'],[29,'Будова і еволюція Всесвіту'],[30,'Життя у Всесвіті'],[32,'Додаткові теми: зорі й галактики'],[33,'Космонавтика й небесна механіка']];
const all=q=>Array.from(document.querySelectorAll(q)),root=document.documentElement,
gn=n=>n===111?11:n,tag=n=>n===111?'g11f':'g'+n,fromTag=s=>s==='11f'?111:Number(s),
code=o=>tag(o.grade)+'-p'+String(o.par).padStart(2,'0')+(o.thirdDemo?'-c':o.altDemo?'-b':''),
url=o=>new URL('#'+code(o),o.grade===11?'https://uzhlyceum1.github.io/physics/astronomy.html':/^https?:$/.test(location.protocol)&&!['localhost','127.0.0.1'].includes(location.hostname)?new URL('lessons.html',location.href):'https://uzhlyceum1.github.io/physics/lessons.html').href,
norm=s=>s.toLocaleLowerCase('uk').replace(/[’'ʼ]/g,'').replace(/[^\p{L}\d]+/gu,' ').trim(),
icon=s=>'<svg class="icon i-'+s+'" aria-hidden="true" viewBox="0 0 24 24"><use href="#i-'+s+'"></use></svg>',
get=(key,d)=>{try{return localStorage.getItem(key)??d}catch{return d}},save=(k,v)=>{try{localStorage.setItem(k,v)}catch{}},
chapters={10:[[3,'Вступ'],[8,'Кінематика'],[14,'Динаміка і статика'],[18,'Закони збереження'],[23,'Механічні коливання і хвилі'],[25,'Спеціальна теорія відносності'],[35,'Молекулярна фізика'],[39,'Термодинаміка'],[44,'Електричне поле']],111:[[9,'Постійний струм'],[16,'Електромагнетизм'],[23,'Електромагнітні коливання і хвилі'],[35,'Оптика'],[43,'Атомна та ядерна фізика']],11:astroSections,7:[[5,'Вступ'],[14,'Механічний рух'],[36,'Взаємодія тіл']],8:[[8,'Робота та енергія'],[26,'Теплові явища'],[42,'Електрика']],9:[[8,'Струм у середовищах'],[16,'Магнетизм'],[21,'Хвилі'],[29,'Оптика'],[35,'Атом і ядро']]},
chapter=o=>(chapters[o.grade]?.find(c=>o.par<=c[0])?.[1]||o.unit),
tone=o=>['sky','peach','lemon','lilac','mint'][base.indexOf(o.main||o)%5];
const base=rows.map(([grade,par,title,unit,senior,topics])=>{
 const o={grade,par,title,unit,senior,lab:topics[0]};
 o.second={...o,lab:topics[1],altDemo:true,main:o};
 o.third={...o,lab:topics[2],altDemo:true,thirdDemo:true,main:o};

 for(const d of [o,o.second,o.third])if(!window.P3DisabledRoutes?.includes(code(d)))byId.set(code(d),d);
 if(window.P3QuizIds.includes(code(o)))tests[code(o)]={title,topics};
 return o;
});
$('p3StaticTestMeta').textContent=JSON.stringify(tests);
const pending=new Map();
function load(src,ordered=false){
 if(!pending.has(src))pending.set(src,new Promise((ok,fail)=>{
  const s=document.createElement('script');
  s.async=!ordered;if(ordered&&!byId.has(current()))s.fetchPriority='low';s.src=src;s.onload=ok;
  s.onerror=()=>{pending.delete(src);s.remove();fail(Error(src))};
  document.head.append(s);
 }));
 return pending.get(src);
}
let searching=false;
function extendSearch(){
 if(searching||window.P3SearchText)return;
 searching=true;
 load('lessons-search.js?v=astro33').then(()=>{
  searching=false;
  if(q.value)filter();
 },()=>{searching=false;notify('Пошук доступний лише за назвами. Перевірте з’єднання.')});
}
// One still per demonstration, indexed by the same fragment as the lesson.
// Only the current page needs image elements with decoded sources.
function makeTopicCard(o){
 const a=document.createElement('article'), demos=[o,o.second,o.third].filter(d=>d&&!window.P3DisabledRoutes?.includes(code(d)));
 if([9,10,11,111].includes(o.grade))a.dataset.light='yes';a.className='card '+tone(o)+(o.grade===11?' spaceCard':o.senior?' seniorCard':'');
 a.style.setProperty('--frame-height','50%');
 a.innerHTML='<a class="plate" tabindex="-1" aria-hidden="true" href="#'+code(demos[0])+'"><img class="sceneStill" alt="" decoding="async"></a>'+
  '<div class="summary"><div class="meta"><span class="grade">'+gn(o.grade)+' клас · § '+o.par+'</span><span class="kind">'+icon('atom')+o.unit+'</span></div>'+
  '<h3><a class="open" href="#'+code(demos[0])+'">'+o.title+'</a></h3>'+
  '<div class="duo">'+demos.map((p,j)=>'<a href="#'+code(p)+'"><b>'+(j+1)+'</b><span>'+p.lab+'</span>'+icon('arrow')+'</a>').join('')+'</div></div>'+
  '<div class="shareActions"><div class="previewStrip" role="group" aria-label="Попередній перегляд">'+
  demos.map(()=>'<button type="button" class="previewChoice"><img alt="" decoding="async"></button>').join('')+
  '</div><button type="button" class="qrBtn">Поділитися</button></div>';

 const plate=a.querySelector('.plate'),hero=plate.querySelector('img'),shareBtn=a.querySelector('.qrBtn');
 const links=[...a.querySelectorAll('.duo a')],buttons=[...a.querySelectorAll('.previewChoice')];
 const src=i=>window.P3Previews[code(demos[i])]||'img/cards/placeholder.svg';
 let index=-1, loaded=false;
 function select(i){
  if(i===index)return;
  index=i;
  const active=demos[i];
  if(loaded)hero.src=src(i);
  plate.href='#'+code(active);
  hero.alt=active.lab;plate.title='Відкрити дослід «'+active.lab+'»';
  shareBtn.setAttribute('aria-label','Поділитися · '+gn(o.grade)+' клас · '+active.lab);
  shareBtn.title='Поділитися дослідом «'+active.lab+'»';
  buttons.forEach((button,j)=>{
   button.setAttribute('aria-pressed',String(i===j));
   links[j].classList.toggle('shownDemo',i===j);
  });
 }
 buttons.forEach((button,i)=>{
  button.title='Показати кадр '+(i+1)+' · '+demos[i].lab;
  button.setAttribute('aria-label',button.title);
  button.onclick=()=>select(i);
  let timer;
  links[i].addEventListener('pointerenter',e=>{
   if(e.pointerType==='mouse')timer=setTimeout(()=>select(i),160);
  });
  links[i].addEventListener('pointerleave',()=>clearTimeout(timer));
  links[i].addEventListener('focus',()=>select(i));
 });
 shareBtn.onclick=()=>share(demos[index]);
 select(0);
 function loadFrames(){
  if(loaded)return;
  loaded=true;
  hero.fetchPriority='high';hero.src=src(index);
  buttons.forEach((button,i)=>{const img=button.querySelector('img');img.fetchPriority='low';img.src=src(i)});
 }
 return {a,loadFrames};
}
const observer=window.IntersectionObserver?new IntersectionObserver(entries=>{for(const hit of entries)if(hit.isIntersecting){hit.target.loadPics();observer.unobserve(hit.target)}},{rootMargin:'160px'}):null;
const cards=base.map((o,i)=>({o,i,key:norm([o.grade===11?'астрономія сиротюк мирошніченко мирошниченко':'фізика бар’яхтар',o.title,chapter(o),o.unit,o.lab,o.second.lab,o.third.lab].join(' '))}));
const courseGrades=window.P3Grades;
const allowed=o=>grade?o.grade===grade:!courseGrades.length||courseGrades.includes(o.grade);
const allButton=document.querySelector('[data-class="0"]');
if(courseGrades.length>1)allButton.innerHTML=(courseGrades[0]===7?'7–9 класи':'10–11 класи')+'<small>'+courseGrades.reduce((n,g)=>n+(window.P3Stats.grades[g]||0),0)+' тем</small>';
const pageSize = 12;
let catalogPage = 1, catalogPageKey = '', catalogPageCount = 1;
function pageSlice(items,key){
 if(key!==catalogPageKey){catalogPage=1;catalogPageKey=key}
 catalogPageCount=Math.max(1,Math.ceil(items.length/pageSize));
 catalogPage=Math.min(catalogPage,catalogPageCount);
 const start=(catalogPage-1)*pageSize,end=Math.min(start+pageSize,items.length);
 $('catalogPagination').hidden=catalogPageCount<2;
 $('catalogPrev').disabled=catalogPage===1;
 $('catalogNext').disabled=catalogPage===catalogPageCount;
 $('catalogPageNumber').textContent='Сторінка '+catalogPage+' із '+catalogPageCount;
 $('catalogPageRange').textContent=(items.length?(start+1)+'–'+end:'0')+' із '+items.length;
 return items.slice(start,end)
}
function changeCatalogPage(delta){
 catalogPage=Math.max(1,Math.min(catalogPageCount,catalogPage+delta));
 filter();
 $('catalog').focus({preventScroll:true});
 $('catalog').scrollIntoView({block:'start'})
}
$('catalogPrev').onclick=()=>changeCatalogPage(-1);
$('catalogNext').onclick=()=>changeCatalogPage(1);
function renderLastLesson(){
 const link=$('lastLessonLink'),o=byId.get(get('p3d.lastLesson',''));
 if(!o){link.hidden=true;return}
 link.href='#'+code(o);
 link.querySelector('strong').textContent=gn(o.grade)+' клас · '+o.title+' · '+o.lab;
 link.hidden=false;
}

let lastMotionGrade = null, gradeMotionAnimations = [];
function updateGradeMotion(value,cards){
 const gradeKey=String(value), panel=document.getElementById('classPanel');
 if(!panel||lastMotionGrade===gradeKey)return;
 const initial=lastMotionGrade===null;lastMotionGrade=gradeKey;
 panel.dataset.activeGrade=gradeKey;
 gradeMotionAnimations.forEach(a=>a.cancel());gradeMotionAnimations=[];
 if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const selected=panel.querySelector('.grades button[aria-pressed="true"]');
 if(selected?.animate)gradeMotionAnimations.push(selected.animate(
  [{transform:'translateY(0) scale(.97)'},{transform:'translateY(-3px) scale(1.025)',offset:.65},{transform:'translateY(-2px) scale(1)'}],
  {duration:270,easing:'cubic-bezier(.22,.7,.3,1)'}));
 cards.forEach((card,i)=>{
  if(card.animate)gradeMotionAnimations.push(card.animate(
   [{opacity:.35,transform:'translateY(10px)'},{offset:.56,opacity:1,transform:'translateY(-5px)'},{offset:.8,transform:'translateY(2px)'},{transform:'translateY(0)'}],
   {duration:475,delay:Math.min(i,7)*34,easing:'cubic-bezier(.2,.7,.3,1)',fill:'backwards'}));
 });
}

function filter(){
 renderLastLesson();
 let parts=norm(q.value.replace(/параграф|урок|(?:10|11|[789])\s*клас/gi,'')).split(' ').filter(Boolean),topic=$('topic').value,ch=$('type').value,sort=$('sort').value;
 if(!window.P3SearchText&&parts.some(t=>!/^[0-9]+$/.test(t)))extendSearch();
 let list=cards.filter(({o,i,key})=>allowed(o)&&(!topic||topic===o.unit)&&(!ch||ch===chapter(o))&&
  parts.every(t=>/^[0-9]+$/.test(t)?o.par===Number(t):(window.P3SearchText?.[i]??key).includes(t)));
 if(sort==='title')list.sort((a,b)=>a.o.title.localeCompare(b.o.title,'uk'))
 if(sort==='topic')list.sort((a,b)=>a.o.unit.localeCompare(b.o.unit,'uk'))
 series=list.map(c=>c.o);
 const visible=pageSlice(list,JSON.stringify([grade,q.value,topic,ch,sort]));
 observer?.disconnect();
 const batch=document.createDocumentFragment();
 const eager=innerWidth<=600?1:innerWidth<=900?2:4;
 visible.forEach((c,i)=>{
  if(!c.a)Object.assign(c,makeTopicCard(c.o));
  const {a,loadFrames}=c;
  if(observer&&i>=eager){a.loadPics=loadFrames;observer.observe(a)}else loadFrames();
  a.style.order=i;batch.append(a);
 });
 $('works').replaceChildren(batch);
 updateGradeMotion(grade===11?'astro':grade===0?'all':grade,visible.map(c=>c.a));
 $('total').textContent=series.length;$('status').textContent='Показано '+$('catalogPageRange').textContent+'. '+$('catalogPageNumber').textContent+'.';$('empty').hidden=!!series.length||searching;
 if(searching&&q.value)$('status').textContent='Пошук у матеріалах уроків…';
 $('actions').hidden=!(q.value||topic||ch||sort!=='default')||!series.length
 $('clear').hidden=!q.value;$('shortcut').hidden=!!q.value;
 $('filterButton').classList.toggle('active',!!(topic||ch||sort!=='default'));$('picks').hidden=!!(q.value||topic||ch)
 $('description').textContent=[topic,ch,sort!=='default'?'Сортування: '+$('sort').selectedOptions[0].textContent:''].filter(Boolean).join(' · ');$('description').hidden=!$('description').textContent
}
function options(id,name,arr){$(id).innerHTML='<option value="">'+name+'</option>'+Array.from(new Set(arr)).map(t=>'<option>'+t+'</option>').join('')}
function switchGrade(n,resetQuery=true){
 grade=n;
 $('welcome').textContent=grade===11?'Теми з астрономії':grade?'Теми з фізики':'Теми з фізики та астрономії';
 $('welcome').nextElementSibling.textContent=grade?(gn(grade)+' клас · '+(window.P3Stats.grades[grade]||0)+' тем · '+(window.P3Stats.demoGrades[grade]||0)+' демонстрацій'):(window.P3Stats.topics+' тем · '+window.P3Stats.demos+' демонстрацій · '+window.P3Stats.tests+' тестів');
 $('heading').textContent='Теми';
 if(resetQuery)q.value='';
 let sub=base.filter(allowed);
 if(!grade&&courseGrades.length>1){$('welcome').textContent=courseGrades[0]===7?'Фізика · 7–9 класи':'Фізика · 10–11 класи';$('welcome').nextElementSibling.textContent=courseGrades.reduce((n,g)=>n+(window.P3Stats.grades[g]||0),0)+' тем · '+courseGrades.reduce((n,g)=>n+(window.P3Stats.demoGrades[g]||0),0)+' демонстрацій'}
 options('topic','Усі теми',sub.map(o=>o.unit));options('type','Усі розділи',sub.map(chapter))
 all('[data-class]').forEach(b=>b.setAttribute('aria-pressed',n===+b.dataset.class))
 let picks=({10:['g10-p07-c','g10-p17','g10-p21','g10-p25','g10-p30','g10-p33','g10-p35-c','g10-p44'],111:['g11f-p04','g11f-p12','g11f-p18','g11f-p26','g11f-p30','g11f-p34','g11f-p40'],11:['g11-p25-c','g11-p23-c','g11-p12-c','g11-p28-c','g11-p29-b','g11-p11-b','g11-p12','g11-p16','g11-p24-b','g11-p26-b','g11-p21-b'],7:['g7-p25-c','g7-p14-c','g7-p26-c','g7-p29-c','g7-p22','g7-p25','g7-p26','g7-p21-b','g7-p14-b','g7-p36-b'],8:['g8-p08-c','g8-p11-c','g8-p21-c','g8-p34-c','g8-p08-b','g8-p27-b','g8-p32-b'],9:['g9-p17-c','g9-p26-c','g9-p16-c','g9-p18-c','g9-p26-b','g9-p25','g9-p18-b','g9-p10-b'],0:['g7-p25-c','g8-p08-c','g9-p17-c','g10-p07-c','g11f-p30','g11-p25-c','g9-p26-b','g11-p29-b','g7-p22','g9-p18-b','g11-p12','g8-p30']})[grade]
 $('picks').scrollLeft=0; $('picks').innerHTML='<strong>Швидкий вибір</strong>'+picks.map(id=>byId.has(id)&&allowed(byId.get(id))?'<a href="#'+id+'">'+(id==='g11-p25-c'?'Еволюція зір':byId.get(id).lab)+'</a>':'').join('')
 filter()
}
function reset(){$('sort').value='default';switchGrade(grade)}
all('[data-class]').forEach(b=>b.onclick=()=>{const n=+b.dataset.class;
if(!n&&courseGrades.length===1){location.href='lessons-7-9.html?all=1#catalog';return}
if(n&&courseGrades.length&&!courseGrades.includes(n)){location.href=window.pageFor(tag(n))+'#'+tag(n);return}
switchGrade(n);history.replaceState(null,'',location.pathname+(!courseGrades.length?'?all=1':'')+'#'+(grade?tag(grade):'catalog'))})
q.oninput=()=>{let m=q.value.match(/(10|11|[789])\s*клас/i);if(m){let n=+m[1];if(n===11&&!/астро|сиротюк/i.test(q.value)&&(grade!==11||/фізик/i.test(q.value)))n=111;if(grade!==n){if(courseGrades.length&&!courseGrades.includes(n)){location.href=pageFor(tag(n))+'?q='+encodeURIComponent(q.value)+'#'+tag(n);return}switchGrade(n,false)}}filter()}
$('clear').onclick=()=>{q.value='';q.focus();filter()};$('reset').onclick=$('emptyAction').onclick=reset;
$('filterButton').onclick=()=>{let b=$('filterButton');b.setAttribute('aria-expanded',b.getAttribute('aria-expanded')!=='true')};
for(let id of ['sort','topic','type'])$(id).onchange=filter;
function layout(v){root.dataset.view=v;all('[data-viewmode]').forEach(b=>b.setAttribute('aria-pressed',v===b.dataset.viewmode))}
all('[data-viewmode]').forEach(b=>b.onclick=()=>{layout(b.dataset.viewmode);save('physicsLayout',root.dataset.view)});
layout(get('physicsLayout','cards'));
$('toTop').onclick=()=>scrollTo(0,0);
function notify(s){$('notice').textContent=s;$('notice').hidden=false;clearTimeout(toastID);toastID=setTimeout(()=>$('notice').hidden=true,2500)}
async function share(o){
 if(typeof P3DQR==='undefined'){
  try{await load('lessons-data/assets/qr.js')}catch{notify('Не вдалося завантажити QR-код');return}
 }
 shareItem=o;$('shareStatus').hidden=true;$('shareName').textContent=gn(o.grade)+' клас · § '+o.par+' · '+o.lab;$('shareUrl').value=url(o);
 const qr=new P3DQR.QRCode(-1,P3DQR.level.M);qr.addData(url(o));qr.make();
 let n=qr.getModuleCount(),canvas=$('qrCanvas'),d=(n+8)*8;
 canvas.width=canvas.height=d;let c=canvas.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,d,d);c.fillStyle='#000';for(let j=0;j<n;j++)for(let k=0;k<n;k++)if(qr.isDark(j,k))c.fillRect(32+8*k,32+8*j,8,8);
 if(!$('shareDialog').open)$('shareDialog').showModal()
}
async function copy(o){try{await navigator.clipboard.writeText(url(o));if($('shareDialog').open){$('shareStatus').hidden=false;$('shareStatus').textContent='Посилання скопійовано'}else notify('Посилання скопійовано')}catch{share(o);$('shareUrl').select();$('shareStatus').hidden=false;$('shareStatus').textContent='Скопіюйте виділене посилання'}}
$('closeShare').onclick=()=>$('shareDialog').close();$('copyShare').onclick=()=>copy(shareItem);
$('downloadQR').onclick=()=>{let a=document.createElement('a');a.href=$('qrCanvas').toDataURL('image/png');a.download=(shareItem.grade===11?'Astronomiia_':'Fizyka_')+code(shareItem)+'.png';a.click()};
$('shareUrl').onclick=()=>$('shareUrl').select();
document.querySelector('.shareNote').textContent=(location.protocol==='file:'||['localhost','127.0.0.1'].includes(location.hostname))?'Локальний перегляд. QR-код посилається на опубліковану демонстрацію на сайті Фізика 3D.':'Відскануйте код, щоб відкрити цю демонстрацію.';

// Navigation stays native (including back/forward, bookmarks and local files).
if('scrollRestoration' in history)history.scrollRestoration='manual';
const current=()=>p3NormalizeLessonRoute(location.hash).replace(/-quiz$/,'');
const group=id=>fromTag(id.match(/^g(11f?|10|[789])(?:$|-)/)?.[1]||(courseGrades.length===1?courseGrades[0]:0));
let initialDemo="",started=false,engine=null,opening=false,waitTimer;
function startCatalog(id){
 if(started)return;
 started=true;
 const term=new URLSearchParams(location.search).get('q');
 if(term)q.value=term;
 switchGrade(group(id),!term);
 if(term)q.oninput();
}
function restore(id){
 if(!started)startCatalog(id==='catalog'&&initialDemo?initialDemo:id);
 else if(/^g(?:11f?|10|[789])$/.test(id)&&grade!==group(id))switchGrade(group(id));
 else renderLastLesson();
}
function done(){
 clearTimeout(waitTimer);
 root.classList.remove('opening-lesson');
 $('notice').hidden=true;
}
function route(){
 if(window.movePage())return;
 const id=current();
 if(window.P3DisabledRoutes?.includes(id)||window.P3CustomRoutes?.[id]&&!location.hash.endsWith('-quiz'))return;
 if(engine){engine();return}
 if(!byId.has(id)){
  done();restore(id);
  document.title='Теми з фізики та астрономії · 7–11 класи · Фізика 3D';
  return;
 }
 clearTimeout(waitTimer);
 waitTimer=setTimeout(()=>{if(!engine&&byId.has(current()))notify('Завантажуємо дослід…')},200);
 if(!started)initialDemo=id;
 openEngine();
}
function openEngine(){
 if(opening)return;
 opening=true;
 const files=[...(section==='sky'?[]:['spatial.js?v=fast1']),'scope.js?v=coil5','lessons-player-v3.js?v=coil5'];
 // Fetch in parallel, execute in dependency order.
 files.push('lessons-data/assets/quiz.js?v=coil5');
 Promise.all(files.map(src=>load(src,true))).then(()=>{
  if(!engine)throw Error('Missing player');
 }).catch(e=>{
  done();opening=false;console.error(e);
  if(!engine&&byId.has(current())){startCatalog(current());location.hash='catalog'}
  notify('Не вдалося завантажити всі матеріали. Оновіть сторінку.');
 });
}
window.P3Catalog={
 gn,tag,code,save,chapter,restore,
 prepare(id,n){if(started&&!series.some(o=>code(o)===id))switchGrade(n)},
 connect(handler){engine=handler;if(byId.has(current())){done();route()}}
};
document.addEventListener('keydown',e=>{
 if($('overview').hidden||$('shareDialog').open)return;
 if((e.metaKey||e.ctrlKey)&&e.code==='KeyK'){e.preventDefault();q.focus()}
 if(e.key==='Escape')reset()
});
window.addEventListener('hashchange',route);
route();
// Wait until the cards are interactive before preparing the player. Keep slow links on demand.
const connection=navigator.connection;
if(location.protocol.startsWith('http')&&!connection?.saveData&&!/2g/.test(connection?.effectiveType||'')){
 function warm(){
  if(opening||document.hidden||q.value||$('shareDialog').open)return;
  openEngine();
 }
 let timer;
 function intent(e){
  if(opening||!e.target.closest('a'))return;
  clearTimeout(timer);timer=setTimeout(openEngine,120);
 }
 $('works').addEventListener('focusin',intent);
 $('works').addEventListener('pointerover',intent);
 for(const event of ['focusout','pointerout'])$('works').addEventListener(event,()=>clearTimeout(timer));

 q.addEventListener('focus',()=>{
  if(!window.P3SearchText&&!searching){
   const l=document.createElement('link');l.rel='prefetch';l.as='script';l.href='lessons-search.js?v=astro33';document.head.append(l);
  }
 },{once:true});
 if(false){
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
   if('requestIdleCallback' in window)requestIdleCallback(warm,{timeout:1400});
   else setTimeout(warm,150);
  }));
 }
}
})();
