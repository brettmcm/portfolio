import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {renderHeaderNav} from './header-nav.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('contents nav matches published section order on both pages',()=>{
 for(const [file,expected] of [['index.html',['top','case-studies','testimonials','work-index','contact']],['about/index.html',['top','about','practice','experience','speaking','contact']]]){
  const html=read(file);
  const nav=html.match(/<nav\b[^>]*data-proposal-contents[^>]*>[\s\S]*?<\/nav>/)?.[0];
  assert.ok(nav,file);
  const anchors=[...nav.matchAll(/href="#([^"]+)"/g)].map(m=>m[1]);
  assert.deepEqual(anchors,expected,file);
  for(const id of expected)assert.equal([...html.matchAll(new RegExp('id="'+id+'"','g'))].length,1,file+' '+id);
  assert.equal([...nav.matchAll(/class="contents-mark"/g)].length,anchors.length);
 }
});
test('rings are decorative, shared, and keep active state semantic',()=>{
 for(const active of ['work','about',null]){
 const nav=renderHeaderNav(active);
 assert.equal([...nav.matchAll(/class="nav-ink-ring"/g)].length,2);
 assert.equal([...nav.matchAll(/pathLength="100"/g)].length,2);
 assert.match(nav,/id="pencil-work"/);
 assert.match(nav,/id="pencil-about"/);
 const paths=[...nav.matchAll(/pathLength="100" filter="[^"]+" d="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(new Set(paths).size,2);
 assert.equal([...nav.matchAll(/aria-current="page"/g)].length,active?1:0);
 }
 const css=read('style.css');
 assert.match(css,/stroke-dashoffset:100/);
 assert.match(css,/stroke-dashoffset:0/);
 assert.match(css,/prefers-reduced-motion:reduce\)\{\.nav-ink-ring/);
 assert.match(css,/\.site-nav :is\(\.work-nav-link,\.about-nav-link\)\{opacity:\.7/);
 assert.match(css,/\[aria-current="page"\],:hover,:focus-visible\)\{opacity:1/);
 assert.doesNotMatch(css,/\[aria-current="page"\]\)?>\.nav-ink-ring path\{stroke-dashoffset:0/);
});
