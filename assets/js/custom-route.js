/* Overrides keep old #gX-pYY[-b/-c] URLs. No fetch or server dependency. */
(()=>{
 const norm=()=>{let key;try{key=decodeURIComponent(location.hash.slice(1)).toLowerCase()}catch{return ''}return window.p3NormalizeLessonRoute?window.p3NormalizeLessonRoute('#'+key):key};
 function route(){
  const key=norm(),base=key.replace(/-quiz$/,'');
  if(window.P3DisabledRoutes?.includes(base)){location.replace(location.pathname+location.search+'#catalog');return}
  if(window.P3CustomRoutes?.[key]){
   try{localStorage.setItem('p3d.lastLesson',key)}catch{}
   location.replace(new URL(window.P3CustomRoutes[key],location.href));return;
  }
  if(location.pathname.endsWith('/labs.html')){
   const slug=/^g(?:[789]|1[01])-(?:l|er)\d{2}/.exec(key)?.[0];
   if(window.P3DisabledLabs?.includes(slug)){location.replace('labs.html#'+slug.split('-')[0].slice(1));return}
   if(window.P3CustomLabs?.[slug]){
    const target=new URL(window.P3CustomLabs[slug],location.href);
    target.searchParams.set('group',decodeURIComponent(location.hash.slice(1)).slice(slug.length+1)||'А');
    location.replace(target.href);
   }
  }
 }
 route();window.addEventListener('hashchange',route,true);
})();
