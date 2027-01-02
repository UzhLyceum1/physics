
(()=>{
'use strict';
const root=document.documentElement, byId=id=>document.getElementById(id);
const preference=matchMedia('(prefers-reduced-motion: reduce)');
let paused=preference.matches, animateAtom=()=>{};
function setMotion(stop){
 paused=stop;if(stop)delete root.dataset.enter;root.dataset.motion=paused?'paused':'running';
 animateAtom();
}
setMotion(paused);
if(!paused&&performance.now()<1200){
 root.dataset.enter='';
 setTimeout(()=>delete root.dataset.enter,760);
}
if(preference.addEventListener)preference.addEventListener('change',e=>setMotion(e.matches));
byId('toTop').addEventListener('click',()=>{
 document.querySelector('.schoolPortalLink').focus({preventScroll:true});
 window.scrollTo({top:0,behavior:paused?'auto':'smooth'});
});
const rail=byId('rail'),prev=byId('prev'),next=byId('next');
const highlightPool=window.P3HighlightPool;
function shuffleDemos(){
 // Select without replacement from every demonstration in the catalogue.
 const cards=highlightPool.slice();
 for(let i=0;i<20;i++){
  const j=i+Math.floor(Math.random()*(cards.length-i));
  [cards[i],cards[j]]=[cards[j],cards[i]];
 }
 const selected=cards.slice(0,20);
 // Keep the first five different from the preceding view in the same tab.
 const key='p3d.recentHighlights';
 let recent=[];
 try{const saved=JSON.parse(sessionStorage.getItem(key));if(Array.isArray(saved))recent=saved}catch{}
 const front=selected.filter(card=>!recent.includes('#'+card[0])).slice(0,5);
 const ordered=[...front,...selected.filter(card=>!front.includes(card))];
 const fragment=document.createDocumentFragment();
 for(const [id,page,title,subject,image] of ordered){
  const a=document.createElement('a');
  a.className='demo';a.href=page+'#'+id;
  a.innerHTML='<div class="thumb"><img width="224" height="112" alt="" loading="lazy" decoding="async"><span class="play" aria-hidden="true"><svg viewBox="0 0 20 20"><path d="M6 4.2a.84.84 0 0 1 1.28-.72l9 5.8a.85.85 0 0 1 0 1.44l-9 5.8A.84.84 0 0 1 6 15.8z"/></svg></span></div><h3></h3><p></p>';
  a.querySelector('img').src=image;
  a.querySelector('h3').textContent=title;
  a.querySelector('p').textContent=subject;
  fragment.append(a);
 }
 rail.replaceChildren(fragment);
 rail.scrollTo({left:0,behavior:'instant'});
 try{sessionStorage.setItem(key,JSON.stringify(ordered.slice(0,5).map(card=>'#'+card[0])))}catch{}
}
shuffleDemos();
function railState(){
 prev.disabled=rail.scrollLeft<2;
 next.disabled=rail.scrollWidth-rail.clientWidth-rail.scrollLeft<2;
}
function slide(direction){
 const step=rail.children[1].offsetLeft-rail.children[0].offsetLeft;
 const perPage=Math.max(1,Math.round(rail.clientWidth/step));
 rail.scrollBy({left:direction*step*perPage,behavior:paused?'auto':'smooth'});
}
prev.onclick=()=>slide(-1);next.onclick=()=>slide(1);
rail.addEventListener('scroll',railState,{passive:true});
window.addEventListener('resize',railState);
window.addEventListener('pageshow',e=>{if(e.persisted&&rail.isConnected)shuffleDemos();if(rail.isConnected){rail.scrollTo({left:0,behavior:'instant'});railState()}});
document.querySelector('.controls').hidden=false;railState();
for(const tile of document.querySelectorAll('.card')){
 tile.addEventListener('pointermove',e=>{
  if(paused||e.pointerType!=='mouse')return;
  const rect=tile.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width,y=(e.clientY-rect.top)/rect.height;
  tile.style.setProperty('--x',100*x+'%');tile.style.setProperty('--y',100*y+'%');
  tile.style.setProperty('--px',(x-.5)*-10+'px');tile.style.setProperty('--py',(y-.5)*-7+'px');
 });
}
// Stylised three-dimensional model. It does not represent quantum orbital paths.
function initAtom(){
 const canvas=byId('atom'),stage=canvas.parentElement;
 const c=canvas.getContext('2d',{alpha:true});
 if(!c)return; // The inline SVG remains visible on browsers without Canvas.
 const {sin,cos,PI,sqrt,exp,pow,max,min}=Math,turn=2*PI;
 const clamp=(v,a=0,b=1)=>max(a,min(b,v));
 const linear=(v,a,b)=>a+v*(b-a);
 const rotation=(p,a,b,g)=>{
  const x=p[0]*cos(a)+p[2]*sin(a),z=p[2]*cos(a)-p[0]*sin(a);
  const y=p[1]*cos(b)-z*sin(b);
  return [x*cos(g)-y*sin(g),x*sin(g)+y*cos(g),p[1]*sin(b)+z*cos(b)];
 };
 function stops(gradient,colors){
  colors.forEach(([at,color])=>gradient.addColorStop(at,color));return gradient;
 }
 // Cache the reflected softboxes, edge light and sky for the curved surfaces.
 function material(shadow,mid,sky,bounce){
  const tile=document.createElement('canvas'),w=tile.width=tile.height=184;
  const ctx=tile.getContext('2d'),pixels=ctx.createImageData(w,w);
  for(let j=0,k=0;j<w;j++)for(let i=0;i<w;i++,k+=4){
   const x=(2*i+1-w)/w,y=(2*j+1-w)/w,r=x*x+y*y;
   if(r>1)continue;
   const z=sqrt(1-r),lit=clamp(-.43*x-.8*y+.4*z);
   const a=2*z*x,b=2*z*y;
   const sheen=clamp(.5-.7*y-.25*x);
   const skylight=.9*exp(-4.8*((a+.4)**2+(b+.67)**2))*(z>.5?1:.17);
   const key=exp(-1*((x+.31+.28*(y+.425))/.238)**4-((y+.425-.22*(x+.31))/.112)**4);
   const strip=exp(-1*((x+.575+.28*(y+.46))/.035)**2-((y+.46-.2*(x+.58))/.103)**4);
   const glint=exp(-((x+.32)**2+(y+.49)**2)*92);
   const rim=pow(1-z,2.2);
   const reflected=exp(-((y-.77+.18*x*x)**2)*72);
   const side=exp(-((x-.83+.28*y*y)**2)*210)*clamp(.9-y*1.8);
   const specular=clamp(.95*key+.82*strip+.57*glint+.2*skylight+.49*side);
   for(let n=0;n<3;n++){
    let v=linear(clamp(.56*lit+.49*sheen),shadow[n],mid[n]);
    v=linear(clamp(.55*lit**3+.63*skylight),v,sky[n]);
    v+=bounce[n]*(.7*reflected+.19*side);
    v=linear(specular,v,255);
    pixels.data[k+n]=linear(clamp(rim*1.05),v,245+n*5);
   }
   pixels.data[k+3]=255*clamp((1-r)*w*.28);
  }
  ctx.putImageData(pixels,0,0);return tile;
 }
 const colors=[
   material([2,13,89],[9,75,247],[98,194,255],[3,43,150]),
   material([153,41,0],[255,151,0],[255,232,89],[153,79,0]),
   material([0,28,129],[2,124,255],[143,235,255],[16,101,171])
 ];
 function halo(x,y,r,color){
  c.fillStyle=stops(c.createRadialGradient(x,y,0,x,y,r),[[0,color],[1,'rgba(150,210,255,0)']]);
  c.fillRect(x-r,y-r,r*2,r*2);
 }
 function ball(x,y,r,kind){
  c.drawImage(colors[kind],x-r,y-r,2*r,2*r);
 }
 const core=Array.from({length:5},(_,i)=>{
  const a=i*turn/5+.22;
  return [53*cos(a),53*sin(a),0,i%2];
 });
 core.push([0,0,33,1],[0,0,-33,0]);
 function nucleus(t,yaw,pitch,roll){
  const points=core.map(p=>{
   const [x,y,z]=rotation(p,.45+.29*sin(.38*t)+yaw*3.6,-.35+.22*cos(.34*t)+pitch*3.4,roll+.18*t);
   const k=640/(640-z);
   return {x:x*k,y:y*k,z,r:33.3*k,kind:p[3]};
  }).sort((a,b)=>a.z-b.z);
  halo(0,12,124,'#064dbca6');
  for(const [i,p] of points.entries()){
   // Contact shadows follow the positions of the nearest nucleons.
   c.save();c.beginPath();c.arc(p.x,p.y,p.r,0,turn);c.clip();
   ball(p.x,p.y,p.r,p.kind);
   for(let n=i+1;n<points.length;n++){
    const near=points[n],d=Math.hypot(p.x-near.x,p.y-near.y);
    if(d>p.r+near.r+12)continue;
    const bx=near.x+3,by=near.y+5;
    c.fillStyle=stops(c.createRadialGradient(bx,by,near.r*.66,bx,by,near.r*1.6),[[0,'#020a26d4'],[.4,'#070d355a'],[1,'#110b2700']]);
    c.fillRect(p.x-p.r,p.y-p.r,p.r*2,p.r*2);
   }
   c.restore();
  }
 }
 // Three inclined circles in space. Split each orbit at the viewing plane
 // so the nucleus occludes its far arc and the nearest arcs run in front.
 const orbits=[
  {slope:-.24,ratio:.425,r:212,phase:3.52,speed:.66},
  {slope:.80,ratio:.42,r:203,phase:.12,speed:.78},
  {slope:1.99,ratio:.43,r:204,phase:3.33,speed:.58}
 ];
 function orbitView(o,t,yaw,pitch,roll){
  const slope=o.slope,ratio=o.ratio;
  const u=rotation([cos(slope),sin(slope),0],yaw,pitch,roll);
  const v=rotation([-sin(slope)*ratio,cos(slope)*ratio,sqrt(1-ratio*ratio)],yaw,pitch,roll);
  const point=(theta,offset=0)=>{
   const a=(o.r+offset)*cos(theta),b=(o.r+offset)*sin(theta);
   const z=u[2]*a+v[2]*b,k=1540/(1540-z);
   return {x:1.14*k*(a*u[0]+b*v[0]),y:.89*k*(a*u[1]+b*v[1]),z,k};
  };
  const split=Math.atan2(-u[2],v[2]),angle=o.phase+o.speed*t;
  return {point,split,angle,electron:point(angle)};
 }
 function ring({point,split,angle},front){
  const first=split+(front?0:PI);
  function curve(offset,from,sweep,n){
   c.beginPath();
   for(let i=0;i<=n;i++){
    const p=point(from+i*sweep/n,offset);
    if(i===0)c.moveTo(p.x,p.y);else c.lineTo(p.x,p.y);
   }
  }
  function line(size,tint){c.lineWidth=size;c.strokeStyle=tint;c.stroke()}
  const A=point(first),B=point(first+PI);
  const metal=stops(c.createLinearGradient(A.x,A.y,B.x,B.y),front?
   [[0,'#256ae7'],[.1,'#2b69f4'],[.26,'#72c7ff'],[.42,'#2371eb'],[.67,'#1b54dc'],[.88,'#58baff'],[1,'#1260ea']]:
   [[0,'#2875e6'],[.2,'#76b6ff'],[.45,'#ebfbff'],[.7,'#659ef2'],[.86,'#5284ec'],[1,'#256ae7']]);
  curve(0,first,PI,76);
  line(front?12:8,front?'#4eaeff24':'#629eff19');
  line(front?6.3:4,front?'#2458cfc2':'#4089fb70');
  line(front?5.1:3.4,metal);
  c.save();c.translate(-.42,-.98);
  line(front?1.7:1,front?'#d5f7ffe0':'#f1fbffbf');
  c.restore();
  curve(8,first+.12,PI-.27,60);
  line(.8,front?'#4189ff87':'#377ffd39');
  curve(-7,first+.06,PI-.12,60);
  line(.8,front?'#ffffffeb':'#ffffff8a');
  // A bright, fading trail follows each moving electron.
  if((point(angle-.15).z>=0)===front){
   const tail=point(angle-.84),head=point(angle);
   const glow=stops(c.createLinearGradient(tail.x,tail.y,head.x,head.y),[[0,'#42adff00'],[.6,'#4ebcff91'],[1,'#d5ffff']]);
   curve(0,angle-.84,.84,30);
   line(8,glow);line(2.5,'#dcfbffb2');
  }
 }
 function electron(q){
  const {x,y,k}=q.electron,r=19.5*k;
  halo(x,y,r*2.6,'#047dffac');halo(x,y,r*1.72,'#ffffffd4');
  ball(x,y,r,2);
 }
 const motes=Array.from({length:36},(_,i)=>[i*2.39996,111+76*(.5+.5*cos(i*1.55)),.8+(i%5)*.38]);
 let t=0,tx=0,ty=0,mx=0,my=0,drag=null,spin=0,twist=0;
 let frame=0,previous=0,visible=true;
 function render(){
  const yaw=mx*.14+.03*sin(t*.4),pitch=my*.12+.04*cos(t*.36),roll=spin+.045*sin(.28*t);
  c.setTransform(canvas.width/650,0,0,canvas.height/430,canvas.width/2,canvas.height/2);
  c.clearRect(-325,-215,650,430);c.lineCap='butt';
  halo(-18,-18,203,'#ffffffce');
  for(const [a,r,s] of motes){
   const u=a+t*.083,x=1.41*r*cos(u),y=.9*r*sin(u);
   c.fillStyle=a%3<1.4?'#80affeb8':'#ffffffea';
   c.beginPath();c.arc(x,y,s*(1+.24*sin(t+a)),0,turn);c.fill();
  }
  const views=orbits.map(o=>orbitView(o,t,yaw,pitch,roll));
  for(const q of views)ring(q,false);
  for(const q of views)if(q.electron.z<0)electron(q);
  nucleus(t,yaw,pitch,roll);
  for(const q of views)ring(q,true);
  for(const q of views)if(q.electron.z>=0)electron(q);
 }
 function updateSize(){
  const w=canvas.clientWidth;
  const ratio=clamp(window.devicePixelRatio||1,1.65,2);
  canvas.width=min(1600,Math.max(1,Math.round(w*ratio)));
  canvas.height=Math.round(canvas.width*430/650);
  render();
 }
 function loop(now){
  const dt=previous?Math.min(.07,(now-previous)*.001):0;
  if(!previous||dt>=.031){
   const damp=1-exp(-dt*9);
   previous=now;mx+=damp*(tx-mx);my+=damp*(ty-my);spin+=damp*(twist-spin);
   t+=dt;render();
  }
  frame=requestAnimationFrame(loop);
 }
 function sync(){
  if(frame)cancelAnimationFrame(frame);
  frame=0;previous=0;
  if(!paused&&visible&&!document.hidden)frame=requestAnimationFrame(loop);
 }
 canvas.addEventListener('pointerdown',e=>{
  if(paused||!e.isPrimary)return;
  drag={x:e.clientX,start:twist};canvas.setPointerCapture(e.pointerId);
 });
 canvas.addEventListener('pointermove',e=>{
  if(paused||!e.isPrimary)return;
  const b=canvas.getBoundingClientRect();
  tx=clamp((e.clientX-b.left)/b.width*2-1,-1,1);
  ty=clamp((e.clientY-b.top)/b.height*2-1,-1,1);
  if(drag)twist=drag.start+4*(e.clientX-drag.x)/b.width;
 });
 function release(){tx=ty=0;drag=null}
 for(const event of ['pointerleave','pointercancel','lostpointercapture'])canvas.addEventListener(event,release);
 if('ResizeObserver' in window)new ResizeObserver(updateSize).observe(canvas);
 else window.addEventListener('resize',updateSize);
 if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(canvas);
 document.addEventListener('visibilitychange',sync);
 animateAtom=sync;updateSize();stage.classList.add('ready');sync();
}
try{initAtom()}catch{byId('atom').hidden=true}
})();
