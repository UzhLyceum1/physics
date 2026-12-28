(()=>{
const types={'g9-p09-b':'pair','g9-p11':'wire','g9-p11-b':'coil','g9-p11-c':'ring','g9-p12':'force','g9-p12-c':'spring','g9-p19':'wave','g11f-p10':'wire','g11f-p10-b':'probe','g11f-p11':'force','g11f-p11-b':'angle','g11f-p11-c':'frame','g11f-p12':'orbit','g11f-p12-b':'charges','g11f-p12-c':'helix'};
const stage=document.getElementById('stage'),bar=document.createElement('div'),cv=document.createElement('canvas'),ctx=cv.getContext('2d');
bar.id='orbitTools';bar.hidden=true;bar.innerHTML='<div><button type="button">Схема</button><button type="button">3D</button><button type="button" title="Повернути початковий ракурс">↺ Ракурс</button><button type="button">Спереду</button><button type="button">Вздовж B</button><button type="button" hidden>Рука</button></div><p></p>';
stage.before(bar);stage.append(cv);cv.hidden=true;cv.id='orbitView';cv.tabIndex=0;cv.setAttribute('aria-label','Обертання просторової моделі перетягуванням або клавішами зі стрілками');
const [flat,space,reset,front,axis,hand]=bar.querySelectorAll('button'),note=bar.querySelector('p');
let key='',kind='',yaw,pitch,enabled=false,down=null,u=0,values=[],axial=false,hands=false,tip="";
const C=Math.cos,S=Math.sin,T=2*Math.PI,O=[0,0,0],B='#007c83',I='#ce5907',F='#7040ce',V='#1b5cc5',D='#173658',cu='#be6636',steel='#8197ac';
function camera(zero=false){axial=false;yaw=zero?0:hands?(kind==='coil'||kind==='ring'?-.38:1.12):.56;pitch=zero?0:hands?.28:.36;draw()}
// Geometry is only used in the hand demonstrations.
const usesHand=()=>['wire','coil','ring','force','spring'].includes(kind);
let loadingHand=false;
function loadHand(){
 if(!usesHand()||window.palmGeometry||loadingHand)return;
 loadingHand=true;
 const s=document.createElement('script');
 s.src='palms.js?v=1';
 s.onload=()=>{loadingHand=false;hand.hidden=!usesHand()||!window.palmGeometry};
 s.onerror=()=>{loadingHand=false};
 document.head.append(s);
}
function mode(on,use=false){
 if(window.resetScope&&(hands!==use||enabled!==on))window.resetScope();
 hands=use;
 hand.hidden=!window.palmGeometry||!usesHand();loadHand();
 front.textContent=hands&&(kind==='force'||kind==='spring')?'З боку долоні':'Спереду';
 hand.textContent=kind==='force'||kind==='spring'?'Ліва рука':'Права рука';
 hand.setAttribute('aria-pressed',String(hands));
 if(!hands)note.textContent=tip;
 
 enabled=on;cv.hidden=!on;stage.classList.toggle('orbitActive',on);
 flat.setAttribute('aria-pressed',String(!on));space.setAttribute('aria-pressed',String(on&&!hands));
 reset.hidden=front.hidden=note.hidden=!on;
 axis.hidden=!on||kind!=='helix';
 if(on)draw()
}
hand.onclick=()=>{mode(true,true);camera()};flat.onclick=()=>mode(false);space.onclick=()=>{let was=hands;mode(true);if(was)camera()};reset.onclick=()=>camera();front.onclick=()=>{
 if(hands&&(kind==='force'||kind==='spring'))turn((key.startsWith('g9')&&+values[1]?-1:1)*Math.PI/2,0);
 else camera(true)
};
axis.onclick=()=>{axial=true;yaw=Math.PI/2;pitch=0;draw()};
cv.onclick=e=>e.stopPropagation();
cv.onpointerdown=e=>{if(e.button!==0)return;e.stopPropagation();e.preventDefault();cv.focus({preventScroll:true});cv.setPointerCapture(e.pointerId);down=[e.pointerId,e.clientX,e.clientY,yaw,pitch]};
function turn(x,y){axial=false;yaw=x;pitch=Math.max(-1.56,Math.min(1.56,y));draw()}
cv.onpointermove=e=>{if(down&&down[0]===e.pointerId)turn(down[3]+(e.clientX-down[1])*4/cv.clientWidth,down[4]-(e.clientY-down[2])*4/cv.clientWidth)};
cv.onlostpointercapture=cv.onpointercancel=cv.onpointerup=()=>down=null;
cv.onkeydown=e=>{e.stopPropagation();if(e.key==='Home')camera();if(!e.key.startsWith('Arrow'))return;e.preventDefault();turn(yaw+.16*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),pitch+.16*((e.key==='ArrowUp')-(e.key==='ArrowDown')))};
window.p3Orbit=(id,t,v)=>{
 u=t;values=v;
 if(key!==id){
 key=id;kind=types[key];bar.hidden=!kind;enabled=false;hands=false;camera();mode(!!kind);
 if(!kind)return;
 tip=note.textContent='Перетягни модель. '+({
 wire:'Права рука: великий палець уздовж струму I, зігнуті пальці — за полем B.',
 probe:'Змінюй відстань зонда від осі провідника.',
 coil:'Правою рукою обхопи витки за струмом. Великий палець вкаже на північний полюс.',
 ring:'Зігни пальці правої руки за струмом I. Великий палець покаже напрям B у центрі.',
 pair:'Порівняй напрямки струмів і сили взаємодії дротів.',
 wave:'Електричне й магнітне поля взаємно перпендикулярні.',
 helix:'Подивись уздовж поля, потім збоку. Зверни увагу на крок спіралі.',
 charges:'Червоний — протон (+), синій — антипротон (−). За однакової швидкості сили напрямлені протилежно.',
 orbit:'Сила Лоренца напрямлена до центра кола.',
 frame:'Зелена нормаль перпендикулярна до площини рамки.'
 }[kind]||'Ліва рука: поле B входить у долоню, чотири пальці спрямовані за струмом I, великий — за силою F.');
 }
 if(enabled)draw()
};
window.refreshOrbit=draw;
window.addEventListener('resize',()=>requestAnimationFrame(draw));
if(window.ResizeObserver)new ResizeObserver(()=>draw()).observe(stage);
const meshes=[],buffer=document.createElement('canvas');let cache='';
function mesh(right){
 const idx=+right;if(meshes[idx])return meshes[idx];
 const data=Uint8Array.from(atob(window.palmGeometry[idx]),c=>c.charCodeAt(0)).buffer,n=new Uint16Array(data,0,1)[0];
 return meshes[idx]={n,p:new Int16Array(data,2,3*n),norm:new Int8Array(data,2+6*n,3*n),tone:new Uint8Array(data,2+9*n,n),tri:new Uint16Array(data,2+10*n)}
}
function paintHand(c,w,h,ratio){
 let {x,y,z}=window.scopeView?window.scopeView():{x:0,y:0,z:1};
 c.save();c.beginPath();c.rect(0,0,w,h-30);c.clip();c.drawImage(buffer,x,y,w*z,h*z);c.restore();
 c.drawImage(buffer,0,buffer.height-30*ratio,buffer.width,30*ratio,0,h-30,w,30)
}
function handView(c,w,h,ratio,P,scale){
 const [a,b,d]=values.map(Number),coil=kind==='ring'||kind==='coil',right=coil||kind==='wire',nine=key.startsWith('g9'),i=coil?(a?1:-1):nine?(a?-1:1)*(kind==='spring'?1:Math.sign(d)):Math.sign(a),field=nine&&b&&!right?-1:1;
 const msg=!i?(right?'Струму немає. Провідник не створює магнітного поля.':'Струму немає. Сила Ампера дорівнює нулю, тож вона не має напряму.'):coil?'Права рука. Зігнуті пальці — за струмом I у витках. Великий палець — уздовж поля B до північного полюса.':right?'Права рука. Великий палець — за струмом I. Чотири зігнуті пальці показують напрям поля B.':'Ліва рука. Спрямуй поле B у долоню, чотири пальці — за струмом I. Відведений великий палець покаже напрям сили F.';
 if(note.textContent!==msg)note.textContent=msg;
 const id=[key,w,h,ratio,yaw,pitch,i,field,b].join('/');
 if(cache===id){paintHand(c,w,h,ratio);return}
 cache='';
 const W=buffer.width=cv.width,H=buffer.height=cv.height,g=buffer.getContext('2d'),img=g.createImageData(W,H),pix=img.data,depth=new Float32Array(W*H).fill(-1e6);
 const sc=Math.min(w/26,(h-35)/25),k=sc/scale;
 function proj(x,y,z){
 let v=coil?[i*y,-i*x,z]:[-field*z,-i*field*x,i*y];
 let m=P(v.map(t=>k*t));return [ratio*m[0],ratio*m[1],m[2]/k]
 }
 if(!i){c.fillStyle=D;c.font='bold 18px system-ui';c.textAlign='center';c.fillText(right?'I = 0    B = 0':'I = 0    F = 0',w/2,h/2);return}
 const m=mesh(right),{p,norm,tone,n,tri}=m;
 const X=[],Y=[],Z=[],L=[],N=[];
 const origin=proj(0,0,0),basis=[[1,0,0],[0,1,0],[0,0,1]].map(v=>proj(...v).map((x,j)=>(x-origin[j])/(j<2?sc*ratio:1)));
 for(let l=0;l<n;l++){
 let j=3*l,x=p[j]/2000,y=p[j+1]/2000,z=p[j+2]/2000;
 let A=proj(x,y,z);X.push(A[0]);Y.push(A[1]);Z.push(A[2]);
 let nx=norm[j]/126,ny=norm[j+1]/126,nz=norm[j+2]/126;
 let light=j=>nx*basis[0][j]+ny*basis[1][j]+nz*basis[2][j];
 let dot=-.38*light(0)-.57*light(1)+.73*light(2);
 L.push((.57+.43*Math.max(0,dot)+.055*Math.pow(Math.max(0,dot),14))*(tone[l]&127)/108);N.push(tone[l]>>7)
 }
 function triangle(a,b,c,metal){
 let x=X[a],y=Y[a],dx=X[b]-x,dy=Y[b]-y,ex=X[c]-x,ey=Y[c]-y,D=dx*ey-dy*ex;
 if(Math.abs(D)<.0001)return;
 let x0=Math.max(0,Math.ceil(Math.min(x,X[b],X[c]))),x1=Math.min(W-1,Math.floor(Math.max(x,X[b],X[c]))),y0=Math.max(0,Math.ceil(Math.min(y,Y[b],Y[c]))),y1=Math.min(H-1,Math.floor(Math.max(y,Y[b],Y[c])));
 for(let v=y0;v<=y1;v++)for(let u=x0;u<=x1;u++){
 let s=((u-x)*ey-(v-y)*ex)/D,t=((v-y)*dx-(u-x)*dy)/D,r=1-s-t;if(s<-.0001||t<-.0001||r<-.0001)continue;
 let z=Z[a]*r+Z[b]*s+Z[c]*t,l=v*W+u;if(z<depth[l])continue;depth[l]=z;
 let f=L[a]*r+L[b]*s+L[c]*t,j=l*4,nail=N[a]*r+N[b]*s+N[c]*t;
 pix[j]=metal?228*f:255*f+6*nail;pix[j+1]=metal?123*f*f:201*f*f*.66+60*f+12*nail;pix[j+2]=metal?63*f*f:153*f*f*.72+47*f+34*nail;pix[j+3]=255
 }}
 for(let l=0;l<tri.length;l+=3)triangle(tri[l],tri[l+1],tri[l+2],false);
 if(right){
 let rings=kind==='coil'?b:1;
 for(let ring=0;ring<rings;ring++){
 let count=coil?64:1;
 for(let j=0;j<=count;j++)for(let l=0;l<16;l++){
 let a=T*j/count,r=T*l/16,R=1.31+(rings===1?.24:.16)*C(r),v=coil?proj(R*S(a),rings===1?.2:(ring/(rings-1)-.5)*12+.16*S(r),R*C(a)):proj(1.34*S(r),21*j-10.5,1.34*C(r));
 let ii=X.length;X.push(v[0]);Y.push(v[1]);Z.push(v[2]);N.push(0);L.push(.55+.8*Math.pow(.5+.5*C(r-.4),3));
 if(j&&l){triangle(ii,ii-1,ii-16,true);triangle(ii-1,ii-17,ii-16,true)}
 if(j&&l===15){triangle(ii,ii-15,ii-16,true);triangle(ii-15,ii-31,ii-16,true)}
 }}}
 g.putImageData(img,0,0);g.scale(ratio,ratio);
 function point(a){let [x,y]=proj(...a);return [x/ratio,y/ratio]}
 function arrow(path,col,name){
 let pts=path.map(point),[x,y]=pts[pts.length-1],[x0,y0]=pts[pts.length-2],ang=Math.atan2(y-y0,x-x0),size=Math.min(16,sc*1.16),short=Math.hypot(x-pts[0][0],y-pts[0][1])<17;
 g.save();g.lineJoin=g.lineCap='round';
 if(!short)for(let halo of [true,false]){
 g.strokeStyle=g.fillStyle=halo?'#ffffffef':col;g.lineWidth=(halo?1.7:1)*Math.max(3,sc*.32);g.beginPath();for(let p of pts)g.lineTo(...p);g.stroke();
 g.save();g.translate(x,y);g.rotate(ang);g.beginPath();g.moveTo(0,0);g.lineTo(-size,-size*.48);g.lineTo(-size,size*.48);g.closePath();g.stroke();g.fill();g.restore()}
 const txt=short?(proj(...path[0])[2]>proj(...path[path.length-1])[2]?'⊗ ':'⊙ ')+name:name;
 let x2=short?x:x+14*C(ang),y2=short?y:y+14*S(ang);x2=Math.max(18,Math.min(w-18,x2));y2=Math.max(11,Math.min(h-41,y2));
 g.font='bold 16px system-ui';g.textAlign='center';g.textBaseline='middle';g.lineWidth=4;g.strokeStyle='white';g.strokeText(txt,x2,y2);g.fillStyle=col;g.fillText(txt,x2,y2);g.restore()
 }
 if(right){
 arrow([[2.34,4.7,2.9],[2.34,9.6,2.9]],coil?B:I,coil?'B':'I');
 arrow(Array.from({length:35},(_,j)=>{let a=-1.92+j*.078;return [4.32*S(a),.32,4.32*C(a)]}),coil?I:B,coil?'I':'B')
 }else{
 arrow([[-3.48,-.2,2.22],[-9.42,-.2,2.22]],F,'F');
 arrow([[-.82,3,1.65],[-.82,10.55,1.65]],I,'I');
 let palm=basis[2][2];
 if(palm<-.1)arrow([[.55,-1,-1.55],[.55,-1,-9.2]],B,'B');
 else arrow([[.55,-1,10],[.55,-1,1.62]],B,'B');
 g.textAlign='center';g.fillStyle=D;g.font='bold 13px system-ui';
 g.fillText(palm<-.1?'Тильний бік · B виходить із кисті':palm>.1?'Долоня · B входить у долоню':'Вигляд збоку',w/2,15,w-8)
 }
 g.fillStyle='#f0f6fc';g.fillRect(0,h-30,w,30);g.font='bold '+(w<450?12:14)+'px system-ui';g.textAlign='center';
 let legend=right?[[I,'I · струм'],[B,'B · поле']]:[[I,'I · струм'],[B,'B · поле'],[F,'F · сила']];
 legend.forEach(([col,s],j)=>{g.fillStyle=col;g.fillText(s,w*(j+.5)/legend.length,h-10)});
 cache=id;paintHand(c,w,h,ratio)
}

function draw(){
 if(!enabled||!kind||!cv.clientWidth)return;
 const w=cv.clientWidth,h=cv.clientHeight,ratio=Math.min(2,devicePixelRatio||1);
 if(cv.width!==Math.round(w*ratio)||cv.height!==Math.round(h*ratio)){cv.width=Math.round(w*ratio);cv.height=Math.round(h*ratio)}
 const c=ctx;c.setTransform(ratio,0,0,ratio,0,0);c.fillStyle='#fff';c.fillRect(0,0,w,h);
 const scale=Math.min(w/5.3,(h-36)/4.8),q=[],labels=[],legend=[];
 function P([x,y,z]){let X=x*C(yaw)+z*S(yaw),Z=z*C(yaw)-x*S(yaw),Y=y*C(pitch)-Z*S(pitch);return [w/2+X*scale,(h-30)/2-Y*scale,(Z*C(pitch)+y*S(pitch))]}
 if(hands)return handView(c,w,h,ratio,P,scale);
 const zoom=window.scopeView?window.scopeView():{z:1,x:0,y:0};
 c.save();c.beginPath();c.rect(0,0,w,h-30);c.clip();c.translate(zoom.x,zoom.y);c.scale(zoom.z,zoom.z);
 function rod(a,b,col,r=.018,metal=false,tip=false){
 const A=P(a),E=P(b);q.push([(A[2]+E[2])/2,()=>{
 const x=E[0]-A[0],y=E[1]-A[1],l=Math.hypot(x,y),R=Math.max(.8,r*scale);
 c.save();c.translate(A[0],A[1]);c.rotate(Math.atan2(y,x));let paint=col;
 if(metal){paint=c.createLinearGradient(0,-R,0,R);[col,'#ffdfb8',col,'#65331e'].forEach((k,i)=>paint.addColorStop([0,.26,.62,1][i],k))}
 c.strokeStyle=paint;c.lineWidth=2*R;c.lineCap='round';c.beginPath();c.moveTo(0,0);let head=tip?Math.min(l*.55,Math.max(7,5*R)):0;c.lineTo(l-head*.78,0);c.stroke();
 if(tip&&l>2){c.fillStyle=col;c.beginPath();c.moveTo(l,0);c.lineTo(l-head,-head*.46);c.lineTo(l-head,head*.46);c.fill()}c.restore()
 }])
 }
 function ball(a,col,r=.09){let [x,y,z]=P(a);q.push([z+.015,()=>{let R=Math.max(2,r*scale),g=c.createRadialGradient(x-R*.32,y-R*.4,0,x,y,R);g.addColorStop(0,'#fff');g.addColorStop(.38,col);g.addColorStop(1,'#22354e');c.fillStyle=g;c.beginPath();c.arc(x,y,R,0,T);c.fill()}])}
 function curve(fn,n,col,r,metal=false){let last=fn(0);for(let j=1;j<=n;j++){let p=fn(j/n);rod(last,p,col,r,metal);last=p}}
 function arrow(a,b,col,r=.035){rod(a,b,col,r,false,true)}
 function tag(p,s,color){labels.push([P(p),s,color])}
 const [a,b,d]=values.map(Number),sg=a?-1:1,t=T*u;

 if(kind==='wire'||kind==='probe'){
 const nine=key==='g9-p11',current=nine?sg*d:kind==='probe'?5:a,dir=Math.sign(current),r=nine?b:kind==='probe'?a:2,R=.29*r;
 rod([0,0,-1.96],[0,0,1.96],cu,.11,true);
 if(dir){
 for(let j=1;j<=6;j++){let f=x=>[.29*j*C(T*x),.29*j*S(T*x),0];curve(f,66,'#8accca',.009);for(let l=0;l<3;l++)arrow(f(l/3),f(l/3+dir*.055),B,.021)}
 arrow([.18,0,-dir*1.45],[.18,0,dir*1.55],I,.04);
 for(let j=0;j<6;j++)ball([0,0,dir*3.7*((j/6+u)%1-.5)],'#ffaf19',.115);
 let angle=nine?t*dir:.48,probe=[R*C(angle),R*S(angle),0];
 rod(O,probe,steel,.011);ball(probe,D,.09);arrow(probe,[probe[0]-.77*dir*S(angle),probe[1]+.77*dir*C(angle),0],B,.044)
 }
 if(Math.abs(C(yaw)*C(pitch))>.995&&dir)tag(O,dir*C(yaw)>0?'⊙ I':'⊗ I',I);
 legend.push([I,'I · '+Math.abs(current)+' А'],[B,'B · '+Number((20*Math.abs(current)/r).toFixed(1)).toLocaleString('uk-UA')+' мкТл'],[D,'r · '+r+' см'])
 }else if(kind==='coil'||kind==='ring'){
 const dir=-sg,n=kind==='coil'?b:1,R=n===1?1.32:.75;
 for(let j=0;j<n;j++){
 let x=n===1?0:2*(j/(n-1)-.5),f=v=>[x,R*C(T*v),R*S(T*v)];
 curve(f,60,cu,n===1?.074:.042,true);
 for(let l=0;l<(n===1?9:2);l++)ball(f(l/(n===1?9:2)+dir*u*2),'#ffbc1c',.067);
 if(j===Math.floor(n/2))arrow([x,.48*dir,R+.14],[x,-.48*dir,R+.14],I,.052)
 }
 arrow([-dir*1.72,0,0],[dir*1.72,0,0],B,.05);
 for(let k of [-1,1]){tag([k*2.04,0,0],k===dir?'Пн':'Пд',k===dir?V:'#b73741');
 if(n>1){let ang=-Math.PI/2+dir*Math.PI/2*(1-Math.exp(-7*u)*(C(16*u)+7/16*S(16*u)));for(let j of [-1,1])arrow([k*1.62,.66,0],[k*1.62+j*.29*C(ang),.66+j*.29*S(ang),0],j===1?V:'#cd4242')}}
 legend.push([I,'I · струм'],[B,'B · поле'],[D,n===1?'Виток':n+' витків'])
 }else if(kind==='pair'){
 let k=sg*(b/5)**2*(1-Math.exp(-5*u)*(C(10*u)+.5*S(10*u)));
 for(let j of [-1,1]){let f=v=>[j*(1.12-.66*k*S(Math.PI*v)),3.4*(v-.5),0],dir=j===1?sg:1;curve(f,50,cu,.065,true);if(b){arrow(f(.5),[f(.5)[0]-j*sg*.65,0,0],F);arrow([j*1.39,-dir*.65,0],[j*1.39,dir*.65,0],I);for(let i=0;i<8;i++)ball(f((i/8+dir*u*b*.52+5)%1),'#ffb215',.076)}}
 legend.push([I,'I · '+b+' А'],[F,!b?'F = 0':sg>0?'Притягання':'Відштовхування'])
 }else if(kind==='wave'){
 let f=(x,j)=>{let v=S(T*(3.5*u-b*x/100));return [4*x-2,j?0:v,j?v:0]};
 arrow([-2,0,0],[2.24,0,0],D);
 for(let j of [0,1])if(a!==2-j){let col=j?B:V;curve(x=>f(x,j),150,col,.024);for(let k=0;k<=40;k++)arrow([k/10-2,0,0],f(k/40,j),col,.011);legend.push([col,j?'B · магнітне':'E · електричне'])}
 legend.push([D,'c · хвиля'])
 }else if(['orbit','charges','helix'].includes(kind)){
 let hel=kind==='helix',two=kind==='charges',angle=a*T/360;
 arrow(hel?[-2,0,0]:[0,0,1.66],hel?[2,0,0]:[0,0,-1.66],B);
 for(let j of two?[1,-1]:[1]){
 let R=two?.235*a:1.47/a,col=j>0?'#c5364d':V;
 let f=x=>hel?[3.86*C(angle)*(x-.5),(axial?1.54:3.86/(5*T))*S(angle)*C(5*T*x),-(axial?1.54:3.86/(5*T))*S(angle)*S(5*T*x)]:two?[R*S(T*x),j*(.155+R*(1-C(T*x))),0]:[R*C(T*x),R*S(T*x),0];
 curve(f,180,'#bbccdf',.013);curve(x=>f(x*u),160,col,.027);let p=f(u);ball(p,col,.092);
 let v=hel?[C(angle),-S(angle)*S(5*t),-S(angle)*C(5*t)]:two?[C(t),j*S(t),0]:[-S(t),C(t),0];
 let force=hel?[0,v[2],-v[1]]:[-j*v[1],j*v[0],0];
 if(hel&&axial)tag(O,'⊗ B',B);arrow(p,p.map((x,i)=>x+.55*v[i]),I,.026);arrow(p,p.map((x,i)=>x+.51*force[i]),F,.03)
 }
 legend.push([B,'B · поле'],[I,'v · швидкість'],[F,'F · сила'])
 }else{
 const nine=key.startsWith('g9'),dir=nine&&b?-1:1;
 for(let j of [-1,0,1])arrow([-1.68*dir,j*.66,0],[1.68*dir,j*.66,0],j? '#92d3d1':B,j?.018:.035);
 for(let j of [-1,1])tag([j*2,0,0],j===dir?'Пд':'Пн',j===dir?'#b73741':V);
 if(kind==='frame'){
 const f=(i,j)=>[-i*S(t),i*C(t),j*.82];
 for(let j of [-1,1]){rod(f(j,-1),f(j,1),cu,.05,true);rod(f(-1,j),f(1,j),cu,.05,true);arrow(f(j,-j*.38),f(j,j*.38),I);arrow(f(j,0),[f(j,0)[0],f(j,0)[1]+j*.12*a,0],F)}
 arrow(O,[1.4*C(t),1.4*S(t),0],'#318345');legend.push(['#318345','n · нормаль'])
 }else{
 let w=a*u*T/360,angle=kind==='angle',hung=kind==='spring',current=angle?2:nine?sg*(hung?1:d):a,sign=Math.sign(current),force=angle?-S(w):dir*sign;
 let y=angle?0:hung?force*.42*(1-Math.exp(-5*u)*(C(12*u)+5/12*S(12*u))):nine?force*.76*Math.min(1,Math.abs(current)*(.78*u)**2/1.05):a*.11*u*u;
 let f=x=>angle?[x*C(w),x*S(w),0]:[0,y,x];
 if(hung)curve(k=>[.09*C(18*T*k),1.8+(y-1.8)*k,.09*S(18*T*k)],180,steel,.024);
 if(nine&&!hung)for(let j of [-1,1])rod([0,-1.35,j],[0,1.35,j],steel,.04);
 rod(f(-1.35),f(1.35),cu,.09,true);
 if(current){for(let j=0;j<6;j++)ball(f(sign*2.6*((j/6+u)%1-.5)),'#ffb11d',.095);
 arrow(f(.1*sign),f(1.68*sign),I,.052);if(Math.abs(force)>.0001)arrow(f(0),angle?[0,0,1.38*force]:[0,y+force*(hung?.89:.52+.1*Math.abs(current)),0],F,.047)}
 if(!angle&&sign&&Math.abs(C(yaw)*C(pitch))>.995)tag(f(0),sign*C(yaw)>0?'⊙ I':'⊗ I',I);
 if(angle&&Math.abs(force)>.0001&&Math.abs(C(yaw)*C(pitch))>.995)tag(O,force*C(yaw)>0?'⊙ F':'⊗ F',F);
 if(Math.abs(force)<.0001)tag([0,1.5,0],'F = 0',F)
 }
 legend.push([I,'I · струм'],[B,'B · поле'],[F,'F · сила'])
 }
 q.sort((a,b)=>a[0]-b[0]);for(let item of q)item[1]();
 c.textAlign='center';c.textBaseline='middle';c.font='bold 14px system-ui';
 for(let [[x,y],s,col] of labels){c.fillStyle='white';c.fillRect(x-15,y-10,30,20);c.fillStyle=col;c.fillText(s,x,y)}
 c.restore();c.fillStyle='#f0f6fc';c.fillRect(0,h-30,w,30);c.font='bold '+(w<450?11:14)+'px system-ui';
 legend.forEach(([col,s],i)=>{c.fillStyle=col;c.fillText(s,w*(i+.5)/legend.length,h-15,w/legend.length-5)})
}
})();
