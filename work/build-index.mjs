import { webpDimensions } from './index-layout.mjs';
import { readFile, writeFile, access } from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const file=new URL('index.html',root);
const cards=JSON.parse(await readFile(new URL('work/index-data.json',root),'utf8'));
const escape=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
// Version refreshed image URLs so existing open browsers cannot reuse stale exports.
const rasterURL=path=>path+'?v=hires2';
const seen=new Set();let scope=false;
const items=[];
for(const c of cards){
 if(seen.has(c.src))throw new Error('Duplicate source '+c.src);seen.add(c.src);
 for(const path of [c.src,c.thumb,c.medium,c.light].filter(Boolean)){if(!path.startsWith('/images/'))throw new Error('Expected local image: '+path);await access(new URL(path.slice(1),root));}
 const anchor=c.group==='scope'&&!scope?' id="scope"':'';if(anchor)scope=true;
 const name=escape(c.title),type=escape(c.type);
 const {width,height}=(c.light||c.crop==='square')?{width:1,height:1}:webpDimensions(await readFile(new URL((c.thumb||c.src).slice(1),root)));
 const candidates=[];
 if(!c.light&&c.media!=='video'){
  for(const path of [c.thumb,c.medium,c.src].filter(Boolean)){
   const {width:w}=webpDimensions(await readFile(new URL(path.slice(1),root)));
   if(!candidates.some(candidate=>candidate.w===w))candidates.push({path,w});
  }
 }
 const srcset=candidates.length>1?' srcset="'+candidates.sort((a,b)=>a.w-b.w).map(({path,w})=>escape(rasterURL(path))+' '+w+'w').join(', ')+'" sizes="(max-width: 760px) 50vw, (max-width: 1200px) 33vw, 25vw"':'';
 const media=c.media==='video'?`<video muted playsinline loop preload="none" poster="${escape(c.thumb)}" data-video-src="${escape(c.src)}" aria-hidden="true"></video>`:c.light?`<picture><source media="(prefers-color-scheme: light)" srcset="${escape(c.light)}"><img src="${escape(c.src)}" alt="${name} logo" loading="lazy" decoding="async"></picture>`:`<img src="${escape(rasterURL(c.thumb||c.src))}"${srcset} alt="${name} — ${type}" width="${width}" height="${height}" loading="lazy" decoding="async">`;
 items.push(`<figure class="index-item"${anchor} data-categories="${escape(c.categories.join(' '))}" style="--tile-ratio:${width}/${height}"><button type="button" class="index-media${c.light?' index-logo':''}${c.crop==='square'?' index-square-crop':''}" data-src="${escape(c.light||c.media==='video'?c.src:rasterURL(c.src))}"${c.media==='video'?' data-video="true"':''} data-title="${name}" data-type="${type}" data-link="${escape(c.link)}" aria-label="View ${name} ${type}">${media}</button>${c.media==='video'?'<button class="index-video-pause" type="button" aria-label="Pause video" aria-pressed="false" hidden>❚❚</button>':''}</figure>`);
}
let html=await readFile(file,'utf8');
if(!html.includes('<!-- index-grid:start -->')||!html.includes('<!-- index-grid:end -->'))throw new Error('Missing Work Index markers');
html=html.replace(/<!-- index-grid:start -->[\s\S]*?<!-- index-grid:end -->/,`<!-- index-grid:start -->${items.join('')}<!-- index-grid:end -->`);
await writeFile(file,html);
console.log('Built '+cards.length+' Work Index pieces');
