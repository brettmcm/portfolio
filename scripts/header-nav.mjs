import {readFile,writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';

// The same static navigation for Work, About and every case study.
export function renderHeaderNav(active=null){
 const current=page=>active===page?' aria-current="page"':'';
 return `<nav class="site-nav" aria-label="Main navigation"><a class="wordmark" href="${active==='work'?'#top':'/'}"><span class="wordmark-icon" aria-hidden="true"></span>Brett McMillin</a><div class="proposal-actions"><a class="work-nav-link" href="/"${current('work')}>Work<svg class="nav-ink-ring" viewBox="0 0 62 32" preserveAspectRatio="none" aria-hidden="true" focusable="false"><defs><filter id="pencil-work" x="-10%" y="-20%" width="120%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="5" result="grain"/><feDisplacementMap in="SourceGraphic" in2="grain" scale="1.3" xChannelSelector="R" yChannelSelector="G"/></filter></defs><path pathLength="100" filter="url(#pencil-work)" d="M 43.4 3.6 C 35.5 1.4 27.8 1.2 20 3.2 C 11 5.2 5.5 8.3 3.8 14.2 C 1 22.1 10.2 28.8 20.4 29.7 C 35.9 31.2 52.4 27.1 58.1 19.2 C 62.8 12.1 54.9 5.0 43.1 3.1 C 41.4 2.8 39.8 2.5 38.8 2.7"/></svg></a><a class="about-nav-link" href="/about/"${current('about')}>About<svg class="nav-ink-ring" viewBox="0 0 62 32" preserveAspectRatio="none" aria-hidden="true" focusable="false"><defs><filter id="pencil-about" x="-10%" y="-20%" width="120%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="14" result="grain"/><feDisplacementMap in="SourceGraphic" in2="grain" scale="1.3" xChannelSelector="R" yChannelSelector="G"/></filter></defs><path pathLength="100" filter="url(#pencil-about)" d="M 45.4 4.4 C 34.4 1.2 24 2.2 15.1 5.8 C 6.1 8.8 1.6 14.5 4 20.1 C 7.1 27.9 20.1 30.6 32.9 29.4 C 45.3 28.4 56.6 23.8 58.8 17 C 61.4 9.7 51.9 4.9 43.6 3.4 C 40.3 2.9 38.4 2.6 35.6 3"/></svg></a><a class="contact-button" href="mailto:hello@brettmcm.com">Contact</a></div></nav>`;
}
export const headerNavPattern=/<nav\b[^>]*aria-label="Main navigation"[^>]*>[\s\S]*?<\/nav>/;
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 for(const [file,active] of [['../index.html','work'],['../about/index.html','about']]){
  const path=new URL(file,import.meta.url),html=await readFile(path,'utf8');
  if(!headerNavPattern.test(html))throw new Error('No header navigation in '+file);
  await writeFile(path,html.replace(headerNavPattern,renderHeaderNav(active)));
 }
 console.log('Built shared header navigation');
}
