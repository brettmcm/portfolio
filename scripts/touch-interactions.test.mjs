import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const gate=/\(hover:\s*hover\).*\(pointer:\s*fine\).*\(not \(any-pointer:\s*coarse\)\)/;
test('all hover selectors require a fine hover pointer with no touchscreen',()=>{
 for(const file of ['style.css','portfolio.css','work/case-study.css']){
  const css=read(file).replace(/\/\*[\s\S]*?\*\//g,'');
  const stack=[];
  for(const match of css.matchAll(/([^{}]*)([{}])/g)){
   const [,head,token]=match;
   if(token==='}'){stack.pop();continue;}
   if(!head.trim().startsWith('@')&&head.includes(':hover')){
    assert.ok(stack.some(rule=>gate.test(rule)),file+': '+head.trim());
   }
   stack.push(head.trim());
  }
 }
});
test('touch devices retain the native strip animation at double speed',()=>{
 const css=read('portfolio.css');
 assert.match(css,/animation:about-photos-scroll 106s linear infinite/);
 assert.match(css,/@media\(hover:none\), \(pointer:coarse\), \(any-pointer:coarse\)\{\.about-photo-strip-track\{animation-duration:53s\}\}/);
 assert.match(css,/prefers-reduced-motion:reduce\)\{\s*\.about-photo-strip-track\{animation:none/);
 for(const file of ['script.js','work/case-study.js','scripts/about-photo-motion.mjs','scripts/pencil-links.mjs']){
  assert.match(read(file),gate,file);
  assert.match(read(file),/pointerType\s*===\s*'touch'/,file);
 }
});
