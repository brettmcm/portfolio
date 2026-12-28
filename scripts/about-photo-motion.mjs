// Phase-based bidirectional control. Mobile and reduced-motion users retain
// the compositor-only CSS marquee or a static strip, respectively.
export const BASE_DURATION=106000;
export const HOVER_TRANSITION=1000;
export const MAX_SPEED=4;
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
export const wrapPhase=phase=>((phase%1)+1)%1;
export function pointerRate(x,left,width){
 if(width<=0)return 1;
 const position=clamp((x-left)/width,0,1);
 return position<=.5 ? -MAX_SPEED+position*2*(MAX_SPEED+1) : 1+(position-.5)*2*(MAX_SPEED-1);
}
export function interpolateRate(from,to,elapsed,duration=HOVER_TRANSITION){
 if(duration<=0)return to;
 const t=clamp(elapsed/duration,0,1),smooth=t*t*(3-2*t);
 return from+(to-from)*smooth;
}
export function startAboutPhotoMotion(strip){
 const track=strip.querySelector('.about-photo-strip-track');
 const group=track?.querySelector('.about-photo-strip-group');
 if(!track||!group)return;
 const desktop=matchMedia('(hover: hover) and (pointer: fine) and (not (any-pointer: coarse)) and (prefers-reduced-motion: no-preference)');
 let running=false,visible=true,hovered=false,entryEnd=0,frame=0,last=0,width=0,phase=0;
 let rate=1,from=1,to=1,started=0,duration=0;
 const setRate=(target,ms,now=performance.now())=>{
  rate=interpolateRate(from,to,now-started,duration);
  from=rate;to=target;started=now;duration=ms;
 };
 const measure=()=>{width=group.getBoundingClientRect().width;};
 const paint=()=>{if(width>0)track.style.transform='translate3d('+(-phase*width)+'px,0,0)';};
 function schedule(){if(running&&visible&&!document.hidden&&!frame){last=0;frame=requestAnimationFrame(tick);}}
 function tick(now){
  frame=0;
  if(!running||!visible||document.hidden){last=0;return;}
  let dt=last?Math.min(64,now-last):0;
  last=now;
  rate=interpolateRate(from,to,now-started,duration);
  phase=wrapPhase(phase+rate*dt/BASE_DURATION);
  paint();
  frame=requestAnimationFrame(tick);
 }
 function pause(){if(frame)cancelAnimationFrame(frame);frame=0;last=0;}
 function enable(){
  if(running||!desktop.matches)return;
  measure();
  try{const matrix=new DOMMatrixReadOnly(getComputedStyle(track).transform);phase=width?wrapPhase(-matrix.m41/width):0;}catch{phase=0;}
  track.classList.add('has-pointer-motion');
  running=true;hovered=false;rate=from=to=1;duration=0;started=performance.now();
  paint();schedule();
 }
 function disable(){
  if(!running)return;
  running=false;hovered=false;pause();
  track.classList.remove('has-pointer-motion');
  track.style.removeProperty('transform');
 }
 function target(event){const bounds=strip.getBoundingClientRect();return pointerRate(event.clientX,bounds.left,bounds.width);}
 strip.addEventListener('pointerenter',event=>{
  if(!running||event.pointerType==='touch')return;
  const now=performance.now();hovered=true;entryEnd=now+HOVER_TRANSITION;
  setRate(target(event),HOVER_TRANSITION,now);
 });
 strip.addEventListener('pointermove',event=>{
  if(!running||!hovered||event.pointerType==='touch')return;
  const now=performance.now(),next=target(event);
  if(Math.abs(next-to)<.002)return;
  // Retarget within the original one-second entry ramp, then use a
  // shorter, smooth response for cursor movement inside the strip.
  setRate(next,now<entryEnd?Math.max(1,entryEnd-now):180,now);
 },{passive:true});
 strip.addEventListener('pointerleave',()=>{
  if(!running||!hovered)return;
  hovered=false;setRate(1,HOVER_TRANSITION);
 });
 strip.addEventListener('pointercancel',()=>{
  if(!running||!hovered)return;
  hovered=false;setRate(1,HOVER_TRANSITION);
 });
 if(typeof IntersectionObserver!=='undefined'){
  new IntersectionObserver(([entry])=>{
   visible=entry.isIntersecting;if(visible)schedule();else pause();
  }).observe(strip);
 }
 if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>{if(running){measure();paint();}}).observe(group);
 addEventListener('resize',()=>{if(running){measure();paint();}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else schedule();});
 desktop.addEventListener('change',()=>desktop.matches?enable():disable());
 enable();
}
