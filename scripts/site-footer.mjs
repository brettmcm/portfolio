import {readFile,writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';

// One canonical footer on every portfolio page.
export const siteFooter="<footer class=\"site-footer\"><a class=\"wordmark\" href=\"/\">Brett McMillin</a><a class=\"case-top\" href=\"#top\">Back to top ↑</a></footer>";
export const footerPattern=/<footer\b[^>]*>[\s\S]*?<\/footer>/;
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 for(const file of ['../index.html','../about/index.html']){
  const path=new URL(file,import.meta.url),html=await readFile(path,'utf8');
  if(!footerPattern.test(html))throw new Error('No footer in '+file);
  await writeFile(path,html.replace(footerPattern,siteFooter));
 }
 console.log('Built shared footer');
}
