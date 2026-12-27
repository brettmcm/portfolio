import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {contactModule,contactPattern} from './contact-module.mjs';
test('Work and About use the identical static contact module and always stack',()=>{
 for(const file of ['../index.html','../about/index.html']){
  const html=readFileSync(new URL(file,import.meta.url),'utf8');
  assert.equal(html.match(contactPattern)?.[0],contactModule);
 }
 const css=readFileSync(new URL('../portfolio.css',import.meta.url),'utf8');
 assert.match(css,/\.portfolio-contact-module \.contact-row\{display:grid;grid-template-columns:1fr;justify-items:start;align-items:start;gap:24px\}/);
});
