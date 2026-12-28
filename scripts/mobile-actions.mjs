// Reveal the home controls as the first testimonial enters the reading area.
export function shouldShowMobileActions(isMobile,scrollY,viewportHeight,testimonialTop=null){
 return isMobile&&(testimonialTop===null?scrollY>64:scrollY>0&&testimonialTop<=viewportHeight*.6);
}
export function mountMobileActions(){
 if(document.querySelector('.mobile-actions'))return;
 const bar=document.createElement('nav');
 bar.className='mobile-actions';bar.setAttribute('aria-label','Quick actions');
 bar.innerHTML='<a class="mobile-action" href="mailto:hello@brettmcm.com">Contact</a><button class="mobile-action" type="button" aria-label="Back to top"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5m-6 6 6-6 6 6"/></svg></button>';
 document.body.append(bar);document.body.classList.add('has-mobile-actions');
 const mobile=matchMedia('(max-width:760px)'),reduced=matchMedia('(prefers-reduced-motion:reduce)');
 const testimonial=document.querySelector('#testimonials .testimonial');
 let raf=0;
 function update(){
  raf=0;
  const visible=shouldShowMobileActions(mobile.matches,window.scrollY,window.innerHeight,testimonial?.getBoundingClientRect().top??null);
  bar.classList.toggle('is-visible',visible);bar.inert=!visible;
 }
 function schedule(){if(!raf)raf=requestAnimationFrame(update);}
 bar.querySelector('button').addEventListener('click',()=>window.scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'}));
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);mobile.addEventListener('change',schedule);
 if(testimonial&&typeof ResizeObserver!=='undefined'){
  const observer=new ResizeObserver(schedule);observer.observe(document.body);observer.observe(testimonial);
 }
 update();
}
if(typeof document!=='undefined')mountMobileActions();
