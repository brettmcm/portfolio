import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../script.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const css=readFileSync(new URL('../style.css',import.meta.url),'utf8');
const galleryCSS=readFileSync(new URL('../portfolio.css',import.meta.url),'utf8');
const heroCode=source.slice(source.indexOf("const journey=document.querySelector('.hero-journey');"),source.indexOf('// Decorative card video'));
const mediaCode=source.slice(source.indexOf('const projectMedia='));
const preference=(matches=false)=>({matches,addEventListener(){}});
const classes=()=>{const c=new Set();return {add:x=>c.add(x),toggle:(x,on)=>on?c.add(x):c.delete(x),contains:x=>c.has(x)};};

test('mobile toolbar resize never changes the hero track; actual orientation/layout changes can',()=>{
 const handlers={},observers=[],frames=new Map(),vars=new Map(),writes=[],path={style:{},getTotalLength:()=>100};let frameId=0,top=0,images=0;
 const first={complete:true,naturalWidth:100,style:{}};
 const background={querySelector:()=>first,append:()=>images++};
 const hero={clientHeight:844,dataset:{},querySelector:s=>s==='.hero-type-art'?{querySelectorAll:()=>[path]}:background};
 const journey={querySelector:()=>hero,classList:classes(),style:{setProperty:(key,value)=>{vars.set(key,value);writes.push([key,value]);}},getBoundingClientRect:()=>({top,bottom:top+hero.clientHeight+(parseFloat(vars.get('--hero-travel'))||0)})};
 const slides=Array.from({length:12},()=>({querySelector:()=>({cloneNode:()=>({style:{},complete:true,naturalWidth:100,addEventListener(){}})})}));
 const context={document:{querySelector:s=>s==='.hero-journey'?journey:{content:{querySelectorAll:()=>slides}},fonts:{ready:{then(){}}}},reduced:preference(),matchMedia:()=>preference(true),innerHeight:744,addEventListener:(e,f)=>handlers[e]=f,requestAnimationFrame:f=>{frames.set(++frameId,f);return frameId;},cancelAnimationFrame:id=>frames.delete(id),ResizeObserver:class{observe(){}},IntersectionObserver:class{constructor(cb){observers.push(cb);}observe(){}}};
 const flush=()=>{const queue=[...frames];frames.clear();queue.forEach(([,f])=>f());};
 vm.createContext(context);vm.runInContext(heroCode,context);flush();
 const initial=vars.get('--hero-travel');assert.equal(parseFloat(initial),11*844*.22);assert.equal(writes.length,1);
 context.innerHeight=844;handlers.resize();flush();assert.equal(vars.get('--hero-travel'),initial);assert.equal(writes.length,1);
 // Fast scroll beyond the journey, then allow the observer to suspend it.
 top=-4000;observers[0]([{isIntersecting:false}]);assert.ok(journey.classList.contains('is-offscreen'));const loaded=images;handlers.scroll();assert.equal(frames.size,0);assert.equal(images,loaded);
 context.innerHeight=744;handlers.resize();assert.equal(writes.length,1);assert.equal(frames.size,0);
 // Returning to the hero resumes the sequence.
 top=-300;observers[0]([{isIntersecting:true}]);assert.ok(!journey.classList.contains('is-offscreen'));flush();assert.ok(Number(hero.dataset.progress)>0);
 hero.clientHeight=390;handlers.resize();flush();assert.equal(parseFloat(vars.get('--hero-travel')),11*120);assert.equal(writes.length,2);
 assert.match(css,/--hero-height:100lvh/);assert.match(css,/\.hero-journey\.is-offscreen \.scroll-hero::after \{ animation-play-state:paused;/);
});

test('nearby videos warm without playing; visible videos play and pause outside the viewport',()=>{
 let loads=0,plays=0,pauses=0;const observers=[],images=[];
 const video={dataset:{sceneVideo:'example.mp4'},paused:true,preload:'none',hasAttribute:k=>k==='src'&&loads>0,set src(v){loads++;},play(){plays++;this.paused=false;return Promise.resolve();},pause(){pauses++;this.paused=true;}};
 const animation={dataset:{sceneMotion:'example.gif'},style:{backgroundImage:''}};
 const videoMedia={querySelector:q=>q.includes('data-scene-video')?video:null};
 const gifMedia={querySelector:q=>q.includes('data-scene-motion')?animation:null};
 const document={hidden:false,querySelectorAll:()=>[videoMedia,gifMedia],addEventListener(){}};
 vm.runInNewContext(mediaCode,{document,reduced:preference(),Image:class{set src(v){images.push(v);}},IntersectionObserver:class{constructor(cb,opts){observers.push({cb,opts});}observe(){}unobserve(){}}});
 assert.match(observers[0].opts.rootMargin,/250px/);observers[0].cb([{target:videoMedia,isIntersecting:true},{target:gifMedia,isIntersecting:true}]);
 assert.equal(loads,1);assert.equal(video.preload,'auto');assert.equal(plays,0);assert.deepEqual(images,['example.gif']);assert.equal(animation.style.backgroundImage,'');
 observers[1].cb([{target:videoMedia,isIntersecting:true},{target:gifMedia,isIntersecting:true}]);assert.equal(plays,1);assert.equal(loads,1);assert.equal(animation.style.backgroundImage,'url("example.gif")');
 observers[1].cb([{target:videoMedia,isIntersecting:false},{target:gifMedia,isIntersecting:false}]);assert.equal(pauses,1);assert.equal(animation.style.backgroundImage,'');
});

test('the three selected-work videos reserve stable geometry before any media loads',()=>{
 assert.equal((html.match(/class="case-gallery-media case-gallery-(?:primary|secondary) case-gallery-video"><video/g)||[]).length,3);
 assert.match(galleryCSS,/\.case-gallery-video\{width:100%;aspect-ratio:16\/9\}/);
 assert.match(galleryCSS,/\.case-layout-portrait \.case-gallery-secondary\.case-gallery-video\{aspect-ratio:1\/1\}/);
 assert.match(galleryCSS,/\.case-gallery-video video\{position:absolute;inset:0;width:100%;height:100%/);
});

test('new index hero uses stable small viewport units and stops handwriting work offscreen',()=>{
 const indexCode=source.slice(source.indexOf('// Index-only hero:'),source.indexOf('const panel='));
 const handlers={},frames=new Map(),observers=[],writes=[];let frameId=0,top=0,height=718;
 const path={style:{},getTotalLength:()=>100};
 const art={querySelectorAll:()=>[path],style:{setProperty:(k,v)=>writes.push([k,v])}};
 const hero={querySelector:()=>art,getBoundingClientRect:()=>({height,top})};
 const ctx={document:{querySelector:()=>hero},reduced:preference(),matchMedia:()=>preference(),addEventListener:(e,f)=>handlers[e]=f,requestAnimationFrame:f=>{frames.set(++frameId,f);return frameId;},cancelAnimationFrame:i=>frames.delete(i),IntersectionObserver:class{constructor(cb){observers.push(cb)}observe(){}}};
 const flush=()=>{const q=[...frames.values()];frames.clear();q.forEach(f=>f())};
 vm.runInNewContext(indexCode,ctx);
 assert.match(galleryCSS,/\.index-only-page \.index-only-hero\{[^}]*height:85vh;height:85svh/);
 assert.match(galleryCSS,/\.index-only-page \.case-scenes\{margin-top:-10vh;margin-top:-10svh/);
 handlers.resize();flush();assert.equal(writes.length,1);
 top=-100;handlers.scroll();flush();assert.deepEqual(writes.at(-1),['--hero-parallax','25px']);
 observers[0]([{isIntersecting:false}]);handlers.scroll();assert.equal(frames.size,0);
 top=-50;observers[0]([{isIntersecting:true}]);flush();assert.deepEqual(writes.at(-1),['--hero-parallax','12.5px']);
});

test('touch hero never uses a scroll-following JavaScript transform or repaints completed masks',()=>{
 const code=source.slice(source.indexOf('// Index-only hero:'),source.indexOf('const panel='));
 const handlers={},frames=new Map(),writes=[];let frameId=0,top=0,dashWrites=0;
 const path=()=>({style:{set strokeDashoffset(value){dashWrites++}},getTotalLength:()=>100});
 const hand=path(),soul=path();
 const art={querySelectorAll:q=>q.includes('hand"')?[hand]:[soul],style:{setProperty:(k,v)=>writes.push([k,v])}};
 const hero={querySelector:()=>art,getBoundingClientRect:()=>({height:718,top})};
 vm.runInNewContext(code,{document:{querySelector:()=>hero},reduced:preference(),matchMedia:()=>preference(true),addEventListener:(e,f)=>handlers[e]=f,requestAnimationFrame:f=>{frames.set(++frameId,f);return frameId;},cancelAnimationFrame:id=>frames.delete(id)});
 const scrollTo=y=>{top=-y;handlers.scroll();const q=[...frames.values()];frames.clear();q.forEach(f=>f());};
 scrollTo(400);const completeWrites=dashWrites;scrollTo(500);scrollTo(600);
 assert.deepEqual(writes,[['--hero-parallax','0px']]);
 assert.equal(dashWrites,completeWrites);
 assert.match(galleryCSS,/animation-timeline:--hero-exit/);
 assert.match(galleryCSS,/animation-range:exit 0% exit 100%/);
});
