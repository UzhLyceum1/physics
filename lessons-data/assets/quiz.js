
/* Physics 3D: one static illustrated test for each lesson; no live experiment controls. */
(()=>{
'use strict';
const $=id=>document.getElementById(id),workshop=$('workshop'),workspace=workshop.querySelector('.vizrow');
const bank=window.P3Tests=Object.create(null);
const letters=['А','Б','В','Г'];
const pilotKey='g9-p25',pilotQuestions=[{"level":0,"topic":0,"prompt":"Промінь світла переходить із повітря у воду під ненульовим кутом падіння. Як змінюється його напрям?","options":["Відхиляється від нормалі","Наближається до нормалі","Не змінює напряму","Поширюється вздовж межі середовищ"],"correct":1,"explanation":"Вода має більший показник заломлення, ніж повітря. Тому кут заломлення менший від кута падіння: промінь наближається до нормалі."},{"level":0,"topic":2,"prompt":"На дні посудини з водою лежить монета. Спостерігаємо її зверху. Де здається розташованою монета?","options":["На справжній глибині","Глибше, ніж насправді","Ближче до поверхні води, ніж насправді","На поверхні води незалежно від глибини"],"correct":2,"explanation":"Світло від монети заломлюється на межі води й повітря. Око сприймає уявне зображення монети вище від її справжнього положення."},{"level":1,"topic":1,"prompt":"Завдяки якому явищу світло може поширюватися вздовж оптичного волокна, не виходячи крізь його бічну поверхню?","options":["Розсіювання світла","Дисперсія світла","Поглинання світла оболонкою","Повне внутрішнє відбивання"],"correct":3,"explanation":"Коли світло йде від середовища з більшим показником заломлення до середовища з меншим і кут падіння перевищує граничний, світло повністю відбивається всередину."},{"level":1,"topic":2,"prompt":"Монета під водою здається ближчою до поверхні. Чому око бачить її уявне зображення, а не справжнє положення?","options":["Око сприймає заломлені промені як такі, що поширювалися прямолінійно","Вода збільшує справжній розмір монети","Світло відбивається лише від дна посудини","Глибина води фізично зменшується під дією світла"],"correct":0,"explanation":"Виходячи з води в повітря, промені відхиляються від нормалі. Якщо продовжити їх назад по прямих, вони перетнуться вище від монети — там і сприймається уявне зображення."},{"level":2,"topic":0,"prompt":"Світло переходить із повітря (n₁ = 1,00) у скло (n₂ = 1,50). Якщо sin α = 0,60 (α — кут падіння), чому дорівнює sin β (β — кут заломлення)?","options":["0,90","0,60","0,40","0,25"],"correct":2,"explanation":"За законом заломлення n₁ sin α = n₂ sin β. Отже, sin β = 0,60 : 1,50 = 0,40."},{"level":2,"topic":1,"prompt":"Промінь усередині скла падає на межу під кутом 50° до нормалі. Граничні кути: скло — повітря 42°, скло — вода 63°. Де відбудеться повне внутрішнє відбивання?","options":["На обох межах","Лише на межі скла з повітрям","Лише на межі скла з водою","На жодній із меж"],"correct":1,"explanation":"50° > 42°, тому на межі скла з повітрям є повне внутрішнє відбивання. 50° < 63°, тому на межі скла з водою частина світла заломлюється."}];
const pilotLevels=['Початковий','Середній','Високий'];
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const states=new Map();
const test=document.createElement('section');test.id='pilotTest';test.className='p3q';test.hidden=true;test.setAttribute('aria-labelledby','pilotTitle');workspace.after(test);
const continuation=document.createElement('section');continuation.id='pilotContinue';continuation.className='box p3q';continuation.hidden=true;workspace.after(continuation);
let activeKey=null,lesson=null,state=null,returnKey=null;
const urls=new Map();
const bankMeta=JSON.parse($('p3StaticTestMeta').textContent);
function getRoute(){
 let raw=window.p3NormalizeLessonRoute(location.hash);
 const inTest=raw.endsWith('-quiz'),demoKey=inTest?raw.slice(0,-5):raw,key=demoKey.replace(/-[bc]$/,'');
 return {key,demoKey,inTest:inTest&&Object.hasOwnProperty.call(bankMeta,key),demo:demoKey.endsWith('-c')?2:demoKey.endsWith('-b')?1:0,valid:Object.hasOwnProperty.call(bankMeta,key)};
}
function unpack(k){
 const bytes=Uint8Array.from(atob(bank[k]),c=>c.charCodeAt(0));
 const data=JSON.parse(window.P3TestInflate(bytes,{to:'string'}));

 return data;
}
function release(){
 for(const url of urls.values())URL.revokeObjectURL(url);
 urls.clear();test.innerHTML='';lesson=null;state=null;activeKey=null;
}
const defs='<defs><linearGradient id="water" x2="0" y2="1"><stop stop-color="#bdf3fa"/><stop offset="1" stop-color="#6fc6e6"/></linearGradient><radialGradient id="ball" cx=".3" cy=".25" r=".8"><stop stop-color="#fff0a7"/><stop offset=".5" stop-color="#ffbb4f"/><stop offset="1" stop-color="#ea731a"/></radialGradient><linearGradient id="block" x2="0" y2="1"><stop stop-color="#667df5"/><stop offset="1" stop-color="#304ac1"/></linearGradient></defs>';
function imgURL(i){
 if(urls.has(i))return urls.get(i);
 const f=lesson.frames[i],bg=f.dark?'#08152e':'#f4f8ff';
 // The SVG is an immutable, pre-rendered image of the model, not the model itself.
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 314" width="640" height="314">'+defs+'<rect width="640" height="314" fill="'+bg+'"/><g font-family="Arial, sans-serif">'+f.svg+'</g></svg>';
 const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml;charset=utf-8'}));urls.set(i,url);return url;
}
const progressLabel=p=>p===0?'Початковий стан':p===1?'Кінцевий стан':'Проміжний стан · '+Math.round(p*100)+'%';
function figures(q){
 if(q.mode==='pilot')return '<figure class="test-figure">'+q.image+'</figure>';
 const multiple=q.figures.length>1;
 const showTime=multiple&&lesson.frames[q.figures[0]].progress!==lesson.frames[q.figures[1]].progress;
 return '<div class="test-figures '+(multiple?'test-pair':'')+'">'+q.figures.map((n,i)=>{
  const f=lesson.frames[n],tag=multiple?letters[i]:'',setting=f.settings.map(([k,v])=>esc(k)+': <b>'+esc(v)+'</b>').join(' · '),caption=tag||showTime?'<div class="test-frame-header">'+(tag?'<span class="test-frame-letter">'+tag+'</span>':'')+(showTime?'<span>'+esc(progressLabel(f.progress))+'</span>':'')+'</div>':'';
  const metric=q.metric&&f.metrics[q.metric]!==undefined?'<div class="test-metric"><span>'+esc(q.metric)+'</span><strong>'+esc(f.metrics[q.metric])+'</strong></div>':'';
  const alt=f.topic+(tag?' · рисунок '+tag:'')+'. '+f.settings.map(([k,v])=>k+': '+v).join('; ')+(q.metric&&f.metrics[q.metric]!==undefined?'. '+q.metric+': '+f.metrics[q.metric]:'');
  return '<figure class="test-frame">'+caption+'<img class="test-static-img" src="'+esc(imgURL(n))+'" alt="'+esc(alt)+'" width="640" height="314" loading="eager" decoding="async"><figcaption>'+setting+metric+'</figcaption></figure>';
 }).join('')+'</div>';
}
function quizMath(){for(const e of test.querySelectorAll('.test-option>span:last-child')){const m=e.textContent.trim().match(/^([−-]?\d+(?:[.,]\d+)?)\s*\/\s*(\d+(?:[.,]\d+)?)(\s*[✓✗])?$/);if(m){e.innerHTML='<span class="p3m-frac" role="math" aria-label="'+esc(m[1]+' поділити на '+m[2])+'"><span class="p3m-num">'+esc(m[1])+'</span><span class="p3m-den">'+esc(m[2])+'</span></span>'+esc(m[3]||'');}}window.P3Math?.scan(test);}
function renderRefraction(){
 const qs=lesson.questions,total=qs.length,i=Math.max(0,Math.min(total-1,state.index??0)),q=qs[i],submitted=state.submitted,answers=state.answers;
 state.index=i;
 const back='#'+esc(returnKey||activeKey);
 const top='<div class="rqt-top"><p class="rqt-title" id="pilotTitle" tabindex="-1">Перевір себе<small>'+esc(activeKey.match(/^g(\d+)/)[1]+' клас · '+lesson.title)+'</small></p><a class="rqt-close" href="'+back+'">← До уроку</a></div>';
 const count=answers.filter(a=>a!==null).length;
 const progress='<div class="rqt-progress" aria-label="Виконано '+count+' з '+total+' запитань">'+qs.map((item,j)=>'<span class="'+(submitted?(answers[j]===item.correct?'right':'wrong'):j===i?'current':answers[j]!==null?'done':'')+'"></span>').join('')+'</div>';
 if(submitted&&state.screen==='result'){
  const score=answers.filter((a,j)=>a===qs[j].correct).length;
  const breakdown=pilotLevels.map((l,k)=>{const n=qs.filter((q,j)=>q.level===k&&answers[j]===q.correct).length;return '<div><span>'+esc(l)+' рівень</span><strong>'+n+' / 2</strong></div>'}).join('');
  test.innerHTML=top+progress+'<section class="box rqt-result" aria-labelledby="pilotResult"><h2 id="pilotResult" tabindex="-1">Результат самоперевірки</h2><div class="rqt-score">'+score+' / '+total+'</div><p>'+(score===6?'Чудово! Ти правильно відповів на всі запитання.':score>=4?'Добрий результат. Переглянь пояснення й уточни те, що було складним.':'Переглянь пояснення, повернися до дослідів і спробуй знову.')+'</p><div class="rqt-breakdown">'+breakdown+'</div><div class="rqt-result-actions"><button type="button" id="pilotReview" class="p3q-btn p3q-primary">Переглянути відповіді</button><button type="button" id="pilotReset" class="p3q-btn">Пройти ще раз</button></div></section>';
  return;
 }
 const opts=q.options.map((o,j)=>'<label class="test-option '+(submitted?(j===q.correct?'correct':answers[i]===j?'wrong':''):'')+'"><input type="radio" name="pilotQ'+i+'" data-test-question="'+i+'" value="'+j+'" '+(answers[i]===j?'checked':'')+' '+(submitted?'disabled':'')+'><span class="test-letter">'+letters[j]+'.</span><span>'+esc(o)+(submitted&&j===q.correct?' ✓':submitted&&answers[i]===j?' ✗':'')+'</span></label>').join('');
 const explanation=submitted?'<div class="test-explanation" role="status"><strong>'+(answers[i]===q.correct?'Правильно!':'Неправильно.')+'</strong>'+esc(q.explanation)+'</div>':'';
 const next=i<total-1?'<button type="button" class="p3q-btn p3q-primary" id="pilotNext">Далі →</button>':submitted?'<button type="button" class="p3q-btn p3q-primary" id="pilotSummary">Результат</button>':'<button type="button" class="p3q-btn p3q-primary" id="pilotCheck">Завершити тест</button>';
 test.innerHTML=top+progress+'<article class="box test-card rqt-card" data-test-card="'+i+'" aria-labelledby="pilotQuestion'+i+'"><div class="rqt-meta"><span class="rqt-level" data-level="'+q.level+'">'+esc(pilotLevels[q.level])+' рівень</span><span>Запитання '+(i+1)+' із '+total+'</span></div><h2 id="pilotQuestion'+i+'" tabindex="-1">'+esc(q.prompt)+'</h2><div class="rqt-topic">Дослід: '+esc(lesson.topics[q.topic])+'</div><div class="test-options" role="radiogroup" aria-labelledby="pilotQuestion'+i+'">'+opts+'</div>'+explanation+'</article><p class="rqt-message test-message" role="status" id="pilotMessage"></p><div class="rqt-footer"><button class="p3q-btn" type="button" id="pilotPrev" '+(i===0?'disabled':'')+'>← Назад</button><span id="pilotProgressLabel">'+count+' із '+total+' відповідей</span>'+next+'</div>';
}

function render(){
 if(!lesson||!state)return;
 if(true){renderRefraction();quizMath();return;}
 const total=lesson.questions.length,answers=state.answers,submitted=state.submitted;
 const i=Math.max(0,Math.min(total-1,state.index??0));state.index=i;
 const question=lesson.questions[i],count=answers.filter(x=>x!==null).length,score=answers.filter((x,j)=>x===lesson.questions[j].correct).length;
 const explanation=submitted?'<div class="test-explanation"><strong>'+(answers[i]===question.correct?'Правильно!':'Неправильно.')+'</strong>'+esc(question.explanation)+'</div>':'';
 const opts=question.options.map((o,j)=>'<label class="test-option '+(submitted?(j===question.correct?'correct':answers[i]===j?'wrong':''):'')+'"><input type="radio" name="pilotQ'+i+'" data-test-question="'+i+'" value="'+j+'" '+(answers[i]===j?'checked':'')+' '+(submitted?'disabled':'')+'><span class="test-letter">'+letters[j]+'.</span><span>'+esc(o)+(submitted&&j===question.correct?' ✓':submitted&&answers[i]===j?' ✗':'')+'</span></label>').join('');
 const progress='<div class="test-progress"><span id="pilotProgressLabel">'+count+' із '+total+' відповідей</span><progress id="pilotProgress" max="'+total+'" value="'+count+'" aria-label="Виконано запитань"></progress></div>';
 const result=submitted?'<div class="test-review-result"><div class="test-result" role="status" tabindex="-1" id="pilotResult">Результат: '+score+' із '+total+'</div><p class="p3q-small">Переглянь пояснення, гортаючи завдання.</p><button type="button" class="p3q-btn" id="pilotReset">Спробувати ще раз</button></div>':'';
 const next=i<total-1?'<button type="button" class="p3q-btn p3q-primary" id="pilotNext">Далі →</button>':submitted?'<button type="button" class="p3q-btn" id="pilotNext" disabled>Далі →</button>':'<button type="button" class="p3q-btn p3q-primary" id="pilotCheck">Перевірити відповіді</button>';
 test.innerHTML='<div class="box test-intro"><div><h2 id="pilotTitle" tabindex="-1">Перевір себе</h2><p class="p3q-small">6 запитань · одна правильна відповідь у кожному</p></div>'+progress+result+'</div><div class="test-grid"><article class="box test-card" data-test-card="'+i+'" aria-labelledby="pilotQuestion'+i+'"><div class="test-meta"><span class="test-counter">Завдання '+(i+1)+' із '+total+'</span><span>'+esc(question.label||lesson.topics[question.topic])+'</span></div><h3 class="test-question" id="pilotQuestion'+i+'" tabindex="-1">'+esc(question.prompt)+'</h3>'+figures(question)+'<div class="test-options" role="radiogroup" aria-labelledby="pilotQuestion'+i+'">'+opts+'</div>'+explanation+'</article></div><div class="box test-footer" id="pilotTestFooter"><div class="test-message" role="status" id="pilotMessage"></div><div class="test-actions test-pager"><button type="button" class="p3q-btn" id="pilotPrev" '+(i===0?'disabled':'')+'>← Назад</button><span class="test-page-indicator" aria-label="Номер завдання">'+(i+1)+' / '+total+'</span>'+next+'</div><a class="test-back" href="#'+esc(returnKey||activeKey)+'">← До демонстрації</a></div>';
}
function showQuestion(i,focus=true){
 state.index=Math.max(0,Math.min(lesson.questions.length-1,i));render();
 if(focus){const heading=$('pilotQuestion'+state.index);heading?.focus({preventScroll:true});test.querySelector('.test-card')?.scrollIntoView({block:'start',behavior:'instant'});}
}
function requireAnswer(i){
 if(state.answers[i]!==null)return true;
 if(i!==state.index)showQuestion(i,false);
 $('pilotMessage').textContent='Вибери одну відповідь, щоб продовжити.';
 const card=test.querySelector('[data-test-card="'+i+'"]');card?.classList.add('unanswered');
 card?.querySelector('input')?.focus({preventScroll:true});card?.scrollIntoView({block:'nearest'});return false;
}
function addTab(r){
 const nav=$('variants'),actions=$('lessonWorkActions');actions.querySelector('.pilot-navlink')?.remove();
 const a=document.createElement('a');a.className='pilot-navlink p3WorkButton p3WorkPrimary';a.href='#'+r.key+'-quiz';a.innerHTML='<span aria-hidden="true">✓</span>Перевір себе';
 if(r.inTest){nav.querySelectorAll('[aria-current]').forEach(x=>x.removeAttribute('aria-current'));a.setAttribute('aria-current','page');}
 actions.insertBefore(a,$('prev'));
}
const files=new Map();
function getScript(src){
 if(!files.has(src))files.set(src,new Promise((yes,no)=>{let n=document.createElement('script');n.src=src;n.onload=yes;n.onerror=()=>{files.delete(src);no(Error(src))};document.head.append(n)}));return files.get(src)
}
let change=0;
async function activate(){
 const count=++change;
 const r=getRoute();
 document.body.classList.toggle('refraction-quiz',r.inTest);
 workshop.classList.toggle('p3-test-mode',r.inTest);test.hidden=!r.inTest;continuation.hidden=!r.valid||r.inTest;
 if(!r.valid){release();return;}
 addTab(r);
 if(!r.inTest){
  release();returnKey=r.demoKey;
  const topics=bankMeta[r.key].topics;
  continuation.innerHTML=r.demo<2?'<div><h2>Продовж урок</h2><p class="p3q-small">Дослід '+(r.demo+2)+' · '+esc(topics[r.demo+1])+'</p></div><a class="pilot-continue-btn" href="#'+r.key+['','-b','-c'][r.demo+1]+'">Наступний дослід →</a>':'<div><h2>Готові перевірити себе?</h2><p class="p3q-small">'+'6 запитань · три рівні складності'+'.</p></div><a class="pilot-continue-btn" href="#'+r.key+'-quiz">Перевір себе →</a>';
  return;
 }
 // Stop the hidden model. None of its DOM or controls is included in the test.
 if($('play').textContent.trim()==='Пауза')$('play').click();
 if(activeKey!==r.key){
  release();activeKey=r.key;
  if(!returnKey||returnKey.replace(/-[bc]$/,'')!==r.key)returnKey=r.demoKey;
  if(!states.has(r.key))states.set(r.key,{answers:Array(6).fill(null),submitted:false,index:0});
  state=states.get(r.key);
  try{
 test.innerHTML='<p role="status">Завантажуємо тест…</p>';
 await Promise.all([getScript('lessons-data/assets/inflate.js'),getScript('lessons-data/tests/'+r.key+'.js')]);
 if(count!==change&&activeKey!==r.key)return;
 lesson=unpack(r.key);render();}
  catch(e){console.error('Static test could not open:',r.key,e);test.innerHTML='<div class="box test-intro"><h2>Не вдалося відкрити тест</h2><p>Онови сторінку або повернися до демонстрації.</p><a href="#'+esc(r.key)+'">До демонстрації</a></div>';}
  requestAnimationFrame(()=>{window.scrollTo(0,0);$('pilotTitle')?.focus({preventScroll:true});});
 }
 document.title=bankMeta[r.key].title+' · Перевір себе · Фізика 3D';
}
test.addEventListener('change',e=>{
 const input=e.target.closest('[data-test-question]');if(!input||!state||state.submitted)return;
 const i=Number(input.dataset.testQuestion);state.answers[i]=Number(input.value);
 const count=state.answers.filter(x=>x!==null).length;$('pilotProgressLabel').textContent=count+' із 6 відповідей';if($('pilotProgress'))$('pilotProgress').value=count;
 if(true){const bar=test.querySelector('.rqt-progress');bar.setAttribute('aria-label','Виконано '+count+' з 6 запитань');bar.querySelectorAll('span').forEach((dot,j)=>dot.className=j===state.index?'current':state.answers[j]!==null?'done':'');}
 input.closest('.test-card').classList.remove('unanswered');$('pilotMessage').textContent='';
});
test.addEventListener('click',e=>{
 const btn=e.target.closest('button');if(!btn||!state||btn.disabled)return;
 if(btn.id==='pilotReview'&&true){state.screen='review';showQuestion(0);return;}
 if(btn.id==='pilotSummary'&&true){state.screen='result';render();$('pilotResult')?.focus({preventScroll:true});window.scrollTo(0,0);return;}
 if(btn.id==='pilotPrev'){showQuestion(state.index-1);return;}
 if(btn.id==='pilotNext'){
  if(state.submitted||requireAnswer(state.index))showQuestion(state.index+1);
  return;
 }
 if(btn.id==='pilotCheck'&&!state.submitted){
  const first=state.answers.indexOf(null);
  if(first!==-1){requireAnswer(first);return;}
  state.submitted=true;if(true)state.screen='result';showQuestion(0,false);$('pilotResult').focus({preventScroll:true});test.scrollIntoView({block:'start'});
 }else if(btn.id==='pilotReset'){
  state.answers.fill(null);state.submitted=false;state.screen=null;showQuestion(0,false);test.scrollIntoView({block:'start'});$('pilotTitle').focus({preventScroll:true});
 }
});
window.addEventListener('hashchange',activate);activate();
})();

