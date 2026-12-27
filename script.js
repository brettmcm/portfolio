const links=[...document.querySelectorAll('[data-proposal-contents] a')];
const sections=links.map(a=>document.querySelector(a.hash));
const thumb=document.querySelector('.proposal-scrollbar-thumb');
let frame;
function update(){cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{let current=sections[0];sections.forEach(s=>{if(s&&s.getBoundingClientRect().top<=innerHeight*.34)current=s});if(current)links.forEach(a=>a.hash===`#${current.id}`?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));if(!thumb)return;const r=document.documentElement,track=r.clientHeight-8,range=r.scrollHeight-r.clientHeight,h=Math.max(24,track*r.clientHeight/r.scrollHeight);thumb.style.height=`${h}px`;thumb.style.transform=`translateY(${range>0?(track-h)*r.scrollTop/range:0}px)`;thumb.style.opacity=range>0?'1':'0';});}
addEventListener('scroll',update,{passive:true});addEventListener('resize',update);new ResizeObserver(update).observe(document.body);update();
let outlinePointer=null,outlineFrame=0;
function updateOutline(){
 outlineFrame=0;
 links.forEach(a=>{
  const b=a.getBoundingClientRect();
  const distance=outlinePointer?Math.hypot((outlinePointer.x-b.left)/150,(outlinePointer.y-b.top-b.height/2)/36):Infinity;
  const influence=Math.exp(-distance*distance/2);
  a.querySelector('.contents-mark').style.setProperty('--mark-scale',String(1+3*influence));
 });
}
addEventListener('pointermove',e=>{outlinePointer={x:e.clientX,y:e.clientY};if(!outlineFrame)outlineFrame=requestAnimationFrame(updateOutline)},{passive:true});
document.documentElement.addEventListener('pointerleave',()=>{outlinePointer=null;if(!outlineFrame)outlineFrame=requestAnimationFrame(updateOutline)});


const reduced=matchMedia('(prefers-reduced-motion: reduce)');

// Index-only hero: scroll draws the original mask paths in order, while
// the artwork moves at 75% of the page's normal scrolling speed.
const indexHero=document.querySelector('.index-only-hero');
if(indexHero){
 const art=indexHero.querySelector('.hero-type-art');
 const clamp=value=>Math.max(0,Math.min(1,value));
 const words=['hand','soul'].map(word=>{
  let total=0;
  const strokes=[...art.querySelectorAll('[data-handwriting="'+word+'"]')].map(path=>{
   const length=path.getTotalLength(),start=total;
   total+=length;
   path.style.strokeDasharray=String(length);
   return {path,length,start};
  });
  return {strokes,total};
 });
 let frame=0;
 function updateIndexHero(){
  frame=0;
  const bounds=indexHero.getBoundingClientRect();
  const scroll=Math.max(0,Math.min(bounds.height,-bounds.top));
  const progress=reduced.matches?1:clamp(scroll/Math.max(1,bounds.height*.42));
  art.style.setProperty('--hero-parallax',`${reduced.matches?0:scroll*.25}px`);
  words.forEach(({strokes,total},i)=>{
   const amount=clamp(progress*2-i);
   strokes.forEach(({path,length,start})=>{
    const drawn=Math.max(0,Math.min(length,amount*total-start));
    path.style.strokeDashoffset=String(length-drawn);
    path.style.visibility=drawn>0?'visible':'hidden';
   });
  });
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(updateIndexHero);}
 addEventListener('scroll',schedule,{passive:true});
 addEventListener('resize',schedule);
 addEventListener('pageshow',schedule);
 reduced.addEventListener('change',schedule);
 updateIndexHero();
}

const panel=document.querySelector('#experience-panel');

if(panel){
let panelClosing=false;
const panelMotion={duration:340,easing:'cubic-bezier(.22,.68,0,1)',fill:'both'};
document.querySelector('#full-experience').addEventListener('click',()=>{
 if(panel.open)return;
 panel.classList.remove('is-closing');panel.showModal();document.body.classList.add('panel-open');
 if(!reduced.matches){const animation=panel.animate([{transform:'translateY(calc(100% + 8px))'},{transform:'translateY(0)'}],panelMotion);animation.finished.then(()=>animation.cancel()).catch(()=>{});}
});
async function closePanel(){
 if(panelClosing||!panel.open)return;panelClosing=true;panel.classList.add('is-closing');
 panel.getAnimations().forEach(a=>a.cancel());
 if(!reduced.matches){const animation=panel.animate([{transform:'translateY(0)'},{transform:'translateY(calc(100% + 8px))'}],{...panelMotion,duration:260,easing:'cubic-bezier(.4,0,1,1)'});await animation.finished.catch(()=>{});panel.close();animation.cancel();}else panel.close();
 panelClosing=false;
}
document.querySelector('#close-experience').addEventListener('click',closePanel);
panel.addEventListener('cancel',e=>{e.preventDefault();closePanel()});
panel.addEventListener('close',()=>document.body.classList.remove('panel-open'));
panel.addEventListener('click',e=>{const r=panel.getBoundingClientRect();if(e.target===panel&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))closePanel()});
// Gradually remove the edge treatment over the final 128px of scrolling.
function updatePanelEdgeFade(){
 const fadeHeight=panel.clientHeight*.3;
 panel.style.setProperty('--edge-fade-height',fadeHeight+'px');
 const remaining=Math.max(0,panel.scrollHeight-panel.clientHeight-panel.scrollTop);
 panel.style.setProperty('--edge-fade-opacity',String(remaining<=1?0:Math.min(1,remaining/Math.max(1,fadeHeight))));
}
panel.addEventListener('scroll',updatePanelEdgeFade,{passive:true});
new ResizeObserver(updatePanelEdgeFade).observe(panel);
document.querySelector('#full-experience').addEventListener('click',()=>requestAnimationFrame(updatePanelEdgeFade));


}
const journey=document.querySelector('.hero-journey');
if(journey){
 const hero=journey.querySelector('.scroll-hero');
 const typeArt=hero.querySelector('.hero-type-art');
 const handwriting=['hand','soul'].map(word=>{
  let total=0;
  const strokes=[...typeArt.querySelectorAll('[data-handwriting="'+word+'"]')].map(path=>{
   const length=path.getTotalLength(),start=total;
   total+=length;
   path.style.strokeDasharray=String(length);
   return {path,length,start};
  });
  return {strokes,total};
 });
 function drawWords(progress){
  handwriting.forEach(({strokes,total},index)=>{
   // Finish the last stroke as the hero starts its release into page scrolling.
   const writingProgress=clamp(progress/.97);
   const amount=reduced.matches?1:clamp(writingProgress*2-index);
   strokes.forEach(({path,length,start})=>{
    const drawn=Math.max(0,Math.min(length,amount*total-start));
    path.style.strokeDashoffset=String(length-drawn);
    path.style.visibility=drawn>0?'visible':'hidden';
   });
  });
 }
 const background=hero.querySelector('.hero-background');
 const mobileHero=matchMedia('(max-width: 760px)');
 const slides=[...document.querySelector('#hero-slides').content.querySelectorAll('figure')];
 const images=new Map([[0,background.querySelector('img')]]);
 let travel=0,frame=0;
 const clamp=value=>Math.max(0,Math.min(1,value));
 function loadImage(index){
  if(index<0||index>=slides.length)return null;
  if(images.has(index))return images.get(index);
  const image=slides[index].querySelector('img').cloneNode(true);
  image.loading='eager';image.alt='';image.style.visibility='hidden';
  image.addEventListener('load',schedule,{once:true});
  images.set(index,image);background.append(image);
  return image;
 }
 function updateHero(){
  frame=0;
  const progress=reduced.matches?0:clamp(-journey.getBoundingClientRect().top/travel);
  const index=mobileHero.matches&&progress>0
   ?Math.min(slides.length-1,1+Math.floor(progress*(slides.length-1)))
   :Math.min(slides.length-1,Math.floor(progress*slides.length));
  const next=Math.min(slides.length-1,index+1);
  // Keep the previous loaded image visible while a new image is arriving.
  const currentImage=loadImage(index);
  loadImage(next);
  loadImage(next+1);
  if(currentImage.complete&&currentImage.naturalWidth){
   images.forEach((image,i)=>{image.style.visibility=i===index||(mobileHero.matches&&i===0)?'visible':'hidden';});
  }
  drawWords(progress);
  hero.dataset.progress=progress.toFixed(4);
  hero.dataset.slide=String(index);
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(updateHero);}
 function measure(){
  travel=(slides.length-1)*Math.max(120,innerHeight*.22);
  journey.style.setProperty('--hero-travel',`${travel}px`);
  schedule();
 }
 journey.classList.add('is-enhanced');
 addEventListener('scroll',schedule,{passive:true});
 addEventListener('resize',measure);
 reduced.addEventListener('change',measure);
 new ResizeObserver(measure).observe(hero);
 document.fonts.ready.then(measure);
 measure();
}

// Decorative card video plays only while visible and motion is permitted.
const cardVideos=[...document.querySelectorAll('[data-card-video]')];
if(cardVideos.length){
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const visible=new Set();
 function syncCardVideos(){
  cardVideos.forEach(video=>{
   if(visible.has(video)&&!motion.matches&&!document.hidden){
    video.muted=true;
    video.play().catch(()=>{});
   }else video.pause();
  });
 }
 const observer=new IntersectionObserver(entries=>{
  entries.forEach(({target,isIntersecting})=>isIntersecting?visible.add(target):visible.delete(target));
  syncCardVideos();
 },{threshold:0});
 cardVideos.forEach(video=>observer.observe(video));
 motion.addEventListener('change',syncCardVideos);
 document.addEventListener('visibilitychange',syncCardVideos);
}


// Native modal with keyboard focus, backdrop dismissal, and independent scroll.
const aboutModal=document.querySelector('#about-modal');
if(aboutModal){
 const opener=document.querySelector('[data-open-about]');
 const close=document.querySelector('#close-about');
 opener.addEventListener('click',event=>{
  if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||typeof aboutModal.showModal!=='function')return;
  event.preventDefault();
  if(aboutModal.open)return;
  aboutModal.showModal();
  document.documentElement.classList.add('about-modal-open');
  aboutModal.scrollTop=0;
  close.focus({preventScroll:true});
 });
 close.addEventListener('click',()=>aboutModal.close());
 aboutModal.addEventListener('close',()=>{
  document.documentElement.classList.remove('about-modal-open');
  opener.focus({preventScroll:true});
 });
 aboutModal.addEventListener('click',event=>{
  if(event.target!==aboutModal)return;
  const rect=aboutModal.getBoundingClientRect();
  if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)aboutModal.close();
 });
}

// Tabs keep the biography visible and switch only the supplemental section.
const aboutTabs=[...document.querySelectorAll('[data-about-tab]')];
if(aboutTabs.length){
 const tabPanels=aboutTabs.map(tab=>document.getElementById(tab.getAttribute('aria-controls')));
 function selectAboutTab(index,focus=false){
  aboutTabs.forEach((tab,i)=>{
   const active=i===index;tab.setAttribute('aria-selected',String(active));tab.tabIndex=active?0:-1;
   tabPanels[i].hidden=!active;
  });
  if(focus)aboutTabs[index].focus();
 }
 aboutTabs.forEach((tab,i)=>{
  tab.addEventListener('click',()=>selectAboutTab(i));
  tab.addEventListener('keydown',event=>{
   let next=i;
   if(event.key==='ArrowRight')next=(i+1)%aboutTabs.length;
   else if(event.key==='ArrowLeft')next=(i+aboutTabs.length-1)%aboutTabs.length;
   else if(event.key==='Home')next=0;
   else if(event.key==='End')next=aboutTabs.length-1;
   else return;
   event.preventDefault();selectAboutTab(next,true);
  });
 });
}

// The gallery scrolls in normal document flow. Only visible project media
// plays; the surrounding content does not transform or overlap.
const projectMedia=[...document.querySelectorAll('.case-gallery-media')].filter(media=>media.querySelector('[data-scene-video],[data-scene-motion]'));
if(projectMedia.length){
 const visible=new Set(),prepared=new Set(),preloadedAnimations=new Map();
 function prepareProjectMedia(media){
  if(prepared.has(media)||reduced.matches||document.hidden)return;
  const video=media.querySelector('[data-scene-video]'),animation=media.querySelector('[data-scene-motion]');
  if(video){
   video.preload='auto';
   if(!video.hasAttribute('src'))video.src=video.dataset.sceneVideo;
  }
  if(animation){
   const image=new Image();image.src=animation.dataset.sceneMotion;
   preloadedAnimations.set(media,image);
  }
  prepared.add(media);
 }
 function syncProjectMedia(){
  projectMedia.forEach(media=>{
   const active=visible.has(media)&&!reduced.matches&&!document.hidden;
   const video=media.querySelector('[data-scene-video]'),animation=media.querySelector('[data-scene-motion]');
   if(active)prepareProjectMedia(media);
   if(video){
    if(active){video.muted=true;if(video.paused)video.play().catch(()=>{});}
    else if(!video.paused)video.pause();
   }
   if(animation){
    const image=active?'url("'+animation.dataset.sceneMotion+'")':'';
    if(animation.style.backgroundImage!==image)animation.style.backgroundImage=image;
   }
  });
 }
 // Warm the next motion asset shortly before it reaches the viewport,
 // but keep playback strictly tied to visibility. Posters retain their size.
 const nearObserver=new IntersectionObserver(entries=>{
  entries.forEach(({target,isIntersecting})=>{
   if(isIntersecting){prepareProjectMedia(target);if(prepared.has(target))nearObserver.unobserve(target);}
  });
 },{rootMargin:'250px 0px',threshold:0});
 const observer=new IntersectionObserver(entries=>{
   entries.forEach(({target,isIntersecting})=>isIntersecting?visible.add(target):visible.delete(target));
   syncProjectMedia();
 },{threshold:0});
 projectMedia.forEach(media=>{nearObserver.observe(media);observer.observe(media);});
 reduced.addEventListener('change',syncProjectMedia);
 document.addEventListener('visibilitychange',syncProjectMedia);
}
