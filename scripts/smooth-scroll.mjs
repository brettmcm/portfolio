import Lenis from './vendor/lenis/lenis.mjs';

// Keep native touch, keyboard and reduced-motion scrolling. Smooth desktop
// wheel input to one shared document scroll position; existing hero and grid
// logic continue reading real scroll coordinates rather than a virtual canvas.
export function createDesktopScroll({createLenis = options => new Lenis(options),media = query => matchMedia(query)} = {}) {
 const desktop = media('(min-width: 761px) and (pointer: fine) and (not (any-pointer: coarse))');
 const reduced = media('(prefers-reduced-motion: reduce)');
 let instance = null;
 function sync() {
  if (desktop.matches && !reduced.matches) {
   if (!instance) instance = createLenis({autoRaf:true,lerp:0.12,smoothWheel:true,syncTouch:false,anchors:false,stopInertiaOnNavigate:true});
  } else if (instance) {
   instance.destroy(); instance = null;
  }
 }
 desktop.addEventListener('change',sync); reduced.addEventListener('change',sync); sync();
 return {
  get active(){return instance;},
  destroy(){desktop.removeEventListener('change',sync);reduced.removeEventListener('change',sync);instance?.destroy();instance=null;},
  jump(top){if(instance)instance.scrollTo(top,{immediate:true,force:true});else window.scrollTo({top,behavior:'instant'});}
 };
}
// Site's actual hash/contents navigation stays native, but cancel any residual
// wheel inertia before the link runs so the two cannot fight over position.
const controller=typeof window!=='undefined'?createDesktopScroll():null;
if(controller)document.addEventListener('click',event=>{
 if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return;
 const a=event.target.closest?.('a[href]'); if(!a||!controller.active)return;
 const url=new URL(a.href,location.href);
 if(url.origin===location.origin&&url.pathname===location.pathname&&url.hash)controller.jump(window.scrollY);
},true);
export const jumpTo=top=>controller?controller.jump(top):undefined;
