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
 assert.deepEqual(new Set(videos.map(c=>c.src)),new Set(['/images/oakley-inferno.mp4','/images/vertiv.mp4','/images/canary/provoke.mp4','/images/bloop/bloop2.mp4','/images/dusty-times/dt-hella.mp4']));
 assert.equal(cards.filter(c=>c.group==='vertiv').length,1);
 assert.equal(cards.filter(c=>c.title==='Oakley Inferno').length,1);
 assert.equal(cards.filter(c=>c.title==='Stance · Infiknit').length,2);
 const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
 assert.equal((html.match(/data-video-src=/g)||[]).length,5);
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

test('minimal portfolio presents case studies, testimonials, index, and contact; About content is modal-only',async()=>{
 const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
 const order=['id="top"','id="case-studies"','id="testimonials"','id="work-index"','id="contact"','<footer>','</main>','id="about-modal"','id="about"','id="practice"','id="experience"','id="speaking"'];
 for(let i=1;i<order.length;i++)assert.ok(html.indexOf(order[i-1])>=0&&html.indexOf(order[i-1])<html.indexOf(order[i]),order[i]);
 assert.equal((html.match(/data-case="/g)||[]).length,4);
 assert.match(html,/<dialog id="about-modal" aria-labelledby="about-modal-heading">/);
 assert.doesNotMatch(html,/<details class="about-full-experience">/);
 const experience=html.match(/<section class="section about-tab-panel" id="experience"[^>]*>([\s\S]*?)<\/section>/)[1];
 assert.equal((experience.match(/<article>/g)||[]).length,10);
 assert.doesNotMatch(experience,/class="timeline"|class="panel-intro"|<details/);
 assert.match(html,/<div class="section-heading index-intro"><h2 id="work-index-title">Work Index<\/h2><p>A broader selection of work across disciplines\.<\/p><\/div>/);
 assert.match(html,/<a class="index-contact" href="mailto:hello@brettmcm.com">Contact<\/a>/);
 assert.doesNotMatch(html,/class="index-skip"|class="index-video-pause"/);
 assert.match(html,/id="index-end"/);
 assert.doesNotMatch(html,/class="index-home-mark"/);
 assert.match(html,/<a class="about-nav-link" href="\/about\/" data-open-about aria-haspopup="dialog" aria-controls="about-modal">About<\/a>/);
 assert.doesNotMatch(html,/class="pdf-button signal-button"/);
 assert.equal((html.match(/class="index-item"/g)||[]).length,98);
 assert.deepEqual([...html.matchAll(/data-filter="([^"]+)"/g)].map(m=>m[1]),['all','graphic','editorial','interface','logos']);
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
 assert.equal(columnScrollProgress(48,500,800,48),1);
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
