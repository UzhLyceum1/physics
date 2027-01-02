const initialWorkshop=document.getElementById('workshop').innerHTML,initialLens=document.getElementById('lens').cloneNode(true);
function releasePlayer(){
 window.disposeLesson?.();
 const w=document.getElementById('workshop'),test=document.getElementById('pilotTest');
 // Keep the button that owns the fullscreen listener when replacing the player.
 const full=w.querySelector('#demoFull');
 w.innerHTML=initialWorkshop;w.className='';
 if(full)w.querySelector('#demoFull')?.replaceWith(full);
 if(test)w.append(test);
 document.getElementById('lens').replaceWith(initialLens.cloneNode(true));
 document.querySelectorAll('dialog.photo16').forEach(x=>x.remove());
 document.body.className='';
 for(const key of ['scopeView','scopeLens','setScope','resetScope','p3Orbit','refreshOrbit','palmGeometry'])delete window[key];
}
function mountPlayer(grade){
 return new Promise((resolve,reject)=>{
  const js=document.createElement('script');js.src='lessons-data/players/g'+grade+'.js';
  js.onload=()=>{js.remove();resolve()};js.onerror=()=>{js.remove();reject(Error('Не вдалося завантажити '+js.src))};
  document.body.append(js);
 });
}
