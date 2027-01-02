'use strict';
(()=>{
 const toggle=document.getElementById('tools-menu-toggle');
 const menu=document.getElementById('tools-menu');
 if(!toggle||!menu)return;
 const close=()=>{menu.hidden=true;toggle.setAttribute('aria-expanded','false')};
 toggle.addEventListener('click',e=>{e.stopPropagation();menu.hidden=!menu.hidden;toggle.setAttribute('aria-expanded',String(!menu.hidden))});
 menu.addEventListener('click',e=>{const item=e.target.closest('[data-go]');if(!item)return;close();if(typeof window.screen==='function')window.screen(item.dataset.go)});
 document.addEventListener('click',e=>{if(!menu.hidden&&!menu.contains(e.target)&&e.target!==toggle)close()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
})();
