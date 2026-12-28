import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('page grain is static, uses the stronger dark treatment and can be disabled for printing',()=>{
 const css=read('style.css'),portfolio=read('portfolio.css');
 assert.match(css,/--canvas-grain:url\('\/images\/canvas-grain-dark.svg'\)/);
 assert.match(css,/prefers-color-scheme:light\)\{\s*:root\{--canvas-grain:url\('\/images\/canvas-grain-light.svg'\)/);
 assert.match(css,/html,body,main,#experience-panel\{background-image:var\(--canvas-grain\)/);
 assert.match(portfolio,/\.index-only-page \.index-only-hero,\.case-deck-outro,\.index-controls.is-pinned\{background-image:var\(--canvas-grain\)/);
 assert.match(css,/@media print\{:root\{--canvas-grain:none/);
 for(const name of ['dark','light'])assert.match(read('images/canvas-grain-'+name+'.svg'),/stitchTiles="stitch"/);
});
