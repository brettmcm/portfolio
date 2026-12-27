import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {renderHeaderNav,headerNavPattern} from './header-nav.mjs';
test('all six public pages share one header with only Work or About active',()=>{
 for(const [file,active] of [['index.html','work'],['about/index.html','about'],...['canary','bloop','dusty-times','stir-sessions'].map(id=>['work/'+id+'/index.html',null])]){
  const html=readFileSync(new URL('../'+file,import.meta.url),'utf8');
  assert.equal(html.match(headerNavPattern)?.[0],renderHeaderNav(active),file);
 }
 assert.doesNotMatch(renderHeaderNav(),/aria-current/);
});
