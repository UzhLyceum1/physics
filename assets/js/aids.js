// Optional tools are mounted outside the physical scene. No media preload.
(()=>{
 const standalone=document.currentScript.dataset.material, map=window.P3Aids||{};
 const hidden={speed:'#speed,#nRate',loop:'label:has(>#loop),label:has(>#nLoop)',timeline:'#timeline,#nTime,#nNow',again:'#again,#nReset',metrics:'#metrics,#nStats',hint:'#teacherCue,.nNote',notes:'.p3WorkNotes,.nText',quiz:'#pilotContinue'};
 let current='',cleanup=()=>{};
 function mount(doc,key,anchor){
  const a=map[key];if(!a||!anchor)return;
  const style=doc.createElement('style');
  style.textContent=(a.hide||[]).map(k=>hidden[k].split(',').map(sel=>'html body #workshop '+sel).join(',')+'{display:none!important}').join('\n');
  if(a.hide?.includes('quiz'))style.textContent+='html body footer #pilotContinue{display:none!important}';
  doc.head.append(style);
  const host=doc.createElement('div');host.style.cssText='width:100%;min-width:0;grid-column:1/-1';
  const ui=host.attachShadow({mode:'open'});
  const add=(parent,tag,text='')=>{const e=doc.createElement(tag);e.textContent=text;parent.append(e);return e};
  add(ui,'style',`
   :host([hidden]){display:none!important}:host{display:block;font:15px/1.45 Onest,system-ui;color:#193a66;text-align:left}
   details{margin:8px 0;padding:9px 13px;background:#f3f7ff;border:1px solid #d3e1f5;border-radius:12px}
   summary{cursor:pointer;font-weight:700;color:#1552ac}
   p{white-space:pre-wrap;overflow-wrap:anywhere}
   button,input,textarea,select,a{box-sizing:border-box;font:inherit;border-radius:8px;padding:7px;color:#143967;background:white;border:1px solid #bdcfe8;max-width:100%}
   a,button{cursor:pointer;display:inline-block;margin:3px}
   video,img{display:block;width:100%;max-height:52vh;object-fit:contain;background:#10213a;margin:7px auto;border-radius:10px}
   textarea{width:100%}input{width:105px}output{font-weight:700;margin:6px;overflow-wrap:anywhere;font-variant-numeric:tabular-nums}
   @media print{button,video,summary{display:none}}
  `);
  const panel=add(ui,'details');add(panel,'summary','Матеріали та інструменти');
  if(a.tip)add(panel,'p',a.tip);
  for(const r of a.resources||[]){
   if(r.type==='link'||r.type==='pdf'){
    const link=add(panel,'a',r.title+' ↗');link.href=r.url;link.target='_blank';link.rel='noopener noreferrer';
   }else{
    const part=add(panel,'details');add(part,'summary',(r.type==='video'?'Відео · ':'Ілюстрація · ')+r.title);
    let media;
    part.ontoggle=()=>{if(!part.open){media?.pause?.();return}if(media)return;
     media=add(part,r.type==='video'?'video':'img');media.controls=true;media.playsInline=true;media.alt=r.title;
     media.onerror=()=>{const l=add(part,'a','Відкрити файл окремо');l.href=r.url;l.target='_blank';l.rel='noopener'};
     media.src=r.url;
     if(r.type==='video'){
      const row=add(part,'div'),speed=add(row,'select');speed.setAttribute('aria-label','Швидкість відео');
      for(const v of [.25,.5,.75,1,1.25,1.5,2]){
       const o=add(speed,'option','× '+String(v).replace('.',','));o.value=v;o.selected=v===1;
      }
      speed.onchange=()=>media.playbackRate=Number(speed.value);
      media.onratechange=()=>speed.value=String(media.playbackRate);
      for(const dt of [-5,5])add(row,'button',dt<0?'−5 с':'+5 с').onclick=()=>{if(media.readyState)media.currentTime=Math.max(0,Math.min(media.duration,media.currentTime+dt))};
      const loop=add(row,'button','Повтор');loop.setAttribute('aria-pressed','false');
      loop.onclick=()=>{media.loop=!media.loop;loop.setAttribute('aria-pressed',String(media.loop));loop.textContent=media.loop?'✓ Повтор':'Повтор'};
     }
    };
   }
  }
  panel.ontoggle=()=>{if(!panel.open)ui.querySelectorAll('video').forEach(v=>v.pause())};
  let timer,observer;
  for(const tool of a.tools||[]){
   const box=add(panel,'details');add(box,'summary',({timer:'Секундомір',calculator:'Калькулятор',notes:'Нотатки'})[tool]);
   if(tool==='timer'){
    let start=0,elapsed=0;const out=add(box,'output','0,00 с'),go=add(box,'button','Старт'),reset=add(box,'button','Скинути');
    const draw=()=>out.textContent=((elapsed+(timer?performance.now()-start:0))/1000).toFixed(2).replace('.',',')+' с';
    go.onclick=()=>{if(timer){elapsed+=performance.now()-start;clearInterval(timer);timer=null;go.textContent='Старт'}else{start=performance.now();timer=setInterval(draw,50);go.textContent='Стоп'}draw()};
    reset.onclick=()=>{clearInterval(timer);timer=null;elapsed=0;go.textContent='Старт';draw()};
   }else if(tool==='calculator'){
    const x=add(box,'input'),op=add(box,'select'),y=add(box,'input');
    for(const c of ['+','−','×','÷','^'])add(op,'option',c);
    for(const [i,e] of [x,y].entries()){e.inputMode='decimal';e.placeholder=i?'Число B':'Число A';e.setAttribute('aria-label',e.placeholder)}
    const eq=add(box,'button','='),out=add(box,'output');
    eq.onclick=()=>{const l=Number(x.value.replace(',','.')),r=Number(y.value.replace(',','.')),v=[l+r,l-r,l*r,l/r,l**r][op.selectedIndex];out.textContent=x.value.trim()&&y.value.trim()&&Number.isFinite(v)?String(+v.toPrecision(12)).replace('.',','):'Перевірте числа'};
   }else{
    const note=add(box,'textarea');note.rows=4;note.placeholder='Тільки на цьому пристрої';const k='p3-notes-'+key;
    try{note.value=localStorage.getItem(k)||''}catch{}
    note.oninput=()=>{try{localStorage.setItem(k,note.value)}catch{note.title='Збереження недоступне'}};
    add(box,'button','Завантажити TXT').onclick=()=>{const l=doc.createElement('a');l.download=key+'.txt';l.href=URL.createObjectURL(new Blob([note.value],{type:'text/plain'}));l.click();setTimeout(()=>URL.revokeObjectURL(l.href),1000)};
   }
  }
  if(a.tip||a.tools?.length||a.resources?.length){
   anchor.after(host);
   if(anchor.id==='experimentPanel'){
    const refresh=()=>{host.hidden=anchor.closest('#workshop')?.classList.contains('p3-test-mode')||doc.body.classList.contains('refraction-quiz');if(host.hidden)ui.querySelectorAll('video').forEach(v=>v.pause())};
    refresh();observer=new MutationObserver(refresh);
    for(const e of [doc.body,doc.getElementById('workshop')])observer.observe(e,{attributes:true,attributeFilter:['class']});
   }
  }
  cleanup=()=>{observer?.disconnect();clearInterval(timer);ui.querySelectorAll('video').forEach(v=>v.pause());host.remove();style.remove()};
 }
 function update(){
  const id=standalone||location.hash.slice(1).toLowerCase(),key=/^g\d+-(?:l|er)\d\d/.exec(id)?.[0]||id;
  const frame=document.getElementById('labFrame');
  const doc=frame?.contentDocument||document;
  const anchor=standalone?doc.querySelector('.standalone-bread'):frame?(doc.querySelector('header')||doc.body.firstElementChild):doc.getElementById('experimentPanel');
  if(current===key&&anchor===last)return;
  cleanup();current=key;last=anchor;
  if(key&&map[key])mount(doc,key,anchor);
 }
 let last;
 document.addEventListener('load',e=>{if(e.target.id==='labFrame')update()},true);
 window.addEventListener('hashchange',()=>setTimeout(update,0));
 update();
})();
