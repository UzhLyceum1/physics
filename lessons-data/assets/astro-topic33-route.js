
(()=>{
"use strict";
let loading=false;
let frame=null, previousRoute='', savedY=0;
const isTopic = id => /^g11-p33(?:-[bc])?(?:-quiz)?$/.test(id);
const title='Гравітаційні маневри космічних апаратів';
function setTitle(id){document.title=title+(id.endsWith('-quiz')?' · Перевір себе':'')+' · Фізика 3D';}
window.P3Topic33Route = hash => {
  const id=p3NormalizeLessonRoute(hash);
  if(!isTopic(id))return;
  history.replaceState(null,'','#'+id);
  previousRoute=id;
  if(!window.P3Topic33Source){if(!loading){loading=true;const s=document.createElement('script');s.src='lessons-data/players/astro-topic33-source.js';s.onload=()=>{loading=false;renderTopic()};s.onerror=()=>{loading=false;console.error('§33 source unavailable')};document.head.append(s)}return;}
  setTitle(id);
  if(!id.endsWith('-quiz'))try{localStorage.setItem('p3d.lastLesson',id)}catch{}
};
function renderTopic(){
  const id=p3NormalizeLessonRoute(location.hash);
  if(!isTopic(id)){
    if(frame){frame.remove();frame=null;document.body.classList.remove('p3-topic33-open');previousRoute='';if(!/^g11-p\d/.test(id))requestAnimationFrame(()=>scrollTo(0,savedY));}
    return;
  }
  if(!window.P3Topic33Source){if(!loading){loading=true;const s=document.createElement('script');s.src='lessons-data/players/astro-topic33-source.js';s.onload=()=>{loading=false;renderTopic()};s.onerror=()=>{loading=false;console.error('§33 source unavailable')};document.head.append(s)}return;}
  setTitle(id);
  if(!id.endsWith('-quiz'))try{localStorage.setItem('p3d.lastLesson',id)}catch{}
  if(!frame){
    savedY=scrollY;
    frame=document.createElement('iframe');
    frame.id='p3-topic33-frame';frame.title='Астрономія · § 33 · '+title;
    frame.setAttribute('allow','fullscreen');frame.allowFullscreen=true;
    frame.srcdoc=window.P3Topic33Source;
    document.body.classList.add('p3-topic33-open');
    document.body.append(frame);
  }else if(previousRoute!==id){
    frame.contentWindow?.P3ApplyEmbeddedRoute?.();
  }
  previousRoute=id;
}
window.addEventListener('hashchange',renderTopic);
renderTopic();
})();
