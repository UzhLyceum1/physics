
window.p3NormalizeLessonRoute=function(hash){
 let id=String(hash||'').replace(/^#/,'').toLowerCase();
 const found=/^(?:(g(?:7|8|9|10|11f?))-)?p(\d{1,2})(-[bc])?(-quiz)?$/.exec(id);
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
 if(dest!=='.html'&&dest!==location.pathname.split('/').pop()&&!params.has('all')){location.replace(dest+location.search+location.hash);return true}
 if(section==='home'&&(key==='catalog'||params.has('q'))){const x=new URLSearchParams(location.search);x.set('all','1');location.replace('lessons-7-9.html?'+x+'#catalog');return true}
 return false
};
movePage();
if(section==='home')window.addEventListener('hashchange',movePage);
