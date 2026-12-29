/* Compact laboratory navigation: keep the existing work header, without a second portal banner. */
window.p3MountLabHeader=function(frame){
 try{
  const doc=frame.contentDocument;
  if(!doc||!doc.body||doc.body.classList.contains('p3WorkbenchLab'))return;
  const link=doc.createElement('link');link.rel='stylesheet';link.href=new URL('portal.css',location.href).href;doc.head.append(link);
  const workCSS=doc.createElement('link');workCSS.rel='stylesheet';workCSS.href=new URL('workbench.css',location.href).href;doc.head.append(workCSS);
  doc.body.classList.add('p3LabFrame');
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
  // Add home and page fullscreen to the existing work title panel, not a separate header.
  const header=doc.querySelector('body > header.labHeader.p3WorkHeader');
  const actions=header?.querySelector('.p3CompactTools');
  if(header&&actions){
   const home=doc.createElement('a');
   home.className='p3WorkButton p3LabHome p3ProjectBrand';
   home.href=new URL('index.html',location.href).href;home.target='_parent';
   home.title='На головну';home.setAttribute('aria-label','Фізика 3D — головна сторінка');
   home.innerHTML=`<svg class="atom" viewBox="0 0 44 44" aria-hidden="true"><ellipse cx="22" cy="22" rx="20" ry="7.7" fill="none" stroke="currentColor" stroke-width="2.6" transform="rotate(0 22 22)"></ellipse><ellipse cx="22" cy="22" rx="20" ry="7.7" fill="none" stroke="currentColor" stroke-width="2.6" transform="rotate(60 22 22)"></ellipse><ellipse cx="22" cy="22" rx="20" ry="7.7" fill="none" stroke="currentColor" stroke-width="2.6" transform="rotate(120 22 22)"></ellipse><circle cx="22" cy="22" r="4.4" fill="#ffac13"></circle><circle cx="35" cy="9" r="3" fill="currentColor"></circle></svg><span class="p3BrandText">Фізика <b>3D</b></span>`;
   header.append(home);
   const full=doc.createElement('button');
   full.id='p3LabFullscreen';full.type='button';full.className='p3WorkButton p3WorkIcon';
   full.title='Повноекранний режим';full.setAttribute('aria-label',full.title);
   full.setAttribute('aria-pressed','false');
   full.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/></svg>';
   actions.append(full);full.hidden=!doc.fullscreenEnabled;
   full.addEventListener('click',async()=>{try{if(doc.fullscreenElement)await doc.exitFullscreen();else await doc.documentElement.requestFullscreen()}catch{}});
   doc.addEventListener('fullscreenchange',()=>full.setAttribute('aria-pressed',String(!!doc.fullscreenElement)));
   const css=doc.createElement('style');
   css.textContent=`
    @media screen{
     body.p3UnifiedLab.p3WorkbenchLab:not(.expanded):not(.bigV):not(.big):not(.p3q-full-fallback){padding-top:var(--wb-gap)!important}
     body.p3WorkbenchLab:not(.expanded):not(.bigV)>header.labHeader.p3CompactHeader.p3WorkHeader{grid-template-columns:var(--wb-control) minmax(0,1fr) auto auto!important;grid-template-areas:"home heading actions portalHome"!important}
     body.p3WorkbenchLab>header.labHeader.p3WorkHeader .p3LabHome{grid-area:portalHome!important;color:#2156e4!important;justify-self:end;gap:6px!important;width:auto!important;max-width:none!important;padding:0 7px!important}
     body.p3WorkbenchLab>header.labHeader.p3WorkHeader .p3LabHome svg{width:30px!important;height:30px!important;display:block;flex:none}
     body.p3WorkbenchLab>header.labHeader.p3WorkHeader .p3LabHome .p3BrandText{font:800 clamp(17px,1.45vw,21px)/1.1 Onest,system-ui,Arial,sans-serif!important;letter-spacing:-.045em;color:#162e50;white-space:nowrap}
     body.p3WorkbenchLab>header.labHeader.p3WorkHeader .p3LabHome .p3BrandText b{color:#2056c5}
     body.p3WorkbenchLab>header.labHeader.p3WorkHeader #p3LabFullscreen svg{width:24px!important;height:24px!important;display:block}
     body.p3WorkbenchLab>header.labHeader.p3WorkHeader #p3LabFullscreen[hidden]{display:none!important}
     body.p3WorkbenchLab>header.labHeader.p3WorkHeader #p3LabFullscreen[aria-pressed=true]{background:var(--wb-blue)!important;color:white!important}
    }
    @media screen and (max-width:1050px){
     body.p3WorkbenchLab:not(.expanded):not(.bigV)>header.labHeader.p3CompactHeader.p3WorkHeader{grid-template-columns:var(--wb-control) minmax(0,1fr) auto!important;grid-template-areas:"home heading portalHome" "actions actions actions"!important}
    }
    @media screen and (max-width:640px){
     body.p3WorkbenchLab:not(.expanded):not(.bigV)>header.labHeader.p3CompactHeader.p3WorkHeader{grid-template-columns:var(--wb-control) minmax(0,1fr) auto!important;grid-template-areas:"home portalHome portalHome" "heading heading heading" "actions actions actions"!important}
    }
    @media screen and (max-width:540px){
     body.p3WorkbenchLab>header.labHeader.p3WorkHeader .p3WorkActions.p3CompactTools.p3q-top-tools{grid-template-columns:minmax(0,1fr) minmax(0,1.15fr) 44px 44px!important}
     body.p3WorkbenchLab>header.labHeader.p3WorkHeader .p3WorkActions.p3CompactTools.p3q-top-tools:has(#p3LabFullscreen[hidden]){grid-template-columns:minmax(0,1fr) minmax(0,1.15fr) 44px!important}
    }
    @media print{.p3LabHome,#p3LabFullscreen{display:none!important}}
   `;
   doc.head.append(css);
  }
 }catch(e){console.warn('Portal navigation:',e);}
};
