const reader=document.querySelector('#reading');
const bodyText=reader.querySelector('.read-text');
const entries=[...bodyText.querySelectorAll('h2')];
if(reader.hasAttribute('data-post')){
 const menu=reader.querySelector('#read-nav');
 entries.forEach((heading,index)=>{
  if(!heading.id)heading.id='reading-section-'+(index+1);
  const a=document.createElement('a');
  a.href='#'+encodeURIComponent(heading.id);
  a.textContent=heading.textContent;
  menu.append(a);
 });
 if(!entries.length){
  menu.remove();
  reader.querySelector('.read-toggle').hidden=true;
 }
}
const links=[...reader.querySelectorAll('.read-tools nav a')];
const progress=reader.querySelector('.read-progress');
function updateReading(){
 const rect=bodyText.getBoundingClientRect();
 const ratio=Math.max(0,Math.min(1,window.scrollY/Math.max(1,window.scrollY+rect.bottom-innerHeight*.82)));
 progress.style.transform='scaleX('+ratio+')';
 const active=Math.max(0,entries.findLastIndex(section=>section.getBoundingClientRect().top<=innerHeight*.38));
 links.forEach((link,i)=>i===active?link.setAttribute('aria-current','location'):link.removeAttribute('aria-current'));
}
window.addEventListener('scroll',updateReading,{passive:true});
new ResizeObserver(updateReading).observe(bodyText);
const sizes=reader.querySelectorAll('[data-font]');
sizes.forEach(button=>button.onclick=()=>{
 const size=parseInt(getComputedStyle(reader).getPropertyValue('--size'))+Number(button.dataset.font);
 reader.style.setProperty('--size',size+'px');
 sizes.forEach(b=>b.disabled=b.dataset.font==='1'?size>=24:size<=16);
});
document.querySelector('#print-post').onclick=()=>window.print();
document.querySelector('#copy-link').onclick=async()=>{
 const status=reader.querySelector('[role=status]');
 const url=location.href.split('#')[0];
 try{await navigator.clipboard.writeText(url);status.textContent='پیوند کپی شد';setTimeout(()=>status.textContent='',2600)}
 catch{window.prompt('پیوند مقاله را کپی کنید',url)}
};
const toggle=document.querySelector('.read-toggle');
toggle.onclick=()=>toggle.setAttribute('aria-expanded',String(toggle.getAttribute('aria-expanded')!=='true'));

const feedback=document.querySelector('#article-feedback');
feedback?.addEventListener('submit',async e=>{
 e.preventDefault();
 const status=feedback.querySelector('[role=status]'),send=feedback.querySelector('button');
 if(send.disabled)return;
 send.disabled=true;
 status.textContent='در حال ارسال…';
 const fields=Object.fromEntries(new FormData(feedback));
 fields.message='مقاله «'+reader.querySelector('h1').textContent+'»\n'+fields.message;
 try{
  if(location.protocol==='file:')throw Error();
  const res=await fetch(feedback.action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(fields),signal:AbortSignal.timeout(30000)});
  if(!res.ok||!(await res.json()).ok)throw Error();
  status.textContent='پیام شما ارسال شد.';
  feedback.reset();
 }catch{
  status.innerHTML='ارسال تأیید نشد. متن شما حفظ شده است. <a href="contact.html" target="_blank" rel="noopener">راه‌های تماس با شرکت</a>';
 }finally{send.disabled=false}
});
