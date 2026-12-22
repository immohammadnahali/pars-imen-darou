(()=>{
 const dock=document.querySelector('.reader-dock');
 if(!dock)return;
 const buttons=[...dock.querySelectorAll('.dock-buttons button')];
 let active=null,pinned=false,timer;
 function show(next,lock=false){
   clearTimeout(timer);
   active=next;pinned=lock;
   for(const btn of buttons){
     const panel=document.getElementById(btn.getAttribute('aria-controls'));
     btn.setAttribute('aria-expanded',String(next===btn));
     panel.inert=next!==btn;
   }
 }
 for(const btn of buttons){
   btn.onpointerenter=e=>{
     if(e.pointerType==='mouse'&&!pinned&&matchMedia('(min-width:901px)').matches)show(btn);
   };
   btn.onclick=()=>active===btn&&pinned?show(null):show(btn,true);
 }
 dock.onpointerenter=()=>clearTimeout(timer);
 dock.onpointerleave=()=>{
   if(!pinned&&!dock.querySelector('.dock-panel:focus-within'))timer=setTimeout(()=>show(null),180);
 };
 dock.onfocusout=e=>{if(e.relatedTarget&&!dock.contains(e.relatedTarget))show(null)};
 document.addEventListener('pointerdown',e=>{if(!dock.contains(e.target))show(null)});
 dock.onkeydown=e=>{if(e.key==='Escape'){active?.focus();show(null)}};
})();
