(()=>{
'use strict';
const $=id=>document.getElementById(id),stage=$('stage'),lens=$('lens'),box=document.createElement('div');
box.id='scopePanel';box.hidden=true;stage.after(box);
box.innerHTML='<div class="scopeRow"><button type="button" aria-label="Зменшити масштаб"><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M1 7h12" stroke="currentColor" stroke-width="2"/></svg></button><button type="button" title="Відновити масштаб" aria-label="Відновити масштаб">100%</button><button type="button" aria-label="Збільшити масштаб">+</button><span></span></div><div class="scopeKey"></div>';
const [minus,reset,plus]=box.querySelectorAll('button'),hint=box.querySelector('span'),keyBox=box.lastChild;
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
 g7:'3 4 5 7 8c 10 12 13 16 17 19 21 22 23c 24 25 26 28 29 30 31c 32 33 34 35 36',
 g8:'1 2 3 4 6 8b 10 11 12c 13 14 18 19c 21 22 25 27 28 29 30 31 32 33 34 35 36 37 38 39 40 42',
 g9:'1 2 3 4 5b 6 7 8 9 10 11 12 13 14 15 16 17 18b 18c 19 20 21b 23 24 25 26 27 28 29 30 31 32 34 35',
 g10:'1 2 3 4 5 6 7 8 9c 10 11 12 13 14 15a 16 17 18 19 20 21 22 24 26 27 28 29a 30 31 32a 33 34 35 36b 36c 37 38 40 41 42 43 44',
 g11f:'1 2 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25 26 27 28 29 30 31 32 34 36 37 38 39 41 42 43',
 g11:'2 3 4a 4c 5 6 7 8 9b 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25 26 27 28 29a 29b 30a 30c'
};
let selected=new Set(),legend={};
function ids(g,items,fn){for(let t of items.split(' ')){let n=parseInt(t),which=t.slice(String(n).length)||'abc';for(let letter of which)fn(g+'-p'+String(n).padStart(2,'0')+(letter==='a'?'':'-'+letter))}}
for(let g in groups)ids(g,groups[g],id=>selected.add(id));
function add(g,list,labels){ids('g'+g,list,id=>{legend[id]=labels;selected.add(id)})}
const velocity='v:швидкість',acc='a:прискорення',grav='Fтяж:сила тяжіння',normal='N:реакція опори',fr='Fтер:сила тертя',push='F:сила тяги',elastic='Fпруж:сила пружності',weight='P:вага тіла',buoy='FА:архімедова сила',electric='E:напруженість електричного поля',mag='B:магнітна індукція',amp='FА:сила Ампера',force='F:електрична сила',current='I:сила струму',lor='Fл:сила Лоренца',sum='F₁, F₂:прикладені сили|F:рівнодійна',speed='v₁, v₂:швидкості тіл',moment='p₁, p₂:імпульси тіл',fall='g:прискорення вільного падіння';
add(7,'7','s:переміщення');add(7,'19',speed+'|'+moment);add(7,'22',sum);add(7,'24',elastic+'|x:видовження');add(7,'25a 25c',[grav,normal,weight].join('|'));add(7,'25b',fall+'|'+velocity);add(7,'26a',push+'|'+fr);add(7,'26c',grav+'|'+fr);add(7,'26b',velocity+'|'+fr);add(7,'33a 33b','F₁, F₂:сили на поршнях');add(7,'34c',buoy);add(7,'34a 34b 35a 35b 36a 36b',grav+'|'+buoy);
add(8,'1a',push+'|'+grav);add(8,'6a',push+'|'+fr);add(8,'2a 2b','F₁, F₂:сили|ℓ₁, ℓ₂:плечі сил');add(8,'2c','F:прикладена сила|ℓ:плече сили');add(8,'3a 3b','F:прикладена сила|'+grav);add(8,'4','F:сила|s:переміщення');add(8,'28',electric+'|'+force);add(8,'30','F:сила Кулона|r:відстань між зарядами');
add(9,'9a 9c 11',current+'|'+mag);add(9,'9b',current+'|F:сила взаємодії провідників');add(9,'10a 10c',mag);add(9,'12 15a 15c',[current,mag,amp].join('|'));add(9,'19a',electric+'|'+mag);add(9,'19b 19c',electric);add(9,'31a',electric+'|'+force);add(9,'31c',mag+'|'+lor);
add(10,'3a',sum);add(10,'3b','a, b:вектори сил|b − a:різниця векторів');add(10,'3c','s:переміщення|sₓ, sᵧ:проєкції переміщення');add(10,'5c','v:швидкість човна відносно берега');add(10,'6a 6b',velocity+'|'+acc);add(10,'7a',velocity+'|'+fall);add(10,'7',velocity+'|vₓ, vᵧ:проєкції швидкості');add(10,'8',velocity+'|a:доцентрове прискорення');add(10,'10a 10b',[push,velocity,acc].join('|'));add(10,'10c 17a 17b',speed+'|'+moment);add(10,'11a 11b',grav+'|v:орбітальна швидкість');add(10,'12a',elastic);add(10,'12b 12c',[normal,grav,weight].join('|'));add(10,'13a 36c',push+'|'+fr);add(10,'13b',velocity+'|'+fr);add(10,'13c',[grav,normal,fr].join('|'));add(10,'14c','F:сила|F⊥:перпендикулярна складова');add(10,'15a',push+'|Fₓ:проєкція сили на напрям руху');add(10,'35a 35c','F:прикладена сила');add(10,'40a 40b','F:сила Кулона|r:відстань між зарядами');add(10,'41a 41b 42',electric);add(10,'41c',[electric,force,velocity].join('|'));
add('11f','8c',electric+'|'+force);add('11f','10',current+'|'+mag);add('11f','11a 11b',[current,mag,amp].join('|'));add('11f','11c',[current,mag,amp,'n:нормаль до рамки'].join('|'));add('11f','12',[mag,velocity,lor].join('|'));add('11f','16a 22a',electric+'|'+mag);add('11f','16b',mag+'|'+velocity+'|'+lor);add('11f','32',electric);
add(11,'7c','v:швидкість по дотичній|a:прискорення до Сонця');add(11,'13b 15c',fall);add(11,'17a 17c','v:орбітальна швидкість');add(11,'19c','Fтяж:сила тяжіння до центра|Fтиску:результуюча сил тиску назовні');add(11,'24c','vᵣ:променева швидкість');add(11,'28b','v:орбітальна швидкість|r:відстань від центра');
const move=document.createElement('button');
move.className='moveView';move.type='button';move.hidden=true;move.textContent='Зсув';move.setAttribute('aria-label','Перетягувати модель замість обертання');
move.onclick=()=>{pan=!pan;update()};hint.before(move);
let pan=false,id='',z=1,x=0,y=0,active=false,drag=null,skip=false;
const orbit=()=>stage.classList.contains('orbitActive');
function update(){
 const width=stage.clientWidth,height=stage.clientHeight;
 x=Math.min(0,Math.max(x,width*(1-z)));y=Math.min(0,Math.max(y,(height-(orbit()?30:0))*(1-z)));
 stage.classList.toggle('scopeClose',z>1);
 for(const [n,v] of [['--mx',x+'px'],['--my',y+'px'],['--mz',z]])stage.style.setProperty(n,v);
 minus.disabled=z<=1;plus.disabled=z>=4;reset.textContent=Math.round(z*100)+'%';
 if(z===1)pan=false;
 move.hidden=!orbit()||z<=1;move.setAttribute('aria-pressed',String(pan));
 hint.textContent=z===1?'Масштаб · коліщатко миші':orbit()?(pan?'Перетягни сцену':'Обертання'):'Перетягни сцену для зсуву';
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
 const [symbol,name]=text.split(':'),s=document.createElement('span'),b=document.createElement('b');let a=symbol.match(/^([FP])([Аа-яіїє]+)$/);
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
 skip=false;if(!active||z===1||e.button!==0||(orbit()&&!pan&&!e.shiftKey))return;
 e.stopPropagation();drag=[e.pointerId,e.clientX,e.clientY,x,y];stage.setPointerCapture(e.pointerId)
},true);
stage.addEventListener('pointermove',e=>{
 if(!drag||drag[0]!==e.pointerId)return;
 let dx=e.clientX-drag[1],dy=e.clientY-drag[2];if(Math.abs(dx)+Math.abs(dy)<3&&!skip)return;
 skip=true;x=drag[3]+dx;y=drag[4]+dy;update()
});
for(let ev of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(ev,()=>drag=null);
stage.addEventListener('click',e=>{if(skip){skip=false;e.preventDefault();e.stopImmediatePropagation()}},true);
window.addEventListener('resize',()=>{if(active)zoom(0)});
window.resetScope=()=>{if(active)zoom(0)};
})();
