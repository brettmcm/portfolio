import { masonryLayout,columnScrollProgress,skipScrollEase,skipScrollDuration } from './index-layout.mjs?v=column-scroll-5';

const grid=document.querySelector('.index-grid');
const buttons=[...document.querySelectorAll('[data-filter]')];
const items=[...grid.querySelectorAll('.index-item')];
const controls=document.querySelector('.index-controls');
let pinFrame=0;
function pinStart(){
  const gap=parseFloat(getComputedStyle(controls).marginBottom)||0;
  return window.scrollY+grid.getBoundingClientRect().top-controls.getBoundingClientRect().height-gap;
}
function isPinned(){
  // The natural pin boundary is independent of sticky positioning and
  // stays stable even when filtering changes the height of the gallery.
  return window.scrollY>=pinStart()-1;
}
function updatePinned(){
 pinFrame=0;
 controls.classList.toggle('is-pinned',isPinned());
 updateColumnScroll();
}
function schedulePin(){if(!pinFrame)pinFrame=requestAnimationFrame(updatePinned);}
window.addEventListener('scroll',schedulePin,{passive:true});
window.addEventListener('resize',schedulePin);
schedulePin();
const keys=new Set(buttons.map(b=>b.dataset.filter));
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const animations=new Map();
const imageSizes=new Map([...grid.querySelectorAll('img[srcset]')].map(img=>[img,img.getAttribute('sizes')]));
let singleColumn=false;
let active=new Set(),activeFilter='all',lastWidth=0,layoutFrame=0;
let columnProgress=0;
const translate=(x,y)=>`translate3d(${x}px,${y}px,0)`;
grid.classList.add('is-masonry');

function updateColumnScroll(override=null){
  const rect=grid.getBoundingClientRect();
  const inset=controls.offsetHeight+(parseFloat(getComputedStyle(controls).marginBottom)||0);
  columnProgress=singleColumn?0:reduce.matches?1:(override??columnScrollProgress(rect.top,rect.height,window.innerHeight,inset));
  grid.style.setProperty('--column-progress',columnProgress);
}
function snapshot(){
  const g=grid.getBoundingClientRect(),positions=new Map();
  for(const item of items)if(!item.hidden){
    const r=item.getBoundingClientRect();
    positions.set(item,{x:r.left-g.left,y:r.top-g.top,width:r.width,height:r.height,opacity:Number(getComputedStyle(item).opacity)});
  }
  return positions;
}
function stop(item){
  const old=animations.get(item);if(old){old.cancel();animations.delete(item);}
  item.style.zIndex='';
}
function animate(item,frames,options,onEnd){
  const a=item.animate(frames,options);animations.set(item,a);
  a.finished.then(()=>{
    if(animations.get(item)!==a)return;
    animations.delete(item);a.cancel();onEnd?.();
  }).catch(()=>{});
}
function hide(item){
  item.hidden=true;item.classList.remove('is-leaving');item.style.opacity='';
}
function layout(before=null,motion=false,deferImageSizes=false,progressOverride=null){
  const css=getComputedStyle(grid);
  const columns=Math.max(1,Number(css.getPropertyValue('--index-columns'))||4);
  const gapX=parseFloat(css.getPropertyValue('--index-gap-x'))||12;
  const gapY=parseFloat(css.getPropertyValue('--index-gap-y'))||18;
  const width=(grid.clientWidth-gapX*(columns-1))/columns;
  const visible=items.filter(i=>active.has(i));
  visible.forEach(item=>{
    item.hidden=false;item.style.width=width+'px';
    const image=item.querySelector('img[srcset]');
    if(image&&!deferImageSizes)image.setAttribute('sizes',(singleColumn||activeFilter==='interface')?Math.ceil(width)+'px':imageSizes.get(image));
  });
  // Dimensions and aspect ratios are rendered up front, so lazy-loaded images won't shift the layout.
  const {positions,height,columnOffsets}=masonryLayout(visible.map(i=>i.offsetHeight),columns,width,gapX,gapY);
  grid.style.height=Math.ceil(height)+'px';lastWidth=grid.clientWidth;
  updateColumnScroll(progressOverride);
  visible.forEach((item,index)=>{
    const target=positions[index],end=translate(target.x,target.y),old=before?.get(item);
    const column=Math.round(target.x/(width+gapX));
    const drift=columnOffsets[column]||0,offset=drift*columnProgress;
    item.style.setProperty('--column-drift',drift+'px');
    stop(item);item.classList.remove('is-leaving');item.style.opacity='';
    item.style.transform=end;
    if(!motion)return;
    if(old&&(Math.abs(target.x-old.x)>.5||Math.abs(target.y+offset-old.y)>.5||Math.abs(width-old.width)>.5||old.opacity<.99)){
      const start=translate(old.x,old.y-offset)+` scale(${old.width/width},${old.height/item.offsetHeight})`;
      animate(item,[{transform:start,opacity:old.opacity},{transform:end,opacity:1}],
        {duration:230,easing:'cubic-bezier(.22,.68,0,1)'});
    }else if(!old){
      animate(item,[{opacity:0},{opacity:1}],{duration:160,easing:'ease-out',delay:35,fill:'backwards'});
    }
  });
}
function setView(expanded){
  singleColumn=expanded;
  grid.classList.toggle('is-single',singleColumn);
  grid.querySelectorAll('.index-media').forEach(btn=>{
    btn.setAttribute('aria-label',(singleColumn?'Return to grid from ':'View ')+btn.dataset.title+' '+btn.dataset.type);
  });
}
function setFilter(filter,updateURL=false,transition=true){
  if(!keys.has(filter))filter='all';
  if(transition&&filter===activeFilter&&active.size)return;
  activeFilter=filter;
  const motion=transition&&!reduce.matches&&typeof Element.prototype.animate==='function';
  // A new category starts a fresh grid browse, rather than keeping the
  // expanded column or sweeping large artwork across the viewport.
  const returningToGrid=singleColumn;
  const before=motion&&!returningToGrid?snapshot():null;
  if(returningToGrid){
    cancelAnimationFrame(layoutFrame);
    setView(false);
  }
  grid.dataset.activeFilter=filter;
  const next=new Set(items.filter(i=>filter==='all'||i.dataset.categories.split(' ').includes(filter)));
  active=next;
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===filter)));
  for(const item of items){
    stop(item);
    if(next.has(item)){item.inert=false;item.removeAttribute('aria-hidden');item.hidden=false;continue;}
    item.inert=true;item.setAttribute('aria-hidden','true');
    const old=before?.get(item);
    if(old){item.classList.add('is-leaving');item.style.setProperty('--column-drift','0px');item.style.transform=translate(old.x,old.y);
      animate(item,[{opacity:old.opacity},{opacity:0}],{duration:105,easing:'ease-out',fill:'forwards'},()=>{if(!active.has(item))hide(item);});
    }else hide(item);
  }
  layout(before,motion,false,updateURL&&isPinned()?0:null);
  if(updateURL){const url=new URL(location.href);if(filter==='all')url.searchParams.delete('filter');else url.searchParams.set('filter',filter);if(location.pathname==='/'&&url.hash!=='#scope')url.hash='work-index';if(url.hash==='#scope'&&filter!=='interface')url.hash='work-index';history.replaceState(null,'',url);}
}
function relayout(){
  cancelAnimationFrame(layoutFrame);
  layoutFrame=requestAnimationFrame(()=>{for(const item of items)if(!active.has(item)){stop(item);hide(item);}layout(null,false);});
}
const initial=new URL(location.href).searchParams.get('filter')||'all';
setFilter(initial,false,false);
buttons.forEach(btn=>btn.addEventListener('click',()=>{
  const pinned=(isPinned()||controls.classList.contains('is-pinned'))&&btn.dataset.filter!==activeFilter;
  setFilter(btn.dataset.filter,true);
  if(pinned){
    // Return to just inside the sticky region, not the fractional pixel
    // where the row could unpin and start its reverse alignment animation.
    window.scrollTo({top:Math.max(0,Math.ceil(pinStart())+4),behavior:'instant'});
    controls.classList.add('is-pinned');
    updateColumnScroll();
  }
}));
new ResizeObserver(()=>{if(grid.clientWidth!==lastWidth)relayout();}).observe(grid);
document.fonts.ready.then(relayout);
reduce.addEventListener('change',relayout);

// Animate the artwork itself between the two layouts. Viewport coordinates
// compensate for the scroll jump needed to keep the clicked item in view.
function animateViewChange(before,anchor){
  const visible=rect=>rect.bottom>0&&rect.top<window.innerHeight&&rect.right>0&&rect.left<window.innerWidth;
  const after=new Map([...active].map(entry=>[entry,entry.getBoundingClientRect()]));
  for(const [entry,last] of after){
    const first=before.get(entry);
    if(!first||!last.width||!last.height||!(entry===anchor||visible(first)||visible(last)))continue;
    const end=entry.style.transform;
    const dx=first.left-last.left,dy=first.top-last.top;
    const sx=first.width/last.width,sy=first.height/last.height;
    const start=end+' '+translate(dx,dy)+` scale(${sx},${sy})`;
    if(entry===anchor)entry.style.zIndex='3';
    // Expanding can put the previous grid neighbors thousands of pixels from
    // their new positions. Avoid sweeping entire rows across the viewport:
    // keep the selected artwork's exact morph, let departing tiles settle out
    // in place, and bring newly visible neighbors in from their final positions.
    if(singleColumn&&entry!==anchor){
      if(visible(first)&&!visible(last)){
        const direction=first.left+first.width/2<before.get(anchor).left+before.get(anchor).width/2?-1:1;
        const exit=end+' '+translate(dx+direction*24,dy)+` scale(${sx},${sy})`;
        animate(entry,[{transform:start,opacity:1},{transform:exit,opacity:0}],
          {duration:180,easing:'ease-out',fill:'both'});
        continue;
      }
      if(!visible(first)&&visible(last)){
        const enter=end+' '+translate(0,last.top<0?-20:20)+' scale(.985)';
        animate(entry,[{transform:enter,opacity:0},{transform:end,opacity:1}],
          {duration:300,delay:100,easing:'ease-out',fill:'both'});
        continue;
      }
    }
    animate(entry,[{transform:start},{transform:end}],
      {duration:singleColumn?420:360,easing:'cubic-bezier(.22,.68,0,1)',fill:'both'},()=>{
        entry.style.zIndex='';
        // Upgrade responsive image sources after the expansion instead of
        // forcing larger image decodes during the visual transition.
        if(singleColumn&&entry===anchor)for(const tile of active){
          const image=tile.querySelector('img[srcset]');
          if(image)image.setAttribute('sizes',Math.ceil(grid.clientWidth)+'px');
        }
      });
  }
}

// Use the existing gallery rather than a separate overlay, so the selected
// artwork and the rest of the filtered sequence stay in the same document.
function toggleView(item){
  if(!active.has(item))return;
  const motion=!reduce.matches&&typeof Element.prototype.animate==='function';
  const before=motion?new Map([...active].map(entry=>[entry,entry.getBoundingClientRect()])):null;
  setView(!singleColumn);
  cancelAnimationFrame(layoutFrame);
  for(const entry of items){stop(entry);if(!active.has(entry))hide(entry);}
  layout(null,false,motion&&singleColumn);
  // The clicked item is the scroll anchor in both directions. Center short
  // artwork and show taller artwork from its beginning, without smooth-scroll
  // animation through the entire gallery or focus moving the page again.
  item.querySelector('.index-media').focus({preventScroll:true});
  // Recalculate the anchor after scroll-dependent column movement.
  for(let attempt=0;attempt<3;attempt++){
    const target=item.getBoundingClientRect();
    const offset=Math.max(controls.offsetHeight+8,(window.innerHeight-target.height)/2);
    window.scrollTo({top:Math.max(0,window.scrollY+target.top-offset),behavior:'instant'});
    updateColumnScroll();
  }
  if(motion)animateViewChange(before,item);
  syncVideos();
}
grid.addEventListener('click',e=>{
  const btn=e.target.closest('.index-media');
  if(btn)toggleView(btn.closest('.index-item'));
});
// Escape offers a keyboard path back to masonry, anchored to the item in view.
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||!singleColumn)return;
  const center=window.innerHeight/2;
  const inView=items.filter(item=>active.has(item)).map(item=>({item,rect:item.getBoundingClientRect()}));
  const distance=({rect})=>Math.max(rect.top-center,center-rect.bottom,0);
  inView.sort((a,b)=>distance(a)-distance(b));
  if(inView.length){e.preventDefault();toggleView(inView[0].item);}
});

// Only load/play the existing silent videos when their tiles are in view.
const videoTiles=[...grid.querySelectorAll('video[data-video-src]')].map(video=>({video,item:video.closest('.index-item'),toggle:video.closest('.index-item').querySelector('.index-video-pause'),inView:false,userPaused:false}));
function syncVideos(){
 for(const v of videoTiles){
  const eligible=v.inView&&active.has(v.item)&&!document.hidden&&!reduce.matches;
  v.toggle.hidden=!eligible;
  if(eligible&&!v.userPaused){if(!v.video.src)v.video.src=v.video.dataset.videoSrc;v.video.play().catch(()=>{});}
  else v.video.pause();
 }
}
for(const v of videoTiles){v.toggle.addEventListener('click',()=>{
 v.userPaused=!v.userPaused;v.toggle.setAttribute('aria-pressed',String(v.userPaused));v.toggle.setAttribute('aria-label',v.userPaused?'Resume video':'Pause video');v.toggle.textContent=v.userPaused?'▶':'❚❚';syncVideos();
});}
const videoObserver=new IntersectionObserver(entries=>{for(const entry of entries){const v=videoTiles.find(v=>v.video===entry.target);if(v)v.inView=entry.isIntersecting;}syncVideos();},{threshold:.15});
videoTiles.forEach(v=>videoObserver.observe(v.video));
buttons.forEach(btn=>btn.addEventListener('click',syncVideos));
reduce.addEventListener('change',syncVideos);document.addEventListener('visibilitychange',syncVideos);

// Only the skip arrow uses this distance-aware glide. Ordinary scrolling
// and the existing gallery transitions remain untouched.
const skip=document.querySelector('.index-skip');
let skipFrame=0;
function cancelSkip(){
  if(skipFrame)cancelAnimationFrame(skipFrame);
  skipFrame=0;
}
for(const event of ['wheel','touchstart','pointerdown','keydown','resize','popstate']){
  window.addEventListener(event,cancelSkip,{passive:true});
}
reduce.addEventListener('change',cancelSkip);
skip?.addEventListener('click',event=>{
  if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||reduce.matches)return;
  const target=document.querySelector(skip.getAttribute('href'));
  if(!target)return;
  event.preventDefault();
  cancelSkip();
  const start=window.scrollY;
  const end=Math.min(start+target.getBoundingClientRect().top,document.documentElement.scrollHeight-window.innerHeight);
  const duration=skipScrollDuration(end-start);
  const keyboard=event.detail===0;
  let started;
  function glide(now){
    if(started===undefined)started=now;
    const t=Math.min(1,(now-started)/duration);
    window.scrollTo({top:start+(end-start)*skipScrollEase(t),behavior:'instant'});
    if(t<1){skipFrame=requestAnimationFrame(glide);return;}
    skipFrame=0;
    window.scrollTo({top:end,behavior:'instant'});
    if(location.hash!==skip.hash)history.pushState(null,'',skip.hash);
    if(keyboard){
      target.setAttribute('tabindex','-1');
      target.focus({preventScroll:true});
    }
  }
  skipFrame=requestAnimationFrame(glide);
});

const initialHash=location.hash;
if(initialHash){
 document.fonts.ready.then(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
  if(location.hash===initialHash){const target=document.getElementById(initialHash.slice(1));if(target)target.scrollIntoView({block:'start',behavior:'instant'});}
 })));
}
