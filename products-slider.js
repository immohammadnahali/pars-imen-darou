(() => {
 'use strict';
 const root=document.getElementById('pid-products');
 if(!root)return;
 const data=window.pidProductsData;
 const cards=[...root.querySelectorAll('.products-card')];
 const carousel=root.querySelector('.products-carousel');
 const stage=root.querySelector('.products-stage');
 const status=root.querySelector('.products-status');
 const dialog=root.querySelector('.products-dialog');
 let active=0,start=null;
 const wrap=i=>(i+cards.length)%cards.length;
 cards.forEach((card,i)=>{
  card.querySelector('.products-select').addEventListener('click',()=>show(i));
  card.querySelector('.products-more').addEventListener('click',()=>{
   dialog.querySelector('h2').textContent=data[i].name;
   dialog.querySelector('p').textContent=data[i].description;
   dialog.querySelector('ul').replaceChildren(...data[i].benefits.map(text=>{const li=document.createElement('li');li.textContent=text;return li;}));
   dialog.showModal();
  });
 });
 function sizeStage(){
  // Reserve the tallest complete product before painting; slide changes never resize the section.
  cards.forEach(card=>{card.style.height='';});
  let height=0;
  cards.forEach((card,i)=>{
   card.classList.toggle('is-active',true);
   height=Math.max(height,card.offsetHeight);
   card.classList.toggle('is-active',i===active);
  });
  cards.forEach((card,i)=>{card.style.height=`${height}px`;});
  stage.style.height=`${Math.ceil(height+48)}px`;
 }
 function show(index){
  active=wrap(index);
  cards.forEach((card,i)=>{
   const selected=i===active,previous=i===wrap(active-1),next=i===wrap(active+1),visible=selected||previous||next;
   card.classList.toggle('is-active',selected);card.classList.toggle('is-prev',previous);card.classList.toggle('is-next',next);
   card.inert=!visible;card.setAttribute('aria-hidden',String(!visible));
   card.querySelector('.products-select').tabIndex=selected?-1:0;
   card.querySelector('.products-more').tabIndex=selected?0:-1;
  });
  status.textContent=`${(active+1).toLocaleString('fa-IR')} از ${cards.length.toLocaleString('fa-IR')} · ${data[active].name}`;
 }
 carousel.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(active+(e.key==='ArrowLeft'?1:-1));}
  if(e.key==='Home'||e.key==='End'){e.preventDefault();show(e.key==='Home'?0:cards.length-1);}
 });
 stage.addEventListener('touchstart',e=>{const t=e.changedTouches[0];start={x:t.clientX,y:t.clientY};},{passive:true});
 stage.addEventListener('touchend',e=>{if(!start)return;const t=e.changedTouches[0],dx=t.clientX-start.x,dy=t.clientY-start.y;start=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.3)show(active+(dx>0?1:-1));},{passive:true});
 stage.addEventListener('touchcancel',()=>{start=null;},{passive:true});
 root.querySelector('.products-close').addEventListener('click',()=>dialog.close());
 let lastWidth=0;
 const sizing=new ResizeObserver(entries=>{
  const width=entries[0].contentRect.width;
  if(width!==lastWidth){lastWidth=width;sizeStage();}
 });
 sizing.observe(stage);
 show(0);
 sizeStage();
 document.fonts?.ready.then(sizeStage);
 window.addEventListener?.('resize',sizeStage);
})();
