(() => {
 const section=document.querySelector('#pid-purpose'); if(!section)return;
 const layer=document.createElement('div'); layer.className='purpose-slide-layer'; layer.setAttribute('aria-hidden','true'); section.prepend(layer);const frame=document.createElement('div');frame.className='purpose-independent-frame';frame.setAttribute('aria-hidden','true');section.prepend(frame);
 const controls=document.createElement('div'); controls.className='purpose-slider-controls';
 let active=0;
 const copy = section.querySelector('.pid-purpose-copy');
 const title = copy.querySelector('h2');
 const message = copy.querySelector('p:not(.pid-eyebrow p)');
 const slides = [
   ['پژوهش', 'و نوآوری', 'با پژوهش علمی و فناوری‌های روز، ترکیبات طبیعی گیاهان را به فرآورده‌های دامپزشکی باکیفیت، ایمن و اثربخش تبدیل می‌کنیم.'],
   ['سلامت', 'حیوانات', 'برای حفظ سلامت دام، طیور و آبزیان، به دنبال کاهش مصرف غیرضروری داروهای شیمیایی و آنتی‌بیوتیک‌ها هستیم.'],
   ['سلامت', 'طیور', 'با توسعهٔ فرآورده‌های گیاهی برای طیور، به پرورش‌دهندگان کمک می‌کنیم مصرف غیرضروری آنتی‌بیوتیک‌ها را کاهش دهند و مرغ و تخم‌مرغ سالم تولید کنند.'],
   ['تولید', 'غذای سالم', 'با حمایت از تولید ارگانیک و تلاش برای کاهش باقی‌مانده‌های دارویی در فرآورده‌های دامی، به سلامت خانواده‌ها و امنیت غذایی جامعه کمک می‌کنیم.']
 ];
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 const select=i=>{
   restart();
   if (i !== active && !reduced.matches) {
     section.querySelector('.purpose-outgoing')?.remove();
     const outgoing = layer.cloneNode(false);
     outgoing.classList.add('purpose-outgoing');
     layer.after(outgoing);
     outgoing.animate([{opacity:1},{opacity:0}],{duration:950,easing:'ease-in-out'}).onfinish=()=>outgoing.remove();
   }
   const [lead, emphasis, text] = slides[i];
   title.innerHTML = lead + ' <span class="pid-emphasis">' + emphasis + '</span>';
   message.textContent = text;
   if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
     for (const el of [title,message]) el.animate([{opacity:.25,translate:'0 6px'},{opacity:1,translate:'0 0'}],{duration:750,easing:'ease-out'});
   }
   active=i;layer.dataset.slide=String(i);buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));};
 const buttons=slides.map((_,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',`${slides[i][0]} ${slides[i][1]}`);b.onclick=()=>select(i);controls.append(b);return b;});
 const pause=document.createElement('button');pause.type='button';pause.className='purpose-pause';
 const restart = pidSlideClock(section, pause, () => select((active+1)%slides.length));
 controls.append(pause);section.append(controls);['prev','next'].forEach((direction)=>{const b=document.createElement('button');b.type='button';b.className='purpose-arrow purpose-'+direction;b.setAttribute('aria-label',direction==='next'?'Next image':'Previous image');b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+(direction==='next'?'M15 5 8 12l7 7':'M9 5l7 7-7 7')+'" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';b.onclick=()=>select((active+(direction==='next'?1:slides.length-1))%slides.length);section.append(b);});const row=document.createElement('div');row.className='purpose-cta-row';const cta=section.querySelector('.pid-purpose-copy > .elementor-widget-button');cta.before(row);row.append(cta);const group=document.createElement('div');group.className='purpose-control-group';group.append(section.querySelector('.purpose-next'),section.querySelector('.purpose-prev'),controls);row.append(group);select(0);

 section.querySelectorAll('.pid-value').forEach((value,i)=>{const orb=value.querySelector('.pid-orb');const button=document.createElement('button');button.type='button';button.className='purpose-value-button';button.setAttribute('aria-label',value.textContent.trim());button.setAttribute('aria-pressed','false');orb.before(button);button.append(orb);button.onclick=()=>{section.querySelectorAll('.purpose-value-button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));select([0,0,1,3,1][i]);};});
})();
