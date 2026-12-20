import { navigate } from 'astro:transitions/client';
import { setupApps } from './apps/desktop-apps';
import { setupDisplay } from './display-options';
import { setupFolders } from './desktop-folders';
import { setupClock, setupHeadlines } from './desktop-clock';
import { setupBrowser } from './desktop-windows';
import { setupWindowManager } from './window-manager';
import { setupMenus } from './desktop-menus';
import { setupWin98 } from './win98';
import { setupMac } from './osx';
import { folderNames98, isSkin, labels, machines, readLocal, skinOf, writeLocal, type Place, type Skin } from './desktop-profiles';

export function setupDesktop(root: HTMLElement) {
  const center = root.querySelector<HTMLElement>('[data-window="center"]')!;
  const task = root.querySelector<HTMLButtonElement>('[data-task="center"]')!;
  const back = root.querySelector<HTMLButtonElement>('[data-back]')!;
  const forward = root.querySelector<HTMLButtonElement>('[data-forward]')!;
  const panels = new Map(Array.from(center.querySelectorAll<HTMLElement>('[data-view]'), panel => [panel.dataset.view!, panel]));
  const views: Place[] = ['welcome'];
  let position = 0;
  let mac: ReturnType<typeof setupMac> | undefined;
  const updateFolder = setupFolders(root);
  const windows = setupWindowManager(root, () => menus.dismiss(), () => void navigate(root.dataset.home!));

  function updateTitle() {
    const skin = skinOf(root);
    const view = views[position];
    const name = labels[skin][view];
    updateFolder(skin,view);
    center.querySelectorAll('[data-caption],[data-address]').forEach(el => el.textContent = name);
    task.querySelector('[data-taskbar-title]')!.textContent = name;
    let status = view === 'welcome' ? '怀旧数字博物馆' : name;
    if (skin === 'osx') {
      if (view === 'welcome') status = root.querySelectorAll('.reading-list li').length + ' 篇随笔';
      if (view === 'computer') status = '4 个项目，' + machines.osx.free + ' GB 可用';
    }
    root.querySelector('[data-status]')!.textContent = status;
    center.setAttribute('aria-label', name);
    task.setAttribute('aria-label', skin === 'osx' ? 'Finder · ' + name : name);
  }

  function showView(index: number) {
    if (!views[index]) return;
    position = index;
    const view = views[index];
    back.disabled = index === 0;
    forward.disabled = index === views.length - 1;
    panels.forEach((panel, key) => panel.hidden = key !== view);
    center.dataset.panel = view;
    center.querySelector('.window-interior')!.scrollTop = 0;
    updateTitle();
    menus.dismiss();
    windows.show('center');
  }
  function open(place: string) {
    if (!panels.has(place) && !(root.hasAttribute('data-ie6') && Object.hasOwn(folderNames98,place))) return;
    if (place !== views[position]) {
      views.splice(position + 1, views.length, place as Place);
      position++;
    }
    showView(position);
  }
  back.addEventListener('click', () => showView(position - 1));
  forward.addEventListener('click', () => showView(position + 1));

  // Load the property sheets only on demand. A late import must not steal focus.
  let properties: ReturnType<typeof import('./system-properties').setupProperties> | undefined;
  let pending: symbol | undefined;
  async function system(page: string) {
    menus.dismiss();
    const frame = root.querySelector<HTMLElement>('[data-window="system"]')!;
    const skin = skinOf(root);
    const requested = Symbol(page);
    pending = requested;
    windows.show('system');
    if (!properties) {
      frame.querySelector('[data-system-body]')!.textContent = '正在打开…';
      try {
        const mod = await import('./system-properties');
        properties ??= mod.setupProperties(root, windows, open);
      } catch {
        frame.querySelector('[data-system-body]')!.textContent = '系统属性未能载入。请重新打开窗口。';
        return;
      }
      if (root.querySelector<HTMLButtonElement>('[data-system-task]')!.hidden) return;
    }
    if (skin === skinOf(root) && pending === requested) properties.open(page);
  }
  const historyMenu = center.querySelector<HTMLButtonElement>('[data-panel-history]')!;
  center.querySelectorAll('.xp-location [data-open-history],[data-xp-history]').forEach(button =>
    button.addEventListener('click', () => historyMenu.click()));
  const menus = setupMenus(root, windows, open, system, () => views.map((id, i) => ({
    name: labels[skinOf(root)][id], run: () => showView(i), checked: position === i
  })));
  setupBrowser(root, windows, menus.dismiss);
  const previewApp = setupApps(root, windows, menus.dismiss);
  setupWin98(root,windows,open,system,menus.dismiss);
  setupClock(root);
  setupHeadlines(root);
  setupDisplay(root);
  root.addEventListener('click', event => {
    const el = (event.target as Element).closest<HTMLElement>('[data-open],[data-system],[data-show-desktop]');
    if (!el) return;
    if (el.dataset.open) open(el.dataset.open);
    else if (el.dataset.system) void system(el.dataset.system);
    else { menus.dismiss(); windows.showDesktop(); }
  });

  function reconcileHistory(skin: Skin) {
    // A theme can change while a folder is open, including in another tab.
    // Translate the full trail so Back and Forward have a valid destination.
    const next: Place[] = [];
    let current = 0;
    views.forEach((view, index) => {
      if (!panels.has(view) && skin !== 'win98' && skin !== 'win2000') return;
      if (skin === 'osx') {
        if (view === 'drive') view = 'computer';
        if (view === 'control' || view === 'printers') view = 'appearance';
      }
      if (next.at(-1) !== view) next.push(view);
      if (index <= position) current = next.length - 1;
    });
    views.splice(0,views.length,...next);
    position = current;
    center.dataset.panel = views[position];
    panels.forEach((panel,key) => panel.hidden = key !== views[position]);
    back.disabled = position === 0;
    forward.disabled = position === views.length - 1;
  }

  function applySkin(value: unknown, save = true) {
    const skin = isSkin(value) ? value : 'vista';
    if (skin !== root.dataset.desktopSkin) reconcileHistory(skin);
    const names = labels[skin];
    const pc = machines[skin];
    const brand = skin === 'osx' ? pc.os + ' ' + pc.edition : pc.os;
    if (root.dataset.desktopSkin !== skin) root.dataset.desktopSkin = skin;
    root.toggleAttribute('data-ie6', skin === 'win98' || skin === 'win2000');
    root.querySelectorAll<HTMLElement>('[data-place]').forEach(el => {
      el.textContent = names[el.dataset.place as Place];
    });
    root.querySelectorAll<HTMLElement>('.desktop-shortcut[data-open]:not([data-win98-only]), .quick-launch [data-open]').forEach(el => {
      const label = el.dataset.open === 'dial' ? '连接到 Internet' : names[el.dataset.open as Place];
      el.title = '打开' + label;
      el.setAttribute('aria-label', label);
    });
    root.querySelectorAll<HTMLElement>('[data-skin-brand],[data-signature-brand]').forEach(el => el.textContent = brand);
    root.querySelectorAll('[data-skin-choice]').forEach(el =>
      el.setAttribute('aria-pressed', String(el.getAttribute('data-skin-choice') === skin)));
    root.querySelector<HTMLElement>('[data-vista-options]')!.hidden = skin !== 'vista';
    root.querySelector('[data-optical]')!.textContent = skin === 'vista' || skin === 'xp' ? 'DVD 驱动器' : 'CD 驱动器';
    root.querySelector('[data-free]')!.textContent = pc.free + ' GB 可用，共 ' + pc.disk + ' GB';
    root.style.setProperty('--used', (100 - pc.free / pc.disk * 100) + '%');
    root.querySelectorAll('[data-machine-label],[data-summary-name]').forEach(el => el.textContent = readLocal('museum-name-' + skin) || pc.name);
    root.querySelectorAll('[data-group-label]').forEach(el => el.textContent = readLocal('museum-group-' + skin) || 'WORKGROUP');
    root.classList.toggle('motion-off', readLocal('museum-motion-' + skin) === 'off');
    updateTitle();
    if (skin === 'osx') mac ??= setupMac(root);
    const saved = !save || writeLocal('museum-desktop-skin', skin);
    if (save && saved) {
      const url = new URL(location.href);
      if (isSkin(url.searchParams.get('skin'))) {
        // A deliberate choice ends the shared preview, including on reload.
        url.searchParams.delete('skin');
        url.searchParams.delete('view');
        if (url.searchParams.get('app') === 'time-machine') url.searchParams.delete('year');
        url.searchParams.delete('app');
        history.replaceState(history.state, '', url);
        const address = root.querySelector<HTMLInputElement>('#browser-address')!;
        address.value = url.href;
        root.querySelector<HTMLAnchorElement>('[data-new-tab]')!.href = url.href;
      }
    }
    root.querySelector('[data-skin-status]')!.textContent = '当前主题：' + brand +
      (save ? saved ? ' · 已保存' : ' · 仅本次有效' : '');
  }
  root.querySelectorAll<HTMLElement>('[data-skin-choice]').forEach(button =>
    button.addEventListener('click', () => applySkin(button.dataset.skinChoice)));
  applySkin(root.dataset.desktopSkin, false);
  window.addEventListener('storage', event => {
    if (event.key === 'museum-desktop-skin') { menus.dismiss(); applySkin(event.newValue, false); }
  });
  setupAppearance(root);

  // Direct links preview a desktop state without changing the saved theme or an article.
  if (windows.active() === 'center') {
    const params = new URLSearchParams(location.search);
    const view = isSkin(params.get('skin')) ? params.get('view') : null;
    if (mac && params.get('app') === 'time-machine') {
      void mac.timeMachine(params.get('year'));
      return;
    }
    if (previewApp(params.get('app'))) return;
    if (view === 'computer') open('computer');
    else if (view === 'desktop' || view === 'start' || view === 'system') {
      windows.close('center');
      if (view === 'system') void system('general');
      if (view === 'start') {
        // Finder updates its application menu when the front window changes.
        queueMicrotask(() => root.querySelector<HTMLElement>(skinOf(root) === 'osx'
          ? '.mac-menubar summary' : '[data-start-toggle]')!.click());
      }
    } else if (root.hasAttribute('data-ie6') && !root.querySelector<HTMLInputElement>('[data-startup98]')!.checked) {
      windows.close('center');
    }
  }
}

function setupAppearance(root: HTMLElement) {
  const gadgets = root.querySelector<HTMLElement>('[data-gadgets]')!;
  const transparent = root.querySelector<HTMLInputElement>('[data-transparency]')!;
  const paper = root.querySelector<HTMLElement>('[data-wallpaper]')!;
  const colors = root.querySelectorAll<HTMLElement>('[data-color]');
  function render() {
    colors.forEach(button => {
      const selected = root.dataset.color === button.dataset.color;
      button.classList.toggle('selected', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
    root.classList.toggle('opaque', !transparent.checked);
    paper.setAttribute('aria-pressed', String(root.classList.contains('alternate-wallpaper')));
    root.querySelector('.personalize-links [data-toggle-gadgets]')!.textContent = gadgets.hidden ? '显示边栏' : '隐藏边栏';
  }
  function save() {
    render();
    writeLocal('museum-vista', JSON.stringify({ color:root.dataset.color, glass:transparent.checked,
      alternate:root.classList.contains('alternate-wallpaper'), hideSidebar:gadgets.hidden }));
  }
  try {
    const state = JSON.parse(readLocal('museum-vista') || '{}');
    root.dataset.color = [...colors].some(btn => btn.dataset.color === state.color) ? state.color : 'blue';
    transparent.checked = state.glass !== false;
    root.classList.toggle('alternate-wallpaper', state.alternate === true);
    gadgets.hidden = state.hideSidebar === true;
  } catch { root.dataset.color = 'blue'; }
  render();
  colors.forEach(button => button.addEventListener('click', () => { root.dataset.color = button.dataset.color; save(); }));
  transparent.addEventListener('change', save);
  paper.addEventListener('click', () => { root.classList.toggle('alternate-wallpaper'); save(); });
  root.querySelectorAll('[data-toggle-gadgets]').forEach(button =>
    button.addEventListener('click', () => { gadgets.hidden = !gadgets.hidden; save(); }));
}
