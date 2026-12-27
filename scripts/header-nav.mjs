import {readFile,writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';

// The same static navigation for Work, About and every case study.
export function renderHeaderNav(active=null){
 const current=page=>active===page?' aria-current="page"':'';
 return `<nav class="site-nav" aria-label="Main navigation"><a class="wordmark" href="${active==='work'?'#top':'/'}"><span class="wordmark-icon" aria-hidden="true"></span>Brett McMillin</a><div class="proposal-actions"><a class="work-nav-link" href="/"${current('work')}>Work<svg class="nav-ink-ring" viewBox="0 0 62 32" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path pathLength="100" d="M 41 3.2 C 27 0.4 10 3.5 5.2 10.8 C -0.8 19.9 5.8 27.3 19.2 29.4 C 36.6 32.2 54.1 27.4 58.4 18.9 C 62.3 11.4 54.2 3.9 38.5 2.7"/></svg></a><a class="about-nav-link" href="/about/"${current('about')}>About<svg class="nav-ink-ring" viewBox="0 0 62 32" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path pathLength="100" d="M 41 3.2 C 27 0.4 10 3.5 5.2 10.8 C -0.8 19.9 5.8 27.3 19.2 29.4 C 36.6 32.2 54.1 27.4 58.4 18.9 C 62.3 11.4 54.2 3.9 38.5 2.7"/></svg></a><a class="contact-button" href="mailto:hello@brettmcm.com">Contact</a></div></nav>`;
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
