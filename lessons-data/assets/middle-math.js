

/* Physics 3D: offline mathematical typography, presentation only. */
(function(){
'use strict';
if(window.P3Math)return;
const NS='http://www.w3.org/2000/svg';
const lower='₀₁₂₃₄₅₆₇₈₉ₐₑₕᵢⱼₖₗₘₙₒₚᵣₛₜᵤᵥₓᵧ',low='0123456789aehijklmnoprstuvxy';
const upper='⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿᵏ',up='0123456789+−nk';
const suffixes='ковзання|нагр|охол|води|льоду|до|повна|брус|тягар|тяг|ном|арх|атм|пр|тр|в|л|осі|після|занур|рідини|тіла|сум|сер|тяги|тяж|тер|пруж|рез|заг|спок|ковз|ст|бит|нас|зовн|гар|хол|вн|втр|об|ок|вих|зв|макс|кін|пот|кор|затр|повн|пов|вод|від|отр|поч|кінц|ш|д|с|р|з|кв|тр|к|п|Л|А|оп|кр|еф|мін|γ|max|min|∥|⊥';
const subRe=new RegExp('(?<![\\p{L}])([A-Za-zΑ-ωℰℓ])('+suffixes+')(?![\\p{L}])','gu');
// Label forms with a separating space. Restrict to known physical quantities and
// delimiters, rather than turning words in ordinary Ukrainian sentences into indices.
const spacedSubRe=/(?<![\p{L}\p{N}])((?:[mctQ] (?:хол|гар|води|тіла|льоду)|p (?:до|після)|μ ковзання|[FvAEQPUINRS] (?:сер|кор|повна|ном|тяж|тер|пруж|арх|рез|к|п|гар|хол)))(\.)?(?=\s*[,=≈·×/;:)\]<>]|\s*$)/gu;
const explicitSubRe=/(?<![\p{L}\p{N}])([A-Za-zΑ-ωℰℓ])_(?:\{([^{}]+)\}|([0-9]+|[A-Za-zа-яіїєґА-ЯІЇЄҐ]+))(?![\p{L}\p{N}])/gu;
const specialLatin=/(?<![\p{L}])([vsa])([xy])(?![\p{L}])|(?<![\p{L}])([EX])([kpCL])(?![\p{L}])/gu;
const subMark=/[₀-₉ₐₑₕᵢⱼₖₗₘₙₒₚᵣₛₜᵤᵥₓᵧ]+/gu, supMark=/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿᵏ]+/gu;
// Internally preserve explicit pre-existing sub/sup markup using private delimiters.
const marker=/\uE100([^\uE101]+)\uE101|\uE102([^\uE103]+)\uE103/g;
const markSub=s=>'\uE100'+s+'\uE101',markSup=s=>'\uE102'+s+'\uE103';
const cleanMarkers=s=>s.replace(marker,(_,a,b)=>a??b);
const ariaMath=s=>s.replace(marker,(_,a,b)=>a!=null?'_{'+a+'}':'^{'+b+'}');
const normalize=s=>s.replace(/\uE100mAx\uE101/g,()=>markSub('max')).replace(/([vFa])([∥⊥])/gu,(_,a,b)=>a+markSub(b)).replace(/(?<![\p{L}])Eк,max(?![\p{L}])/gu,()=> 'E'+markSub('к,max')).replace(/(?<![\p{L}])v([₀-₉]+)([xy])(?![\p{L}])/gu,(_,n,c)=>'v'+markSub([...n].map(x=>low[lower.indexOf(x)]).join('')+c)).replace(spacedSubRe,(_,q,dot)=>q[0]+markSub(q.slice(2)+(dot||''))).replace(explicitSubRe,(_,a,b,c)=>a+markSub(b||c)).replace(subRe,(_,a,b)=>a+markSub(b)).replace(specialLatin,(_,a,b,c,d)=>(a||c)+markSub(b||d)).replace(/(?<![\p{L}\p{N}])([A-Za-zΑ-ωℰℓ])([0-9]{1,2})(?![\p{L}\p{N}])/gu,(_,a,b)=>a+markSub(b)).replace(/\^\{([^{}]+)\}/g,(_,a)=>markSup(a)).replace(/\^\(([^()]+)\)/g,(_,a)=>markSup(a)).replace(/\^([+−-]?\d+)(?![\p{L}\p{N}])/gu,(_,a)=>markSup(a)).replace(/([NR])ₐ(?![₀-₉ₐₑₕᵢⱼₖₗₘₙₒₚᵣₛₜᵤᵥₓᵧ])/gu,(_,a)=>a+markSub('A')).replace(subMark,x=>markSub([...x].map(c=>low[lower.indexOf(c)]||c).join(''))).replace(supMark,x=>markSup([...x].map(c=>up[upper.indexOf(c)]||c).join('')));
const glyphs='[A-Za-zΑ-ωℰℓℏ℧°′″∞√ΔΣ⟨⟩₀-₉⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿᵏ\uE100-\uE103]';
const validWord=/^(?:[A-Za-zΑ-ωℰℓℏ℧ΔΣ⟨⟩∞√]+|[A-Za-zΑ-ωℰℓℏΔΣ]*\d+[A-Za-zΑ-ωℰℓℏΔΣ\d]*)$/u;
const greekOrLatin=/[A-Za-zΑ-ωℰℓℏ]/u;
const num=/^[+−-]?\d+(?:[,.]\d+)?$/;
const unit=/^(?:м|см|мм|км|мкм|нм|с|мс|мкс|нс|хв|год|кг|г|мг|Н|кН|мН|Па|кПа|МПа|Дж|кДж|МДж|Вт|кВт|МВт|В|мВ|А|мА|Кл|мКл|Ф|Ом|кОм|Тл|Вб|Гн|Гц|кГц|МГц|К|°C|°С|л|мл|пк|Мпк|рік|років|mol|kg|km|cm|mm|Hz|kHz|J|W|Pa|eV|моль|еВ|кВ|дптр)(?:[²³⁻¹⁴]|\uE102[^\uE103]+\uE103)*$/u;
const trig=/^(?:sin|cos|tan|tg|ctg|ln|log|exp|arcsin|arccos|arctan|arctg|√)$/;
const mathWord=v=>validWord.test(v)&&(v.length<=5||/[Α-ωℰℓℏ]/.test(v)||trig.test(v));
function trimL(s,i){while(i>0&&/[ \t]/.test(s[i-1]))i--;return i}
function trimR(s,i){while(i<s.length&&/[ \t]/.test(s[i]))i++;return i}
function groupLeft(s,i){
 const close=s[i-1],open=close===')'?'(':close===']'?'[':close==='}'?'{':close==='⟩'?'⟨':null;
 if(!open)return null;let d=1;for(let j=i-2;j>=0;j--){if(s[j]===close)d++;if(s[j]===open&&!--d)return j;}return null;
}
function groupRight(s,i){
 const open=s[i],close=open==='('?')':open==='['?']':open==='{'?'}':open==='⟨'?'⟩':null;if(!close)return null;
 let d=1;for(let j=i+1;j<s.length;j++){if(s[j]===open)d++;if(s[j]===close&&!--d)return j+1;}return null;
}
const wordChar=/[\p{L}\p{N}.%,°′″∞√ΔΣ\uE100-\uE103]/u;
function leftAtom(s,i){
 i=trimL(s,i);let p=i;if(s[i-1]==='\uE101'||s[i-1]==='\uE103'){const op=s[i-1]==='\uE101'?'\uE100':'\uE102';const j=s.lastIndexOf(op,i-2);if(j>=0){const a=leftAtom(s,j);return a?{start:a.start,end:i}:null}}
 if(/[)\]}⟩]/.test(s[i-1]||'')){p=groupLeft(s,i);if(p==null)return null;while(p>0&&s[p-1]==='√')p--;const a=leftAtom(s,p);if(a&&a.end===p&&trig.test(cleanMarkers(s.slice(a.start,a.end))))p=a.start;return {start:p,end:i}}
 if(s[i-1]==='|'){let j=s.lastIndexOf('|',i-2);if(j>=0&&j<i-1&&!/[\n;=]/.test(s.slice(j+1,i-1)))return {start:j,end:i}}
 while(p>0&&wordChar.test(s[p-1])&&!/[\uE100-\uE103]/.test(s[p-1]))p--;
 let v=s.slice(p,i).replace(/[.,]$/,''); if(!v)return null;
 if(!mathWord(v)&&!num.test(v)&&!unit.test(v)&&v!=='√'&&!/^[\d.,]+[°%]$/.test(v))return null;
 // Decimal commas and grouping; punctuation outside the expression never swallowed.
 if(v.length!==i-p)return null;
 return {start:p,end:i}
}
function scriptsEnd(s,p){
 while(s[p]==='\uE100'||s[p]==='\uE102'){
  const cl=s[p]==='\uE100'?'\uE101':'\uE103',j=s.indexOf(cl,p+1);
  if(j<0)break;p=j+1
 }
 return p
}
function rightAtom(s,i){
 i=trimR(s,i);let p=i;
 if(s[i]==='√'){const a=rightAtom(s,i+1);if(a)return {start:i,end:a.end}}
 if(/[([{⟨]/.test(s[i]||'')){let j=groupRight(s,i);if(j==null)return null;return {start:i,end:scriptsEnd(s,j)}}
 if(s[i]==='|'){let j=s.indexOf('|',i+1);if(j>i+1&&!/[\n;=]/.test(s.slice(i+1,j)))return {start:i,end:scriptsEnd(s,j+1)}}
 while(p<s.length&&wordChar.test(s[p])&&!/[\uE100-\uE103]/.test(s[p]))p++;
 let v=s.slice(i,p).replace(/[.,]+$/,'');p=i+v.length;
 if(!v||(!mathWord(v)&&!num.test(v)&&!unit.test(v)&&!/^[\d.,]+[°%]$/.test(v)))return null;
 p=scriptsEnd(s,p);
 if(trig.test(v)){const next=rightAtom(s,p);if(next)p=next.end}
 return {start:i,end:p}
}
function operandLeft(s,i){
 let a=leftAtom(s,i);if(!a)return null;let start=a.start,end=a.end;
 // Include trig name preceding its argument and explicit multiplication factors.
 for(let k=0;k<8;k++){
  let p=trimL(s,start),prev=leftAtom(s,p);
  if(prev&&isPureUnit(s.slice(start,end))&&num.test(s.slice(prev.start,prev.end))){start=prev.start;continue}
  if(prev&&trig.test(cleanMarkers(s.slice(prev.start,prev.end)))){start=prev.start;continue}
  if(prev&&/^(?:sin|cos|tan|tg|ctg)(?:\s|\()/.test(s.slice(start,end))&&greekOrLatin.test(cleanMarkers(s.slice(prev.start,prev.end)))&&!isPureUnit(s.slice(prev.start,prev.end))){start=prev.start;continue}
  if(p>0&&/[×·*]/.test(s[p-1])){prev=leftAtom(s,p-1);if(prev){start=prev.start;continue}}
  // implicit product next to a parenthesized factor, e.g. (v₀+v)t
  if(p===start&&prev&&prev.end===p){start=prev.start;continue}
  break
 }
 return {start,end}
}
function operandRight(s,i){let a=rightAtom(s,i);if(!a)return null;let start=a.start,end=a.end;
 // Denominator may include an immediately attached factor, but explicit multiplication after slash
 // remains outside because a/b × c means (a/b) × c.
 for(let k=0;k<5;k++){const next=rightAtom(s,end);if(next&&next.start===end){end=next.end;continue}break}
 return {start,end}
}
function isPureUnit(s){return unit.test(s.trim())||/^\((?:[а-яіїєґА-ЯІЇЄҐ°0-9·×\uE100-\uE103]+)\)$/u.test(s.trim())}
function mathish(s){return greekOrLatin.test(cleanMarkers(s))||/[0-9]/.test(s)}
function find(s){
 // Explicit textual ratios used by the curriculum.
 const phrases=[['напруження','відносна деформація'],['модуль ЕРС × Δt','модуль ΔΦ'],['модуль ΔΦ','(модуль ЕРС × Δt)']];
 for(const [a,b] of phrases){let m=s.indexOf(a+' / '+b);if(m>=0)return {start:m,end:m+a.length+b.length+3,left:a,right:b,sep:' / '}}
 let best=null,script=false;
 for(let i=0;i<s.length;i++){
  if(s[i]==='\uE100'||s[i]==='\uE102'){script=true;continue}if(s[i]==='\uE101'||s[i]==='\uE103'){script=false;continue}if(script)continue;
  if(!'/⁄'.includes(s[i])&&s[i]!=='∕')continue;
  if(s[i-1]==='/'||s[i+1]==='/'||s[i-1]===':'||s[i+1]===':'||s[i-1]==='<'||s[i+1]==='>')continue;
  let a=operandLeft(s,i),b=operandRight(s,i+1);if(!a||!b)continue;
  let x=s.slice(a.start,a.end),y=s.slice(b.start,b.end);
  // Exclude measurements' SI unit slash, dates, URLs, progress and natural-language abbreviations.
  if(isPureUnit(y)&&(isPureUnit(x)||(/^[-+−]?\d+(?:[,.]\d+)?\s+/.test(x)&&isPureUnit(x.replace(/^[-+−]?\d+(?:[,.]\d+)?\s+/,"")))))continue;
  if(isPureUnit(x)&&!greekOrLatin.test(cleanMarkers(y))&&!/[0-9]/.test(y))continue;
  if(!mathish(x)||!mathish(y))continue;
  if(num.test(x)&&num.test(y)){
   const around=s.slice(Math.max(0,a.start-24),Math.min(s.length,b.end+24));
   if(!/[=≈∝+×·√]/.test(around))continue;
  }
  // Uppercase Latin A/V etc can be variables, but bare Latin unit pairs are ignored above.
  if(/[A-Za-z]+\.[A-Za-z]+/.test(x+y))continue;
  const z={start:a.start,end:b.end,left:x,right:y,sep:s.slice(a.end,b.start)};
  // Prefer the outer fraction (e.g. (a/b)/(c/d)) over nested parts.
  if(!best||z.start<best.start||(z.start===best.start&&z.end>best.end))best=z;
 }
 return best;
}
function split(s,depth=0){
 if(!s||depth>12)return [{type:'text',s}];let f=find(s);if(!f)return [{type:'text',s}];
 return [...split(s.slice(0,f.start),depth+1),{type:'frac',left:split(f.left,depth+1),right:split(f.right,depth+1),sep:f.sep,raw:s.slice(f.start,f.end)},...split(s.slice(f.end),depth+1)]
}
function chunks(s){
 let a=[],i=0;for(const m of s.matchAll(marker)){if(m.index>i)a.push({type:'text',s:s.slice(i,m.index)});a.push({type:m[1]!=null?'sub':'sup',s:m[1]??m[2]});i=m.index+m[0].length}if(i<s.length)a.push({type:'text',s:s.slice(i)});return a
}
function parse(raw){const s=normalize(raw);return split(s).flatMap(x=>x.type==='text'?chunks(x.s):[x])}
function nested(a){return a.flatMap(x=>x.type==='text'?chunks(x.s):[x])}
function hasFormat(a){return a.some(x=>x.type!=='text')}
function elt(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
function fragment(a){
 let frag=document.createDocumentFragment();
 for(const x of nested(a)){
  if(x.type==='text'){frag.append(document.createTextNode(x.s));continue}
  if(x.type==='sub'||x.type==='sup'){const a=split(x.s),e=elt(x.type,'p3m-index');if(a.some(v=>v.type==='frac')){e.classList.add('p3m-complex-index');e.append(fragment(a))}else e.textContent=x.s;frag.append(e);continue}
  let wrap=elt('span','p3m-frac');wrap.setAttribute('role','math');wrap.setAttribute('aria-label',ariaMath(x.raw));let n=elt('span','p3m-num'),d=elt('span','p3m-den');
  n.append(fragment(x.left));d.append(fragment(x.right));wrap.append(n,elt('span','p3m-slash',x.sep),d);frag.append(wrap)
 }
 return frag
}
function isCandidate(s){return /\^(?:\{|\(|[+−-]?\d)/.test(s)||s.search(spacedSubRe)>=0||s.search(explicitSubRe)>=0||s.search(subRe)>=0||/[\/⁄∕₀-₉ₐₑₕᵢⱼₖₗₘₙₒₚᵣₛₜᵤᵥₓᵧ⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿᵏ\uE100-\uE103]/.test(s)||/[A-Za-zΑ-ωℰℓ][а-яіїєґА-Я]{1,5}/u.test(s)||/(?<![A-Za-z])(?:[vsa][xy]|[EX][kpCL]|[A-Za-z][0-9]{1,2})(?![A-Za-z0-9])/.test(s)}
const skip='script,style,noscript,textarea,input,select,option,code,pre:not(#paper7):not(#printout),[contenteditable=true],.p3m-frac,.p3m-index,.p3m-rendered,.p3m-data-label';
function htmlNode(n){if(!n.parentElement||n.parentElement.closest('a[href^="http"]')||n.parentElement.closest(skip)||n.parentElement.namespaceURI===NS||!isCandidate(n.data))return;
 const a=parse(n.data);if(!hasFormat(a))return;
 let w=elt('span','p3m-rendered');w.append(fragment(a));n.replaceWith(w)
}
function inlineRun(parent){
 if(!parent||parent.namespaceURI===NS||parent.closest(skip)||!parent.querySelector(':scope > sub,:scope > sup'))return;
 let run=[];
 function flush(){
  if(!run.length)return;
  const raw=run.map(n=>n.nodeType===3?n.data:n.tagName==='SUB'?markSub(n.textContent):markSup(n.textContent)).join('');
  if(raw.includes('/')&&hasFormat(parse(raw))){let a=parse(raw),w=elt('span','p3m-rendered');w.append(fragment(a));run[0].before(w);run.forEach(n=>n.remove())}
  run=[]
 }
 for(const n of [...parent.childNodes]){if(n.nodeType===3||n.nodeType===1&&/^(SUB|SUP)$/.test(n.tagName)&&!n.classList.contains('p3m-index'))run.push(n);else flush()}flush()
}
// Layout math directly in SVG coordinate space, preserving anchors, transforms and colors.
// Draw fractions using native SVG text + lines (no foreignObject, so scene export remains usable).
let canvas,ctx;
function measure(str,font,size){if(!ctx){canvas=document.createElement('canvas');ctx=canvas.getContext('2d')}ctx.font=font.replace(/\b[\d.]+px\b/,size+'px');return ctx.measureText(str).width}
function layout(a,size,font){
 const parts=[];let w=0,top=-size*.82,bottom=size*.22;
 for(const x of nested(a)){
  let box;
  if(x.type==='text'||x.type==='sub'||x.type==='sup'){
   const small=x.type==='text'?size:size*.72,dy=x.type==='sub'?size*.26:x.type==='sup'?-size*.39:0;
   if(x.type!=='text'&&find(x.s)){const b=layout(split(x.s),small,font);box={w:b.w,top:b.top+dy,bottom:b.bottom+dy,items:b.items.map(v=>({...v,y:v.y+dy}))}}else box={w:measure(x.s,font,small),top:dy-small*.82,bottom:dy+small*.22,items:[{s:x.s,x:0,y:dy,size:small}]}
  }else{
   let n=layout(x.left,size*.73,font),d=layout(x.right,size*.73,font),ww=Math.max(n.w,d.w)+size*.22,lineY=-size*.28,
   ny=lineY-size*.13-n.bottom,dy=lineY+size*.13-d.top;
   box={w:ww,top:ny+n.top,bottom:dy+d.bottom,items:[...n.items.map(v=>({...v,x:v.x+(ww-n.w)/2,y:v.y+ny})),{line:true,x:size*.04,y:lineY,w:ww-size*.08,size},...d.items.map(v=>({...v,x:v.x+(ww-d.w)/2,y:v.y+dy}))]}
  }
  parts.push(...box.items.map(v=>({...v,x:v.x+w})));w+=box.w;top=Math.min(top,box.top);bottom=Math.max(bottom,box.bottom)
 }
 return {w,top,bottom,items:parts}
}
const svgOverlays=new WeakMap();
function svgText(el){
 if(el.closest('[data-p3m-svg]')||el.querySelector('textPath')||el.hasAttribute('rotate')||!el.isConnected)return;
 let raw='';
 for(const n of el.childNodes){
  if(n.nodeType===3)raw+=n.data;
  else if(n.nodeType===1&&n.localName==='tspan'){
   let t=n.textContent.replace(/\u200b/g,'');if(!t)continue;
   let dy=parseFloat(n.getAttribute('dy')||'0'),shift=n.getAttribute('baseline-shift');
   raw+=shift==='sub'||dy>0?markSub(t):shift==='super'||dy<0?markSup(t):t;
  }else if(n.nodeType===1)return;
 }
 const old=svgOverlays.get(el);if(old){if(old.raw===raw&&old.g.isConnected)return;old.g.remove();if(old.visibility===null)el.removeAttribute('visibility');else el.setAttribute('visibility',old.visibility);svgOverlays.delete(el)}
 if(!isCandidate(raw))return;const a=parse(raw);if(!hasFormat(a))return;
 // Existing tspans for subs/sups are already correct unless a fraction also occurs.
 if(!a.some(x=>x.type==='frac')&&el.children.length&&normalize(raw)===raw)return;
 let cs=getComputedStyle(el),size=parseFloat(el.getAttribute('font-size')||cs.fontSize)||16;
 let x=parseFloat(el.getAttribute('x')||'0'),y=parseFloat(el.getAttribute('y')||'0');
 if(!Number.isFinite(x+y)||el.getAttribute('x')?.includes(',')||el.getAttribute('y')?.includes(','))return;
 const font=(cs.fontWeight||'400')+' '+size+'px '+(cs.fontFamily||'sans-serif');
 let box=layout(a,size,font),original=measure(cleanMarkers(raw),font,size);
 // Fractions must not consume more horizontal room than original scene label.
 let scale=Math.min(1,original>0?original/Math.max(1,box.w):1);
 // Compact vertical sizing and keep labels close to original baseline.
 let anchor=el.getAttribute('text-anchor')||cs.textAnchor||'start';
 let dx=anchor==='middle'?-box.w/2:anchor==='end'?-box.w:0;
 // Lift bottom-row fractions into the viewBox; never change model geometry.
 const svg=el.ownerSVGElement,vb=svg?.viewBox?.baseVal;
 let lift=0;
 // Senior formula bar: adaptive height and width, including nested fractions.
 if(x===41&&y===36&&el.parentElement===svg&&svg.querySelector('rect[x="12"][y="9"][width="616"]')){
  const label=[...svg.querySelectorAll('text')].find(t=>t.getAttribute('x')==='614'&&t.getAttribute('y')==='35');
  let right=614;
  if(label){const ls=getComputedStyle(label),lz=parseFloat(label.getAttribute('font-size')||ls.fontSize)||18;
   const lf=(ls.fontWeight||'600')+' '+lz+'px '+(ls.fontFamily||'sans-serif');
   right-=measure(label.textContent,lf,lz)+12;
  }
  scale=Math.min(scale,36/Math.max(1,box.bottom-box.top),Math.max(65,right-x)/Math.max(1,box.w));
  lift=y-(29.5-(box.top+box.bottom)*scale/2);
 }else if(vb&&vb.height&&el.parentElement===svg){let excess=y+box.bottom*scale-(vb.y+vb.height-2);if(excess>0)lift=excess}
 const g=document.createElementNS(NS,'g');g.setAttribute('data-p3m-svg','');g.setAttribute('aria-label',ariaMath(normalize(raw)));g.setAttribute('role','img');
 for(const attr of ['id','transform','opacity','visibility','clip-path','mask','filter','class','style'])if(el.hasAttribute(attr))g.setAttribute(attr,el.getAttribute(attr));
 const inner=document.createElementNS(NS,'g');inner.setAttribute('transform','translate('+x+' '+(y-lift)+') scale('+scale+') translate('+dx+' 0)');g.append(inner);
 const color=el.getAttribute('fill')||cs.fill||'currentColor';
 for(const it of box.items){
  if(it.line){let l=document.createElementNS(NS,'line');l.setAttribute('x1',it.x);l.setAttribute('x2',it.x+it.w);l.setAttribute('y1',it.y);l.setAttribute('y2',it.y);l.setAttribute('stroke',color);l.setAttribute('stroke-width',Math.max(.75,size*.055));inner.append(l)}
  else {if(!it.s)continue;let t=document.createElementNS(NS,'text');t.setAttribute('x',it.x);t.setAttribute('y',it.y);t.setAttribute('font-size',it.size);t.setAttribute('font-family',cs.fontFamily||'sans-serif');t.setAttribute('font-weight',cs.fontWeight||'400');t.setAttribute('text-anchor','start');t.setAttribute('fill',color);t.setAttribute('stroke','none');t.textContent=it.s;inner.append(t)}
 }
 if(el.id){g.removeAttribute('id');svgOverlays.set(el,{raw,g,visibility:el.getAttribute('visibility')});el.after(g);el.setAttribute('visibility','hidden')}else el.replaceWith(g)
}
function dataUnit(el){
 if(!el.matches?.('td[data-unit]'))return;
 const raw=el.getAttribute('data-unit')||'',a=parse(raw);let label=el.querySelector(':scope > .p3m-data-label');
 if(!hasFormat(a)){if(label)label.remove();el.classList.remove('p3m-data-unit');return}
 if(label&&label.dataset.mathSource===raw)return;
 if(!label){label=elt('span','p3m-data-label');el.prepend(label)}
 label.dataset.mathSource=raw;label.replaceChildren(fragment(a));el.classList.add('p3m-data-unit');
}
function scan(root){
 if(!root)return;
 if(root.nodeType===3){if(root.parentElement?.namespaceURI===NS){const t=root.parentElement.closest('text');if(t)svgText(t);return}if(root.parentElement)inlineRun(root.parentElement);if(root.isConnected)htmlNode(root);return}
 if(root.nodeType!==1&&root.nodeType!==9&&root.nodeType!==11)return;
 if(root.nodeType===1&&(root.closest?.('.p3m-rendered,[data-p3m-svg]')||root.matches?.(skip)))return;
 if(root.namespaceURI===NS){if(root.localName==='text')svgText(root);else for(const t of root.querySelectorAll('text'))svgText(t);return}
 if(root.nodeType===1)dataUnit(root);for(const el of root.querySelectorAll?.('td[data-unit]')||[])dataUnit(el);
 let subs=[];if(root.nodeType===1)subs.push(root);for(const t of root.querySelectorAll?.('sub,sup')||[])if(t.parentElement)subs.push(t.parentElement);
 for(const p of new Set(subs))inlineRun(p);
 let walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
 for(const n of nodes)htmlNode(n);
 for(const t of root.querySelectorAll?.('svg text')||[])svgText(t)
}
function install(){
 scan(document.body);
 // A model may reconstruct its scene or values on each animation frame.
 const observer=new MutationObserver(records=>{
  const roots=new Set();
  for(const r of records){
   if(r.type==='attributes'){dataUnit(r.target);continue}
   if(r.target.nodeType===3){roots.add(r.target);continue}
   if(r.target.closest?.('.p3m-rendered,[data-p3m-svg]'))continue;
   if(r.target.namespaceURI===NS&&r.target.localName==='text')roots.add(r.target);
   else for(const n of r.addedNodes)roots.add(n);
  }
  for(const r of roots)if(r.isConnected)scan(r)
 });
 observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['data-unit']});
 // Registered after original prepare listeners; synchronous before the browser prints.
 window.addEventListener('beforeprint',()=>{
  const report=document.getElementById('paper7')||document.getElementById('printout');
  const source=document.querySelector('#formula,#eq');
  // Retain the original measurement/conclusion report and add calculation lines
  // from the actual experiment, only if the report does not already contain them.
  if(report&&source&&!report.querySelector('.p3m-report-formula')){
   const lines=[];let line=document.createDocumentFragment();
   const finish=()=>{if(line.childNodes.length){lines.push(line);line=document.createDocumentFragment()}};
   for(const n of source.childNodes){
    if(n.nodeType===1&&n.tagName==='BR'){finish();continue}
    if(n.nodeType===1&&/^(DIV|P)$/.test(n.tagName)){finish();line.append(n.cloneNode(true));finish();continue}
    line.append(n.cloneNode(true));
   }finish();
   const compact=x=>x.replace(/\s/g,'');
   const old=compact(report.textContent);
   const formulas=lines.filter(f=>/[=≈∝]/.test(f.textContent)&&!old.includes(compact(f.textContent)));
   if(formulas.length){
    const block=elt('span','p3m-report-formula');block.append(elt('strong','','Формули досліду'));
    for(const row of formulas){const p=elt('span','p3m-report-formula-line');p.append(row);block.append(p)}
    report.append(block)
   }
  }
  scan(report);scan(document.getElementById('printout'));scan(document.body)
 });
}
window.P3Math={version:5,parse,find,normalize,scan,svgText,layout,hasFormat,isCandidate};
// Canvas labels: only intercept actual math strings; preserve the native alignment and transform.
try{
 const native=CanvasRenderingContext2D.prototype.fillText;
 CanvasRenderingContext2D.prototype.fillText=function(s,x,y,maxWidth){
  if(typeof s!=='string'||!isCandidate(s))return arguments.length>3?native.call(this,s,x,y,maxWidth):native.call(this,s,x,y);
  const a=parse(s);if(!hasFormat(a))return arguments.length>3?native.call(this,s,x,y,maxWidth):native.call(this,s,x,y);
  let f=this.font,size=parseFloat(f.match(/([\d.]+)px/)?.[1]||'16'),b=layout(a,size,f),original=this.measureText(s).width;
  let scale=Math.min(1,original/Math.max(1,b.w),maxWidth?maxWidth/Math.max(1,b.w):1),align=this.textAlign,
  dx=align==='center'?-b.w/2:(align==='right'||align==='end')?-b.w:0;
  const base=this.textBaseline;let off=base==='middle'?-(b.top+b.bottom)/2:base==='top'||base==='hanging'?-b.top:base==='bottom'||base==='ideographic'?-b.bottom:0;this.save();this.translate(x,y+off*scale);this.scale(scale,scale);this.textAlign='left';this.textBaseline='alphabetic';
  for(const t of b.items){if(t.line){const line=new Path2D();this.strokeStyle=this.fillStyle;this.lineWidth=Math.max(.75,size*.055);line.moveTo(dx+t.x,t.y);line.lineTo(dx+t.x+t.w,t.y);this.stroke(line)}else{this.font=f.replace(/\b[\d.]+px\b/,t.size+'px');native.call(this,t.s,dx+t.x,t.y)}}
  this.restore()
 };
}catch(e){}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
})();


