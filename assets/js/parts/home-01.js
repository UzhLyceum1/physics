
/* Compatibility with old QR URLs from the former catalogue at the site root. */
(function(){
 const h=location.hash;
 const lab=/^#(?:g(?:[789]|1[01])-(?:l|er)\d{1,2}(?:-[^/]+)?|all|7|8|9|10|11|catalog|classPanel)$/i.test(h);
 const lesson=/^#(?:g(?:7|8|9|10|11f?)(?:-p\d{1,2}(?:-[bcd])?(?:-quiz)?)?|p\d{1,2}(?:-[bcd])?(?:-quiz)?)$/i.test(h);
 const group=new URLSearchParams(location.search).has('group');
 if(lab||lesson||(!h&&group)){
   const target=new URL(lab||(!h&&group)?'labs.html':'lessons.html',location.href);
   target.search=location.search;target.hash=h;location.replace(target.href);
 }
})();
