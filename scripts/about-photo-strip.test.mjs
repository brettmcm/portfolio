import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {aboutPhotos,personalPhotos,renderAboutPhotoStrip} from './about-photo-strip.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('About photo strip uses existing Work Index image sources and repeats a complete identical group',()=>{
 const html=read('about/index.html'),markup=html.match(/<!-- about-photo-strip:start -->[\s\S]*?<!-- about-photo-strip:end -->/)?.[0];
 assert.equal(markup,renderAboutPhotoStrip());
 assert.ok(html.indexOf(markup)<html.indexOf('id="about"'));
 const index=JSON.parse(read('work/index-data.json'));
 assert.ok(aboutPhotos.length>0);
 if(personalPhotos.length){for(const photo of personalPhotos){assert.ok(photo.variants.every(v=>v.src.startsWith('/images/responsive/about/photo-')));}}
 else {assert.equal(aboutPhotos.length,10);for(const src of aboutPhotos)assert.ok(index.some(item=>item.caseSource===src),src);}
 const groups=[...markup.matchAll(/<div class="about-photo-strip-group" aria-hidden="true">([\s\S]*?)<\/div>/g)].map(m=>m[1]);
 assert.equal(groups.length,2);
 assert.equal(groups[0],groups[1]);
 assert.equal((groups[0].match(/<img /g)||[]).length,aboutPhotos.length*Math.ceil(10/aboutPhotos.length));
 assert.doesNotMatch(read('index.html'),/data-about-photo-strip/);
});
test('marquee is 5:4, clips at shared gutter, loops with reduced motion and no visible controls',()=>{
 const css=read('portfolio.css'),js=read('script.js');
 assert.match(css,/\.about-photo-strip\{[^}]*margin:0 clamp\(20px,3vw,44px\);border-radius:4px/);
 assert.match(css,/\.about-photo-strip-group img\{[^}]*aspect-ratio:5\/4/);
 assert.match(css,/animation:about-photos-scroll 106s linear infinite/);
 assert.match(css,/translate3d\(-50%,0,0\)/);
 assert.match(css,/prefers-reduced-motion:reduce\)\{\s*\.about-photo-strip-track\{animation:none/);
 assert.match(js,/classList.toggle\('is-offscreen'/);
 assert.doesNotMatch(renderAboutPhotoStrip(),/<button/);
 assert.match(css,/--photo-gap:6px/);
 assert.match(css,/--photo-height:40vh;--photo-height:40svh/);
 assert.match(css,/\.about-photo-strip-group img\{[^}]*border-radius:4px/);
});
