import {readFile,writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';

// One canonical, static contact component for Work and About (no client-side fetch).
export const contactModule='<section class="section contact portfolio-contact-module" id="contact"><div class="contact-row"><div class="section-heading case-scene-content"><h2>Let’s make something.</h2><p>Have a project in mind, or just want to compare notes? Say hello.</p></div><a class="contact-button" href="mailto:hello@brettmcm.com">Email me</a></div></section>';
export const contactPattern=/<section\b[^>]*\bid="contact"[^>]*>[\s\S]*?<\/section>/;
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 for(const file of ['../index.html','../about/index.html']){
  const target=new URL(file,import.meta.url);const html=await readFile(target,'utf8');
  if(!contactPattern.test(html))throw new Error(`No contact module in ${file}`);
  await writeFile(target,html.replace(contactPattern,contactModule));
 }
 console.log('Built shared Work and About contact module');
}
