/* Mount the same portal navigation above each lab workspace. */
window.p3MountLabHeader=function(frame){
 try{
  const doc=frame.contentDocument, source=document.getElementById('portalHeader');
  if(!doc||!doc.body||!source||doc.getElementById('portalHeader'))return;
  const link=doc.createElement('link');link.rel='stylesheet';link.href=new URL('portal.css',location.href).href;doc.head.append(link);
  const workCSS=doc.createElement('link');workCSS.rel='stylesheet';workCSS.href=new URL('workbench.css',location.href).href;doc.head.append(workCSS);
  const banner=doc.createElement('div');banner.id='portalHeader';banner.setAttribute('role','banner');banner.innerHTML=source.innerHTML;
  doc.body.classList.add('p3LabFrame');doc.body.prepend(banner);
  // Same workspace contract for juniors and seniors; no simulation or report node is moved.
  const map={
   'body > header.labHeader.p3CompactHeader':'p3WorkHeader',
   'body > header .labHeading':'p3WorkHeading',
   'body > header .p3LabMeta':'p3WorkMeta',
   'body > header .p3CompactTools':'p3WorkActions',
   'body > header .p3ToolBack':'p3WorkBack p3WorkButton',
   'body > header .p3CompactTools > button':'p3WorkButton',
   'body > header .p3ToolQuiz':'p3WorkPrimary',
   'body > header .p3ToolFull,body > header .p3ToolReset':'p3WorkIcon',
   '.p3LabChoices':'p3WorkChooser',
   '.p3LabWorkspace':'p3WorkGrid',
   '.p3LabCard':'p3WorkCard',
   '.p3LabModel':'p3WorkModel',
   '.p3LabGuide':'p3WorkGuide',
   '.p3LabResults':'p3WorkResults',
   '.p3LabReport':'p3WorkReport',
   '.p3LabScene':'p3WorkScene',
   '.p3LabSectionTitle':'p3WorkSectionTitle',
   '.p3LabButton':'p3WorkButton'
  };
  for(const [selector,classes] of Object.entries(map)){
   doc.querySelectorAll(selector).forEach(el=>el.classList.add(...classes.split(' ')));
  }
  doc.body.classList.add('p3WorkbenchLab');
  // Keep one page fullscreen control. Preserve each model's own enlarged view.
  const extra=doc.querySelector('header .p3ToolFull');
  const modelZoom=doc.querySelector('.viewBar .fullBtn');
  if(extra && extra.id==='wideV' && !modelZoom){
   const toolbar=doc.querySelector('#toolbar')||doc.querySelector('.p3WorkModel');
   if(toolbar){
    extra.classList.remove('p3ToolFull','p3WorkIcon','p3q-top-full');
    extra.classList.add('p3LabButton','modelZoom');
    toolbar.append(extra);
   }
  }else if(extra){ extra.remove(); }
  const zoom=modelZoom||doc.querySelector('.modelZoom');
  if(zoom){
   function labelZoom(){
    const active=doc.body.matches('.expanded,.bigV');
    const label=active?'Згорнути установку':'Збільшити установку';
    zoom.classList.add('modelZoom');
    zoom.textContent=label;zoom.title=label;
    zoom.setAttribute('aria-label',label);zoom.setAttribute('aria-pressed',String(active));
   }
   labelZoom();
   new MutationObserver(labelZoom).observe(doc.body,{attributes:true,attributeFilter:['class']});
  }
  for(const a of banner.querySelectorAll('a')){if(!a.classList.contains('schoolPortalLink'))a.target='_parent';if(a.getAttribute('href')?.startsWith('#'))a.href=new URL('labs.html#'+(location.hash.match(/^#g(7|8|9|10|11)-/i)?.[1]||'all'),location.href).href;}
  const board=banner.querySelector('#boardMode'),full=banner.querySelector('#fullscreen'),parentBoard=source.querySelector('#boardMode');
  function syncBoard(){const on=parentBoard.getAttribute('aria-pressed')==='true';board.setAttribute('aria-pressed',String(on));doc.documentElement.dataset.board=on?'yes':'no';doc.body.classList.toggle('p3PortalBoard',on);}
  syncBoard();board.addEventListener('click',()=>{parentBoard.click();syncBoard()});
  full.hidden=!doc.fullscreenEnabled;full.addEventListener('click',async()=>{try{if(doc.fullscreenElement)await doc.exitFullscreen();else await doc.documentElement.requestFullscreen()}catch{}});
  doc.addEventListener('fullscreenchange',()=>full.setAttribute('aria-pressed',String(!!doc.fullscreenElement)));
 }catch(e){console.warn('Portal navigation:',e);}
};
