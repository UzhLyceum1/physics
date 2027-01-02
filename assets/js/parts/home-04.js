
// The normal links also work offline and when speculative loading is disabled.
(()=>{
 const net=navigator.connection;
 if(!location.protocol.startsWith('http')||net?.saveData||/2g/.test(net?.effectiveType||''))return;

 const queued=new Set();
 function warm(href,as){
  if(queued.has(href))return;
  queued.add(href);
  const l=document.createElement('link');l.rel='prefetch';l.as=as;l.href=href;
  document.head.append(l);
 }
 function select(e){
  const a=e.target.closest('a.tile,a.card.lesson,a.demo,a.card.astro');
  if(!a||!a.hash)return;
  const page=a.getAttribute('href').split('#')[0];
  if(!page)return;
  if(net?.effectiveType!=='3g')warm(page,'document');
  if(page!=='lessons-10-11.html')return;
  warm('lessons-catalog.js?v=228-astro','script');
  warm('lessons-data/assets/lessons.css?v=day2','style');
  warm('lessons-data/assets/math.js','script');
 }
 for(const event of ['pointerover','focusin','touchstart'])document.addEventListener(event,select,{passive:true});
})();

