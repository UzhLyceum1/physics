
(()=>{
'use strict';
const $=id=>document.getElementById(id);
const rows=window.P3TopicRows.filter(row=>row[0]===11);
const tests={},byId=new Map(),q=$('query');
let toastID,shareItem,series=[];
const astroSections=[[1,'Вступ до астрономії'],[8,'Небесна сфера'],[11,'Методи досліджень'],[18,'Сонячна система'],[21,'Сонце'],[26,'Зорі та їх еволюція'],[27,'Молочний Шлях'],[29,'Будова і еволюція Всесвіту'],[30,'Життя у Всесвіті'],[32,'Додаткові теми: зорі й галактики'],[33,'Космонавтика й небесна механіка']];
const all=q=>Array.from(document.querySelectorAll(q)),root=document.documentElement,
gn=n=>n,tag=n=>'g'+n,
code=o=>tag(o.grade)+'-p'+String(o.par).padStart(2,'0')+(o.thirdDemo?'-c':o.altDemo?'-b':''),
url=o=>new URL('#'+code(o),o.grade===11?'https://uzhlyceum1.github.io/physics/astronomy.html':/^https?:$/.test(location.protocol)&&!['localhost','127.0.0.1'].includes(location.hostname)?new URL('lessons.html',location.href):'https://uzhlyceum1.github.io/physics/lessons.html').href,
norm=s=>s.toLocaleLowerCase('uk').replace(/[’'ʼ]/g,'').replace(/[^\p{L}\d]+/gu,' ').trim(),
icon=s=>'<svg class="icon i-'+s+'" aria-hidden="true" viewBox="0 0 24 24"><use href="#i-'+s+'"></use></svg>',
get=(key,d)=>{try{return localStorage.getItem(key)??d}catch{return d}},save=(k,v)=>{try{localStorage.setItem(k,v)}catch{}},
chapters={11:astroSections},
chapter=o=>(chapters[o.grade]?.find(c=>o.par<=c[0])?.[1]||o.unit),
tone=o=>['sky','peach','lemon','lilac','mint'][base.indexOf(o.main||o)%5];
const base=rows.map(([grade,par,title,unit,senior,topics])=>{
const o={grade,par,title,unit,senior,lab:topics[0]};
o.second={...o,lab:topics[1],altDemo:true,main:o};
o.third={...o,lab:topics[2],altDemo:true,thirdDemo:true,main:o};
for(const d of[o,o.second,o.third])if(!window.P3DisabledRoutes?.includes(code(d)))byId.set(code(d),d);
if(window.P3QuizIds.includes(code(o)))tests[code(o)]={title,topics};
return o;
});
$('p3StaticTestMeta').textContent=JSON.stringify(tests);
function makeTopicCard(o){
const a=document.createElement('article'),demos=[o,o.second,o.third].filter(d=>d&&!window.P3DisabledRoutes?.includes(code(d)));
a.dataset.light='yes';a.className='card '+tone(o)+' spaceCard';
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
let index=-1,loaded=false;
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
return{a,loadFrames};
}
const observer=window.IntersectionObserver?new IntersectionObserver(entries=>{for(const hit of entries)if(hit.isIntersecting){hit.target.loadPics();observer.unobserve(hit.target)}},{rootMargin:'160px'}):null;
const cards=base.map((o,i)=>({o,i,key:norm(['астрономія сиротюк мирошніченко мирошниченко',o.title,chapter(o),o.unit,o.lab,o.second.lab,o.third.lab].join(' '))}));
const pageSize=12;
let catalogPage=1,catalogPageKey='',catalogPageCount=1;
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
let appeared=false;
function animateCards(cards){
if(appeared)return;
appeared=true;
if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
cards.forEach((card,i)=>{
if(card.animate)card.animate(
[{opacity:.35,transform:'translateY(10px)'},{offset:.56,opacity:1,transform:'translateY(-5px)'},{offset:.8,transform:'translateY(2px)'},{transform:'translateY(0)'}],
{duration:475,delay:Math.min(i,7)*34,easing:'cubic-bezier(.2,.7,.3,1)',fill:'backwards'});
});
}
function filter(){
let parts=norm(q.value.replace(/параграф|урок|(?:10|11|[789])\s*клас/gi,'')).split(' ').filter(Boolean),topic=$('topic').value,ch=$('type').value,sort=$('sort').value;
let list=cards.filter(({o,i,key})=>(!topic||topic===o.unit)&&(!ch||ch===chapter(o))&&
parts.every(t=>/^[0-9]+$/.test(t)?o.par===Number(t):(key.includes(t)||(window.P3AstroSearchText?.[i]||"").includes(t))));
if(sort==='title')list.sort((a,b)=>a.o.title.localeCompare(b.o.title,'uk'))
if(sort==='topic')list.sort((a,b)=>a.o.unit.localeCompare(b.o.unit,'uk'))
series=list.map(c=>c.o);
const visible=pageSlice(list,JSON.stringify([q.value,topic,ch,sort]));
observer?.disconnect();
const batch=document.createDocumentFragment();
const eager=innerWidth<=600?1:innerWidth<=900?2:4;
visible.forEach((c,i)=>{
if(!c.a)Object.assign(c,makeTopicCard(c.o));
const{a,loadFrames}=c;
if(observer&&i>=eager){a.loadPics=loadFrames;observer.observe(a)}else loadFrames();
a.style.order=i;batch.append(a);
});
$('works').replaceChildren(batch);
animateCards(visible.map(c=>c.a));
$('total').textContent=series.length;$('status').textContent='Показано '+$('catalogPageRange').textContent+'. '+$('catalogPageNumber').textContent+'.';$('empty').hidden=!!series.length;
$('actions').hidden=!(q.value||topic||ch||sort!=='default')||!series.length
$('clear').hidden=!q.value;$('shortcut').hidden=!!q.value;
$('filterButton').classList.toggle('active',!!(topic||ch||sort!=='default'));$('picks').hidden=!!(q.value||topic||ch)
$('description').textContent=[topic,ch,sort!=='default'?'Сортування: '+$('sort').selectedOptions[0].textContent:''].filter(Boolean).join(' · ');$('description').hidden=!$('description').textContent
}
function options(id,name,arr){$(id).innerHTML='<option value="">'+name+'</option>'+Array.from(new Set(arr)).map(t=>'<option>'+t+'</option>').join('')}
function setupFilters(resetQuery=true){
$('welcome').textContent='Теми з астрономії';
$('welcome').nextElementSibling.textContent='11 клас · '+(window.P3Stats.grades[11]||0)+' тем · '+(window.P3Stats.demoGrades[11]||0)+' демонстрацій';
$('heading').textContent='Теми';
if(resetQuery)q.value='';
let sub=base;
options('topic','Усі теми',sub.map(o=>o.unit));options('type','Усі розділи',sub.map(chapter))
let picks=['g11-p33','g11-p31','g11-p32','g11-p25-c','g11-p23-c','g11-p12-c','g11-p28-c','g11-p29-b','g11-p11-b','g11-p12','g11-p16','g11-p24-b','g11-p26-b','g11-p21-b'];
$('picks').scrollLeft=0;$('picks').innerHTML='<strong>Швидкий вибір</strong>'+picks.map(id=>byId.has(id)?'<a href="#'+id+'">'+(id==='g11-p25-c'?'Еволюція зір':byId.get(id).lab)+'</a>':'').join('')
filter()
}
function reset(){$('sort').value='default';setupFilters()}
q.oninput=filter;
$('clear').onclick=()=>{q.value='';q.focus();filter()};$('reset').onclick=$('emptyAction').onclick=reset;
$('filterButton').onclick=()=>{let b=$('filterButton');b.setAttribute('aria-expanded',b.getAttribute('aria-expanded')!=='true')};
for(let id of['sort','topic','type'])$(id).onchange=filter;
function layout(v){root.dataset.view=v;all('[data-viewmode]').forEach(b=>b.setAttribute('aria-pressed',v===b.dataset.viewmode))}
all('[data-viewmode]').forEach(b=>b.onclick=()=>{layout(b.dataset.viewmode);save('physicsLayout',root.dataset.view)});
layout(get('physicsLayout','cards'));
$('toTop').onclick=()=>scrollTo(0,0);
function notify(s){$('notice').textContent=s;$('notice').hidden=false;clearTimeout(toastID);toastID=setTimeout(()=>$('notice').hidden=true,2500)}
async function share(o){
shareItem=o;$('shareStatus').hidden=true;$('shareName').textContent=gn(o.grade)+' клас · § '+o.par+' · '+o.lab;$('shareUrl').value=url(o);
const qr=new P3DQR.QRCode(-1,P3DQR.level.M);qr.addData(url(o));qr.make();
let n=qr.getModuleCount(),canvas=$('qrCanvas'),d=(n+8)*8;
canvas.width=canvas.height=d;let c=canvas.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,d,d);c.fillStyle='#000';for(let j=0;j<n;j++)for(let k=0;k<n;k++)if(qr.isDark(j,k))c.fillRect(32+8*k,32+8*j,8,8);
if(!$('shareDialog').open)$('shareDialog').showModal()
}
async function copy(o){try{await navigator.clipboard.writeText(url(o));if($('shareDialog').open){$('shareStatus').hidden=false;$('shareStatus').textContent='Посилання скопійовано'}else notify('Посилання скопійовано')}catch{share(o);$('shareUrl').select();$('shareStatus').hidden=false;$('shareStatus').textContent='Скопіюйте виділене посилання'}}
$('closeShare').onclick=()=>$('shareDialog').close();$('copyShare').onclick=()=>copy(shareItem);
$('downloadQR').onclick=()=>{let a=document.createElement('a');a.href=$('qrCanvas').toDataURL('image/png');a.download='Astronomiia_'+code(shareItem)+'.png';a.click()};
$('shareUrl').onclick=()=>$('shareUrl').select();
document.querySelector('.shareNote').textContent=(location.protocol==='file:'||['localhost','127.0.0.1'].includes(location.hostname))?'Локальний перегляд. QR-код посилається на опубліковану демонстрацію на сайті Фізика 3D.':'Відскануйте код, щоб відкрити цю демонстрацію.';
if('scrollRestoration'in history)history.scrollRestoration='manual';
const current=()=>p3NormalizeLessonRoute(location.hash).replace(/-quiz$/,'');
let started=false,engine=null,waitTimer;
function startCatalog(){
if(started)return;
started=true;
const term=new URLSearchParams(location.search).get('q');
if(term)q.value=term;
setupFilters(!term);
if(term)q.oninput();
}
function restore(id){
if(!started)startCatalog();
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
if(/^g11-p33(?:-[bc])?$/.test(id)){done();return;}
if(engine){engine();return}
if(!byId.has(id)){
done();restore(id);
document.title='Астрономія · 11 клас · Фізика 3D';
return;
}
clearTimeout(waitTimer);
waitTimer=setTimeout(()=>{if(!engine&&byId.has(current()))notify('Завантажуємо дослід…')},200);
if(!window.P3AstroLoading){
 window.P3AstroLoading=true;
 const load=src=>new Promise((ok,fail)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=fail;document.head.append(s)});
 load('lessons-data/players/astronomy.js').then(()=>load('lessons-data/assets/astro-inflate.js')).then(()=>load('lessons-data/assets/astro-quiz.js')).catch(e=>{window.P3AstroLoading=false;console.error(e);done();notify('Не вдалося завантажити дослід. Оновіть сторінку.');});
}

}
window.P3Catalog={
gn,tag,code,save,chapter,restore,
prepare(id){if(started&&!series.some(o=>code(o)===id))setupFilters()},
connect(handler){engine=handler;if(byId.has(current())){done();route()}}
};
document.addEventListener('keydown',e=>{
if($('overview').hidden||$('shareDialog').open)return;
if((e.metaKey||e.ctrlKey)&&e.code==='KeyK'){e.preventDefault();q.focus()}
if(e.key==='Escape')reset()
});
window.addEventListener('hashchange',route);
route();
})();
