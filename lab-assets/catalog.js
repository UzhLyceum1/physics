(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const all = s => Array.from(document.querySelectorAll(s));
  const root = document.documentElement;
  const q = $('#query'), topic = $('#topic'), type = $('#type'), sort = $('#sort');
  const works = $('#works'), empty = $('#empty');
  const mobile = matchMedia('(max-width:760px)');

  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const storage = {
    get(key, fallback = '') {
      try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; }
    },
    put(key, value) {
      try { localStorage.setItem(key, value); return true; } catch { return false; }
    }
  };
  function normalize(s) {
    return s.toLocaleLowerCase('uk').replace(/[’'ʼ`]/g, '').replace(/№|#/g, ' ')
      .replace(/[^\p{L}\d]+/gu, ' ').trim();
  }
  const template=document.createElement('template');
  template.innerHTML=`<article class="card labPhoto" hidden>
    <div class="plate"><img alt="" decoding="async" loading="lazy"></div>
    <div class="summary">
      <div class="meta"><span class="grade"></span><span class="kind"><svg aria-hidden="true" viewBox="0 0 24 24"><use/></svg></span></div>
      <h3><a class="open"></a></h3>
      <div class="tail"><span class="subject"></span><div class="shareActions"><button class="qrBtn" type="button">Поділитися</button></div></div>
    </div></article>`;
  for(const row of window.P3LabCards){
    const node=template.content.firstElementChild.cloneNode(true);
    const {g,n,key,topic,type,slug}=row;
    Object.assign(node.dataset,{g,n,key,topic,type});
    node.classList.add(row.color);
    node.querySelector('.plate').className=row.plate;
    const img=node.querySelector('img');
    img.width=row.w;img.height=row.h;img.dataset.src=row.preview||'img/cards/placeholder.svg';
    const link=node.querySelector('.open');
    link.href='#'+slug;link.textContent=row.title;
    const icon=node.querySelector('svg');
    icon.setAttribute('class','icon '+row.icon);
    icon.querySelector('use').setAttribute('href','#'+row.icon);
    node.querySelector('.kind').append(row.kind);
    const tag=node.querySelector('.subject');
    tag.classList.add(row.tag);tag.textContent=row.subject;
    works.append(node);
  }
  const cards = all('.card').map((el, pos) => {
    const link = el.querySelector('.open');
    const {g, topic, type, n, key} = el.dataset;
    const title = link.textContent;
    const label = el.querySelector('.kind').textContent;
    const search = normalize([title, topic, key, label, g+' клас', type === 'lab' ? 'лабораторна робота лр' : 'експериментальна робота ер'].join(' '));
    return {el, pos, link, slug:link.getAttribute('href').slice(1), publicUrl:'', title, topic, type, g, num:Number(n), search};
  });
  const bySlug=new Map(cards.map(c=>[c.slug,c]));
  const grades = ['all','7','8','9','10','11'];
  const gradeCounts = new Map(grades.map(g=>[
    g, g==='all' ? cards.length : cards.filter(c=>c.g===g).length
  ]));
  const requestedGrade = () => location.hash.slice(1);
  let storedGrade = storage.get('p3d.grade');
  if (!grades.includes(storedGrade)) storedGrade = 'all';
  let grade = grades.includes(requestedGrade()) ? requestedGrade() : storedGrade;
  const classPicker=$('#classSelect');
  const lastLabLink=$('#lastLabLink');
  const letters = Array.from(classPicker.options, option => option.value);
  const levels = grades.slice(1);
  const chosen = {};
  for (const level of levels) {
    const saved = storage.get('p3d.class.'+level);
    chosen[level] = letters.includes(saved) ? saved : letters[0];
  }
  function applyClass(letter) {
    if (!letters.includes(letter)) return;
    for (const level of grade === 'all' ? levels : [grade]) {
      chosen[level] = letter;
      storage.put('p3d.class.'+level,letter);
    }
  }
  // Direct work routes apply their group to the target grade in routeLab, not the last remembered grade.
  if(!/^#g(?:[789]|1[01])-(?:l|er)\d{1,2}(?:-|$)/i.test(location.hash)) applyClass(new URLSearchParams(location.search).get('group'));
  function classUrl(href,letter) {
    const url = new URL(href);
    url.searchParams.delete('variant');
    url.searchParams.delete('sample');
    if (letter) url.searchParams.set('group',letter);
    else url.searchParams.delete('group');
    return url.href;
  }
  function classLabURL(c,group){
    const url=new URL(c.publicUrl);
    url.hash=c.slug+'-'+encodeURIComponent(group);
    return url.href;
  }
  function refreshClasses() {
    const combined = grade === 'all';
    const active = combined ? (levels.every(g=>chosen[g]===chosen['7']) ? chosen['7'] : '') : chosen[grade];
    $('#classSelectLabel').textContent=combined?'Літера класу':'Клас';
    classPicker.replaceChildren();
    if(combined && !active)classPicker.add(new Option(innerWidth<=550?'Різні':'Різні літери',''));
    for (const letter of letters) classPicker.add(new Option(combined?letter:grade+'-'+letter,letter));
    classPicker.value=active;
    classPicker.title=combined?'Літера для всіх паралелей':'Виберіть клас '+grade;

    for (const c of cards) {
      if (c.group === chosen[c.g]) continue;
      c.group = chosen[c.g];
      const hash='#'+c.slug+'-'+encodeURIComponent(c.group);
      c.link.setAttribute('href',hash);
      const publicPage=new URL(location.protocol==='file:'||['localhost','127.0.0.1'].includes(location.hostname)?'https://uzhlyceum1.github.io/physics/labs.html':location.href);
      publicPage.search='';
      publicPage.hash=hash;
      c.publicUrl=publicPage.href;
      const className = c.g+'-'+c.group;
      c.el.querySelector('.grade').textContent=className;
      c.link.setAttribute('aria-label',c.title+' · '+className+' · '+c.el.querySelector('.kind').textContent);
      c.el.querySelector('.qrBtn').setAttribute('aria-label','Поділитися — QR-код і посилання · '+c.g+'-'+c.group+' · '+c.title);
    }
    if (!location.hash.startsWith('#g') && new URLSearchParams(location.search).has('group')) {
      const url = classUrl(location.href,active);
      if (url !== location.href) try { history.replaceState(null,'',url); } catch {}
    }
  }
  classPicker.onchange = () => {
    if (!letters.includes(classPicker.value)) return;
    applyClass(classPicker.value);
    refreshClasses();
    const selected = (grade === 'all' ? levels : [grade]).map(g=>g+'-'+chosen[g]);
    $('#classStatus').textContent = 'Вибрано '+selected.join(', ')+'. Посилання й QR-коди оновлено.';
  };
  function renderLastLab(){
    try{
      const data=JSON.parse(storage.get('p3d.lastLab','null'));
      const c=data&&cards.find(x=>x.slug===data.slug);
      if(!c||!letters.includes(data.group)){lastLabLink.hidden=true;return;}
      lastLabLink.href='#'+c.slug+'-'+encodeURIComponent(data.group);
      lastLabLink.querySelector('strong').textContent=c.g+'-'+data.group+' · '+c.title;
      lastLabLink.hidden=false;
    }catch{lastLabLink.hidden=true;}
  }
  const collator = new Intl.Collator('uk', { numeric:true, sensitivity:'base' });

  let timer;
  function notify(message) {
    const notice = $('#notice');
    clearTimeout(timer);
    notice.textContent = message;
    notice.hidden = false;
    timer = setTimeout(() => { notice.hidden = true; }, 2100);
  }

  function showView(mode) {
    root.dataset.view = mode === 'list' ? 'list' : 'cards';
    all('[data-viewmode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.viewmode === root.dataset.view));
  }
  showView(storage.get('physicsLayout'));
  all('[data-viewmode]').forEach(b => b.onclick = () => {
    showView(b.dataset.viewmode);
    storage.put('physicsLayout',root.dataset.view);
  });
  function setGrade(value,push) {
    grade = grades.includes(value) ? value : 'all';
    storage.put('p3d.grade',grade);
    if (push && requestedGrade() !== grade) {
      try { history.pushState(null,'','#'+grade); }
      catch { location.hash = grade; }
    }
  }
  setGrade(grade, false);
  const filterButton = $('#filterButton');
  function expandFilters(on) {
    filterButton.setAttribute('aria-expanded',on);
    filterButton.title = on ? 'Сховати фільтри' : 'Показати фільтри';
  }
  filterButton.onclick = () => expandFilters(filterButton.getAttribute('aria-expanded') !== 'true');
  mobile.addEventListener('change', () => expandFilters(false));
  function clearFilters() {
    q.value = topic.value = type.value = '';
    sort.value = 'default';
    expandFilters(false);
  }
  function filtered() {
    const nums = [...q.value.matchAll(/[№#]\s*0*(\d+)|(?:лабораторна|експериментальна|лр|ер)\s*0*(\d+)/giu)].map(m => +(m[1] || m[2]));
    const search = q.value.replace(/(\d+)\s*клас/giu,'').replace(/(лр|ер)\s*№?\s*0*(\d+)/giu,'$1 $2');
    const searchGrade = q.value.match(/(\d+)\s*клас/iu)?.[1];
    const terms = normalize(search).split(' ').filter(Boolean);
    const visible = cards.filter(c =>
      (grade === 'all' || grade === c.g) && (!searchGrade || searchGrade === c.g) &&
      (!topic.value || topic.value === c.topic) && (!type.value || type.value === c.type) &&
      nums.every(n => c.num === n) &&
      terms.every(t => {
        if (t === 'лр' || t === 'ер') return c.type === (t === 'лр' ? 'lab' : 'exp');
        if (/^\d+$/.test(t)) return c.num === +t || (!nums.length && c.g === t);
        return c.search.includes(t);
      })
    );
    const compare = {
      default:(a,b) => a.pos-b.pos,
      title:(a,b) => collator.compare(a.title,b.title),
      topic:(a,b) => collator.compare(a.topic,b.topic),
      number:(a,b) => (a.num||Infinity)-(b.num||Infinity)||a.pos-b.pos,
      grade:(a,b) => Number(b.g)-Number(a.g)
    };
    visible.sort(compare[sort.value] || compare.default);
    return visible;
  }
  const pageSize = 12;
  let catalogPage = 1, catalogPageKey = '', catalogPageCount = 1;
  const controls={q,topic,type,sort};
  function restoreFilters(){
    const params=new URLSearchParams(location.search);
    for(const [name,field] of Object.entries(controls)){
      const val=params.get(name)||'';
      if(field===q)field.value=val;
      else field.value=[...field.options].some(o=>o.value===val)?val:field.options[0].value;
    }
    catalogPage=Math.max(1,parseInt(params.get('page'),10)||1);
    catalogPageKey=JSON.stringify([grade,q.value,topic.value,type.value,sort.value]);
  }
  function saveFilters(){
    if(location.hash.startsWith('#g'))return;
    const url=new URL(location.href);
    for(const [name,field] of Object.entries(controls)){
      if(field.value&&(field===q||field.selectedIndex>0))url.searchParams.set(name,field.value);
      else url.searchParams.delete(name);
    }
    if(catalogPage>1)url.searchParams.set('page',catalogPage);else url.searchParams.delete('page');
    if(url.href!==location.href)try{history.replaceState(history.state,'',url)}catch{}
  }
  restoreFilters();
  function pageSlice(items, key) {
    if (key !== catalogPageKey) { catalogPage = 1; catalogPageKey = key; }
    catalogPageCount = Math.max(1, Math.ceil(items.length / pageSize));
    catalogPage = Math.min(catalogPage, catalogPageCount);
    const start = (catalogPage-1)*pageSize, end = Math.min(start+pageSize,items.length);
    $('#catalogPagination').hidden = catalogPageCount < 2;
    $('#catalogPrev').disabled = catalogPage === 1;
    $('#catalogNext').disabled = catalogPage === catalogPageCount;
    $('#catalogPageNumber').textContent = 'Сторінка '+catalogPage+' із '+catalogPageCount;
    $('#catalogPageRange').textContent = (items.length ? (start+1)+'–'+end : '0')+' із '+items.length;
    return items.slice(start,end);
  }
  function changeCatalogPage(delta) {
    catalogPage = Math.max(1,Math.min(catalogPageCount,catalogPage+delta));
    render();
    $('#catalog').focus({preventScroll:true});
    $('#catalog').scrollIntoView({block:'start'});
  }
  $('#catalogPrev').onclick = () => changeCatalogPage(-1);
  $('#catalogNext').onclick = () => changeCatalogPage(1);

  let lastMotionGrade = null, gradeMotionAnimations = [];
  function updateGradeMotion(value,items) {
    if (lastMotionGrade === value) return;
    const initial = lastMotionGrade === null;
    lastMotionGrade = value;
    gradeMotionAnimations.forEach(a => a.cancel());
    gradeMotionAnimations = [];
    if (reduced.matches || (initial && !items.some(c=>c.classList.contains("labPhoto")))) return;
    items.forEach((card,i) => {
      if (card.animate && card.classList.contains('labPhoto')) gradeMotionAnimations.push(card.animate(
        [{opacity:.4,transform:'translateY(12px)'},{offset:.53,opacity:1,transform:'translateY(-5px)'},{offset:.78,transform:'translateY(2px)'},{transform:'translateY(0)'}],
        {duration:480,delay:Math.min(i,7)*38,easing:'ease-out',fill:'backwards'}
      ));
      else if (!initial && card.animate) gradeMotionAnimations.push(card.animate(
        [{opacity:.22,transform:'translateY(10px)'},{opacity:1,transform:'translateY(0)'}],
        {duration:280,delay:Math.min(i,8)*18,easing:'cubic-bezier(.2,.7,.3,1)',fill:'backwards'}
      ));
    });
  }

  function render() {
    refreshClasses();
    const chosenLevel=grade==='all'?'7–11 класи':grade+' клас'+(+grade<10?' НУШ':'');
    $('#topicTop .metaLine p').textContent=chosenLevel+' · '+gradeCounts.get(grade)+' робіт';
    for(const a of all('#levelLinks [data-level]')){
      if(a.dataset.level===grade)a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    }
    renderLastLab();
    const matches = filtered();
    const visible = pageSlice(matches, JSON.stringify([grade,q.value,topic.value,type.value,sort.value]));
    const shown = new Set(visible),loadPictures=!selectedLab();
    for (const c of cards) {
      c.el.hidden = !shown.has(c);
      if(!c.el.hidden&&loadPictures){
        const img=c.el.querySelector('img');
        if(!img.hasAttribute('src')){
          if(visible.indexOf(c)<3)img.loading='eager';
          img.src=img.dataset.src;
        }
      }
    }
    // Reorder the actual elements, so Tab follows the visual sequence.
    const current = Array.from(works.children).filter(el => !el.hidden);
    if (visible.some((c,i) => current[i] !== c.el)) {
      const batch = document.createDocumentFragment();
      visible.forEach(c => batch.append(c.el));
      works.append(batch);
    }
    updateGradeMotion(grade,visible.map(c=>c.el));
    $('#status').textContent='Знайдено робіт: '+matches.length+' із '+gradeCounts.get(grade);
    saveFilters();
    const count=[topic.value,type.value,sort.selectedIndex].filter(Boolean).length;
    $('#filterCount').hidden=!count;
    $('#filterCount').textContent=String(count);
    filterButton.setAttribute('aria-label',count?'Фільтри, активних: '+count:'Фільтри');
    $('#clear').hidden = !q.value;
    $('#shortcut').hidden = !!q.value;
    sort.title = 'Сортування. '+sort.selectedOptions[0].textContent;
    [topic,type,sort].forEach(s => s.parentElement.classList.toggle('selected',s.selectedIndex !== 0));
    const extra = !!(topic.value || type.value || sort.selectedIndex);
    filterButton.classList.toggle('active',extra);
    const active = !!(extra || q.value);
    $('#actions').hidden = !visible.length || !active;
    $('#reset').hidden = !active;
    $('#description').textContent = [topic.value,type.selectedIndex ? type.selectedOptions[0].textContent : '',sort.selectedIndex ? sort.selectedOptions[0].textContent : ''].filter(Boolean).join(' · ');
    $('#description').hidden = !$('#description').textContent;
    empty.hidden = visible.length > 0;
  }
  function reset() {
    clearFilters();
    render();
    q.focus({preventScroll:true});
    if (q.getBoundingClientRect().top < 0) $('#catalog').scrollIntoView();
  }
  window.addEventListener('hashchange', () => {
    if (root.classList.contains('showLab')) return;
    const fromURL = requestedGrade();
    if (!fromURL || grades.includes(fromURL)) {

      setGrade(fromURL || storedGrade, false);restoreFilters();
      if(location.protocol !== 'file:') applyClass(new URLSearchParams(location.search).get('group'));
      render();
    }
  });
  q.oninput = render;
  $('#clear').onclick = () => { q.value=''; render(); q.focus(); };
  topic.onchange = type.onchange = sort.onchange = render;
  $('#reset').onclick = reset;
  $('#emptyAction').onclick = reset;
  $('#toTop').onclick = () => {
    $('#welcome').focus({preventScroll:true});
    window.scrollTo({top:0,behavior:reduced.matches ? 'instant' : 'smooth'});
  };
  if (/Mac|iPhone|iPad/.test(navigator.platform)) $('#shortcut').textContent = '⌘ K';
  document.addEventListener('keydown', e => {
    if (root.classList.contains('showLab') || $('#shareDialog').open) return;
    if ((e.ctrlKey || e.metaKey) && e.code === 'KeyK') {
      e.preventDefault();
      q.focus(); q.select();
    }
    if (e.key === 'Escape') {
      if (e.target === q && q.value) { e.preventDefault(); q.value=''; render(); }
      else if (filterButton.getAttribute('aria-expanded') === 'true') {
        expandFilters(false);
        filterButton.focus();
      }
    }
  });
  function sync() {
    showView(storage.get('physicsLayout',root.dataset.view));
    render();
  }
  window.addEventListener('storage', e => {
    if (!e.key || e.key==='physicsLayout' || e.key==='p3d.lastLab') sync();
  });
  window.addEventListener('pageshow', e => { if (e.persisted) sync(); });
  const share = $('#shareDialog'), shareUrl = $('#shareUrl'), canvas = $('#qrCanvas');
  function copyFeedback(message){if(share.open){const status=$('#shareStatus');status.textContent=message;status.hidden=false;}else notify(message);}
  async function copyLink(url) {
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(url);
      else throw Error('clipboard unavailable');
      copyFeedback('Посилання скопійовано');
    } catch {
      const field = document.createElement('textarea');
      field.value=url; field.style.cssText='position:fixed;left:-10000px;top:0';
      (share.open ? share : document.body).append(field); field.select();
      let ok=false; try{ok=document.execCommand('copy')}catch{} field.remove();
      if(ok) copyFeedback('Посилання скопійовано');
      else if(share.open) {
        shareUrl.focus();
        shareUrl.select();
        copyFeedback('Виділене посилання можна скопіювати вручну');
      }
    }
  }
  let shareCard, shareTrigger, sharePDF=false;
  function renderCode(pdfMode){
    const c=shareCard;
    sharePDF=pdfMode;
    const path=window.P3LabPDF[c.slug];
    const target=pdfMode?new URL(path,c.publicUrl).href:c.publicUrl;
    $('#qrPDF').setAttribute('aria-pressed',String(pdfMode));
    $('#qrWork').setAttribute('aria-pressed',String(!pdfMode));
    $('#shareStatus').hidden=true;
    $('#shareTitle').textContent=pdfMode?'QR-код інструкції':'Поділитися роботою';
    $('#shareName').textContent=(pdfMode?c.g+' клас':c.g+'-'+c.group)+' · '+c.el.querySelector('.kind').textContent+' · '+c.title;
    $('#savePDF').hidden=!pdfMode;
    $('#savePDF').href=path;
    $('#savePDF').download=path.split('/').pop();
    $('#shareDialog .shareNote').textContent=pdfMode?'Скануйте код, щоб відкрити PDF. Щоб зберегти файл на пристрої, скористайтеся кнопкою завантаження.':'Скануйте код, щоб відкрити інтерактивну роботу для вибраного класу.';
    $('#shareDialog .shareLabel').textContent=pdfMode?'Пряме посилання на PDF':'Посилання для учнів';
    canvas.setAttribute('aria-label',pdfMode?'QR-код PDF-інструкції':'QR-код інтерактивної роботи');
    shareUrl.value=target;
    const qr=new P3DQR.QRCode(-1,P3DQR.level.M); qr.addData(target);qr.make();
    const n=qr.getModuleCount(), size=8, dim=(n+8)*size;
    canvas.width=canvas.height=dim;
    const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,dim,dim);ctx.fillStyle='#000';
    for(let r=0;r<n;r++)for(let col=0;col<n;col++)if(qr.isDark(r,col))ctx.fillRect((col+4)*size,(r+4)*size,size,size);
  }
  $('#qrWork').onclick=()=>renderCode(false);
  $('#qrPDF').onclick=()=>renderCode(true);
  share.addEventListener('close',()=>{
    if(shareTrigger?.isConnected)shareTrigger.focus({preventScroll:true});
    shareTrigger=null;
  });
  async function openShare(c,trigger=null){
    const origin=frame;
    try{await Promise.all([loadAsset('qr'),loadAsset('pdf')])}
    catch{if(trigger)window.alert('Не вдалося завантажити QR-код');else notify('Не вдалося завантажити QR-код');return}
    if(origin!==frame||trigger&&!trigger.isConnected)return;
    shareTrigger=trigger;
    shareCard=c;
    renderCode(!!trigger);
    if(!share.open)share.showModal();
    share.scrollTop=0;
    $(trigger?'#qrPDF':'#qrWork').focus({preventScroll:true});
  }
  $('#closeShare').onclick=()=>share.close();
  $('#copyShare').onclick=()=>copyLink(shareUrl.value);
  $('#downloadQR').onclick=()=>{const a=document.createElement('a');a.href=canvas.toDataURL('image/png');const url=new URL(shareUrl.value);a.download=(sharePDF?shareCard.slug+'-PDF':decodeURIComponent(url.hash.slice(1)))+'_QR.png';a.click()};
  shareUrl.onclick=()=>shareUrl.select();
  share.addEventListener('click',e=>{if(e.target===share){const r=share.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)share.close()}});
  cards.forEach(c=>{
    c.el.querySelector('.qrBtn').onclick=()=>openShare(c);
  });
  for(const a of all('#levelLinks [data-level],#topicTop .p3HeaderLogo[href="#all"]')){
    a.addEventListener('click',ev=>{
      if(ev.button||ev.ctrlKey||ev.shiftKey||ev.metaKey||ev.altKey)return;
      ev.preventDefault();clearFilters();setGrade(a.dataset.level||'all',true);render();
    });
  }
  render();
  // A route names exactly one lab and class. No user-entered HTML is inserted.
  const portalTitle = document.title;
  const labHead='<script src="lab-assets/compat.js"></script><link rel="stylesheet" href="lab-assets/math.css"><script src="lab-assets/math.js"></script>';
  const scriptValue = value => JSON.stringify(value).replace(/</g,'\\u003c');
  window.P3LabParts=Object.create(null);
  window.P3LabModels=Object.create(null);
  const cache=new Map();
  function loadAsset(path){
    if(!cache.has(path))cache.set(path,new Promise((resolve,reject)=>{
      const el=document.createElement('script');
      el.src='lab-assets/'+path+'.js';
      el.onload=resolve;
      el.onerror=()=>{cache.delete(path);el.remove();reject(new Error(path))};
      document.head.append(el);
    }));
    return cache.get(path);
  }
  let activeLab, frame, savedView, loading=0, opener=null;
  $('#retryLab').onclick=()=>routeLab();
  document.addEventListener('click',e=>{
    const link=e.target.closest('a.open,#lastLabLink');
    if(link&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey)opener=link;
  });
  function exitLab(){
    if(savedView)history.back();
    else if(activeLab)location.replace('#'+activeLab.card.g);
  }
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!share.open&&frame&&!document.fullscreenElement&&!e.defaultPrevented)exitLab();
  });
  function selectedLab() {
    const [,prefix,number,letter] = /^#(g(?:[789]|1[01])-(?:l|er))(\d{1,2})(?:-([^/]+))?$/i.exec(location.hash) || [];
    const slug=prefix&&prefix.toLowerCase()+number.padStart(2,'0');
    const card = bySlug.get(slug);
    if (!card) return null;
    let group;
    try { group=decodeURIComponent(letter||'').trim().toUpperCase() } catch { return null }
    if (group && !letters.includes(group)) return null;
    const queryGroup=(new URLSearchParams(location.search).get('group')||'').trim().toUpperCase();
    return {card,group:group||(letters.includes(queryGroup)?queryGroup:chosen[card.g])};
  }
  function updateFrame(selection) {
    const {card,group}=selection;
    storage.put('p3d.lastLab',JSON.stringify({slug:card.slug,group}));
    const {ids,questions}=window.P3LabModels[card.slug];
    const original=ids.map(i=>window.P3LabParts[i]).join('').replace('@@CLASS@@',group);
    const setup=[
      'window.__p3LabSlug='+scriptValue(card.slug),
      'window.__p3qLabTitle='+scriptValue(card.g+' клас · '+card.title),
      'window.__p3qLabQuestions='+scriptValue(questions)
    ].join(';\n');
    const labUI='<script>'+setup+';</script><script src="lab-assets/workspace.js"></script>';
    const html=original
      .replace('</title>',()=>'</title>\n'+labHead)
      .replace('</head>',()=>'<link rel="stylesheet" href="lab-assets/workspace.css"><link rel="stylesheet" href="assets/css/theme.css">\n</head>')
      .replace('</body>',()=>labUI+'\n</body>');
    const panel=document.createElement('iframe');
    panel.id='labFrame';
    panel.title=card.g+'-'+group+' · '+card.title;
    panel.setAttribute('allow','fullscreen; microphone');
    panel.setAttribute('aria-busy','true');
    panel.addEventListener('load',()=>{
      if(panel!==frame) return;
      panel.removeAttribute('aria-busy');
      const doc=panel.contentDocument;
      doc.addEventListener('keydown',e=>{
        if(e.key!=='Escape'||e.repeat||e.defaultPrevented||document.fullscreenElement||doc.fullscreenElement)return;
        if(doc.querySelector('dialog[open],.expanded,.bigV,.p3q-full-fallback')||
          [...doc.querySelectorAll('#pilotTest,#deck,#labPresentation,[role="dialog"]')].some(el=>el.getClientRects().length))return;
        if(e.target.closest('input,textarea,select,[contenteditable=true]')){e.target.blur();return}
        if(panel===frame){e.preventDefault();exitLab()}
      },true);
      const pdfFiles=window.P3LabPDF;
      const old=doc.querySelector('#openLabPresentation, #show');
      if(old && pdfFiles[card.slug]){
        const pdf=doc.createElement('a');
        pdf.id='p3LabPDF';
        pdf.href=new URL(pdfFiles[card.slug],document.baseURI).href;
        pdf.target='_blank';pdf.rel='noopener';
        pdf.title='Інструкція у PDF · відкрити або роздрукувати';
        pdf.setAttribute('aria-label','Відкрити інструкцію у форматі PDF в новій вкладці — '+card.title);
        pdf.innerHTML='<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M14 3H5v18h14V8zM14 3v5h5M9 12h6M9 16h5"/></svg>PDF';
        const style=doc.createElement('style');
        style.textContent=`
        body>header.labHeader.p3CompactHeader .labTools.p3CompactTools.p3q-top-tools>button.p3ToolInstruction:is(#show,#openLabPresentation){width:44px!important;min-width:44px!important;max-width:44px!important;padding:0!important;flex:0 0 44px!important;gap:0!important}
        body>header.labHeader.p3CompactHeader .p3CompactTools>.p3ToolInstruction::before{display:block!important}
        #p3LabPDF{display:inline-flex!important;align-items:center;justify-content:center;gap:5px;box-sizing:border-box;min-width:72px;height:44px;padding:0 10px;margin-left:7px;border:1px solid #92c8c2;border-radius:11px;background:#ecfaf7;color:#06655d!important;font:700 14px system-ui;text-decoration:none;white-space:nowrap;flex:none}
        #p3LabPDF:hover{background:#d5f5ef}#p3LabPDF:focus-visible{outline:3px solid #1556cf;outline-offset:2px}
        @media(min-width:1500px){#p3LabPDF{height:50px;font-size:16px}}
        @media(max-width:530px){
        body>header.labHeader.p3CompactHeader .labTools.p3CompactTools.p3q-top-tools:has(#p3LabPDF){grid-template-columns:44px minmax(68px,1fr) 44px 44px!important;gap:5px!important}
        #p3LabPDF{margin:0;padding:0 4px;min-width:0;font-size:13px;gap:3px}}
        @media(max-width:355px){#p3LabPDF svg{display:none}body>header.labHeader.p3CompactHeader .labTools.p3CompactTools.p3q-top-tools:has(#p3LabPDF){grid-template-columns:44px minmax(48px,1fr) 44px 44px!important}}
        @media print{#p3LabPDF{display:none!important}}`;
        const code=doc.createElement('button');
        code.id='p3PDFCode';code.type='button';code.title='QR-код і завантаження PDF';
        code.setAttribute('aria-label',code.title);code.setAttribute('aria-haspopup','dialog');
        code.innerHTML='<svg width="21" height="21" viewBox="0 0 21 21" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M1 1h8v8H1zM3 3v4h4V3zM12 1h8v8h-8zM14 3v4h4V3zM1 12h8v8H1zM3 14v4h4v-4z"/><path d="M4 4h2v2H4zM15 4h2v2h-2zM4 15h2v2H4zM11 11h3v3h-3zM16 11h4v2h-4zM14 14h3v3h-3zM11 16h2v4h-2zM18 14h2v6h-2zM14 18h2v2h-2z"/></svg>';
        code.onclick=()=>openShare({...card,group,publicUrl:classLabURL(card,group)},code);
        style.textContent+=`
        body>header.labHeader.p3CompactHeader .p3CompactTools #p3PDFCode{box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;flex:0 0 44px;width:44px;min-width:44px;height:44px;padding:0;margin:0 0 0 7px;border-radius:11px;border:1px solid #b9cdea;background:#eef5ff;color:#174a98;cursor:pointer}
        #p3PDFCode:hover{box-shadow:inset 0 0 0 1px #1556cf}
        #p3PDFCode:focus-visible{outline:3px solid #1556cf;outline-offset:2px}
        @media(min-width:1500px){body>header.labHeader.p3CompactHeader .p3CompactTools #p3PDFCode{height:50px}}
        @media(max-width:530px){
        body>header.labHeader.p3CompactHeader .labTools.p3CompactTools.p3q-top-tools:has(#p3PDFCode){grid-template-columns:44px minmax(44px,1fr) 44px 44px 44px!important;gap:4px!important}
        body>header.labHeader.p3CompactHeader .p3CompactTools #p3PDFCode{margin:0}}
        @media print{#p3PDFCode{display:none!important}}`;
        doc.head.append(style);old.after(pdf,code);
      }

      panel.focus({preventScroll:true});
    },{once:true});
    panel.srcdoc=html;
    if (frame) frame.remove();
    frame=panel;
    activeLab=selection;
    document.title=panel.title+' · Фізика 3D';
    root.classList.add('showLab');
    document.body.append(panel);
  }
  async function routeLab(initial=false) {
    if(share.open)share.close();
    const request=++loading;
    $('#loadError').hidden=true;
    works.removeAttribute('aria-busy');
    const selection=selectedLab();
    if (selection) {
      if (activeLab && selection.card===activeLab.card && selection.group===activeLab.group) return;
      works.setAttribute('aria-busy','true');
      try{
        const row=window.P3LabCards[selection.card.pos];if(row.standalone)return;
        await Promise.all([loadAsset('pdf'),...row.deps.map(name=>loadAsset('models/'+name))]);
      }catch(error){
        if(request===loading){
          works.removeAttribute('aria-busy');
          $('#loadError').hidden=false;
          $('#retryLab').focus();
        }
        return;
      }
      if(request!==loading)return;
      works.removeAttribute('aria-busy');
      if (frame && activeLab) {
        // A second direct lab URL must return to its own catalogue.
        savedView=null;

        clearFilters();
        setGrade(selection.card.g,false);
        applyClass(selection.group);
        render();
      }
      if (!frame) {
        if (!opener && (initial || (grade!=='all' && grade!==selection.card.g) || chosen[selection.card.g]!==selection.group)) {
          clearFilters();setGrade(selection.card.g,false);
          applyClass(selection.group);
          render();
        } else {
          savedView={y:window.scrollY,link:opener||selection.card.link};
        }
        if (share.open) share.close();

      }
      opener=null;updateFrame(selection);
      return;
    }
    opener=null;
    if (!frame) return;
    const old=activeLab;
    frame.remove();
    frame=activeLab=null;
    root.classList.remove('showLab');
    document.title=portalTitle;
    renderLastLab();
    const previous=savedView;
    savedView=null;
    const requested=requestedGrade();
    const explicitGrade=grades.includes(requested)&&requested!==grade;
    if (explicitGrade) {
      clearFilters();setGrade(requested,false);
      if(requested===old.card.g)applyClass(old.group);
      render();
    } else if (!previous) {
      applyClass(old.group);
      const pos=filtered().indexOf(old.card);
      if(pos>=0)catalogPage=Math.floor(pos/pageSize)+1;
      render();
    }
    if(previous&&!explicitGrade)render();
    const saved=explicitGrade?null:previous;
    const target=(saved?.link?.getClientRects().length?saved.link:null) || (old.card.link.getClientRects().length?old.card.link:$('#welcome'));
    target.focus({preventScroll:true});
    if(!saved&&target!==$('#welcome'))target.scrollIntoView({block:'center'});
    else window.scrollTo({top:saved?.y||0,behavior:'instant'});
  }
  window.addEventListener('message',event=>{
    if (!frame || event.source!==frame.contentWindow) return;
    if(event.data==='physics:restart') updateFrame(activeLab);
    if(event.data==='physics:catalog'){
      exitLab();
    }
  });
  window.addEventListener('hashchange',()=>routeLab());
  routeLab(true);

})();
