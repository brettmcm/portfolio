import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

test('About opens as an independent scrolling dialog, restores focus and dismisses outside',()=>{
 const source=readFileSync(new URL('../script.js',import.meta.url),'utf8');
 const code=source.slice(source.indexOf('// Native modal with keyboard focus'),source.indexOf('// The gallery scrolls in normal document flow.'));
 const classes=new Set(),handlers={},dialogHandlers={};let openerFocus=0,closeFocus=0,prevented=0;
 const opener={addEventListener:(e,f)=>handlers[e]=f,focus:()=>openerFocus++};
 const close={addEventListener:(e,f)=>handlers['close-'+e]=f,focus:()=>closeFocus++};
 const modal={open:false,scrollTop:100,showModal(){this.open=true;},close(){this.open=false;dialogHandlers.close();},addEventListener:(e,f)=>dialogHandlers[e]=f,getBoundingClientRect:()=>({left:20,right:980,top:20,bottom:780})};
 const document={querySelector:s=>({'#about-modal':modal,'[data-open-about]':opener,'#close-about':close}[s]),documentElement:{classList:{add:x=>classes.add(x),remove:x=>classes.delete(x)}}};
 vm.runInNewContext(code,{document});
 handlers.click({metaKey:true,preventDefault:()=>prevented++});assert.equal(modal.open,false);assert.equal(prevented,0);
 handlers.click({preventDefault:()=>prevented++});assert.equal(modal.open,true);assert.equal(modal.scrollTop,0);assert.ok(classes.has('about-modal-open'));assert.equal(closeFocus,1);
 dialogHandlers.click({target:modal,clientX:100,clientY:100});assert.equal(modal.open,true);
 dialogHandlers.click({target:modal,clientX:10,clientY:100});assert.equal(modal.open,false);assert.equal(openerFocus,1);assert.ok(!classes.has('about-modal-open'));
 handlers.click({preventDefault:()=>prevented++});handlers['close-click']();assert.equal(modal.open,false);assert.equal(openerFocus,2);
});
