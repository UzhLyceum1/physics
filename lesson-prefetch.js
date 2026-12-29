// The normal links also work offline and when speculative loading is disabled.
(()=>{
 const net=navigator.connection;
 if(!location.protocol.startsWith('http')||net?.saveData||/2g/.test(net?.effectiveType||''))return;
 const home=document.documentElement.dataset.section==='home';
 const queued=new Set();
 function warm(href,as){
  if(queued.has(href))return;
  queued.add(href);
  const l=document.createElement('link');l.rel='prefetch';l.as=as;l.href=href;
  document.head.append(l);
 }
 function common(){
  warm('lessons-catalog.js?v=5','script');
  warm('lessons-data/assets/lessons.css?v=day2','style');
  warm('lessons-data/assets/math.js','script');
 }
 function select(e){
  const a=e.target.closest('a.tile,a.lesson');
  if(!a)return;
  if(!home){
   common();
   if(net?.effectiveType!=='3g'){
    warm('lessons-7-9.html','document');warm('lessons-10-11.html','document');warm('astronomy.html','document');
    for(const file of ['g7-p14.webp','g8-p39.webp','g9-p26.webp?v=day2'])
     warm('lessons-data/previews/'+file,'image');
   }
   return;
  }
  warm(a.getAttribute('href').split('#')[0],'document');
  const tag=a.hash.slice(1);
  if(/^g(11f?|10|[789])$/.test(tag)){
   const suffix=/^g[78]$/.test(tag)?'':'?v=day2';
   for(const id of ['01','02'])warm('lessons-data/previews/'+tag+'-p'+id+'.webp'+suffix,'image');
  }
 }
 for(const event of ['pointerover','focusin','touchstart'])document.addEventListener(event,select,{passive:true});
 if(!home)return;
 common();
 if(net?.effectiveType!=='3g'){
  for(const a of document.querySelectorAll('a.tile'))warm(a.getAttribute('href').split('#')[0],'document');
 }
})();
