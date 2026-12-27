import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {siteFooter,footerPattern} from './site-footer.mjs';
test('six public pages share the footer and have a working Back to top target',()=>{
 for(const file of ["index.html","about/index.html","work/canary/index.html","work/bloop/index.html","work/dusty-times/index.html","work/stir-sessions/index.html"]){
  const html=readFileSync(new URL('../'+file,import.meta.url),'utf8');
  assert.equal(html.match(footerPattern)?.[0],siteFooter,file);
  assert.equal((html.match(/id="top"/g)||[]).length,1,file);
 }
 const css=readFileSync(new URL('../style.css',import.meta.url),'utf8');
 assert.match(css,/footer\.site-footer\{max-width:none;width:100%;padding:28px clamp\(20px,3vw,44px\)/);
 assert.match(css,/\.site-footer \.case-top:hover\{color:var\(--accent\)/);
});
