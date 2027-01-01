import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {masonryLayout,columnScrollProgress,skipScrollEase,skipScrollDuration,webpDimensions} from './index-layout.mjs';
test('shortest-column layout uses stable left ties and closes holes',()=>{
 const result=masonryLayout([100,180,40,90,120],2,100,12,10);
 assert.deepEqual(result.positions,[{x:0,y:0},{x:112,y:0},{x:0,y:110},{x:0,y:160},{x:112,y:190}]);
 assert.equal(result.height,310);
 assert.deepEqual(result.columnOffsets,[60,0]);
});
test('empty or single columns produce correct container heights',()=>{
 assert.deepEqual(masonryLayout([],3,100,12,10),{positions:[],height:0,columnOffsets:[0,0,0]});
 assert.deepEqual(masonryLayout([30,50],1,100,12,8),{positions:[{x:0,y:0},{x:0,y:38}],height:88,columnOffsets:[0]});
});
test('index artwork retains actual dimensions except intentional square crops',async()=>{
 const cards=JSON.parse(await readFile(new URL('./index-data.json',import.meta.url),'utf8'));
 const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
 const ratios=[...html.matchAll(/style="--tile-ratio:(\d+)\/(\d+)"/g)].map(m=>({width:Number(m[1]),height:Number(m[2])}));
 assert.equal(ratios.length,cards.length);
 for(let i=0;i<cards.length;i++){
   const c=cards[i],ratio=(c.light||c.crop==='square')?{width:1,height:1}:webpDimensions(await readFile(new URL('../'+(c.thumb||c.src).slice(1),import.meta.url)));
   assert.deepEqual(ratios[i],ratio);
   assert.ok(ratio.width>0&&ratio.height>0);
 }
});

test('video tiles replace project stills without removing Stance artwork',async()=>{
 const cards=JSON.parse(await readFile(new URL('./index-data.json',import.meta.url),'utf8'));
 const videos=cards.filter(c=>c.media==='video');
 assert.deepEqual(new Set(videos.map(c=>c.src)),new Set(['/images/oakley-inferno.mp4','/images/vertiv.mp4','/images/canary/provoke.mp4','/images/bloop/bloop2.mp4','/images/dusty-times/dt-hella.mp4','/videos/pattern.mp4','/videos/mcm-intro.mp4','/videos/spectral-comms.mp4','/videos/awc.mp4']));
 assert.equal(cards.filter(c=>c.group==='vertiv').length,1);
 assert.equal(cards.filter(c=>c.title==='Oakley Inferno').length,1);
 assert.equal(cards.filter(c=>c.title==='Stance · Infiknit').length,2);
 const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
 assert.equal((html.match(/data-video-src=/g)||[]).length,9);
});

test('index-only hero retains the original static brand artwork',async()=>{
 const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
 assert.match(html,/class="hero scroll-hero index-only-hero"/);
 for(const cls of ['hero-brand-word','hero-hand-word','hero-build-word','hero-soul-word','hero-system-word'])assert.match(html,new RegExp('class="'+cls+'"'));
 assert.doesNotMatch(html,/id="hero-slides"|class="hero-background"|class="hero-scroll-track"/);
});

 test('Dusty Times video is center-cropped and Graphic includes illustration',async()=>{
  const cards=JSON.parse(await readFile(new URL('./index-data.json',import.meta.url),'utf8'));
  const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
  const crops=cards.filter(c=>c.crop==='square');
  assert.equal(crops.length,1);assert.equal(crops[0].src,'/images/dusty-times/dt-hella.mp4');
  assert.match(html,/class="index-media index-square-crop" data-src="\/images\/dusty-times\/dt-hella.mp4"/);
  assert.doesNotMatch(html,/data-filter="illustration"/);
  assert.ok(cards.filter(c=>c.categories.includes('illustration')).length===0);
  assert.ok(cards.filter(c=>c.title==='Illustration & apparel').every(c=>c.categories.includes('graphic')));
 });

test('minimal portfolio presents case studies, testimonials, index, and contact; About is separate',async()=>{
 const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
 const order=['id="top"','id="case-studies"','id="testimonials"','id="work-index"','id="contact"','<footer class="site-footer">','</main>'];
 for(let i=1;i<order.length;i++)assert.ok(html.indexOf(order[i-1])>=0&&html.indexOf(order[i-1])<html.indexOf(order[i]),order[i]);
 assert.equal((html.match(/data-case="/g)||[]).length,4);
 assert.doesNotMatch(html,/<h2[^>]*>Testimonials<\/h2>/);
 assert.match(html,/<a class="work-nav-link" href="\/" aria-current="page">Work<svg class="nav-ink-ring"/);
 assert.doesNotMatch(html,/id="about-modal"|id="about"|id="practice"|id="experience"|id="speaking"|data-about-tab/);
 assert.match(html,/<div class="section-heading index-intro case-scene-content"><h2 id="work-index-title">Work Index\.<\/h2><p>A broader selection of work across disciplines\.<\/p><\/div>/);
 assert.match(html,/<a class="index-contact" href="mailto:hello@brettmcm.com">Contact<\/a>/);
 assert.doesNotMatch(html,/class="index-skip"|class="index-video-pause"/);
 assert.match(html,/id="index-end"/);
 assert.doesNotMatch(html,/class="index-home-mark"/);
 assert.match(html,/<a class="about-nav-link" href="\/about\/">About<svg class="nav-ink-ring"/);
 assert.doesNotMatch(html,/class="pdf-button signal-button"/);
 assert.equal((html.match(/class="index-item"/g)||[]).length,102);
 assert.deepEqual([...html.matchAll(/data-filter="([^"]+)"/g)].map(m=>m[1]),['all','graphic','editorial','interface','motion','logos']);
});

test('shorter masonry columns reach the same bottom as scroll completes',()=>{
 const heights=[100,180,40,90,120],result=masonryLayout(heights,2,100,12,10);
 const bottom=[0,0];
 result.positions.forEach((p,i)=>{
   const col=Math.round(p.x/112);
   bottom[col]=Math.max(bottom[col],p.y+heights[i]+result.columnOffsets[col]);
 });
 assert.deepEqual(bottom,[310,310]);
 assert.equal(columnScrollProgress(48,2000,800,48),0);
 assert.equal(columnScrollProgress(-576,2000,800,48),.5);
 assert.ok(columnScrollProgress(48-1248*.25,2000,800,48)<.25);
 assert.ok(columnScrollProgress(48-1248*.75,2000,800,48)>.75);
 assert.equal(columnScrollProgress(-1200,2000,800,48),1);
 assert.equal(columnScrollProgress(-2000,2000,800,48),1);
 assert.equal(columnScrollProgress(48,500,800,48),0);
});

test('a grid that fits beneath the pinned row always top-aligns at every scroll position',()=>{
 for(const top of [800,48,0,-500]){
   assert.equal(columnScrollProgress(top,500,800,48),0);
   assert.equal(columnScrollProgress(top,752,800,48),0);
   assert.equal(columnScrollProgress(top,500,800,48,true),0);
 }
 assert.equal(columnScrollProgress(48,753,800,48),0);
 assert.equal(columnScrollProgress(47,753,800,48),1);
 assert.equal(columnScrollProgress(48,2000,800,48,true),1);
});

test('skip arrow glide eases into a gradual stop and scales to travel distance',()=>{
 assert.equal(skipScrollEase(0),0);
 assert.equal(skipScrollEase(1),1);
 assert.ok(skipScrollEase(.5)>.96);
 assert.ok(skipScrollEase(.9)-skipScrollEase(.8)<skipScrollEase(.4)-skipScrollEase(.3));
 assert.ok(skipScrollEase(.75)>.999);
 assert.ok(skipScrollEase(.01)<.003);
 assert.ok(skipScrollDuration(6400)>skipScrollDuration(1000));
 assert.ok(skipScrollDuration(6400)>1500&&skipScrollDuration(6400)<1750);
 assert.ok(skipScrollDuration(100000)<=2800);
});

test('gallery composition separates logo tiles and early motion studies at common column sizes',async()=>{
 const cards=JSON.parse(await readFile(new URL('./index-data.json',import.meta.url),'utf8'));
 const ratios=await Promise.all(cards.map(async c=>{
   if(c.light||c.crop==='square')return 1;
   const {width,height}=webpDimensions(await readFile(new URL('../'+(c.thumb||c.src).slice(1),import.meta.url)));
   return height/width;
 }));
 const pattern=cards.findIndex(c=>c.src==='/videos/pattern.mp4'),canary=cards.findIndex(c=>c.title==='Canary · Provoke');
 assert.ok(pattern>8&&pattern<20);
 for(const [count,w] of [[2,165],[2,350],[3,270],[3,350],[4,250],[4,350],[4,500],[4,700]]){
   const gap=count===2?4:6;
   const {positions}=masonryLayout(ratios.map(r=>Math.round(r*w)),count,w,gap,gap);
   const columns=Array.from({length:count},()=>[]);
   positions.forEach((pos,i)=>columns[Math.round(pos.x/(w+gap))].push(cards[i]));
   for(const col of columns)for(let i=1;i<col.length;i++)assert.ok(!((col[i].light||col[i].src==='/videos/mcm-intro.mp4')&&(col[i-1].light||col[i-1].src==='/videos/mcm-intro.mp4')),`${count} columns: ${col[i-1].title} / ${col[i].title}`);
   assert.ok(Math.abs(positions[pattern].y-positions[canary].y)>w*1.2);
 }
});

test('Motion filter includes only curated motion studies; Logos excludes video cards; new clips remain under Graphic',async()=>{
 const cards=JSON.parse(await readFile(new URL('./index-data.json',import.meta.url),'utf8'));
 assert.equal(cards.length,102);
 assert.equal(cards.filter(c=>c.media==='video').length,9);
 assert.deepEqual(cards.filter(c=>c.categories.includes('motion')).map(c=>c.title),['Canary · Provoke','Spectral Comms','MCM · Pattern study','AWC · Motion study','MCM · Intro']);
 for(const c of cards.filter(c=>c.media==='video')) { assert.ok(!c.categories.includes('logos')); if(c.categories.includes('interface')||['bloop','dusty-times'].includes(c.group)) assert.ok(!c.categories.includes('motion')); }
 for(const [video,poster] of [['mcm-intro','mcm-mark-study'],['spectral-comms','optical-study'],['awc','awc-poster-study']]){
   const item=cards.find(c=>c.src===`/videos/${video}.mp4`);assert.ok(item?.categories.includes('graphic'));assert.ok(item.categories.includes('motion'));assert.equal(item.thumb,`/images/work-index/${poster}.webp`);
   assert.ok(!cards.some(c=>c.src===item.thumb));const full=webpDimensions(await readFile(new URL('..'+item.thumb,import.meta.url)));assert.ok(full.width>=792);
 }
 const css=await readFile(new URL('../portfolio.css',import.meta.url),'utf8');
 assert.match(css,/\.index-filters button:nth-child\(6\)\{--pill-order:5\}/);assert.match(css,/\.index-filters\{[^}]*overflow-x:auto/);
});

test('mobile filters fill the available row while retaining horizontal overflow for narrow screens',async()=>{
 const css=await readFile(new URL('../portfolio.css',import.meta.url),'utf8');assert.match(css,/\.index-filters\{gap:2px\}\.index-filters button\{flex:1 0 auto;padding-inline:5px\}/);assert.match(css,/\.index-filters button\{[^}]*min-width:44px/);
});


test('Motion and Interface share a three-column desktop cap, with mobile and focus layouts unchanged',async()=>{
 const css=await readFile(new URL('../portfolio.css',import.meta.url),'utf8');
 assert.ok(css.includes('@media(min-width:1201px){.index-grid:is([data-active-filter="interface"],[data-active-filter="motion"]):not(.is-single){--index-columns:3}}'));
 assert.ok(css.includes('@media(max-width:1200px){.index-grid{--index-columns:3}}'));
 assert.ok(css.includes('.index-grid{--index-columns:2;--index-gap-y:4px;--index-gap-x:4px}'));
 assert.ok(css.includes('.index-grid.is-single{--index-columns:1;'));
 const js=await readFile(new URL('./index.js',import.meta.url),'utf8');
 assert.ok(js.includes("(singleColumn||['interface','motion'].includes(activeFilter))?Math.ceil(width)+'px'"));
 assert.match(css,/\.case-scenes\{[^}]*width:100%;max-width:2160px;margin:0 auto;/);
});
