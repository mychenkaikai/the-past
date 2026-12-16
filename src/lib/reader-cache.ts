import { isTransitionBeforePreparationEvent } from 'astro:transitions/client';
import { normalizePathname } from './routes';

interface Bundle {
  layouts: string[];
  pages: Record<string, {index: number; title: string; head: string; body: string}>;
}

interface CacheConfig {
  reader: string;
  tagIndex: string;
  seed: Bundle;
}

let reader: Bundle | undefined;

// Parse only on the first search. Template content is inert, so indexing
// captions and paragraphs won't load images, embeds or their scripts.
export function cachedArticles() {
  if (!reader?.pages) return;
  const template = document.createElement('template');
  const articles = [];
  for (const [path, page] of Object.entries(reader.pages)) {
    if (!normalizePathname(path).startsWith('/posts/')) continue;
    template.innerHTML = page.body;
    const article = template.content.querySelector('article[data-pagefind-body]');
    if (!article) return;
    article.querySelectorAll('[data-pagefind-ignore]').forEach(node => node.remove());
    const description = article.querySelector('[data-pagefind-meta="description"]')?.textContent ?? '';
    articles.push({
      url: path + '/',
      meta: { title: page.title, description },
      text: (article.textContent ?? '').toLowerCase(),
      date: article.querySelector('time')?.dateTime ?? '',
    });
  }
  return articles.sort((a, b) => b.date.localeCompare(a.date));
}

function fromBundle(bundle: Bundle, key: string) {
  const entry = bundle.pages?.[key];
  if (!entry || !bundle.layouts?.[entry.index]) return;
  const markup = bundle.layouts[entry.index]
    .replace('</head>', () => entry.head + '</head>')
    .replace('</main>', () => entry.body + '</main>');
  const doc = new DOMParser().parseFromString(markup, 'text/html');
  const page = doc.querySelector<HTMLElement>('[data-browser-page]');
  if (!page) return;
  page.dataset.pageTitle = entry.title;
  return doc;
}

export function setupReaderCache() {
  const node = document.querySelector<HTMLScriptElement>('[data-reader-cache]');
  if (!node?.textContent) return; // Dev server and standalone HTML use Astro's normal loader.
  let config: CacheConfig;
  try { config = JSON.parse(node.textContent); } catch { return; }
  node.remove();
  const bundles = new Map<string, Promise<Bundle | undefined>>();
  const connection = (navigator as Navigator & {connection?: {saveData?: boolean}}).connection;
  function load(src: string) {
    const cached = bundles.get(src);
    if (cached) return cached;
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 5000);
    const pending = fetch(src, { signal: controller.signal })
      .then(response => response.ok ? response.json() as Promise<Bundle> : undefined)
      .catch(() => undefined)
      .finally(() => window.clearTimeout(timer));
    bundles.set(src, pending);
    return pending;
  }

  if (!connection?.saveData) {
    void load(config.reader).then(bundle => { reader = bundle; });
    const warmTags = () => {
      if (normalizePathname(location.pathname).startsWith('/tags')) void load(config.tagIndex);
    };
    warmTags();
    document.addEventListener('astro:after-swap', warmTags);
  }

  document.addEventListener('astro:before-preparation', event => {
    if (!isTransitionBeforePreparationEvent(event) || event.formData ||
        event.to.origin !== location.origin || event.to.search) return;
    const path = normalizePathname(event.to.pathname);
    if (!/^\/(?:posts\/[^/]+|archive(?:\/[^/]+)?|about|tags(?:\/[^/]+)?)?$/.test(path)) return;
    const key = event.to.pathname.replace(/\/$/, '');
    const original = event.loader;
    event.loader = async () => {
      let doc = fromBundle(config.seed, key);
      if (!doc && !connection?.saveData) {
        const bundle = await load(path.startsWith('/tags/') ? config.tagIndex : config.reader);
        if (event.signal.aborted) return;
        if (bundle) doc = fromBundle(bundle, key);
      }
      if (doc) event.newDocument = doc;
      else await original();
    };
  });
}
