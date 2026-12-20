export function setupMac(root: HTMLElement) {
  const finder = root.querySelector<HTMLElement>('[data-window="center"]')!;
  const safari = root.querySelector<HTMLElement>('[data-window="browser"]')!;
  const properties = root.querySelector<HTMLElement>('[data-window="system"]')!;
  const menu = root.querySelector<HTMLElement>('.mac-menubar')!;
  const app = menu.querySelector<HTMLElement>('[data-mac-app]')!;
  const menus = [...menu.querySelectorAll('details')];
  const active = () => root.dataset.activeWindow === 'system' ? properties
    : root.dataset.activeWindow === 'browser' ? safari : finder;
  const close = (keep?: HTMLDetailsElement) => {
    for (const item of menus) if (item !== keep) item.open = false;
  };

  function target(button: HTMLElement) {
    const action = button.dataset.windowAction!;
    const prefix = active() === safari && ['back', 'forward'].includes(action) ? 'browser-' : '';
    return active().querySelector<HTMLButtonElement>(`[data-${prefix}${action}]`);
  }

  const dashboard = root.querySelector<HTMLButtonElement>('[data-dashboard-toggle]')!;
  const updateMenu = () => {
    close();
    if (root.dataset.desktopSkin !== 'osx') { toggleDashboard(false); return; }
    const systemMenu = menu.querySelector<HTMLButtonElement>('[data-mac-window="system"]')!;
    systemMenu.hidden = root.querySelector<HTMLButtonElement>('[data-system-task]')!.hidden;
    systemMenu.textContent = properties.querySelector('[data-system-title]')!.textContent;
    const preferences = active() === finder && !finder.hidden && finder.dataset.panel === 'appearance';
    app.textContent = active() === safari ? 'Safari' : preferences ? '系统偏好设置' : 'Finder';
    menu.querySelector('[data-mac-go]')!.textContent = active() === safari ? '历史记录' : '前往';
    menu.querySelector<HTMLButtonElement>('[data-mac-window="browser"]')!.hidden =
      root.querySelector<HTMLButtonElement>('[data-browser-task]')!.hidden;
  };
  const menuState = new MutationObserver(updateMenu);
  menuState.observe(root, { attributes: true, attributeFilter: ['data-active-window','data-desktop-skin'] });
  menuState.observe(finder, { attributes: true, attributeFilter: ['data-panel'] });
  menuState.observe(properties.querySelector('[data-system-title]')!, { childList:true });
  updateMenu();

  for (const item of menus) {
    item.addEventListener('toggle', () => {
      if (!item.open) return;
      close(item);
      item.querySelectorAll<HTMLButtonElement>('[data-window-action]').forEach(button => {
        const control = target(button);
        button.disabled = active().hidden || !control || !control.offsetWidth || control.disabled;
      });
    });
    item.addEventListener('mouseenter', () => {
      if (menus.some(other => other.open)) {
        close(item);
        item.open = true;
      }
    });
  }
  document.addEventListener('pointerdown', event => {
    if (root.dataset.desktopSkin === 'osx' && !menu.contains(event.target as Node)) close();
  });
  menu.addEventListener('click', event => {
    const el = (event.target as Element).closest<HTMLElement>('a,button');
    if (!el) return;
    close();
    if (el.hasAttribute('data-mac-copy')) {
      const text = active().querySelector('[data-caption],[data-system-title]')?.textContent;
      if (text) navigator.clipboard?.writeText(text).catch(() => {});
    }
    if (el.dataset.windowAction) target(el)?.click();
    if (el.dataset.safariAction) safari.querySelector<HTMLButtonElement>(`[data-command="${el.dataset.safariAction}"]`)?.click();
    const name = el.dataset.macWindow;
    if (name && root.dataset.activeWindow !== name) {
      root.querySelector<HTMLButtonElement>(`[data-task="${name}"]`)?.click();
    }
  });
  for (const win of [finder, safari]) {
    const toggle = win.querySelector<HTMLButtonElement>('[data-toolbar]')!;
    toggle.addEventListener('click', () => {
      toggle.setAttribute('aria-expanded', String(!win.toggleAttribute('data-toolbar-hidden')));
    });
  }
  const gadgets = root.querySelector<HTMLElement>('[data-gadgets]')!;
  function toggleDashboard(show: boolean) {
    root.toggleAttribute('data-dashboard',show);
    dashboard.setAttribute('aria-expanded',String(show));
  }
  dashboard.addEventListener('click',() => toggleDashboard(!root.hasAttribute('data-dashboard')));
  root.addEventListener('click',event => {
    if (!root.hasAttribute('data-dashboard')) return;
    const target = event.target as Element;
    // Links must receive their click before the overlay can disappear.
    if (!dashboard.contains(target) && (target === gadgets || !gadgets.contains(target) || target.closest('a'))) {
      toggleDashboard(false);
    }
  });
  document.addEventListener('keydown',event => {
    if (event.key !== 'Escape' || root.dataset.desktopSkin !== 'osx' || document.querySelector('dialog[open]')) return;
    const current = menus.find(item => item.open);
    if (root.hasAttribute('data-dashboard')) {
      toggleDashboard(false);
      dashboard.focus({preventScroll:true});
    } else if (current) {
      close();
      current.querySelector('summary')?.focus({preventScroll:true});
    } else return;
    event.preventDefault();
    event.stopPropagation();
  },true);
  setupFolderPreview(finder);
  setupCoverFlow(finder);

  // Keep the star field, timeline and their styles off the desktop's initial load.
  let timeline: ReturnType<typeof import('./time-machine').setupTimeMachine> | undefined;
  const links = root.querySelectorAll<HTMLAnchorElement>('[data-open-time-machine]');
  async function timeMachine(year?: string | null) {
    try {
      const { setupTimeMachine } = await import('./time-machine');
      if (root.dataset.desktopSkin !== 'osx') return;
      timeline ??= setupTimeMachine(root);
      timeline(year);
    } catch (error) {
      console.error('Time Machine failed to load', error);
      if (root.dataset.desktopSkin === 'osx') location.assign(links[0].href);
    }
  }
  links.forEach(link => link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    void timeMachine();
  }));
  return { timeMachine };
}

function setupFolderPreview(finder: HTMLElement) {
  const contents = finder.querySelector<HTMLElement>('.volume-contents')!;
  const label = contents.querySelector('.volume-preview strong')!;
  const icon = contents.querySelector<HTMLElement>('.volume-preview i')!;
  const select = (item: HTMLElement | null) => {
    contents.querySelector('[data-selected]')?.removeAttribute('data-selected');
    if (!item) return;
    const glyph = item.querySelector<HTMLElement>('[data-leopard]')!;
    icon.dataset.leopard = glyph.dataset.leopard;
    label.textContent = item.textContent!.trim();
    item.setAttribute('data-selected','');
  };
  const sync = () => {
    contents.scrollTop = 0;
    select(contents.querySelector('[data-mac-folder]:not([hidden]) :is(a,button)'));
  };
  const highlight = (event: Event) => {
    const item = (event.target as Element).closest<HTMLElement>('a,button');
    if (item && !item.hasAttribute('data-selected')) select(item);
  };
  contents.addEventListener('focusin',highlight);
  contents.addEventListener('pointerover',highlight);
  new MutationObserver(sync).observe(finder,{attributes:true,attributeFilter:['data-panel']});
  sync();
}

function setupCoverFlow(finder: HTMLElement) {
  const stage = finder.querySelector<HTMLElement>('.cover-stage');
  if (!stage) return;
  const covers = [...stage.querySelectorAll('a')];
  const rows = [...finder.querySelectorAll<HTMLAnchorElement>('.reading-rows li > a')];
  const track = finder.querySelector<HTMLInputElement>('.cover-controls input')!;
  const label = finder.querySelector<HTMLElement>('.cover-label')!;
  const modes = finder.querySelectorAll<HTMLButtonElement>('[data-finder-mode]');
  const total = covers.length;
  const previous = { folder:'icons', reading:'flow' };
  const viewKey = () => finder.hasAttribute('data-file-manager') ? 'folder' : 'reading';
  const restoreMode = () => {
    finder.dataset.finderView = previous[viewKey()];
    modes.forEach(button => button.setAttribute('aria-pressed',String(button.dataset.finderMode === finder.dataset.finderView)));
  };
  new MutationObserver(restoreMode).observe(finder,{attributes:true,attributeFilter:['data-panel']});
  restoreMode();
  let selected = 0;
  function select(index: number, scroll = true) {
    selected = (index + total) % total;
    const row = rows[selected];
    track.valueAsNumber = selected;
    const title = row.querySelector('span')!.textContent!;
    label.querySelector('strong')!.textContent = title;
    label.querySelector('span')!.textContent = row.querySelector('small')!.textContent;
    track.setAttribute('aria-valuetext', title);
    covers.forEach((cover, i) => {
      let offset = i - selected;
      if (offset > total / 2) offset -= total;
      if (offset < -total / 2) offset += total;
      const distance = Math.abs(offset);
      cover.tabIndex = offset === 0 ? 0 : -1;
      cover.style.setProperty('--side', String(Math.sign(offset)));
      cover.style.setProperty('--distance', String(distance));
      cover.toggleAttribute('data-front', !offset);
      cover.toggleAttribute('data-far', distance > 3);
      rows[i].toggleAttribute('data-selected', !offset);
    });
    if (scroll) row.scrollIntoView({block:'nearest'});
  }
  select(0, false);
  modes.forEach(button => button.addEventListener('click', () => {
    previous[viewKey()] = button.dataset.finderMode!;
    restoreMode();
    if (finder.dataset.panel === 'welcome') select(selected);
  }));
  finder.querySelector('[data-open-selection]')!.addEventListener('click', () => rows[selected].click());
  track.addEventListener('input', () => select(track.valueAsNumber));
  finder.querySelectorAll('.cover-controls button').forEach((b, i) =>
    b.addEventListener('click', () => select(selected + (i ? 1 : -1))));
  covers.forEach((cover, i) => {
    cover.addEventListener('click', event => {
      if (i === selected) return;
      event.preventDefault();
      select(i);
    });
    rows[i].addEventListener('focus', () => {
      if (finder.closest('[data-desktop-skin="osx"]')) select(i, false);
    });
  });
  finder.addEventListener('keydown', event => {
    if (!stage.offsetWidth || event.target === track || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    select(selected + (event.key === 'ArrowRight' ? 1 : -1));
    covers[selected].focus({preventScroll: true});
  });

  let start = 0;
  stage.addEventListener('touchstart', event => {
    start = event.touches[0].clientX;
  }, { passive: true });
  stage.addEventListener('touchend', event => {
    const dx = event.changedTouches[0].clientX - start;
    if (Math.abs(dx) < 35) return;
    if (event.cancelable) event.preventDefault();
    select(selected + (dx > 0 ? -1 : 1));
  }, { passive: false });
}
