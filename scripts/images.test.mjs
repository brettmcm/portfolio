import test from 'node:test';
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { imageAttributes } from './responsive-images.mjs';
const root = new URL('../', import.meta.url);

test('every published raster image has local responsive candidates and loading hints', async () => {
  for (const file of ['index.html', 'about/index.html', 'work/canary/index.html', 'work/bloop/index.html', 'work/dusty-times/index.html', 'work/stir-sessions/index.html']) {
    let count = 0;
    const html = (await readFile(new URL(file, root), 'utf8')).replace(/<!-- index-grid:start -->[\s\S]*?<!-- index-grid:end -->/,'');
    for (const [tag] of html.matchAll(/<img\b[^>]*>/g)) {
      const attrs = Object.fromEntries([...tag.matchAll(/([\w-]+)="([^"]*)"/g)].map(m => [m[1], m[2]]));
      if (attrs.src.endsWith('.svg')) continue;
      count++;
      assert.ok(attrs.srcset && attrs.sizes && Number(attrs.width) && Number(attrs.height), tag);
      assert.equal(attrs.decoding, 'async');
      assert.equal(attrs.loading, attrs.fetchpriority === 'high' ? 'eager' : 'lazy');
      assert.ok(attrs.src.includes('/responsive/'));
      const candidates = attrs.srcset.split(', ').map(c => c.split(' '));
      assert.ok(candidates.length > 1);
      let previous = 0;
      for (const [src, descriptor] of candidates) {
        const width = Number.parseInt(descriptor);
        assert.ok(width > previous && width <= Number(attrs.width) && width <= 2400);
        previous = width;
        await access(src.startsWith('/') ? new URL(src.slice(1), root) : new URL(src, new URL(file, root)));
      }
    }
    if(file==='index.html' && html.includes('index-only-page')) assert.equal(count,0,'Minimal hero contains only vector art; the generated grid has separate tests');
    else assert.ok(count > 0, `${file} must include responsive raster images`);
  }
});

test('new local raster images cannot silently bypass the optimization pipeline', () => {
  assert.throws(() => imageAttributes('/images/new-photo.jpg'), /Missing responsive asset/);
});
