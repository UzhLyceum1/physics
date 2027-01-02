
(()=>{
'use strict';
const $=id=>document.getElementById(id),stage=$('stage'),lens=$('lens'),box=document.createElement('div');
box.id='scopePanel';box.hidden=true;stage.after(box);
box.innerHTML='<div class="scopeRow"><button type="button" aria-label="Зменшити масштаб"><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M1 7h12" stroke="currentColor" stroke-width="2"/></svg></button><button type="button" title="Відновити масштаб" aria-label="Відновити масштаб">100%</button><button type="button" aria-label="Збільшити масштаб">+</button><span></span></div><div class="scopeKey"></div>';
const[minus,reset,plus]=box.querySelectorAll('button'),hint=box.querySelector('span'),keyBox=box.lastChild;
const style=document.createElement('style');
style.textContent=`
#scopePanel[hidden],#scopePanel [hidden]{display:none!important}
#scopePanel{flex:none;min-width:0;padding:6px 0;font:500 14px/1.4 Onest,system-ui;color:#28466a;background:white}
#scopePanel .scopeRow{display:flex;align-items:center;flex-wrap:wrap}
#scopePanel button{font:700 19px/1 system-ui;color:#174b98;background:#f3f7ff;border:1px solid #c9daf0;border-radius:10px;margin:2px 4px 2px 0;min-width:39px;min-height:38px;padding:5px;cursor:pointer}
#scopePanel button:nth-child(2){font-size:14px;min-width:61px}
#scopePanel button:disabled{color:#78899d;cursor:default}
#scopePanel button:enabled:hover{background:#deedff}
#scopePanel .scopeRow span{flex:1 1 94px;margin-left:4px;font-size:13px;overflow-wrap:anywhere}
#scopePanel .scopeKey{display:flex;flex-wrap:wrap;margin:4px 2px 0}
#scopePanel .scopeKey span{display:inline-block;margin:4px 14px 0 0;max-width:calc(100% - 14px);overflow-wrap:anywhere}
#scopePanel .scopeKey b{color:#15417c;font-size:15px}
#lens #scopePanel{padding:4px 10px}
#lens #scopePanel .scopeRow>button:not(.moveView),#lens #scopePanel .scopeRow span{display:none}
#scopePanel button.moveView{font-size:13px;padding:5px 9px}
#scopePanel button.moveView[aria-pressed=true]{color:white;background:#174b98}
#stage.orbitActive+#scopePanel .scopeKey b[data-name="B"]{color:#00767d}
#stage.orbitActive+#scopePanel .scopeKey b[data-name="I"],#stage.orbitActive+#scopePanel .scopeKey b[data-name="v"]{color:#a04706}
#stage.orbitActive+#scopePanel .scopeKey b[data-name^="F"]{color:#7040ce}
#lens #scopePanel .scopeKey{margin:0}
#stage.scopeOn{overflow:hidden!important}
#stage.scopeOn:not(.orbitActive).scopeClose canvas{cursor:grab!important;touch-action:none}
#stage.scopeOn.scopeClose #real7,#stage.scopeOn.scopeClose #figure{transform-origin:0 0;transform:translate(var(--mx),var(--my)) scale(var(--mz))}
#lens #stage.scopeOn #real7{width:100%!important;height:100%!important;object-fit:contain}
#lens #stage.scopeOn.orbitActive{min-height:225px!important}
`;
document.head.append(style);
const groups={
g11:'1 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25 26 27 28 29 30 31 32'
};
let selected=new Set(),legend={};
function ids(g,items,fn){for(let t of items.split(' ')){let n=parseInt(t),which=t.slice(String(n).length)||'abc';for(let letter of which)fn(g+'-p'+String(n).padStart(2,'0')+(letter==='a'?'':'-'+letter))}}
for(let g in groups)ids(g,groups[g],id=>selected.add(id));
function add(g,list,labels){ids('g'+g,list,id=>{legend[id]=labels;selected.add(id)})}
const fall='g:прискорення вільного падіння';
add(11,'7c','v:швидкість по дотичній|a:прискорення до Сонця');add(11,'13b 15c',fall);add(11,'17a 17c','v:орбітальна швидкість');add(11,'19c','Fтяж:сила тяжіння до центра|Fтиску:результуюча сил тиску назовні');add(11,'24c','vᵣ:променева швидкість');add(11,'28b','v:орбітальна швидкість|r:відстань від центра');
const move=document.createElement('button');
move.className='moveView';move.type='button';move.hidden=true;move.textContent='Зсув';move.setAttribute('aria-label','Перетягувати модель замість обертання');
move.onclick=()=>{pan=!pan;update()};hint.before(move);
let pan=false,id='',z=1,x=0,y=0,active=false,drag=null,skip=false;
const orbit=()=>stage.classList.contains('orbitActive');
function update(){
const width=stage.clientWidth,height=stage.clientHeight;
const cv=$('real7');
if(lens.open&&cv?.width&&cv.height&&!cv.hidden&&!orbit()){
const fit=Math.min(width/cv.width,height/cv.height);
const axis=(d,size,art)=>{
const centre=(1-z)*size/2,span=Math.max(0,(art*fit*z-size)/2);
return Math.max(centre-span,Math.min(centre+span,d))
};
x=axis(x,width,cv.width);y=axis(y,height,cv.height);
}else{
x=Math.min(0,Math.max(x,width*(1-z)));y=Math.min(0,Math.max(y,(height-(orbit()?30:0))*(1-z)));
}
stage.classList.toggle('scopeClose',z>1);
for(const[n,v]of[['--mx',x+'px'],['--my',y+'px'],['--mz',z]])stage.style.setProperty(n,v);
minus.disabled=z<=1;plus.disabled=z>=4;reset.textContent=Math.round(z*100)+'%';
if(z===1)pan=false;
move.hidden=!orbit()||z<=1;move.setAttribute('aria-pressed',String(pan));
hint.textContent=z===1?(navigator.maxTouchPoints?'Збільшити кнопкою +':'Масштаб · коліщатко миші'):orbit()?(pan?'Перетягни сцену':'Обертання'):'Перетягни сцену для зсуву';
if(lens.open&&active){$('shrinkLens').disabled=z<=1;$('growLens').disabled=z>=4;$('fitLens').textContent=z===1?'Вмістити':reset.textContent+' ↺'}
if(window.refreshOrbit&&orbit())window.refreshOrbit()
}
function zoom(f,e){
let nz=f?Math.max(1,Math.min(4,Math.round((z+f)*100)/100)):1,r=stage.getBoundingClientRect(),cx=e?e.clientX-r.left:r.width/2,cy=e?e.clientY-r.top:r.height/2;
x=cx+(x-cx)*nz/z;y=cy+(y-cy)*nz/z;z=nz;update()
}
window.scopeView=()=>({z,x,y});
window.scopeLens=f=>{if(!active)return false;zoom(f);return true};
window.setScope=k=>{
if(id===k&&active===stage.classList.contains('scopeOn'))return;
id=k;active=selected.has(k);stage.classList.toggle('scopeOn',active);box.hidden=!active;drag=null;skip=false;
keyBox.textContent='';keyBox.hidden=!legend[k];
if(legend[k])for(let text of legend[k].split('|')){
const[symbol,name]=text.split(':'),s=document.createElement('span'),b=document.createElement('b');let a=symbol.match(/^([FP])([Аа-яіїє]+)$/);
b.dataset.name=symbol;b.textContent=a?a[1]:symbol;if(a){let sub=document.createElement('sub');sub.textContent=a[2];b.append(sub)}
s.append(b,' · '+name);keyBox.append(s)
}
$('fitLens').textContent='Вмістити';zoom(0)
};
stage.addEventListener('wheel',e=>{
if(!active||e.ctrlKey||e.metaKey||!e.deltaY||(z===1&&e.deltaY>0))return;
e.preventDefault();zoom(e.deltaY<0?.25:-.25,e)
},{passive:false});
minus.onclick=()=>zoom(-.25);plus.onclick=()=>zoom(.25);reset.onclick=()=>zoom(0);
stage.addEventListener('pointerdown',e=>{
skip=false;if(e.target.closest('.sceneHeading')||!active||z===1||e.button!==0||(orbit()&&!pan&&!e.shiftKey))return;
e.stopPropagation();drag=[e.pointerId,e.clientX,e.clientY,x,y];stage.setPointerCapture(e.pointerId)
},true);
stage.addEventListener('pointermove',e=>{
if(!drag||drag[0]!==e.pointerId)return;
let dx=e.clientX-drag[1],dy=e.clientY-drag[2];if(Math.abs(dx)+Math.abs(dy)<3&&!skip)return;
skip=true;x=drag[3]+dx;y=drag[4]+dy;update()
});
for(let ev of['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(ev,()=>drag=null);
stage.addEventListener('click',e=>{if(skip){skip=false;e.preventDefault();e.stopImmediatePropagation()}},true);
window.addEventListener('resize',()=>{if(active)zoom(0)});
window.resetScope=()=>{if(active)zoom(0)};
})();
