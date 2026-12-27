import {readFile,writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {imageAttributes} from './responsive-images.mjs';

// Temporary selection from the existing Work Index. Replace these references
// with curated personal photographs when the About imagery is ready.
export const aboutPhotos=[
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
export function renderAboutPhotoStrip(){
 const tiles=aboutPhotos.map(src=>'<img '+imageAttributes(src,{sizes:'(max-width: 847px) 144px, 17vw'})+' alt="" loading="lazy" decoding="async">').join('');
 const group='<div class="about-photo-strip-group" aria-hidden="true">'+tiles+'</div>';
 return '<!-- about-photo-strip:start --><div class="about-photo-strip" data-about-photo-strip><div class="about-photo-strip-viewport"><div class="about-photo-strip-track">'+group+group+'</div></div><button type="button" class="about-photo-strip-toggle" aria-label="Pause scrolling photos" aria-pressed="false" hidden><span aria-hidden="true"></span></button></div><!-- about-photo-strip:end -->';
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const path=new URL('../about/index.html',import.meta.url),html=await readFile(path,'utf8');
 const target=/<!-- about-photo-strip:start -->[\s\S]*?<!-- about-photo-strip:end -->|<!-- Header artwork will be inserted here when supplied\. -->/;
 if(!target.test(html))throw new Error('About photo strip insertion point missing');
 await writeFile(path,html.replace(target,renderAboutPhotoStrip()));
}
