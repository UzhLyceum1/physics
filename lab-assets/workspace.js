/* Optional laboratory report — preserve original fields and print handlers. */
function mountPhysicsReport(quizPanel, state) {
  if(document.getElementById('p3qReportTab'))return;
  const existing=document.getElementById('report')||[...document.querySelectorAll('h2')].find(h=>h.textContent.trim()==='Звіт про роботу')?.closest('section');
  const footer=document.querySelector('.endPrint,#finishReport');
  const print7=document.getElementById('paper7');
  const section=document.createElement('section');section.id='p3qReportTab';section.className='p3q p3q-report box';
  section.innerHTML='<button type="button" class="p3q-report-toggle" aria-expanded="false" aria-controls="p3qReportContent"><span class="p3q-report-icon" aria-hidden="true">▤</span><span>Звіт про роботу</span><span class="p3q-report-arrow" aria-hidden="true">⌄</span></button><div id="p3qReportContent" hidden><p class="p3q-small">Відкрий звіт, якщо потрібно оформити результати. Дані досліду та відповіді не скидаються.</p></div>';
  quizPanel.after(section);
  const body=section.querySelector('#p3qReportContent'),toggle=section.querySelector('.p3q-report-toggle');
  if(existing)body.append(existing);
  else if(print7){
    const form=document.createElement('div');form.className='p3q-report-fields';
    form.innerHTML='<label>Ім’я та прізвище<input id="p3qReportName" autocomplete="off" maxlength="100"></label><label>Дата<input id="p3qReportDate" type="date"></label><label class="p3q-report-wide">Висновок<textarea id="p3qReportConclusion" rows="4" placeholder="Що встановлено під час роботи? Підтвердь висновок вимірами."></textarea></label>';
    body.append(form);
    window.addEventListener('beforeprint',()=>{
      const val=(id,blank)=>document.getElementById(id).value.trim()||blank;
      const date=val('p3qReportDate','____________').split('-').reverse().join('.');
      print7.textContent=print7.textContent.replace(/Учень \/ учениця[^\n]*/,()=> 'Учень / учениця '+val('p3qReportName','_________________________')+'    Дата '+date).replace(/Висновок _+/,()=> 'Висновок: '+val('p3qReportConclusion','_____________________________________________________'));
    });
  }
  if(footer&&!section.contains(footer))body.append(footer);
  const topPrint=document.getElementById('print');
  if(topPrint&&topPrint.tagName==='BUTTON'&&!section.contains(topPrint)){
    // The senior report already has print2; keep the original command, hidden outside the report.
    topPrint.hidden=true;topPrint.classList.add('p3q-outside-print');
  }
  // Fallback if older variants left the print command outside the report.
  for(const btn of document.querySelectorAll('button')){
    if(/^Друк звіту$/i.test(btn.textContent.trim())&&!section.contains(btn)&&btn!==topPrint)body.append(btn);
  }
  const result=document.createElement('p');result.className='p3q-report-result p3q-small';body.append(result);
  const update=()=>{const n=state.answers.length,done=state.answers.filter(a=>a!==null).length,score=state.answers.filter(a=>a?.ok).length;result.textContent=done?'Самоперевірка: '+score+' правильних із '+done+' виконаних ('+n+' запитань).':'Самоперевірка ще не виконана.'};
  toggle.addEventListener('click',()=>{const open=body.hidden;body.hidden=!open;toggle.setAttribute('aria-expanded',String(open));if(open)update()});
  quizPanel.addEventListener('click',()=>queueMicrotask(update));quizPanel.addEventListener('submit',()=>queueMicrotask(update));update();
}

(() => {
'use strict';
const questions=window.__p3qLabQuestions;if(!questions?.length)return;
const $=id=>document.getElementById(id),esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pilotLevels=['Початковий','Середній','Високий'],letters=['А','Б','В','Г'];
const quizTitle=window.__p3qLabTitle || document.title;
const state={answers:Array(questions.length).fill(null),submitted:false,index:0,screen:null},reportState={answers:Array(questions.length).fill(null)};
let test,panel,navButton,returnFocus;
function syncReport(){reportState.answers=state.answers.map((a,i)=>state.submitted&&a!==null?{ok:a===questions[i].correct}:null);panel?.dispatchEvent(new Event('submit'));}
function quizMath(){for(const e of test.querySelectorAll('.test-option>span:last-child')){const m=e.textContent.trim().match(/^([−-]?\d+(?:[.,]\d+)?)\s*\/\s*(\d+(?:[.,]\d+)?)(\s*[✓✗])?$/);if(m){e.innerHTML='<span class="p3m-frac" role="math" aria-label="'+esc(m[1]+' поділити на '+m[2])+'"><span class="p3m-num">'+esc(m[1])+'</span><span class="p3m-den">'+esc(m[2])+'</span></span>'+esc(m[3]||'');}}window.P3Math?.scan(test);}
function render(){renderQuiz();quizMath();}
function open(){returnFocus=document.activeElement;document.body.classList.add('lab-quiz-open');test.hidden=false;render();test.scrollTop=0;$('pilotTitle')?.focus({preventScroll:true});}
function close(){test.hidden=true;document.body.classList.remove('lab-quiz-open');returnFocus?.focus({preventScroll:true});}
function renderQuiz(){
 const qs=questions,total=qs.length,i=Math.max(0,Math.min(total-1,state.index??0)),q=qs[i],submitted=state.submitted,answers=state.answers;
 state.index=i;

 const top='<div class="rqt-top"><p class="rqt-title" id="pilotTitle" tabindex="-1">Перевір себе<small>'+esc(quizTitle)+'</small></p><button type="button" class="rqt-close" id="labQuizClose">← До роботи</button></div>';
 const count=answers.filter(a=>a!==null).length;
 const progress='<div class="rqt-progress" aria-label="Виконано '+count+' з '+total+' запитань">'+qs.map((item,j)=>'<span class="'+(submitted?(answers[j]===item.correct?'right':'wrong'):j===i?'current':answers[j]!==null?'done':'')+'"></span>').join('')+'</div>';
 if(submitted&&state.screen==='result'){
  const score=answers.filter((a,j)=>a===qs[j].correct).length;
  const breakdown=pilotLevels.map((l,k)=>{const n=qs.filter((q,j)=>q.level===k&&answers[j]===q.correct).length;return '<div><span>'+esc(l)+' рівень</span><strong>'+n+' / 2</strong></div>'}).join('');
  test.innerHTML=top+progress+'<section class="box rqt-result" aria-labelledby="pilotResult"><h2 id="pilotResult" tabindex="-1">Результат самоперевірки</h2><div class="rqt-score">'+score+' / '+total+'</div><p>'+(score===total?'Чудово! Ти правильно відповів на всі запитання.':score>=4?'Добрий результат. Переглянь пояснення й уточни те, що було складним.':'Переглянь пояснення, повернися до дослідів і спробуй знову.')+'</p><div class="rqt-breakdown">'+breakdown+'</div><div class="rqt-result-actions"><button type="button" id="pilotReview" class="p3q-btn p3q-primary">Переглянути відповіді</button><button type="button" id="pilotReset" class="p3q-btn">Пройти ще раз</button></div></section>';
  return;
 }
 const opts=q.options.map((o,j)=>'<label class="test-option '+(submitted?(j===q.correct?'correct':answers[i]===j?'wrong':''):'')+'"><input type="radio" name="pilotQ'+i+'" data-test-question="'+i+'" value="'+j+'" '+(answers[i]===j?'checked':'')+' '+(submitted?'disabled':'')+'><span class="test-letter">'+letters[j]+'.</span><span>'+esc(o)+(submitted&&j===q.correct?' ✓':submitted&&answers[i]===j?' ✗':'')+'</span></label>').join('');
 const explanation=submitted?'<div class="test-explanation" role="status"><strong>'+(answers[i]===q.correct?'Правильно!':'Неправильно.')+'</strong>'+esc(q.explanation)+'</div>':'';
 const next=i<total-1?'<button type="button" class="p3q-btn p3q-primary" id="pilotNext">Далі →</button>':submitted?'<button type="button" class="p3q-btn p3q-primary" id="pilotSummary">Результат</button>':'<button type="button" class="p3q-btn p3q-primary" id="pilotCheck">Завершити тест</button>';
 test.innerHTML=top+progress+'<article class="box test-card rqt-card" data-test-card="'+i+'" aria-labelledby="pilotQuestion'+i+'"><div class="rqt-meta"><span class="rqt-level" data-level="'+q.level+'">'+esc(pilotLevels[q.level])+' рівень</span><span>Запитання '+(i+1)+' із '+total+'</span></div><h2 id="pilotQuestion'+i+'" tabindex="-1">'+esc(q.prompt)+'</h2><div class="rqt-topic">Лабораторна робота</div><div class="test-options" role="radiogroup" aria-labelledby="pilotQuestion'+i+'">'+opts+'</div>'+explanation+'</article><p class="rqt-message test-message" role="status" id="pilotMessage"></p><div class="rqt-footer"><button class="p3q-btn" type="button" id="pilotPrev" '+(i===0?'disabled':'')+'>← Назад</button><span id="pilotProgressLabel">'+count+' із '+total+' відповідей</span>'+next+'</div>';
}
function showQuestion(i,focus=true){
 state.index=Math.max(0,Math.min(questions.length-1,i));render();
 if(focus){const heading=$('pilotQuestion'+state.index);heading?.focus({preventScroll:true});test.querySelector('.test-card')?.scrollIntoView({block:'start',behavior:'instant'});}
}
function requireAnswer(i){
 if(state.answers[i]!==null)return true;
 if(i!==state.index)showQuestion(i,false);
 $('pilotMessage').textContent='Вибери одну відповідь, щоб продовжити.';
 const card=test.querySelector('[data-test-card="'+i+'"]');card?.classList.add('unanswered');
 card?.querySelector('input')?.focus({preventScroll:true});card?.scrollIntoView({block:'nearest'});return false;
}

// One senior template, consistent with the existing grades 7–9 header.
function unifySeniorLab(){
 const main=document.querySelector('body>main'),header=main?.querySelector('header.title'),oldNav=main?.querySelector('.nav');
 const home=$('home'),instruction=$('show'),badge=$('group'),subtitle=$('subtitle'),title=$('title'),aim=$('aim'),related=$('lesson'),print=$('print'),choices=$('values'),xname=$('xname');
 if(!header||!oldNav||!home||!instruction||!badge||!subtitle||!title||!aim||!related||!print||!choices||!xname)return;
 const grade=badge.textContent.match(/(?:10|11)(?=-)/)?.[0];
 if(!grade)return;
 document.body.classList.add('p3SeniorUnified');
 const heading=document.createElement('div');heading.className='labHeading';
 const kicker=document.createElement('small');kicker.id='subtitle';kicker.textContent=subtitle.textContent.split('/').pop().trim();subtitle.remove();
 heading.append(kicker,title);
 home.classList.add('labHome');home.innerHTML='<svg class="logo" viewBox="0 0 44 44" aria-hidden="true"><ellipse cx="22" cy="22" rx="20" ry="7.7" fill="none" stroke="currentColor" stroke-width="2.6" transform="rotate(0 22 22)"></ellipse><ellipse cx="22" cy="22" rx="20" ry="7.7" fill="none" stroke="currentColor" stroke-width="2.6" transform="rotate(60 22 22)"></ellipse><ellipse cx="22" cy="22" rx="20" ry="7.7" fill="none" stroke="currentColor" stroke-width="2.6" transform="rotate(120 22 22)"></ellipse><circle cx="22" cy="22" r="4.4" fill="#ffac13"></circle><circle cx="35" cy="9" r="3" fill="currentColor"></circle></svg>‹ '+grade+' клас';home.setAttribute('aria-label','До каталогу робіт за '+grade+' клас');
 const tools=document.createElement('div');tools.className='labTools';tools.setAttribute('role','group');tools.setAttribute('aria-label','Керування лабораторною роботою');
 instruction.textContent='Інструкція';instruction.type='button';instruction.setAttribute('aria-haspopup','dialog');$('deck').setAttribute('aria-label','Інструкція до лабораторної роботи');
 const strong=document.createElement('strong');strong.textContent=badge.textContent.replace(/^Клас\s+/,'');badge.replaceChildren('Клас ',strong);
 tools.append(instruction,badge,print);print.hidden=true;
 const reset=document.createElement('button');reset.id='labRestart';reset.type='button';reset.className='resetLab';reset.textContent='↻ Спочатку';reset.title='Розпочати всю роботу заново в цьому класі';
 reset.onclick=()=>{if(!confirm('Почати всю роботу спочатку? Досліди, записи й відповіді буде очищено. Вибраний клас залишиться.'))return;if(window.parent!==window)window.parent.postMessage('physics:restart','*');else location.reload()};
 header.className='labHeader';header.replaceChildren(home,heading,tools,reset);main.before(header);oldNav.remove();
 // Keep all physics instructions, move the goal into the original work guide.
 const aside=main.querySelector('.layout>aside');
 const guideTitle=document.createElement('h2');guideTitle.textContent='Хід роботи';
 const goal=document.createElement('div');goal.className='p3SeniorGoal';const goalTitle=document.createElement('h3');goalTitle.textContent='Мета роботи';goal.append(goalTitle,aim);
 aside.prepend(guideTitle,goal);
 const url=related.getAttribute('href');if(url)related.setAttribute('href',url.replace('lessons/index.html','lessons.html'));
 related.classList.add('p3SeniorRelated');related.textContent='Дослід з уроку ↗';aside.append(related);
 // Preserve the original five condition buttons and all their event handlers.
 const choiceBar=document.createElement('div');choiceBar.className='p3SeniorChoices';choiceBar.append(xname,choices);main.querySelector('.layout').before(choiceBar);
 const modelTitle=main.querySelector('#model h2');if(modelTitle)modelTitle.textContent='Установка';
}
/* One control strip for the supplied junior models. Keep the original controls and clocks. */
function mountSceneTools(){
 const doc=document, body=doc.body, model=doc.querySelector('main>article'), area=$('stage');
 if(!model||!area||model.querySelector('.p3SceneTools'))return;
 body.classList.add('p3Junior');
 const previous=model.querySelector('.viewBar'),eight=$('sceneFull16');
 const bar=previous||doc.createElement('div'),study=model.querySelector('.studyBar');
 bar.classList.add('p3SceneTools');
 bar.setAttribute('role','group');bar.setAttribute('aria-label','Вигляд і швидкість досліду');
 const rate=bar.querySelector('.rateLabel')||study?.querySelector('label:has(select)');
 const wide=doc.querySelector('.p3ToolFull');
 const icon=(name)=>{
  const paths={zoom:'M16 16l5 5 M18 10.5a7.5 7.5 0 1 0-15 0a7.5 7.5 0 1 0 15 0 M7 10.5h7m-3.5-3.5v7',out:'M16 16l5 5 M18 10.5a7.5 7.5 0 1 0-15 0a7.5 7.5 0 1 0 15 0 M7 10.5h7',speed:'M3 17a9.5 9.5 0 1 1 18 0H3 M12 15l4-6 M6 12h1 M12 6v1 M17 12h1',full:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',close:'M9 3v6H3m12-6v6h6M3 15h6v6m6 0v-6h6'};
  return '<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-linejoin="round" stroke-linecap="round" stroke-width="2"><path d="'+paths[name]+'"/></svg>';
 };
 const button=(name,id,glyph)=>{
  const b=doc.createElement('button');b.type='button';b.id=id;b.title=name;
  b.setAttribute('aria-label',name);b.setAttribute('aria-controls','stage');b.innerHTML=icon(glyph);
  b.className='p3LabButton sceneIcon';return b;
 };
 if(!previous){
  const box=area.closest('.sceneBox16')||area;
  box.before(bar);
  if(eight&&$('schem'))bar.append($('toolbar'));
  else if($('frontBtn')&&$('frontBtn').closest('.studyBar'))bar.append($('frontBtn'));
  if(rate){rate.classList.add('rateLabel');rate.insertAdjacentHTML('afterbegin',icon('speed'));bar.append(rate)}
  if(eight){
   eight.classList.add('sceneIcon');bar.append(eight);
   wide.onclick=()=>eight.click();
  }else{
   const full=button('Розгорнути дослід','sceneWide','full'),leave=$('exitV');
   full.onclick=()=>wide.click();bar.append(full);
   if(leave){
    leave.classList.add('sceneIcon');leave.title='Згорнути дослід';leave.setAttribute('aria-label',leave.title);
    leave.innerHTML=icon('close');bar.append(leave);
   }
  }
 }
 if(rate){
  const s=rate.querySelector('select');s.title='Швидкість відтворення';s.setAttribute('aria-label',s.title);
 }
 const expand=bar.querySelector('.fullBtn,.sceneIcon');
 expand?.classList.add('sceneIcon');
 if(wide){wide.title='Розгорнути дослід';wide.setAttribute('aria-label',wide.title)}
 const zoom=button('Збільшити вдвічі','detailLens','zoom');
 if(!window.__p3LabSlug?.startsWith('g11-'))bar.insertBefore(zoom,rate||expand||null);
 zoom.setAttribute('aria-pressed','false');
 const info=doc.createElement('div');info.className='p3LensHint';info.hidden=true;info.id='zoomHelp';
 info.textContent='Перетягуйте зображення або користуйтеся стрілками. Натисніть лупу чи Esc, щоб повернутися.';
 bar.after(info);
 // Clip the complete live instrument group, including its background, to its initial bounds.
 // This leaves canvas resolution, model dimensions and measurement coordinates unchanged.
 let target=null,ox=50,oy=50,drag=null,focusAttr,description;
 const paint=()=>{
  if(!target)return;
  const clamp=n=>Math.min(100,Math.max(0,n));ox=clamp(ox);oy=clamp(oy);
  target.style.setProperty('--p3-anchor',ox+'% '+oy+'%');
  target.style.setProperty('--p3-window',[oy/2,50-ox/2,50-oy/2,ox/2].map(n=>n+'%').join(' '));
 };
 function setZoom(on){
  if(on===!!target)return;
  if(on){
   target=area.clientWidth&&area.clientHeight?area:model.querySelector('#measure canvas');
   if(!target)return;
   ox=oy=50;drag=null;
   focusAttr=target.getAttribute('tabindex');description=target.getAttribute('aria-describedby');
   target.setAttribute('aria-describedby','zoomHelp');target.tabIndex=0;
   target.classList.add('p3Magnified');target.parentElement.classList.add('p3Clip');
   paint();target.focus({preventScroll:true});
  }else{
   target.classList.remove('p3Magnified');target.parentElement.classList.remove('p3Clip');
   for(const key of ['--p3-anchor','--p3-window'])target.style.removeProperty(key);
   for(const [name,value] of [['tabindex',focusAttr],['aria-describedby',description]])if(value==null)target.removeAttribute(name);else target.setAttribute(name,value);
   target=null;drag=null;
  }
  zoom.innerHTML=icon(on?'out':'zoom');zoom.title=on?'Повернути звичайний масштаб':'Збільшити вдвічі';
  zoom.setAttribute('aria-label',zoom.title);zoom.setAttribute('aria-pressed',String(on));info.hidden=!on;
 }
 zoom.onclick=()=>setZoom(!target);
 doc.addEventListener('keydown',ev=>{
  if(!target)return;
  if(ev.key==='Escape'){ev.preventDefault();ev.stopImmediatePropagation();setZoom(false);zoom.focus({preventScroll:true});return}
  if(ev.target!==target)return;
  const step={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,-10],ArrowDown:[0,10]}[ev.key];
  if(step){ev.preventDefault();ev.stopImmediatePropagation();ox+=step[0];oy+=step[1];paint()}
 },true);
 for(const name of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture','click','dblclick']){
  model.addEventListener(name,ev=>{
   if(!target||!target.contains(ev.target))return;
   ev.stopImmediatePropagation();
   if(name==='pointerdown'&&ev.isPrimary){drag={x:ev.clientX,y:ev.clientY,ox,oy,id:ev.pointerId};target.setPointerCapture(ev.pointerId)}
   else if(drag&&ev.pointerId===drag.id){
    if(name==='pointermove'){ox=drag.ox-100*(ev.clientX-drag.x)/target.clientWidth;oy=drag.oy-100*(ev.clientY-drag.y)/target.clientHeight;paint()}
    else drag=null;
   }
  },true)
 }
 doc.addEventListener('click',e=>{
  if(target&&e.target.closest('#tabs,#steps,.presets,#frontBtn,#schem,.sceneIcon:not(#detailLens),.p3CompactHeader,#deskNav,#actions,.actionsRow'))setZoom(false);
 },true);
 if($('tabs')&&$('tabs').children.length===1&&$('tabs').textContent.trim()==='Дослід')$('tabs').classList.add('onlyTrial');
 if($('tabs')&&$('tabs').children.length>8)$('tabs').classList.add('manyTrials');
 if(eight&&body.classList.contains('electric8')&&$('actions')&&$('motionLine'))$('motionLine').after($('actions'));
 if(study||previous){
  const go=study?[...study.querySelectorAll('button')].find(b=>b.textContent.trim()==='До таблиці'):doc.querySelector('.labLinks .showTable');
  const record=model.querySelector('.p3record-actions')||$('record')?.closest('footer');
  if(go&&record&&!$('tools5')&&record.classList.contains('p3record-actions')){go.classList.add('p3Jump');record.querySelector('.p3record-status').before(go)}
 }
}

function mountMeasurementRecord(){
 const slug=window.__p3LabSlug||'';
 if(!/^g(?:[789]|11)-/.test(slug))return;
 const aside=document.querySelector('main aside')||document.querySelector('aside');
 const existing=document.getElementById('record');
 const $m=id=>document.getElementById(id);
 const status=document.createElement('p');status.className='p3record-status';status.setAttribute('role','status');
 const b=document.createElement('button');b.type='button';b.id='p3Record';b.className='p3record';b.textContent='Записати в таблицю';
 const rowFields=j=>Array.from($m('rows').rows[j].querySelectorAll('input,select'));
 function write(f,v){if(!f||f.disabled||v==null)return 0;f.value=typeof v==='number'?String(+v.toFixed(6)).replace('.',','):String(v).split('|')[0];f.dispatchEvent(new Event('input',{bubbles:true}));f.dispatchEvent(new Event('change',{bubbles:true}));return 1}
 function put(fields,values,indices){return indices.reduce((n,j)=>n+write(fields[j],values[j]),0)}
 function row(j,values,indices){return put(rowFields(j),values,indices)}
 function plan(){
  switch(slug){
   case 'g7-l01':return !running&&times[i]?()=>row(i,[L[i]/100,times[i]],[0,1]):null;
   case 'g7-l02':return !running&&times[i]?()=>row(i,[times[i],N[i]],[0,1]):null;
   case 'g7-l03':return !running&&data[k].t?()=>row(j,[...(e===1?[]:[e===0?A[k]/100:M[k]/1000]),data[k].n,data[k].t],[...(e===1?[0,1]:[0,1,2])]):null;
   case 'g7-l04':return existing&&!existing.disabled?()=>{existing.click();return 1}:null;
   case 'g7-l05':{let weigh=stepId===0||exp===2&&stepId===1;
    if(weigh)return existing&&!existing.disabled?()=>{existing.click();return 1}:null;
    let col=exp===0?stepId:exp===1?stepId:3;
    return ()=>write($m('fields').querySelectorAll('input')[col],keys[exp][col]);
   }
   case 'g7-l06':return busy?null:()=>n?row(n-1,[12,lengths[mode][n]],[0,1]):[0,1,2,3].reduce((a,j)=>a+row(j,[12],[0]),0);
   case 'g7-l07':return done||i>=2&&elapsed>=1600?()=>i<2?write(i?pw:pb,i?W:B):row(i-2,[null,(B+(i-1)*W)*mu],[1]):null;
   case 'g7-l08':return mode===0?(status7.className==='good'?()=>{let field=$m(k?'pw':'pb');if(field){let count=write(field,k?W:B);if(!k&&!exp)count+=[0,1,2].reduce((n,j)=>n+row(j,[B],[0]),0);return count;}return !k&&!exp?[0,1,2].reduce((n,j)=>n+row(j,[B],[0]),0):0}:null):mode===1?()=>[0,1,2].reduce((n,j)=>n+row(j,[null,...dims.map(x=>x/100)],[k+1]),0):!exp&&Math.abs(Number(pb.value.replace(',','.'))-B)<.0001?()=>row(k,[B],[0]):null;
   case 'g7-l09':return status7.className==='good'?()=>samples[i].pos<=.25?row(i,[samples[i].P],[0]):samples[i].pos>=.75?row(i,[null,samples[i].P-samples[i].V*.01],[1]):0:null;
   case 'g7-l10':return !busy&&d.seen&&d.weighed&&kind()===i?()=>row(i,[120,160,40,mass()],[0,1,3]):null;
   case 'g7-er01':return progress[i]>=counts[i]?()=>row(i,[lengths[i],counts[i]],[0,1]):null;
   case 'g9-l09':return null; // Dedicated staged record control already exists.
   default:{
    if(typeof key!=='function'||typeof idx!=='number')return null;
    if(typeof busy!=='undefined'&&busy)return null;const values=key(idx);if(!values)return null;
    let cols={
     'g11-l08':[0,1],'g11-l09':[0,1,3],'g11-l14':[0,1,2,3,4,5,6,7,8],'g11-l15':[0],'g11-l02':[0,1],'g11-l03':[0,1],'g11-l04':[0,1],'g11-l05':[0,1],'g11-l07':[0,1],'g11-l10':[0,1],'g11-l11':[0,1,2,3,4,5],'g11-l01':[0,1,2],'g11-l12':[0,1],'g11-l06':[0,1,2],'g11-l13':[0,1],
     'g8-l01':[0,1,2,3], 'g8-l02':[0,1,2,3],
     'g8-l03':[0,1,2,3,4],'g8-l04':[0,1,2,3,4,5,6],'g8-l05':[0,1,2,3,5,6],
     'g8-l06':[0,1],'g8-l07':idx===2?[]:[0,1,2],'g8-l08':idx===2?[]:[0,1,2],
     'g8-l09':idx===0?[0,2]:[0,1],'g8-l10':[0,1,2,3,5,6,7],
     'g9-l01':[0,1],'g9-l02':[0,1,2,3],'g9-l03':[0,1],'g9-l04':[0,1],'g9-l05':[0,1],
     'g9-l06':[0,1],'g9-l07':[0,1],'g9-l08':[0,1],'g9-l10':[0,1],'g9-er01':[0,1]
    }[slug]||[];
    return cols.some(j=>values[j]!=null)?()=>row(idx,values,cols):null;
   }
  }
 }
 if(slug==='g9-l09'){existing?.classList.add('p3record');return}
 if(slug==='g7-l04'){existing?.classList.add('p3record');return}
 if(!aside)return;
 const article=document.querySelector('main>article')||aside;
 const actions=document.createElement('div');actions.className='p3record-actions';actions.append(b,status);article.append(actions);
 function refresh(){try{if(slug==='g7-l05'&&existing){actions.hidden=stepId===0||exp===2&&stepId===1;existing.classList.add('p3record')}let ready=!!plan();b.disabled=!ready;const prompt='Спочатку отримайте покази у вибраному досліді.';if(!ready&&!status.textContent)status.textContent=prompt;else if(ready&&status.textContent===prompt)status.textContent='';b.title=ready?'Перенести доступні покази; обчислення виконайте самостійно.':'Спочатку отримайте покази у вибраному досліді.'}catch(err){b.disabled=true;b.title='Спочатку виконайте вимірювання.'}}
 b.onclick=()=>{try{const p=plan();const count=p&&p();status.textContent=count?'✓ Покази записано. Обчислення залишаються за вами.':'Немає нового показу для запису.';refresh()}catch(err){status.textContent='Не вдалося записати показ. Повторіть вимірювання.';console.error('Measurement record',err)}};
 // Poll only while the frame is mounted; animation completion can happen without a DOM event.
 const changed=e=>{
  if(e.target.closest('#tabs,#steps,#tools7,#trials,#controls,#actions,#pairStage,#prepare9,.actionsRow,#sand,#dist,#num,#rack,#next,#prepLink,.repeatAction,#start')){
   status.textContent='';queueMicrotask(refresh);
  }
 };
 document.addEventListener('click',changed,true);
 document.addEventListener('input',changed,true);
 refresh();setInterval(refresh,250);
}

function prepareSeniorDiagram(){
 if(!document.body.classList.contains('p3SeniorUnified'))return;
 const art=document.getElementById('art');if(!art)return;
 const viewport=document.createElement('div');viewport.className='p3DiagramViewport';viewport.setAttribute('aria-label','Схема досліду — у збільшеному режимі прокручується горизонтально');art.before(viewport);viewport.append(art);
}

// Preserve the original controls and handlers; only reorganize their layout.
function compactLabHeader(header,tools,badge,instruction,full,quiz){
 const heading=header?.querySelector('.labHeading'),kicker=heading?.querySelector('small'),home=header?.querySelector('.labHome'),reset=header?.querySelector('#labRestart');
 if(!header||!tools||!heading||!kicker||!home||!reset||!badge)return;
 header.classList.add('p3CompactHeader');
 const meta=document.createElement('div');meta.className='p3LabMeta';
 kicker.before(meta);meta.append(kicker,badge);
 badge.setAttribute('aria-label',badge.textContent.trim());
 const backName=home.getAttribute('aria-label')||'До каталогу робіт';
 home.title=backName;
 home.classList.add('p3ToolBack');
 home.setAttribute('aria-label',backName);
 tools.classList.add('p3CompactTools');
 instruction.classList.add('p3ToolInstruction');
 instruction.setAttribute('aria-label','Інструкція');
 instruction.title='Інструкція';
 instruction.textContent='';
 quiz?.classList.add('p3ToolQuiz');
 // The reset action retains its original confirmation and class-preserving handler.
 full.classList.add('p3ToolFull');full.title='Розгорнути / згорнути установку або весь екран';
 reset.classList.add('p3ToolReset');reset.setAttribute('aria-label','Почати роботу спочатку');
 reset.title='Почати роботу спочатку';
 if(quiz)quiz.textContent='Перевір себе';
 // Keep labels in the DOM for accessibility even when shown as an icon.
 tools.append(instruction,...(quiz?[quiz]:[]),full,reset);
}

/* BEGIN SHARED LAB DESIGN */
// Shared visual contract: adapt the existing pages, never recreate their controls.
function applyLabDesign(results,quiz){
 const body=document.body,main=body.querySelector('main');
 if(!main)return;
 const model=main.querySelector('#model')||main.querySelector('article');
 const guide=main.querySelector('aside');
 if(!model||!guide)return;
 const workspace=body.classList.contains('p3SeniorUnified')?main.querySelector('.layout'):main;
 if(!workspace)return;
 body.classList.add('p3UnifiedLab');
 main.classList.add('p3LabRoot');workspace.classList.add('p3LabWorkspace');
 model.classList.add('p3LabCard','p3LabModel');guide.classList.add('p3LabCard','p3LabGuide');
 if(results){results.classList.add('p3LabCard','p3LabResults');if(model.contains(results))results.classList.add('p3LabStagedResults')}
 quiz?.classList.add('p3LabCard','p3LabQuiz');
 document.getElementById('p3qReportTab')?.classList.add('p3LabCard','p3LabReport');
 const options=body.querySelector('.p3SeniorChoices')||document.getElementById('tabs');
 if(options)options.classList.add('p3LabChoices');
 const scene=model.querySelector('#stage')||model.querySelector('#art');
 if(scene)scene.classList.add('p3LabScene');
 // Preserve equipment labels. Junior scenes already have a labelled toolbar.
 let heading=model.querySelector(':scope > h2, :scope > .end > h2');
 if(!heading && !/^g(?:[789]|11)-/.test(window.__p3LabSlug)){
  heading=document.createElement('h2');heading.textContent='Установка';model.prepend(heading);
  const label=model.querySelector('#toolbar > b');
  if(label&&label.textContent.trim()==='Установка')label.classList.add('p3LabDuplicateLabel');
 }
 heading?.classList.add('p3LabSectionTitle');
 let guideHeading=guide.querySelector('h2');
 if(guideHeading?.closest('#stepBox')){
  guideHeading.classList.add('p3LabStepTitle');
  guideHeading=document.createElement('h2');guideHeading.textContent='Хід роботи';guide.prepend(guideHeading);
 }
 if(guideHeading)guideHeading.classList.add('p3LabSectionTitle');
 if(results){const h=results.querySelector('h2');if(h)h.classList.add('p3LabSectionTitle')}
 const readout=model.querySelector('#reads')||model.querySelector('.read');
 if(readout)readout.classList.add('p3LabReadout');
 // Style interface controls, not the buttons/labels that are part of a physical apparatus.
 for(const root of [model,guide,results]){
  if(!root)continue;
  for(const b of root.querySelectorAll('button')){
   if(b.closest('#stage,#art,#balance,#rack,.p3DiagramViewport,.wireKey,.poleKey,#wirePanel,.instrumentControls'))continue;
   if(b.closest('.viewBar,.actionDock,.studyBar,.labLinks,.tools,.p3record-actions,#toolbar,#actions,footer,.end')||b.matches('#save,#record,#p3Record,#next,#expand,#repeat,#play,#check,#back,#toTable,#removeAll')){
    b.classList.add('p3LabButton');
   }
  }
 }
 // Keep report/quiz in their original locations with the original handlers and report fields.
}
/* END SHARED LAB DESIGN */
function mount(){
 if($('p3qLab'))return;
 unifySeniorLab();
 mountMeasurementRecord();
 prepareSeniorDiagram();
 const results=$('results')||$('tableTitle')?.closest('section')||document.querySelector('#rows')?.closest('section')||[...document.querySelectorAll('h2')].find(h=>/^Результати/.test(h.textContent.trim()))?.closest('section');
 const workMain=document.querySelector('main');
 const anchor=results?.closest('article')?(workMain||results):(results||workMain||document.body.lastElementChild);
 panel=document.createElement('section');panel.id='p3qLab';panel.className='p3q box';
 panel.innerHTML='<div class="p3q-head"><div><h2>Перевір себе</h2><p class="p3q-small">'+questions.length+' запитань · три рівні складності</p></div><button class="p3q-btn p3q-primary" id="labQuizOpen" type="button">Розпочати →</button></div>';
 anchor.after(panel);$('labQuizOpen').onclick=open;
 // Use existing class badge and full-screen controls in the original lab header.
 const junior=/^g(?:[789]|11)-/.test(window.__p3LabSlug);
 if(!junior)document.body.classList.add('p3Grade10');
 const instruction=$('openLabPresentation')||$('show');
 const kit=document.querySelector('.kitPanel');
 if(instruction){
  const tools=instruction.parentElement;tools.classList.add('p3q-top-tools');
  const header=instruction.closest('header');if(header)header.classList.add('p3q-header-layout');
  const badge=kit?.querySelector('.classLabel')||$('group');
  let full=kit?.querySelector('#openWide,#wideV')||$('openWide')||$('wideV');
  // Senior labs originally have only an enlarge-diagram control. Add a whole-page full-screen switch.
  if(!full){
   full=document.createElement('button');full.id='p3qHeaderFullscreen';full.type='button';full.textContent='На весь екран';full.setAttribute('aria-pressed','false');
   let fallback=false;
   function updateFull(){const on=!!document.fullscreenElement||fallback;full.textContent=on?'Згорнути екран':'На весь екран';full.setAttribute('aria-pressed',String(on));}
   full.onclick=async()=>{
    if(document.fullscreenElement){await document.exitFullscreen().catch(()=>{});updateFull();return;}
    if(fallback){fallback=false;document.body.classList.remove('p3q-full-fallback');updateFull();return;}
    if(document.documentElement.requestFullscreen){try{await document.documentElement.requestFullscreen();updateFull();return;}catch{}}
    fallback=true;document.body.classList.add('p3q-full-fallback');updateFull();
   };
   document.addEventListener('fullscreenchange',updateFull);
  }
  if(badge){badge.classList.add('p3q-class-badge');instruction.after(badge);badge.after(full);}else instruction.after(full);
  full.classList.add('p3q-top-full');if(navButton)full.after(navButton);
  if(kit&&!kit.children.length)kit.remove();
  compactLabHeader(header,tools,badge,instruction,full,navButton);
 }else{
  const header=document.querySelector('body > header,header')||document.body;if(navButton)header.append(navButton);
 }
 mountPhysicsReport(panel,reportState);
 applyLabDesign(results,panel);
 if(junior)mountSceneTools();
(function adaptScenes(){
 const q=s=>document.querySelector(s), slug=window.__p3LabSlug;
 const bar=q('.p3SceneTools');
 if(slug.startsWith('g8-')&&bar){
   const toggle=q('#view8');
   if(toggle){
     toggle.classList.add('p3LabButton');toggle.setAttribute('aria-controls','stage');
     bar.prepend(toggle);
     toggle.addEventListener('click',()=>{toggle.setAttribute('aria-pressed',String(!flat));window.dispatchEvent(new Event('resize'))});
   }
 }
 if(/^g[79]-/.test(slug)){
   document.addEventListener('click',ev=>{
     const jump=ev.target.closest('.p3Jump,.showTable,.studyBar button');
     if(!jump||!jump.textContent.includes('До таблиці'))return;
     const close=q('body.expanded .fullBtn,body.bigV #exitV');
     if(!close)return;
     ev.preventDefault();ev.stopImmediatePropagation();close.click();
     requestAnimationFrame(()=>requestAnimationFrame(()=>{
       const results=q('.p3LabResults')||q('#rows')?.closest('section');
       if(!results){jump.click();return}
       results.tabIndex=-1;results.focus({preventScroll:true});results.scrollIntoView({block:'start',behavior:'instant'});
     }));
   },true);
 }
 if(bar){
   const area=q('#stage'),lens=q('#detailLens');
   if(lens&&area){
     area.addEventListener('wheel',e=>{
       if(e.ctrlKey||!e.deltaY)return;
       const active=lens.getAttribute('aria-pressed')==='true',up=e.deltaY<0;
       if(!active&&!up)return;
       e.preventDefault();if(up!==active)lens.click();
     },{passive:false});
   }
 }
})();
if(document.body.classList.contains('p3Grade10')){
 (function seniorDisplay(){
 const q=s=>document.querySelector(s),doc=document,body=doc.body,
 model=q('#model'),choices=q('.p3SeniorChoices'),enter=q('#p3qHeaderFullscreen'),toggle=q('#expand'),tools=q('#model .tools'),table=q('#toTable'),save=q('#save');
 if(!model||!enter||!toggle)return;
 const panel=doc.createElement('div');panel.id='lab10Wide';panel.hidden=true;body.append(panel);
 panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label',document.title);
 const homeM=doc.createComment('model'),homeC=doc.createComment('choices'),homeS=doc.createComment('save');
 model.before(homeM);choices.before(homeC);save.before(homeS);
 let last,sy=0,obscured=[],native=false,host=doc,target=doc.documentElement;
 if(window.frameElement&&parent.document.fullscreenEnabled){host=parent.document;target=window.frameElement}
 function sync(on){
   toggle.setAttribute('aria-pressed',String(on));enter.setAttribute('aria-pressed',String(on));
   toggle.title=on?'Згорнути сцену':'Розгорнути сцену на весь екран';
   toggle.setAttribute('aria-label',toggle.title);
   toggle.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="'+(on?'M9 3v6H3m12-6v6h6M3 15h6v6m6 0v-6h6':'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6')+'"/></svg>';
 }
 function leave(results=false){
   if(panel.hidden)return;
   panel.hidden=true;body.classList.remove('wide10');doc.documentElement.classList.remove('locked10');
   homeM.after(model);homeC.after(choices);homeS.after(save);save.textContent='Записати в таблицю';table.textContent='До таблиці ↓';
   obscured.forEach(el=>el.inert=false);obscured=[];sync(false);
   if(host.fullscreenElement===target)host.exitFullscreen().catch(()=>{});
   native=false;
   requestAnimationFrame(()=>{
     if(!panel.hidden)return;
     if(results){let result=q('#results');result.tabIndex=-1;result.focus({preventScroll:true});result.scrollIntoView({block:'start'})}
     else{scrollTo({top:sy,behavior:'instant'});last?.focus({preventScroll:true})}
   });
 }
 function open(ev){
   if(!panel.hidden){leave();return}
   last=ev.currentTarget;sy=scrollY;
   doc.documentElement.classList.add('locked10');body.classList.add('wide10');
   panel.append(choices,model);tools.insertBefore(save,table);save.textContent='Записати';table.textContent='Таблиця';
   panel.hidden=false;panel.scrollTop=0;
   obscured=[...body.children].filter(n=>n!==panel&&!n.inert&&n.matches('main,header,section,footer,nav,aside,div'));obscured.forEach(n=>n.inert=true);
   sync(true);toggle.focus({preventScroll:true});
   if(host.fullscreenEnabled&&target.requestFullscreen&&host.fullscreenElement!==target){
     target.requestFullscreen().then(()=>{if(panel.hidden&&host.fullscreenElement===target)host.exitFullscreen().catch(()=>{})}).catch(()=>{});
   }
 }
 function changed(){if(panel.hidden)return;if(host.fullscreenElement===target)native=true;else if(native)leave()}
 host.addEventListener('fullscreenchange',changed);
 window.addEventListener('pagehide',()=>host.removeEventListener('fullscreenchange',changed),{once:true});
 doc.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){e.preventDefault();leave()}});
 table.addEventListener('click',ev=>{if(!panel.hidden){ev.preventDefault();ev.stopImmediatePropagation();leave(true)}},true);
 toggle.onclick=enter.onclick=open;sync(false);
 bindLabExit(toggle,()=>!panel.hidden,()=>leave());
 })()
}

 test=document.createElement('section');test.id='pilotTest';test.className='p3q';test.hidden=true;test.setAttribute('aria-label','Перевір себе');document.body.append(test);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!test.hidden)close()});
 test.addEventListener('change',e=>{
 const input=e.target.closest('[data-test-question]');if(!input||state.submitted)return;
 const i=Number(input.dataset.testQuestion);state.answers[i]=Number(input.value);syncReport();
 const count=state.answers.filter(x=>x!==null).length;
 $('pilotProgressLabel').textContent=count+' із '+questions.length+' відповідей';
 const bar=test.querySelector('.rqt-progress');
 bar.setAttribute('aria-label','Виконано '+count+' з '+questions.length+' запитань');
 bar.querySelectorAll('span').forEach((dot,j)=>{
  dot.className=j===state.index?'current':state.answers[j]!==null?'done':'';
 });
 input.closest('.test-card').classList.remove('unanswered');$('pilotMessage').textContent='';
});
test.addEventListener('click',e=>{
 const btn=e.target.closest('button');if(!btn||btn.disabled)return;
 if(btn.id==='labQuizClose'){close();return;}
 if(btn.id==='pilotReview'){state.screen='review';showQuestion(0);return;}
 if(btn.id==='pilotSummary'){state.screen='result';render();$('pilotResult')?.focus({preventScroll:true});test.scrollTo(0,0);return;}
 if(btn.id==='pilotPrev'){showQuestion(state.index-1);return;}
 if(btn.id==='pilotNext'){
  if(state.submitted||requireAnswer(state.index))showQuestion(state.index+1);
  return;
 }
 if(btn.id==='pilotCheck'&&!state.submitted){
  const first=state.answers.indexOf(null);
  if(first!==-1){requireAnswer(first);return;}
  state.submitted=true;syncReport();state.screen='result';showQuestion(0,false);$('pilotResult').focus({preventScroll:true});test.scrollTo(0,0);
 }else if(btn.id==='pilotReset'){
  state.answers.fill(null);state.submitted=false;syncReport();state.screen=null;showQuestion(0,false);test.scrollTo(0,0);$('pilotTitle').focus({preventScroll:true});
 }
});

}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
