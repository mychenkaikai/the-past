import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse, serialize, serializeOuter } from 'parse5';

const attr = (node, name) => node.attrs?.find(a => a.name === name)?.value;
function find(node, test) {
  if (test(node)) return node;
  for (const child of node.childNodes || []) {
    const match = find(child, test);
    if (match) return match;
  }
}

function initialLinks(node) {
  if (attr(node, 'data-initial-read') !== undefined) return [attr(node, 'href').replace(/\/$/, '')];
  return node.childNodes?.flatMap(initialLinks) ?? [];
}

// Retain the exact markup and scoped styles produced by Astro. The desktop,
// taskbar and search dialog are already present, so they never enter the cache.
function snapshot(html) {
  const doc = parse(html);
  const page = find(doc, n => attr(n, 'data-browser-page') !== undefined);
  if (!page) return;
  const head = find(doc, n => n.tagName === 'head');
  const heading = find(doc, n => attr(n, 'class') === 'museum-title');
  const canonical = find(head, n => attr(n, 'rel') === 'canonical');
  const path = new URL(attr(canonical, 'href')).pathname.replace(/\/$/, '');
  const title = page.attrs.find(a => a.name === 'data-page-title');
  const main = find(page, n => n.tagName === 'main');
  const metadata = head.childNodes.filter(n =>
    n.tagName === 'title' || n === canonical || attr(n, 'property') ||
    ['description', 'twitter:title', 'twitter:description'].includes(attr(n, 'name'))
  );
  const data = {
    path,
    title: title.value,
    head: metadata.map(serializeOuter).join(''),
    body: main ? serialize(main) : '',
    initial: main ? [] : initialLinks(doc),
  };
  // Deduplicate the shared head, sidebar and footer across hundreds of pages.
  head.childNodes = head.childNodes.filter(n => !metadata.includes(n));
  if (main) main.childNodes = [];
  title.value = '';
  data.layout = serializeOuter(head) + serializeOuter(heading) + serializeOuter(page);
  return data;
}

function bundle(records) {
  const layouts = [];
  const pages = {};
  for (const {path, title, head, body, layout} of records) {
    let index = layouts.indexOf(layout);
    if (index < 0) index = layouts.push(layout) - 1;
    pages[path] = { index, title, head, body };
  }
  return { layouts, pages };
}

export function readerCache() {
  let base;
  return {
    name: 'museum-reader-cache',
    hooks: {
      'astro:config:done': ({config}) => { base = config.base.replace(/\/$/, ''); },
      'astro:build:done': async ({dir, logger}) => {
        const root = fileURLToPath(dir);
        const files = (await readdir(root, {recursive: true})).filter(p => p.endsWith('index.html')).sort();
        const rendered = await Promise.all(files.map(async file => {
          const html = await readFile(join(root, file), 'utf8');
          return {file, html, record: snapshot(html)};
        }));
        const pages = rendered.filter(p => p.record);
        const home = pages.find(p => p.record.path === base);
        if (!home) throw new Error('Missing desktop home page');
        const primary = [];
        const tags = [];
        for (const {record} of pages) {
          (record.path.startsWith(base + '/tags/') ? tags : primary).push(record);
        }
        const writeBundle = async (name, records) => {
          const content = JSON.stringify(bundle(records));
          const hash = createHash('sha256').update(content).digest('hex').slice(0, 12);
          const path = `/_astro/${name}.${hash}.json`;
          await writeFile(join(root, path), content);
          return base + path;
        };
        const [reader, tagIndex] = await Promise.all([writeBundle('reader', primary), writeBundle('tags', tags)]);
        const initial = new Set([base, base + '/archive', ...home.record.initial]);
        const picks = bundle(primary.filter(p => initial.has(p.path)));
        const desktop = bundle([home.record]);
        const bootstrap = (seed) => {
          const config = JSON.stringify({reader, tagIndex, seed}).replaceAll('<', '\\u003c');
          return `<script type="application/json" data-reader-cache>${config}</script>`;
        };
        const initialPages = bootstrap(picks);
        const homeOnly = bootstrap(desktop);
        await Promise.all(pages.map(({file, html, record}) => {
          const script = record.path === base ? initialPages : homeOnly;
          return writeFile(join(root, file), html.replace('</body>', () => script + '</body>'));
        }));
        logger.info(`Prepared ${primary.length} reading pages and ${tags.length} tags`);
      },
    },
  };
}
