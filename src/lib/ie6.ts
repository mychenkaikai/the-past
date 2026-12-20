import { navigate } from 'astro:transitions/client';
import { getAboutPath, getArchivePath, getHomePath, getTagIndexPath, normalizePathname } from './routes';

type Place = { title: string; href: string };
const shortcuts: Place[] = [
  { title: '文章归档', href: getArchivePath() },
  { title: '标签索引', href: getTagIndexPath() },
  { title: '关于本站', href: getAboutPath() },
];
const bookmarkKey = 'museum-ie6-favorites';

function internalURL(value: string) {
  try {
    const url = new URL(value, location.origin);
    if (url.origin !== location.origin || !url.pathname.startsWith(getHomePath())) return;
    const path = normalizePathname(url.pathname);
    if (!/^\/(?:posts\/[^/]+|archive(?:\/[^/]+)?|about|tags(?:\/[^/]+)?)?$/.test(path)) return;
    if (!url.pathname.endsWith('/')) url.pathname += '/';
    return url;
  } catch { return; }
}

function readFavorites(): Place[] {
  try {
    const items = JSON.parse(localStorage.getItem(bookmarkKey) || '[]');
    return items.filter((item: Place) => typeof item?.title === 'string' && internalURL(item.href));
  } catch { return []; }
}

function link(place: Place) {
  const a = document.createElement('a');
  a.href = place.href;
  a.title = place.title;
  const icon = document.createElement('i');
  icon.className = 'ie-page-icon';
  a.append(icon, place.title);
  return a;
}

function action(label: string, onClick: () => void) {
  const button = document.createElement('button');
  button.textContent = label;
  button.addEventListener('click', onClick);
  return button;
}

export function setupIE6(root: HTMLElement, browser: HTMLElement, address: HTMLInputElement, status: HTMLElement) {
  // IE6 (classic / Luna) and IE7 share history, favorites and address commands.
  const enabled = () => root.dataset.desktopSkin !== 'osx';
  const toolbar = browser.querySelector<HTMLElement>('.browser-tools')!;
  const popup = toolbar.querySelector<HTMLElement>('[data-ie-popup]')!;
  const pane = browser.querySelector<HTMLElement>('[data-ie-explorer]')!;
  const paneTitle = pane.querySelector('strong')!;
  const paneTools = pane.querySelector<HTMLElement>('[data-ie-tools]')!;
  const paneBody = pane.querySelector<HTMLElement>('[data-ie-content]')!;
  const modal = root.closest('[data-site-shell]')!.querySelector<HTMLDialogElement>('[data-search-modal-root]')!;
  const search = modal.querySelector<HTMLElement>('[data-search-box]')!;
  const menu = toolbar.querySelector<HTMLElement>('[data-ie-bookmarks]')!;
  const searchButton = toolbar.querySelector<HTMLButtonElement>('[data-ie-icon="search"]')!;
  browser.toggleAttribute('data-secure', location.protocol === 'https:');
  if (location.protocol === 'https:') browser.querySelector<HTMLElement>('.status-security')!.title = 'HTTPS';
  const visits = new Map<number, Place>();
  const recent: Place[] = [];
  let current: Place;
  let position = 0;
  let last = 0;
  let openButton: HTMLElement | undefined;
  let panel = '';
  let favorites = readFavorites();

  const closePopup = () => {
    popup.hidden = true;
    openButton?.setAttribute('aria-expanded', 'false');
    openButton = undefined;
  };

  function saveFavorites(items: Place[]) {
    favorites = items;
    try { localStorage.setItem(bookmarkKey, JSON.stringify(items)); }
    catch { status.textContent = '收藏仅在本次访问有效'; }
    menu.replaceChildren(...items.map(link));
    if (panel === 'favorites') showPanel(panel);
  }

  function bookmark() {
    saveFavorites([current, ...favorites.filter(item => item.href !== current.href)]);
    status.textContent = '已添加到收藏夹';
  }

  function showPanel(name: string) {
    panel = name;
    if (paneBody.contains(search)) modal.append(search);
    pane.hidden = !name;
    searchButton.setAttribute('aria-pressed', String(name === 'search'));
    toolbar.querySelectorAll<HTMLButtonElement>('.browser-actions [data-ie-action]').forEach(button => {
      if (button.hasAttribute('aria-pressed')) button.setAttribute('aria-pressed', String(button.dataset.ieAction === name));
    });
    paneTools.replaceChildren();
    paneBody.replaceChildren();
    if (name === 'search') {
      paneTitle.textContent = '搜索';
      const input = search.querySelector('input')!;
      paneTools.append(action('新建', () => {
        input.value = '';
        input.dispatchEvent(new Event('input'));
        input.focus();
      }));
      paneBody.append(search);
      input.focus();
      input.select();
    } else if (name === 'history') {
      paneTitle.textContent = '历史记录';
      paneTools.append(action('清空列表', () => { recent.length = 0; showPanel('history'); }));
      paneBody.append(...recent.map(link));
    } else if (name === 'favorites') {
      paneTitle.textContent = '收藏夹';
      paneTools.append(action('添加…', bookmark));
      for (const item of favorites) {
        const row = document.createElement('div');
        row.className = 'entry';
        const remove = action('×', () => saveFavorites(favorites.filter(place => place !== item)));
        remove.title = '删除收藏 · ' + item.title;
        remove.setAttribute('aria-label', remove.title);
        row.append(link(item), remove);
        paneBody.append(row);
      }
      paneBody.append(...shortcuts.map(link));
    }
  }

  function dropdown(button: HTMLElement) {
    const type = button.dataset.ieDropdown!;
    const alreadyOpen = openButton === button;
    closePopup();
    if (alreadyOpen) return;
    popup.dataset.list = type;
    popup.replaceChildren();
    if (type === 'back' || type === 'forward') {
      const direction = type === 'back' ? -1 : 1;
      for (let i = position + direction; i >= 0 && i <= last && Math.abs(i - position) <= 10; i += direction) {
        const name = visits.get(i)?.title || (direction < 0 ? '上一页' : '下一页');
        popup.append(action(name, () => history.go(i - position)));
      }
    } else if (type === 'address') {
      for (const place of recent) popup.append(link({ ...place, title: new URL(place.href, location.origin).href }));
    } else if (type === 'links') {
      popup.append(...shortcuts.map(link), action('展开链接栏', toggleLinks));
    } else if (type === 'mail' || type === 'overflow') {
      const mail = document.createElement('a');
      mail.href = 'mailto:?subject=' + encodeURIComponent(current.title) + '&body=' + encodeURIComponent(location.href);
      mail.textContent = '发送链接…';
      popup.append(mail, action('复制网址', () => toolbar.querySelector<HTMLButtonElement>('[data-command="copy"]')!.click()));
      if (type === 'overflow') popup.append(action('打印…', () => window.print()), ...shortcuts.map(link));
    }
    if (!popup.childElementCount) return;
    openButton = button;
    button.setAttribute('aria-expanded', 'true');
    popup.hidden = false;
    const bounds = toolbar.getBoundingClientRect();
    const anchor = (type === 'address' ? address.parentElement! : button).getBoundingClientRect();
    popup.style.width = type === 'address' ? anchor.width + 'px' : '';
    popup.style.top = anchor.bottom - bounds.top + 'px';
    popup.style.left = Math.max(0, Math.min(anchor.left - bounds.left, bounds.width - popup.offsetWidth)) + 'px';
  }

  function toggleLinks() {
    const active = toolbar.toggleAttribute('data-links-open');
    toolbar.querySelector('[data-ie-action="links"]')!.setAttribute('aria-pressed', String(active));
  }

  function go() {
    const value = address.value.trim();
    const url = internalURL(value.startsWith(location.host + '/') ? location.protocol + '//' + value : value);
    if (url) {
      address.setCustomValidity('');
      void navigate(url.href);
    } else {
      address.setCustomValidity('此窗口只能打开博物馆的站内网址。');
      address.reportValidity();
    }
  }

  function dismiss() {
    closePopup();
    showPanel('');
    address.setCustomValidity('');
  }

  // Safari and IE share the same restricted, same-site address field.
  function syncSkin() {
    dismiss();
    address.readOnly = false;
    address.value = location.href;
    status.textContent = '完成';
  }
  syncSkin();
  new MutationObserver(syncSkin).observe(root, {attributes: true, attributeFilter: ['data-desktop-skin']});
  menu.replaceChildren(...favorites.map(link));

  address.addEventListener('keydown', event => {
    if (event.isComposing) return;
    if (event.key === 'Enter') go();
    if (event.key === 'Escape') {
      address.setCustomValidity('');
      address.value = location.href;
      address.select();
    }
  });
  address.addEventListener('input', () => address.setCustomValidity(''));

  document.addEventListener('pointerdown', event => {
    if (!openButton) return;
    const target = event.target as Node;
    if (!popup.contains(target) && !openButton.contains(target)) closePopup();
  });
  browser.addEventListener('keydown', event => {
    if (!enabled() || event.isComposing) return;
    if (event.key === 'Alt') root.toggleAttribute('data-keyboard', true);
    if (event.altKey && !event.ctrlKey && !event.metaKey) {
      const letter = event.key.toUpperCase();
      if (letter === 'D') {
        event.preventDefault();
        address.focus();
        address.select();
        return;
      }
      for (const summary of toolbar.querySelectorAll<HTMLElement>('summary')) {
        if (summary.offsetWidth && summary.querySelector('u')?.textContent === letter) {
          event.preventDefault();
          summary.focus();
          summary.click();
          return;
        }
      }
    }
    if (event.key === 'Escape') {
      root.removeAttribute('data-keyboard');
      if (openButton) { openButton.focus(); closePopup(); }
      else if (panel) showPanel('');
    }
  });
  // If the desktop launches its own search, return the shared input to the dialog.
  root.closest('[data-site-shell]')!.addEventListener('site-search:open', () => {
    if (panel === 'search') showPanel('');
  }, true);

  browser.addEventListener('click', event => {
    if (!enabled()) return;
    const el = (event.target as Element).closest<HTMLElement>('button,a');
    if (!el) return;
    if (el.dataset.ieDropdown) { dropdown(el); return; }
    closePopup();
    if (root.dataset.desktopSkin !== 'vista' && toolbar.contains(el) && el.matches('[data-site-search-trigger]')) {
      event.stopPropagation();
      showPanel(panel === 'search' ? '' : 'search');
      return;
    }
    const command = el.dataset.ieAction;
    switch (command) {
      case 'bar':
      case 'address':
      case 'status': {
        const target = command === 'status' ? browser : toolbar;
        const hidden = target.toggleAttribute('data-no-' + command);
        el.setAttribute('aria-pressed', String(!hidden));
        break;
      }
      case 'links': toggleLinks(); break;
      case 'open':
        toolbar.removeAttribute('data-no-address');
        toolbar.querySelector('[data-ie-action="address"]')!.setAttribute('aria-pressed', 'true');
        address.focus(); address.select(); break;
      case 'go': go(); break;
      case 'bookmark': bookmark(); break;
      case 'dismiss': showPanel(''); break;
      case 'favorites':
      case 'history': showPanel(panel === command && el.closest('.browser-actions,.ie7-tabs') ? '' : command); break;
      case 'about': browser.querySelector<HTMLDialogElement>('[data-ie-about]')!.showModal(); break;
      case 'stop':
        if (browser.hasAttribute('aria-busy')) void navigate(location.href, { history: 'replace' });
        window.stop();
        status.textContent = '已停止';
        break;
    }
  });

  browser.addEventListener('mouseover', event => {
    const a = (event.target as Element).closest('a');
    if (enabled() && a) status.textContent = a.href;
  });
  browser.addEventListener('mouseout', event => {
    if (enabled() && (event.target as Element).closest('a')) status.textContent = '完成';
  });
  document.addEventListener('astro:before-preparation', () => {
    if (enabled()) {
      browser.setAttribute('aria-busy', 'true');
      status.textContent = '正在打开网页…';
    }
  });
  return {
    pageChanged(index: number, lastIndex: number, title: string) {
      browser.removeAttribute('aria-busy');
      closePopup();
      address.setCustomValidity('');
      position = index;
      last = lastIndex;
      for (const key of visits.keys()) if (key > last) visits.delete(key);
      current = { title, href: location.pathname + location.search + location.hash };
      visits.set(position, current);
      if (normalizePathname(location.pathname) === '/') { dismiss(); return; }
      const existing = recent.findIndex(item => item.href === current.href);
      if (existing !== -1) recent.splice(existing, 1);
      recent.unshift(current);
      recent.length = Math.min(50, recent.length);
      toolbar.querySelector<HTMLButtonElement>('[data-ie-dropdown="back"]')!.disabled = position <= 0;
      toolbar.querySelector<HTMLButtonElement>('[data-ie-dropdown="forward"]')!.disabled = position >= last;
      if (browser.offsetWidth < 485) showPanel('');
      else if (panel === 'history') showPanel(panel);
    },
  };
}
