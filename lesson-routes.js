window.p3NormalizeLessonRoute=function(hash){
 let id=String(hash||'').replace(/^#/,'').toLowerCase().replace(/^g9-p15-d(?=-quiz$|$)/,'g9-p15-b');
 const found=/^(?:(g(?:7|8|9|10|11f?))-)?p(\d{1,2})(-[bcd])?(-quiz)?$/.exec(id);
 if(found)return (found[1]||'g7')+'-p'+found[2].padStart(2,'0')+(found[3]||'')+(found[4]||'');
 return id;
};

if(!Element.prototype.replaceChildren)Element.prototype.replaceChildren=function(...nodes){this.textContent='';this.append(...nodes)};
const section=document.documentElement.dataset.section;
const params=new URLSearchParams(location.search);
window.P3Grades=params.has('all')?[]:section==='middle'?[7,8,9]:section==='upper'?[10,111]:[11];
window.pageFor=id=>({'g7':'lessons-7-9','g8':'lessons-7-9','g9':'lessons-7-9','g10':'lessons-10-11','g11f':'lessons-10-11','g11':'astronomy'}[id.split('-')[0]]||'')+'.html';
window.movePage=()=>{
 const key=p3NormalizeLessonRoute(location.hash),dest=pageFor(key);
 // The global search still lists every course. Astronomy has its own bundled player.
 if(params.has('all') && section==='home'){
  const target=new URL(dest==='.html'?'lessons-7-9.html':dest,location.href);
  const query=new URLSearchParams(location.search);
  if(dest!=='.html')query.delete('all');
  target.search=query.toString();
  target.hash=key||'catalog';
  location.replace(target.href);
  return true;
 }
 if(params.has('all') && dest==='astronomy.html' && /^g11-p/.test(key) && section!=='sky'){
  const target=new URL(dest,location.href);
  target.hash=key;
  location.replace(target.href);
  return true;
 }
 if(dest!=='.html'&&dest!==location.pathname.split('/').pop()&&!params.has('all')){location.replace(dest+location.search+location.hash);return true}
 if(section==='home'&&(key==='catalog'||params.has('q'))){const x=new URLSearchParams(location.search);x.set('all','1');location.replace('lessons-7-9.html?'+x+'#catalog');return true}
 return false
};
movePage();
if(section==='home')window.addEventListener('hashchange',movePage);

// Deep links start fetching the scene while the document is parsed.
if(section!=='home'&&!(params.has('all')&&/^g11-p/.test(p3NormalizeLessonRoute(location.hash)))&&/-p\d+/.test(p3NormalizeLessonRoute(location.hash))){
 document.documentElement.classList.add('opening-lesson');
 for(const src of ['lessons-player-v3.js?v=coil5','scope.js?v=coil5','lessons-data/assets/quiz.js?v=coil5',...(section==='sky'?[]:['spatial.js?v=fast1'])]){
  const l=document.createElement('link');l.rel='preload';l.as='script';l.href=src;document.head.append(l);
 }
}

(()=>{
 const grade=location.hash.slice(1),net=navigator.connection;
 if(section==='home'||!/^g(11f?|10|[789])$/.test(grade)||params.has('q')||net?.saveData||/2g/.test(net?.effectiveType||''))return;
 for(const n of (innerWidth<600?['01']:['01','02'])){
  const img=document.createElement('link');
  img.rel='preload';img.as='image';img.href='lessons-data/previews/'+grade+'-p'+n+'.webp'+'?v=photo1';
  document.head.append(img);
 }
})();
