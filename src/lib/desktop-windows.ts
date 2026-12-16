import { isTransitionBeforeSwapEvent, navigate, swapFunctions } from 'astro:transitions/client';
import { normalizePathname } from './routes';
import { initReaderControls } from './reader-controls';
import { setupReaderCache } from './reader-cache';
import { setupIE6 } from './ie6';

type WindowName = 'center' | 'browser';

export function setupWindows(root: HTMLElement, closeStart: () => void) {
  setupReaderCache();
  const center = root.querySelector<HTMLElement>('[data-window="center"]')!;
  const browser = root.querySelector<HTMLElement>('[data-browser-window]')!;
  const centerTask = root.querySelector<HTMLButtonElement>('[data-taskbar-window]')!;
  const browserTask = root.querySelector<HTMLButtonElement>('[data-browser-task]')!;
  const viewport = browser.querySelector<HTMLElement>('[data-browser-viewport]')!;
  const address = browser.querySelector<HTMLInputElement>('#browser-address')!;
  const progress = browser.querySelector<HTMLElement>('[data-progress]')!;
  const ie6 = setupIE6(root, browser, address, progress);
  const home = root.dataset.home!;
  const tasks = { center: centerTask, browser: browserTask };
  const windows = { center, browser };

  const activate = (name?: WindowName) => {
    root.dataset.activeWindow = name ?? '';
    for (const [key, button] of Object.entries(tasks)) {
      button.classList.toggle('active', key === name);
      button.setAttribute('aria-pressed', String(key === name));
    }
  };

  const show = (name: WindowName, focus = true) => {
    const win = windows[name];
    win.hidden = false;
    activate(name);
    if (focus) win.focus({ preventScroll: true });
  };

  const minimize = (name: WindowName) => {
    windows[name].hidden = true;
    const other = name === 'browser' ? 'center' : 'browser';
    activate(windows[other].hidden ? undefined : other);
    tasks[name].focus({ preventScroll: true });
  };

  const closeBrowser = () => navigate(home);
  for (const name of ['center', 'browser'] as const) {
    const win = windows[name];
    const task = tasks[name];
    const maximize = win.querySelector<HTMLButtonElement>('[data-maximize]')!;
    const bar = win.querySelector<HTMLElement>('[data-drag-handle]')!;
    const toggleSize = () => {
      const full = win.classList.toggle('maximized');
      maximize.title = full ? '还原' : '最大化';
      maximize.setAttribute('aria-label', maximize.title);
    };
    task.addEventListener('click', () => {
      closeStart();
      if (root.dataset.desktopSkin === 'osx') {
        if (name === 'center' && center.dataset.panel !== 'welcome' && !center.hidden) {
          root.querySelector<HTMLButtonElement>('.desktop-shortcut[data-open="welcome"]')!.click();
        } else show(name);
        return;
      }
      if (!win.hidden && root.dataset.activeWindow === name) minimize(name);
      else show(name);
    });
    win.addEventListener('pointerdown', () => activate(name), true);
    win.addEventListener('focusin', () => activate(name));
    win.querySelector('[data-minimize]')!.addEventListener('click', () => minimize(name));
    win.querySelector('[data-close]')!.addEventListener('click', () => {
      if (name === 'browser') closeBrowser();
      else minimize(name);
    });
    maximize.addEventListener('click', toggleSize);
    bar.addEventListener('dblclick', event => {
      if (!(event.target as Element).closest('button')) toggleSize();
    });
    dragWindow(root, win, bar);
  }
  resizeWindow(root, browser);
  resizeWindow(root, center);
  new MutationObserver(() => {
    resetPosition(center);
    resetPosition(browser);
  }).observe(root, { attributes: true, attributeFilter: ['data-desktop-skin'] });

  const back = browser.querySelector<HTMLButtonElement>('[data-browser-back]')!;
  const forward = browser.querySelector<HTMLButtonElement>('[data-browser-forward]')!;
  const menus = browser.querySelectorAll<HTMLDetailsElement>('.browser-menubar details');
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
    browser.hidden = browserTask.hidden = !title;
    browser.classList.toggle('opening', opening && !!title && !initial);
    if (!title) {
      browser.classList.remove('maximized');
      resetPosition(browser);
      const maximize = browser.querySelector<HTMLButtonElement>('[data-maximize]')!;
      maximize.title = '最大化';
      maximize.setAttribute('aria-label', maximize.title);
      show('center', !initial);
      return;
    }
    browser.querySelector('[data-browser-title]')!.textContent = title;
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
    show('browser', false);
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
      closeStart();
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

  return {
    showCenter: () => show('center'),
    showDesktop: () => {
      center.hidden = browser.hidden = true;
      activate();
      centerTask.focus({ preventScroll: true });
    },
  };
}

function resetPosition(win: HTMLElement) {
  win.style.removeProperty('left');
  win.style.removeProperty('top');
  win.style.removeProperty('--desktop-window-top');
  win.style.removeProperty('--browser-width');
  win.style.removeProperty('--browser-height');
  win.style.removeProperty('--finder-width');
  win.style.removeProperty('--finder-height');
}

function resizeWindow(root: HTMLElement, win: HTMLElement) {
  const finder = win.dataset.window === 'center';
  const size = finder ? '--finder-' : '--browser-';
  const grip = win.querySelector<HTMLElement>('.resize-grip')!;
  let start: { x: number; y: number; rect: DOMRect } | undefined;
  grip.addEventListener('pointerdown', event => {
    if (finder && root.dataset.desktopSkin !== 'osx') return;
    if (event.button !== 0 || win.classList.contains('maximized') || window.innerWidth <= 760) return;
    const rect = win.getBoundingClientRect();
    win.style.left = rect.left + 'px';
    if (finder) win.style.top = rect.top + 'px';
    start = { x: event.clientX, y: event.clientY, rect };
    grip.setPointerCapture(event.pointerId);
    event.preventDefault();
  });
  grip.addEventListener('pointermove', event => {
    if (!start || !grip.hasPointerCapture(event.pointerId)) return;
    const { x, y, rect } = start;
    const bottom = root.querySelector('.vista-taskbar')!.getBoundingClientRect().top;
    const width = Math.min(root.clientWidth - rect.left, Math.max(520, rect.width + event.clientX - x));
    const height = Math.min(bottom - rect.top, Math.max(340, rect.height + event.clientY - y));
    win.style.setProperty(size + 'width', width + 'px');
    win.style.setProperty(size + 'height', height + 'px');
  });
  grip.addEventListener('lostpointercapture', () => start = undefined);
}

function dragWindow(root: HTMLElement, win: HTMLElement, handle: HTMLElement) {
  let grab: { x: number; y: number } | undefined;
  handle.addEventListener('pointerdown', event => {
    if (event.button !== 0 || (event.target as Element).closest('button') ||
        win.classList.contains('maximized') || window.innerWidth <= 700) return;
    const rect = win.getBoundingClientRect();
    grab = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    handle.setPointerCapture(event.pointerId);
    event.preventDefault();
  });
  handle.addEventListener('pointermove', event => {
    if (!grab || !handle.hasPointerCapture(event.pointerId)) return;
    const mac = root.dataset.desktopSkin === 'osx';
    const bottom = mac ? root.querySelector('.vista-taskbar')!.getBoundingClientRect().top : root.clientHeight - 36;
    const maxTop = bottom - win.offsetHeight;
    win.style.left = Math.max(0, Math.min(root.clientWidth - win.offsetWidth, event.clientX - grab.x)) + 'px';
    win.style.top = Math.max(mac ? root.querySelector<HTMLElement>('.mac-menubar')!.offsetHeight : 0, Math.min(maxTop, event.clientY - grab.y)) + 'px';
    if (!mac && win.hasAttribute('data-aero-window')) win.style.setProperty('--desktop-window-top', win.style.top);
  });
  handle.addEventListener('lostpointercapture', () => grab = undefined);
  window.addEventListener('resize', () => resetPosition(win));
}
