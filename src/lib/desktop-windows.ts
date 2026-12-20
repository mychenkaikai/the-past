import { isTransitionBeforeSwapEvent, navigate, swapFunctions } from 'astro:transitions/client';
import { normalizePathname } from './routes';
import { initReaderControls } from './reader-controls';
import { setupReaderCache } from './reader-cache';
import { setupIE6 } from './ie6';

import type { WindowManager } from './window-manager';

export function setupBrowser(root: HTMLElement, windows: WindowManager, closePopups: () => void) {
  setupReaderCache();
  const center = root.querySelector<HTMLElement>('[data-window="center"]')!;
  const browser = root.querySelector<HTMLElement>('[data-browser-window]')!;
  const browserTask = root.querySelector<HTMLButtonElement>('[data-browser-task]')!;
  const viewport = browser.querySelector<HTMLElement>('[data-browser-viewport]')!;
  const address = browser.querySelector<HTMLInputElement>('#browser-address')!;
  const progress = browser.querySelector<HTMLElement>('[data-progress]')!;
  const ie6 = setupIE6(root, browser, address, progress);
  const home = root.dataset.home!;
  const closeBrowser = () => navigate(home);
  const back = browser.querySelector<HTMLButtonElement>('[data-browser-back]')!;
  const forward = browser.querySelector<HTMLButtonElement>('[data-browser-forward]')!;
  const menus = browser.querySelectorAll<HTMLDetailsElement>('.browser-tools details');
  const closeMenus = (except?: Element | null) => {
    menus.forEach(menu => { if (menu !== except) menu.open = false; });
  };
  document.addEventListener('pointerdown', event => closeMenus((event.target as Element).closest('details')));
  menus.forEach(menu => menu.addEventListener('toggle', () => {
    if (menu.open) closeMenus(menu);
  }));
  browser.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeMenus();
  });
  address.addEventListener('click', () => address.select());
  back.addEventListener('click', () => history.back());
  forward.addEventListener('click', () => history.forward());

  let textSize = 18;
  let copiedTimer = 0;
  const updateProgress = () => {
    if (root.hasAttribute('data-ie6')) {
      progress.textContent = '完成';
      return;
    }
    const range = viewport.scrollHeight - viewport.clientHeight;
    const percent = range > 0 ? Math.round(100 * viewport.scrollTop / range) : 100;
    progress.textContent = viewport.scrollTop > 0 ? `已读 ${Math.min(100, percent)}%` : '完成';
  };
  viewport.addEventListener('scroll', updateProgress, { passive: true });
  browser.addEventListener('click', async event => {
    const control = (event.target as Element).closest<HTMLElement>('button, a');
    if (!control) return;
    closeMenus();
    const command = control.dataset.command;
    switch (command) {
      case 'close': closeBrowser(); break;
      case 'print': window.print(); break;
      case 'reload': location.reload(); break;
      case 'select': {
        const text = viewport.querySelector('.post-content') ?? viewport.querySelector('main');
        if (text) window.getSelection()?.selectAllChildren(text);
        break;
      }
      case 'copy':
        try {
          await navigator.clipboard.writeText(address.value);
          progress.textContent = '已复制网址';
        } catch {
          address.focus();
          address.select();
          progress.textContent = '已选中网址，请复制';
        }
        window.clearTimeout(copiedTimer);
        copiedTimer = window.setTimeout(updateProgress, 2500);
        break;
      case 'maximize': browser.querySelector<HTMLButtonElement>('[data-maximize]')!.click(); break;
      case 'crt': viewport.querySelector<HTMLInputElement>('#crt-toggle')?.click(); break;
      case 'larger':
      case 'smaller':
      case 'reset':
        textSize = command === 'reset' ? 18 : Math.min(26, Math.max(14, textSize + (command === 'larger' ? 2 : -2)));
        viewport.style.setProperty('--article-size', textSize + 'px');
        break;
    }
  });

  // Astro owns the URL and history. Only replace the page inside the browser.
  let index: number = history.state?.index ?? 0;
  let lastIndex = index;
  const positions = new Map<number, number>();
  const syncPage = (initial = false) => {
    const title = viewport.querySelector<HTMLElement>('[data-browser-page]')!.dataset.pageTitle;
    ie6.pageChanged(index, lastIndex, title || '桌面');
    if (title) center.removeAttribute('role');
    else center.setAttribute('role', 'main');
    const opening = browser.hidden;
    browser.classList.toggle('opening', opening && !!title && !initial);
    if (!title) {
      windows.hide('browser', true);
      windows.show('center', !initial);
      return;
    }
    browser.querySelectorAll('[data-browser-title],[data-tab-title]').forEach(el => el.textContent = title);
    browserTask.querySelector('[data-browser-task-title]')!.textContent = title;
    browserTask.title = title;
    browserTask.setAttribute('aria-label', '网页浏览器 · ' + title);
    address.value = location.href;
    browser.querySelector<HTMLAnchorElement>('[data-new-tab]')!.href = location.href;
    const path = normalizePathname(location.pathname);
    browser.querySelectorAll<HTMLElement>('[data-nav]').forEach(link => {
      const active = path.startsWith('/' + link.dataset.nav) ||
        (link.dataset.nav === 'archive' && path.startsWith('/posts/'));
      if (active) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
    back.disabled = index <= 0;
    forward.disabled = index >= lastIndex;
    windows.show('browser', false);
    initReaderControls(viewport);
    if (!initial) viewport.focus({ preventScroll: true });
    const top = positions.get(index);
    viewport.scrollTop = top ?? 0;
    if (top === undefined && location.hash) {
      const target = document.querySelector(':target');
      if (target && viewport.contains(target)) target.scrollIntoView({ block: 'start' });
    }
    updateProgress();
  };
  syncPage(true);

  let traversing = false;
  document.addEventListener('astro:before-swap', event => {
    if (!isTransitionBeforeSwapEvent(event)) return;
    const page = event.newDocument.querySelector<HTMLElement>('[data-browser-page]');
    if (!page) return;
    traversing = event.navigationType === 'traverse';
    event.swap = () => {
      positions.set(index, viewport.scrollTop);
      root.closest('[data-site-shell]')?.querySelector<HTMLDialogElement>('[data-search-modal-root]')?.close();
      closeMenus();
      closePopups();
      swapFunctions.deselectScripts(event.newDocument);
      swapFunctions.swapHeadElements(event.newDocument);
      const heading = event.newDocument.querySelector('.museum-title');
      if (heading) center.querySelector('.museum-title')!.replaceWith(heading);
      viewport.replaceChildren(page);
    };
  });
  document.addEventListener('astro:after-swap', () => {
    index = history.state?.index ?? 0;
    if (!traversing) {
      lastIndex = index;
      for (const old of positions.keys()) if (old >= index) positions.delete(old);
    }
    syncPage();
  });
  window.addEventListener('hashchange', () => address.value = location.href);
}
