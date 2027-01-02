document.getElementById('standaloneFull')?.addEventListener('click',()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.());
document.getElementById('toTop')?.addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}));

const group=new URLSearchParams(location.search).get('group');
if(group){const note=document.createElement('span');note.textContent=' · '+group;document.querySelector('.standalone-bread')?.append(note)}
