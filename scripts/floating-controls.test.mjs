import test from 'node:test';
import assert from 'node:assert/strict';
import {shouldShowMobileActions} from './mobile-actions.mjs';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('sticky index preserves the grid inset and synchronizes pin/anchor math',()=>{
 const css=read('portfolio.css'),js=read('work/index.js');
 assert.match(read('style.css'),/--floating-inset:calc\(clamp\(20px,3vw,44px\) \/ 2\)/);
 assert.match(css,/\.index-controls\{[^}]*position:sticky;top:var\(--floating-inset\)[^}]*margin-inline:calc\(0px - var\(--floating-inset\)\)[^}]*border-radius:12px/);
 assert.match(js,/height-gap-stickyInset\(\)/);
 assert.match(js,/stickyInset\(\)\+controls.offsetHeight/);
});
test('mobile quick actions use the same inset, shared across all public pages',()=>{
 const css=read('style.css'),js=read('scripts/mobile-actions.mjs');
 for(const page of ['index.html','about/index.html',...['canary','bloop','dusty-times','stir-sessions'].map(id=>'work/'+id+'/index.html')]){
  assert.match(read(page),/mobile-actions\.mjs\?v=2/,page);
 }
 assert.match(css,/button\.mobile-action\{color:var\(--interaction\);background:color-mix\(in srgb,var\(--canvas\)/);
 assert.match(css,/grid-template-columns:minmax\(0,1fr\) 48px/);
 assert.match(css,/bottom:max\(var\(--floating-inset\),env\(safe-area-inset-bottom\)\)/);
 assert.match(js,/#testimonials \.testimonial/);
 assert.match(css,/transform:translateY\(calc\(100% \+ max\(var\(--floating-inset\),env\(safe-area-inset-bottom\)\)/);
 assert.match(css,/\.mobile-actions\.is-visible\{[^}]*transform:translateY\(0\)/);
 assert.match(js,/aria-label="Back to top"/);
 assert.match(js,/bar.inert=!visible/);
 assert.match(js,/mailto:hello@brettmcm\.com/);
});

test('home actions show only at the testimonial reading threshold and hide again on upward scroll',()=>{
 const h=800;
 assert.equal(shouldShowMobileActions(true,0,h,5000),false);
 assert.equal(shouldShowMobileActions(true,2000,h,481),false);
 assert.equal(shouldShowMobileActions(true,2001,h,480),true);
 assert.equal(shouldShowMobileActions(true,7100,h,-1000),true);
 assert.equal(shouldShowMobileActions(true,2000,h,481),false);
 assert.equal(shouldShowMobileActions(false,7100,h,-1000),false);
});
test('other pages retain the original scroll threshold',()=>{
 assert.equal(shouldShowMobileActions(true,64,800),false);
 assert.equal(shouldShowMobileActions(true,65,800),true);
 assert.equal(shouldShowMobileActions(false,900,800),false);
});
