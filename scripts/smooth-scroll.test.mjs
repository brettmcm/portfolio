import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createDesktopScroll} from './smooth-scroll.mjs';
function pref(matches){const listeners=new Set();return {matches,addEventListener(_,fn){listeners.add(fn)},removeEventListener(_,fn){listeners.delete(fn)},set(value){this.matches=value;for(const fn of listeners)fn();}}}
test('desktop smooth scroll uses Union-like wheel behavior and tears down on touch/reduced motion',()=>{
 const desktop=pref(true),reduced=pref(false),instances=[];
 const controller=createDesktopScroll({media:q=>q.includes('reduced-motion')?reduced:desktop,createLenis:options=>{const instance={options,destroyed:false,scrollTo(top,options){this.lastJump={top,options}},destroy(){this.destroyed=true}};instances.push(instance);return instance}});
 assert.equal(instances.length,1);assert.deepEqual(instances[0].options,{autoRaf:true,lerp:0.12,smoothWheel:true,syncTouch:false,anchors:false,stopInertiaOnNavigate:true});
 controller.jump(500);assert.deepEqual(instances[0].lastJump,{top:500,options:{immediate:true,force:true}});
 reduced.set(true);assert.equal(controller.active,null);assert.ok(instances[0].destroyed);
 reduced.set(false);assert.equal(instances.length,2);desktop.set(false);assert.ok(instances[1].destroyed);assert.equal(controller.active,null);controller.destroy();
});


test('all portfolio pages share one Lenis implementation and the About dialog remains native',async()=>{
 for (const path of ['about/index.html','work/canary/index.html','work/bloop/index.html','work/dusty-times/index.html','work/stir-sessions/index.html']) {
  const html=await readFile(new URL('../'+path,import.meta.url),'utf8');
  assert.equal(html.match(/src="\/scripts\/smooth-scroll\.mjs\?v=1"/g)?.length,1,path);
  assert.equal(html.match(/href="\/scripts\/vendor\/lenis\/lenis\.css\?v=1\.3\.27"/g)?.length,1,path);
 }
 const about=await readFile(new URL('../about/index.html',import.meta.url),'utf8');assert.match(about,/<dialog id="experience-panel" data-lenis-prevent/);
 const home=await readFile(new URL('../index.html',import.meta.url),'utf8');assert.match(home,/href="\/scripts\/vendor\/lenis\/lenis\.css\?v=1\.3\.27"/);
 const index=await readFile(new URL('../work/index.js',import.meta.url),'utf8');assert.match(index,/import \{jumpTo\} from '\.\.\/scripts\/smooth-scroll\.mjs\?v=1'/);
});
