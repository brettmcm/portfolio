import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {LINK_TARGETS,RINGS,scaleRingPath} from './pencil-links.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('pencil hover variants are distinct and target text-only affordances',()=>{
 assert.equal(new Set(RINGS.map(x=>x.d)).size,RINGS.length);
 assert.equal(new Set(RINGS.map(x=>x.tilt)).size,RINGS.length);
 assert.match(LINK_TARGETS,/case-scene-more/);
 assert.match(LINK_TARGETS,/case-top/);
 assert.match(LINK_TARGETS,/talk-link/);
 assert.doesNotMatch(LINK_TARGETS,/contact-button|wordmark|work-tile/);
 for(const page of ['index.html','about/index.html',...['canary','bloop','dusty-times','stir-sessions'].map(i=>'work/'+i+'/index.html')])assert.match(read(page),/pencil-links\.mjs\?v=2/);
 const css=read('style.css');
 assert.match(css,/\.pencil-link-ring path\{[^}]*stroke-dashoffset:var\(--pencil-length/);
 assert.match(css,/\.pencil-link:is\(:hover,:focus-visible\)>.pencil-link-ring\.is-measured path/);
});

test("pencil paths are scaled in actual pixel coordinates",()=>{assert.equal(scaleRingPath("M 0 0 C 31 16 62 32 62 0",124,64),"M 0.000 0.000 C 62.000 32.000 124.000 64.000 124.000 0.000");});
