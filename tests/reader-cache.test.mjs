// Run after npm run build with node --test tests/reader-cache.test.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { parse, serialize } from 'parse5';

const output = new URL('../dist/', import.meta.url);
const read = file => readFile(new URL(file.split('/').map(encodeURIComponent).join('/'), output), 'utf8');
const attr = (node, key) => node.attrs?.find(a => a.name === key)?.value;
function* elements(node) {
  if (node.tagName) yield node;
  for (const child of node.childNodes || []) yield* elements(child);
}

test('Finder covers and list rows open the same essays in the same order', async () => {
  const home = [...elements(parse(await read('index.html')))];
  const links = name => {
    const parent = home.find(node => attr(node, 'class') === name);
    assert.ok(parent, name);
    return [...elements(parent)].filter(node => node.tagName === 'a');
  };
  const covers = links('cover-stage');
  const rows = links('reading-rows');
  assert.equal(covers.length, 12);
  assert.equal(new Set(covers.map(cover => attr(cover, 'style'))).size, covers.length);
  assert.deepEqual(covers.map(cover => attr(cover, 'href')), rows.map(row => attr(row, 'href')));
  for (const [i, row] of rows.entries()) {
    const label = row.childNodes.find(child => child.tagName === 'span');
    assert.equal(attr(covers[i], 'aria-label'), label.childNodes[0].value);
    assert.equal(attr(covers[i], 'style'), attr(row, 'style'));
  }
});

test('in-window navigation and direct article URLs serve the same content', async () => {
  const home = [...elements(parse(await read('index.html')))];
  const canonical = home.find(node => attr(node, 'rel') === 'canonical');
  const base = new URL(attr(canonical, 'href')).pathname.replace(/\/$/, '');
  const bootstrap = home.find(node => attr(node, 'data-reader-cache') !== undefined);
  const {reader, tagIndex, seed} = JSON.parse(serialize(bootstrap));
  const bundles = await Promise.all([reader, tagIndex].map(async src => {
    assert.ok(src.startsWith(base + '/_astro/'));
    return JSON.parse(await read(src.slice(base.length + 1)));
  }));

  const picks = home.filter(node => attr(node, 'data-initial-read') !== undefined);
  assert.ok(picks.length > 0);
  for (const link of picks) {
    const href = attr(link, 'href');
    assert.ok(href.endsWith('/'));
    const key = href.slice(0, -1);
    assert.equal(seed.pages[key].body, bundles[0].pages[key].body);
  }
  assert.ok(seed.pages[base]);
  assert.ok(seed.pages[base + '/archive']);

  const files = (await readdir(output, {recursive: true})).filter(file => file.endsWith('index.html'));
  const pages = new Map();
  for (const bundle of bundles) {
    for (const [key, record] of Object.entries(bundle.pages)) {
      assert.ok(!pages.has(key), key);
      const layout = bundle.layouts[record.index];
      assert.match(layout, /data-browser-page/);
      assert.doesNotMatch(layout, /data-vista-desktop/);
      pages.set(key, record);
    }
  }
  assert.equal(pages.size, files.length);
  const markup = await Promise.all(files.map(read));
  for (const html of markup) {
    const nodes = [...elements(parse(html))];
    const url = attr(nodes.find(node => attr(node, 'rel') === 'canonical'), 'href');
    const key = new URL(url).pathname.replace(/\/$/, '');
    const record = pages.get(key);
    assert.ok(record, key);
    assert.ok(record.head.includes(url), key);
    const main = nodes.find(node => node.tagName === 'main');
    assert.equal(record.body, main ? serialize(main) : '', key);
    const page = nodes.find(node => attr(node, 'data-browser-page') !== undefined);
    assert.equal(record.title, attr(page, 'data-page-title'), key);
    for (const node of nodes.filter(n => n.tagName === 'a' && attr(n, 'href')?.startsWith('/'))) {
      const path = attr(node, 'href').split('#')[0];
      if (path !== base + '/rss.xml') assert.ok(path.endsWith('/'), path);
    }
  }
});
