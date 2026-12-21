(() => {
 'use strict';
 const root=document.getElementById('pid-products');
 if(!root)return;
 const bySlug=new Map(window.pidProductsData.map(item=>[item.slug,item]));
 const cards=[...root.querySelectorAll('.products-card')];
 const data=cards.map(card=>bySlug.get(card.dataset.slug));
 const groups=new Map([...root.querySelectorAll('[data-product-category]')].map(a=>[a.dataset.productCategory,a.textContent.trim()]));
 const carousel=root.querySelector('.products-carousel');
 const stage=root.querySelector('.products-stage');
 const status=root.querySelector('.products-status');
 const dialog=root.querySelector('.products-dialog');
 let active=0,start=null;
 const categoryOf = index => groups.get(data[index].group);
 let members = data.map((_, index) => index).filter(index => categoryOf(index) === categoryOf(0));
 const relative = offset => members[(members.indexOf(active) + offset + members.length) % members.length];
 cards.forEach((card,i)=>{
  card.querySelector('.products-select').addEventListener('click',()=>show(i));
  card.querySelector('.products-more').addEventListener('click',()=>{
   dialog.querySelector('h2').textContent=data[i].name;
   dialog.querySelector('p').textContent=data[i].description;
   dialog.querySelector('ul').replaceChildren(...data[i].benefits.map(text=>{const li=document.createElement('li');li.textContent=text;return li;}));
   const link = dialog.querySelector('a');
   link.href = 'product.html?product=' + card.dataset.slug;
   link.textContent = 'مشاهدهٔ مشخصات محصول ←';
   dialog.showModal();
  });
 });
 function sizeStage(){
  // Reserve the tallest complete product before painting; slide changes never resize the section.
  // Batch reads and writes to avoid forcing layout for every card.
  cards.forEach(card=>{card.style.height='';card.classList.add('is-active');});
  const height=Math.max(...cards.map(card=>card.offsetHeight));
  cards.forEach((card,i)=>{
   card.classList.toggle('is-active',i===active);
   card.style.height=height+'px';
  });
  stage.style.height=`${Math.ceil(height+48)}px`;
 }
 function show(index){
  active=index;
  const previousIndex = members.length > 1 ? relative(-1) : -1;
  const nextIndex = members.length > 1 ? relative(1) : -1;
  cards.forEach((card,i)=>{
   const selected=i===active,previous=i===previousIndex,next=i===nextIndex,visible=selected||previous||next;
   card.classList.toggle('is-active',selected);card.classList.toggle('is-prev',previous);card.classList.toggle('is-next',next);
   card.inert=!visible;card.setAttribute('aria-hidden',String(!visible));
   card.querySelector('.products-select').tabIndex=selected?-1:0;
   card.querySelector('.products-more').tabIndex=selected?0:-1;
  });
  stage.classList.toggle('is-single', members.length === 1);
  carousel.setAttribute('aria-label', 'محصولات ' + categoryOf(active));
  status.textContent=`${(members.indexOf(active)+1).toLocaleString('fa-IR')} از ${members.length.toLocaleString('fa-IR')} · ${data[active].name}`;
  root.querySelectorAll('[data-product-start]').forEach(link => {
   const category = categoryOf(active);
   const linkCategory = groups.get(link.dataset.productCategory);
   const selected = linkCategory === category;
   if (selected) link.setAttribute('aria-current', 'true');
   else link.removeAttribute('aria-current');
  });
 }
 root.querySelectorAll('[data-product-start]').forEach(link => {
  link.addEventListener('click', event => {
   event.preventDefault();
   resetDrag();
   const index = data.findIndex(item=>item.group===link.dataset.productCategory);
   members = data.map((_, i) => i).filter(i => categoryOf(i) === categoryOf(index));
   show(index);
  });
 });
 carousel.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(relative(e.key==='ArrowLeft'?1:-1));}
  if(e.key==='Home'||e.key==='End'){e.preventDefault();show(e.key==='Home'?members[0]:members[members.length-1]);}
 });
 const arrows = document.createElement('div');
 arrows.className = 'product-arrows';
 for (const [step,label] of [[-1,'محصول قبلی'],[1,'محصول بعدی']]) {
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('aria-label',label);
  button.textContent = step === 1 ? '←' : '→';
  button.addEventListener('click', () => show(relative(step)));
  arrows.append(button);
 }
 stage.append(arrows);
 let dragged = false;
 stage.style.touchAction = 'pan-y pinch-zoom';
 stage.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0 || event.target.closest('.product-arrows')) return;
  dragged = false;
  if (members.length < 2) return;
  start = {x:event.clientX, y:event.clientY, id:event.pointerId};
 });
 stage.addEventListener('pointermove', event => {
  if (!start || event.pointerId !== start.id || dragged) return;
  const dx = Math.abs(event.clientX - start.x);
  const dy = Math.abs(event.clientY - start.y);
  if (Math.max(dx,dy) < 8) return;
  if (dy >= dx) { resetDrag(); return; }
  dragged = true;
  stage.setPointerCapture(event.pointerId);
 });
 function resetDrag() { start = null; }
 stage.addEventListener('pointerup', event => {
  if (!start || start.id !== event.pointerId) return;
  const dx = event.clientX - start.x;
  const dy = event.clientY - start.y;
  resetDrag();
  if (Math.abs(dx) >= 30 && (dragged || Math.abs(dx) > Math.abs(dy))) {
   dragged = true;
   show(relative(dx > 0 ? 1 : -1));
  }
 });
 stage.addEventListener('pointercancel', resetDrag);
 stage.addEventListener('lostpointercapture', event => {
  if (event.target === stage) resetDrag();
 });
 stage.addEventListener('click', event => {
  if (dragged && event.detail && !event.target.closest('.product-arrows')) {
   event.preventDefault();
   event.stopImmediatePropagation();
   dragged = false;
  }
 }, true);
 stage.addEventListener('dragstart', event => event.preventDefault());
 root.querySelector('.products-close').addEventListener('click',()=>dialog.close());
 let lastWidth=0;
 const sizing=new ResizeObserver(entries=>{
  const width=entries[0].contentRect.width;
  if(width!==lastWidth){lastWidth=width;sizeStage();}
 });
 sizing.observe(stage);
 const params = new URLSearchParams(location.search);
 const requested = params.get('category');
 const initialLink = [...root.querySelectorAll('[data-product-category]')]
  .find(link => link.dataset.productCategory === requested);
 if (initialLink) {
  initialLink.click();
  const product = params.get('product');
  if (product !== null && members.includes(Number(product))) show(Number(product));
 }
 else show(0);
 sizeStage();
 document.fonts?.ready.then(sizeStage);
 window.matchMedia('(orientation: landscape)').addEventListener('change',sizeStage);
})();
