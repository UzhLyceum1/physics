// Bound the drawing buffer on large touch displays. Preserve CSS dimensions.
function p3SoftwareGPU(renderer){
 if(!renderer||!renderer.getContext)return false;
 if(renderer.p3Software!==undefined)return renderer.p3Software;
 const gl=renderer.getContext(),dbg=gl?.getExtension?.('WEBGL_debug_renderer_info');
 return renderer.p3Software=!!(dbg&&/swiftshader|llvmpipe|software/i.test(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)));
}
function p3SceneDensity(renderer,preferred){
 const pixels=Math.max(1,innerWidth*innerHeight);
 return Math.min(preferred,Math.sqrt((p3SoftwareGPU(renderer)?725000:4200000)/pixels));
}

function bindLabExit(toggle,enabled,closeScene){
 // Some touch browsers suppress the first compatibility click after a pinch.
 let tap=null;
 toggle.addEventListener('touchstart',ev=>{
   tap=enabled()&&ev.touches.length===1?ev.changedTouches[0]:null;
 },{passive:true});
 toggle.addEventListener('touchcancel',()=>tap=null);
 toggle.addEventListener('touchend',ev=>{
   const start=tap,up=ev.changedTouches[0];tap=null;
   if(!start||!up||!enabled()||ev.touches.length||!ev.cancelable||start.identifier!==up.identifier)return;
   if(Math.hypot(start.clientX-up.clientX,start.clientY-up.clientY)>10||!toggle.contains(document.elementFromPoint(up.clientX,up.clientY)))return;
   ev.preventDefault();closeScene();
 },{passive:false});
}

(function(){if(!Element.prototype.replaceChildren)Element.prototype.replaceChildren=function(){while(this.firstChild)this.removeChild(this.firstChild);this.append.apply(this,arguments)};if(!String.prototype.replaceAll)String.prototype.replaceAll=function(a,b){if(a instanceof RegExp)return this.replace(a,b);return this.split(a).join(b)};if(!Array.prototype.at)Array.prototype.at=function(i){return this[i<0?this.length+i:i]};if(!window.structuredClone)window.structuredClone=function clone(v){if(v===null||typeof v!=="object")return v;if(Array.isArray(v))return v.map(clone);var o={};Object.keys(v).forEach(function(k){o[k]=clone(v[k])});return o};})();
