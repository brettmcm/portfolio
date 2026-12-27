import {readFile,writeFile,rename} from 'node:fs/promises';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {imageAttributes} from './responsive-images.mjs';

// Temporary selection from the existing Work Index. Replace these references
// with curated personal photographs when the About imagery is ready.
export const placeholderPhotos=[
 '/images/dt-photo.jpg',
 '/images/canary-boxes.jpg',
 '/images/bloop/photoshoot-02-DZK7Io-G.webp',
 '/images/rally-sign.jpg',
 '/images/stir-sessions/ss-tags.jpg',
 '/images/canary/photoshoot-01-DIMdDrf9.webp',
 '/images/dusty-times/dt3-back-B0-ftOug.jpg',
 '/images/tbg.jpg',
 '/images/bloop/creative-02-Pe5mLnHJ.webp',
 '/images/dusty-times/dt5-stack-DH1tRoxe.webp'
];
export const personalPhotos=JSON.parse(readFileSync(new URL('../images/about-photo-manifest.json',import.meta.url),'utf8'));
export const aboutPhotos=personalPhotos.length?personalPhotos.map(photo=>photo.variants.at(-1).src):placeholderPhotos;
const sizes='(max-width: 760px) 30vh, 50vh';
export function renderAboutPhotoStrip(){
 const tiles=personalPhotos.length?personalPhotos.map(photo=>{
  const variants=photo.variants, fallback=variants.find(v=>v.width>=640)||variants.at(-1);
  return '<img src="'+fallback.src+'" srcset="'+variants.map(v=>v.src+' '+v.width+'w').join(', ')+'" sizes="'+sizes+'" width="'+photo.width+'" height="'+photo.height+'" alt="" loading="lazy" decoding="async">';
 }):placeholderPhotos.map(src=>'<img '+imageAttributes(src,{sizes})+' alt="" loading="lazy" decoding="async">');
 const tileMarkup=Array.from({length:Math.ceil(10/tiles.length)},()=>tiles.join('')).join('');
 const group='<div class="about-photo-strip-group" aria-hidden="true">'+tileMarkup+'</div>';
 return '<!-- about-photo-strip:start --><div class="about-photo-strip" data-about-photo-strip><div class="about-photo-strip-viewport"><div class="about-photo-strip-track">'+group+group+'</div></div></div><!-- about-photo-strip:end -->';
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const path=new URL('../about/index.html',import.meta.url),html=await readFile(path,'utf8');
 const target=/<!-- about-photo-strip:start -->[\s\S]*?<!-- about-photo-strip:end -->|<!-- Header artwork will be inserted here when supplied\. -->/;
 if(!target.test(html))throw new Error('About photo strip insertion point missing');
 const temp=new URL('../about/index.html.tmp',import.meta.url);
 await writeFile(temp,html.replace(target,renderAboutPhotoStrip()));
 await rename(temp,path);
}
