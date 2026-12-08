(() => {
 'use strict';
 const left=document.querySelector('.md-sidebar--primary');
 const right=document.querySelector('.md-sidebar--secondary');
 const menu=document.querySelector('.mobile-menu');
 const header=document.querySelector('.md-header__inner');
 const svg=path=>`<svg viewBox="0 0 24 24" aria-hidden="true">${path}</svg>`;
 menu.innerHTML='<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" > <path d="M10 5H3" /> <path d="M12 19H3" /> <path d="M14 3v4" /> <path d="M16 17v4" /> <path d="M21 12h-9" /> <path d="M21 19h-5" /> <path d="M21 5h-7" /> <path d="M8 10v4" /> <path d="M8 12H3" /> </svg> ';
 menu.type='button';menu.setAttribute('aria-controls','navigation-drawer');
 left.id='navigation-drawer';right.id='contents-drawer';
 const tocButton=document.createElement('button');
 tocButton.className='mobile-toc';tocButton.type='button';
 tocButton.setAttribute('aria-label','Оглавление страницы');
 tocButton.setAttribute('aria-controls',right.id);
 tocButton.innerHTML='<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" > <path d="m6 9 6 6 6-6" /> </svg> ';
 header.append(tocButton);
 const backdrop=document.createElement('button');
 backdrop.className='drawer-backdrop';backdrop.type='button';backdrop.hidden=true;
 backdrop.setAttribute('aria-label','Закрыть меню');document.body.append(backdrop);
 let active=null,trigger=null;
 function close(restore=false) {
  left.classList.remove('open');right.classList.remove('open');
  menu.setAttribute('aria-expanded','false');tocButton.setAttribute('aria-expanded','false');
  document.body.classList.remove('drawer-open');backdrop.hidden=true;active=null;
  if(restore&&trigger)trigger.focus();
 }
 function toggle(panel,button) {
  const wasOpen=active===panel;close();if(wasOpen)return;
  trigger=button;active=panel;panel.classList.add('open');
  button.setAttribute('aria-expanded','true');backdrop.hidden=false;document.body.classList.add('drawer-open');
  panel.querySelector('.drawer-close').focus();
 }
 [left,right].forEach(panel=>{
  const closeButton=document.createElement('button');closeButton.className='drawer-close';closeButton.type='button';
  closeButton.setAttribute('aria-label','Закрыть меню');closeButton.innerHTML='<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" > <path d="M18 6 6 18" /> <path d="m6 6 12 12" /> </svg> ';
  panel.prepend(closeButton);closeButton.onclick=()=>close(true);
  panel.addEventListener('click',e=>{if(e.target.closest('a'))close();});
 });
 menu.onclick=()=>toggle(left,menu);tocButton.onclick=()=>toggle(right,tocButton);
 backdrop.onclick=()=>close(true);close();
 window.addEventListener('hashchange',()=>close());
 window.addEventListener('resize',()=>{if(innerWidth>=960)close();});
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape')close(true);
  if(e.key==='Tab'&&active){
   const focusables=[...active.querySelectorAll('button,a[href],summary')].filter(e=>e.getClientRects().length);
   const first=focusables[0],last=focusables[focusables.length-1];
   if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
   else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
  }
 });
})();
