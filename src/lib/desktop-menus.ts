import { readLocal, skinOf, writeLocal } from './desktop-profiles';
import type { WindowId, WindowManager } from './window-manager';

interface Entry { name: string; run: () => void; checked?: boolean; divider?: boolean }

export function setupMenus(root: HTMLElement, windows: WindowManager, open: (place: string) => void,
  system: (page: string) => void, historyItems: () => Entry[]) {
  const start = root.querySelector<HTMLElement>('[data-start-menu]')!;
  const toggle = root.querySelector<HTMLButtonElement>('[data-start-toggle]')!;
  const all = start.querySelector<HTMLButtonElement>('[data-all-programs]')!;
  const recent = setupRecent(start,root);
  const search = start.querySelector<HTMLInputElement>('[data-start-search]')!;
  const popup = root.querySelector<HTMLElement>('[data-context-menu]')!;
  const tray = root.querySelector<HTMLElement>('[data-tray-popup]')!;
  const shortcuts = root.querySelector<HTMLElement>('.desktop-shortcuts')!;
  const history = root.querySelector<HTMLButtonElement>('.navigation-bar [data-panel-history]')!;
  const explorer = root.querySelector<HTMLElement>('.explorer-menu')!;
  const menus = explorer.querySelectorAll('details');
  const closeExplorerMenus = (keep?: Element|null) => {
    for (const menu of menus) if (menu !== keep) menu.open = false;
  };
  const power = root.querySelector<HTMLDialogElement>('[data-shutdown]')!;
  const off = root.querySelector<HTMLElement>('.desk-off')!;
  let trigger: HTMLElement | undefined;
  let commands: Entry[] = [];
  function dismiss() {
    recent.close();
    start.hidden = popup.hidden = tray.hidden = true;
    closeExplorerMenus();
    toggle.setAttribute('aria-expanded', 'false');
    root.querySelectorAll('[data-tray]').forEach(b => b.setAttribute('aria-expanded','false'));
    trigger?.removeAttribute('data-context-active');
    trigger = undefined;
  }

  function filter() {
    let hits = 0;
    recent.close();
    start.querySelector('.start-program-list')!.scrollTop = 0;
    const query = search.value.trim().toLowerCase();
    start.toggleAttribute('data-filter', !!query);
    const matches = new Set<string>();
    start.querySelectorAll<HTMLElement>('[data-program]').forEach(el => {
      const hiddenForSkin = el.classList.contains(skinOf(root) === 'xp' ? 'vista-only' : 'xp-only');
      el.hidden = hiddenForSkin || !(el.dataset.program + el.textContent + (el.dataset.launch==='player' ? ' 播放器' : el.dataset.launch==='media-center' ? ' 媒体中心' : '')).toLowerCase().includes(query);
      const key = el.dataset.launch || el.dataset.open || el.dataset.system || el.dataset.program!;
      if (query && matches.has(key)) el.hidden = true;
      if (!el.hidden) { hits++; matches.add(key); }
    });
    start.querySelector<HTMLElement>('[data-start-empty]')!.hidden = hits !== 0;
  }
  function programs(expand: boolean) {
    search.value = '';
    filter();
    all.textContent = expand ? '返回' : root.hasAttribute('data-ie6') ? '程序' : '所有程序';
    start.toggleAttribute('data-expanded', expand);
    all.setAttribute('aria-expanded', String(expand));
  }
  toggle.addEventListener('click', () => {
    const opening = start.hidden;
    dismiss();
    if (!opening) return;
    programs(false);
    trigger = toggle;
    start.hidden = false;
    toggle.setAttribute('aria-expanded', 'true');
    if (root.hasAttribute('data-ie6')) start.querySelector<HTMLButtonElement>('.root98 > button')!.focus({preventScroll:true});
    else if (search.offsetWidth) search.focus();
    else start.querySelector<HTMLElement>('[data-program]')!.focus({preventScroll:true});
  });
  all.addEventListener('click', () => programs(!start.hasAttribute('data-expanded')));
  search.addEventListener('input', filter);
  search.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.isComposing) start.querySelector<HTMLElement>('[data-program]:not([hidden])')?.click();
  });
  start.addEventListener('click', event => {
    const target = event.target as Element;
    if (!target.closest('[data-recent-toggle],[data-recent-menu]')) recent.close();
    if (target.closest('[data-session-choices]')) {
      const rect = target.closest('[data-session-choices]')!.getBoundingClientRect();
      menu([
        {name:'锁定', run:() => suspend('登录 时光访客')},
        {name:'显示桌面',run:windows.showDesktop},
        {name:'关闭计算机…',run:() => power.showModal(),divider:true}
      ],toggle,rect.right,rect.bottom);
      return;
    }
    const exit = target.closest<HTMLElement>('[data-exit98]');
    if (exit) {
      dismiss();
      if (exit.dataset.exit98==='logout') suspend('登录 时光访客');
      else root.querySelector<HTMLDialogElement>('[data-exit-dialog98]')!.showModal();
    }
    if ((event.target as Element).closest('[data-power]')) { dismiss(); power.showModal(); }
    if ((event.target as Element).closest('a,[data-site-search-trigger],[data-toggle-gadgets]')) dismiss();
  });
  power.addEventListener('close', () => {
    if (power.returnValue !== 'off') return;
    power.returnValue = '';
    suspend('启动桌面');
  });
  const shutdown = root.querySelector<HTMLDialogElement>('[data-exit-dialog98]')!;
  shutdown.addEventListener('close', () => {
    const result = shutdown.returnValue;
    shutdown.returnValue = '';
    if (result === 'help') open('help');
    if (result !== 'ok') return;
    const action = shutdown.querySelector<HTMLInputElement>(':checked')?.value;
    if (action === 'restart') location.reload();
    else suspend(action === 'sleep' ? '唤醒桌面' : '启动桌面');
  });
  function suspend(label:string) {
    off.querySelector('button')!.textContent = label;
    off.hidden = false;
    for (const sibling of root.children) if (sibling !== off) (sibling as HTMLElement).inert = true;
    off.querySelector('button')!.focus();
  }
  off.querySelector('button')!.addEventListener('click', () => {
    for (const sibling of root.children) (sibling as HTMLElement).inert = false;
    off.hidden = true;
    toggle.focus();
  });

  function menu(items: Entry[], origin: HTMLElement, x: number, y: number, keyboard = false) {
    dismiss();
    commands = items;
    trigger = origin;
    origin.setAttribute('data-context-active','');
    popup.replaceChildren(...items.map((item, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('role', item.checked === undefined ? 'menuitem' : 'menuitemcheckbox');
      if (item.checked !== undefined) button.setAttribute('aria-checked', String(item.checked));
      if (item.divider) button.className = 'menu-divider';
      button.dataset.index = String(i);
      button.textContent = item.name;
      return button;
    }));
    popup.hidden = false;
    const top = root.querySelector<HTMLElement>('.mac-menubar')!.offsetHeight;
    const bottom = root.querySelector('.vista-taskbar')!.getBoundingClientRect().top;
    popup.style.left = Math.max(1,Math.min(root.clientWidth - popup.offsetWidth - 2, x)) + 'px';
    popup.style.top = Math.max(top,Math.min(y, bottom - popup.offsetHeight - 2)) + 'px';
    if (keyboard) popup.querySelector('button')!.focus({preventScroll:true});
    else popup.focus({preventScroll:true});
  }
  popup.addEventListener('click', event => {
    const button = (event.target as Element).closest('button');
    if (!button) return;
    const item = commands[Number(button.dataset.index)];
    dismiss();
    item.run();
  });
  root.querySelector('[data-window=center]')!.addEventListener('click', event => {
    const button = (event.target as Element).closest<HTMLElement>('[data-command-pc]');
    if (!button) return;
    const action = button.dataset.commandPc;
    if (action === 'views') {
      const list = root.dataset.pcView !== 'list';
      root.dataset.pcView = list ? 'list' : 'icons';
      root.querySelectorAll('[data-command-pc=views]').forEach(item => item.setAttribute('aria-pressed',String(list)));
    }
    if (action === 'folders') {
      const show = root.toggleAttribute('data-folder-tree');
      root.querySelectorAll('[data-command-pc=folders]').forEach(item => item.setAttribute('aria-pressed',String(show)));
    }
    if (action === 'organize') {
      const rect = button.getBoundingClientRect();
      menu([{name:'系统属性',run:() => system('general')},{name:'磁盘属性',run:() => system('disk')},
        {name:'打开控制面板',run:() => open('control')},{name:'关闭',run:() => windows.close('center'),divider:true}],
        button,rect.left,rect.bottom);
    }
  });
  explorer.addEventListener('click', event => {
    const button = (event.target as Element).closest<HTMLElement>('button,a,summary');
    if (!button) return;
    if (button.matches('summary')) { closeExplorerMenus(button.closest('details')); return; }
    closeExplorerMenus();
    if (button.dataset.pcView) {
      root.dataset.pcView = button.dataset.pcView;
      root.querySelectorAll('[data-command-pc=views]').forEach(item =>
        item.setAttribute('aria-pressed',String(button.dataset.pcView === 'list')));
    } else if (button.hasAttribute('data-close-explorer')) windows.close('center');
    else if (button.hasAttribute('data-open-history')) history.click();
  });
  explorer.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      explorer.querySelector<HTMLElement>('details[open] summary')?.focus();
      closeExplorerMenus();
    }
  });
  history.addEventListener('click', () => {
    const location = root.querySelector<HTMLElement>('.location98 button')!;
    const xp = root.querySelector<HTMLElement>('.xp-location [data-open-history]')!;
    const rect = (location.offsetWidth ? location : xp.offsetWidth ? xp : history).getBoundingClientRect();
    menu(historyItems(), history, rect.left, rect.bottom, true);
  });
  function context(el: Element, x: number, y: number, keyboard = false) {
    const skin = skinOf(root);
    const mac = skin === 'osx';
    const classic = skin !== 'vista' && !mac;
    const info = { name: mac ? '关于本机' : '系统属性', run: () => system('general') };
    const appearance = { name: mac ? '更改桌面背景…' : classic ? '属性(R)' : '个性化(R)', run: () => open('appearance') };
    const target = el.closest<HTMLElement>('.desktop-shortcut,.shell98-folder > :is(button,a),[data-open="computer"],[data-open="drive"],[data-task]');
    if (target) {
      const id = target.dataset.task as WindowId | undefined;
      const place = target.dataset.open!;
      let entries: Entry[];
      if (id) {
        const active = windows.active() === id;
        entries = [
          {name:active ? '最小化' : '还原',run:() => active ? windows.hide(id) : windows.show(id)},
          {name:'关闭',run:() => windows.close(id),divider:true}
        ];
      } else {
        entries = [{name:mac ? '打开' : '打开(O)',run:() => target.click()}];
        if (place === 'computer' && skin === 'win98') {
          entries.push({name:'资源管理器(X)',run:() => open('computer')},
            {name:'查找(F)…',run:() => root.querySelector<HTMLButtonElement>('.desktop-search')!.click()},
            {name:'属性(R)',run:info.run,divider:true});
        } else if (place === 'computer' && !mac) {
          entries.push({name:'资源管理器',run:() => open('computer')},
            {name:'管理(G)',run:() => system('devices')},
            {name:'控制面板',run:() => open('control')},
            {name:'属性(R)',run:info.run,divider:true});
        } else if (place === 'drive' || (place === 'computer' && mac)) {
          entries.push({name:mac ? '显示简介' : '属性(R)',run:() => system('disk'),divider:true});
          if (mac) entries.push(info);
        } else if (place === 'network') entries.push({name:'属性(R)',run:() => system('name'),divider:true});
        else entries.push(info);
      }
      menu(entries,target,x,y,keyboard);
      return true;
    }
    // Leave article text, links, editable fields and the browser's own menus alone.
    if (el !== root && !el.closest('.desktop-shortcuts,.desktop-signature,.vista-taskbar,.windows-sidebar')) return false;
    menu([
      { name:mac ? '显示桌面图标' : '显示桌面图标(D)', checked:!shortcuts.hidden, run:() => {
        shortcuts.hidden = !shortcuts.hidden;
        root.querySelector<HTMLElement>('.program-shortcuts')!.hidden = shortcuts.hidden;
      } },
      { name:'刷新',run:() => {shortcuts.getAnimations().forEach(a=>a.cancel());shortcuts.animate([{opacity:.25},{opacity:1}],120);} },
      { name:'显示桌面',run:windows.showDesktop,divider:true },
      ...(root.hasAttribute('data-ie6') ? [] : [{ ...info,divider:true }]), {...appearance,divider:root.hasAttribute('data-ie6')}
    ],root,x,y,keyboard);
    return true;
  }
  root.addEventListener('contextmenu', event => {
    if (!off.hidden) return;
    if (context(event.target as Element,event.clientX,event.clientY)) event.preventDefault();
  });
  let longPress = 0, startX = 0, startY = 0;
  let pressed: Element | null = null;
  root.addEventListener('pointerdown', event => {
    pressed = null;
    if (event.pointerType !== 'touch') return;
    const target = event.target as Element;
    if (target !== root && !target.closest('.desktop-shortcut,[data-open="computer"],[data-open="drive"]')) return;
    window.clearTimeout(longPress);
    startX = event.clientX;
    startY = event.clientY;
    longPress = window.setTimeout(() => {
      if (context(target,event.clientX,event.clientY)) pressed = target;
    },550);
  });
  for (const type of ['pointerup','pointercancel']) {
    root.addEventListener(type, () => window.clearTimeout(longPress));
  }
  root.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch' && Math.hypot(event.clientX - startX, event.clientY - startY) > 10)
      window.clearTimeout(longPress);
  });
  root.addEventListener('click', event => {
    if (pressed && pressed === event.target) {
      event.preventDefault();
      event.stopPropagation();
      pressed = null;
    }
  }, true);
  document.addEventListener('pointerdown', event => {
    const target = event.target as Element;
    if (explorer.contains(target)) {
      if (trigger) dismiss();
      return;
    }
    if (!target.closest('[data-start-toggle],[data-start-menu],[data-context-menu],[data-tray],[data-tray-popup]')) dismiss();
  });
  document.addEventListener('keydown', event => {
    if (!off.hidden || event.isComposing || document.querySelector('dialog[open]')) return;
    const el = event.target as HTMLElement;
    if (event.ctrlKey && event.key === 'Escape' && skinOf(root) !== 'osx') { event.preventDefault(); toggle.click(); return; }
    if (!popup.hidden && event.key === 'Tab') dismiss();
    if (!popup.hidden && event.key.toLowerCase()==='r') {
      const properties = commands.find(item => item.name==='属性(R)');
      if (properties) { dismiss(); properties.run(); event.preventDefault(); return; }
    }
    if (event.key === 'Escape') {
      if (recent.close(true)) return;
      if (trigger) {
        const previous = trigger;
        dismiss();
        if (previous.isConnected) previous.focus({preventScroll:true});
      } else if (windows.active() === 'system') windows.close('system');
      return;
    }
    if (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) {
      const rect = el.getBoundingClientRect();
      if (context(el,rect.left,rect.bottom,true)) event.preventDefault();
    }
    if (event.altKey && event.key === 'Enter' && el.closest('[data-open="computer"],[data-open="drive"]')) {
      event.preventDefault();
      system(el.closest('[data-open="drive"]') || skinOf(root)==='osx' ? 'disk' : 'general');
    }
    if (!popup.hidden && ['ArrowDown','ArrowUp','Home','End'].includes(event.key)) {
      event.preventDefault();
      const buttons = [...popup.querySelectorAll('button')];
      const i = buttons.findIndex(b=>b===el);
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? -1 : i + (event.key === 'ArrowUp' ? -1 : 1);
      buttons[(next+buttons.length)%buttons.length].focus();
    }
  });
  setupTray(root,tray,(button) => {
    const show = button !== trigger;
    dismiss();
    if (show) {
      trigger = button;
      tray.hidden = false;
      button.setAttribute('aria-expanded','true');
    }
  });
  return { dismiss };
}

function setupTray(root: HTMLElement, tray: HTMLElement, toggle: (button: HTMLElement) => void) {
  const calendar = tray.querySelector<HTMLElement>('[data-calendar]')!;
  const volume = tray.querySelector<HTMLElement>('[data-volume]')!;
  const slider = volume.querySelector('input')!;
  let month = new Date();
  function drawMonth() {
    const year = month.getFullYear(), index = month.getMonth();
    const grid = calendar.querySelector<HTMLElement>('.month-grid')!;
    calendar.querySelector('[data-today]')!.textContent = year + '年' + (index + 1) + '月';
    grid.replaceChildren();
    for (const d of '日一二三四五六') {
      const label = document.createElement('b');
      label.textContent = d;
      grid.append(label);
    }
    const today = new Date();
    for (let i=1; i<=new Date(year,index+1,0).getDate(); i++) {
      const day = document.createElement('span');
      day.textContent = String(i);
      if (i===1) day.style.gridColumnStart = String(new Date(year,index,1).getDay()+1);
      if (year===today.getFullYear() && index===today.getMonth() && i===today.getDate()) day.setAttribute('aria-current','date');
      grid.append(day);
    }
  }
  calendar.querySelectorAll<HTMLElement>('button').forEach(button => button.onclick = () => {
    month = button.dataset.month ? new Date(month.getFullYear(),month.getMonth()+Number(button.dataset.month),1) : new Date();
    drawMonth();
  });
  const level = () => {
    volume.querySelector('output')!.textContent = slider.value + '%';
    volume.querySelector('[data-mute]')!.textContent = slider.value === '0' ? '取消静音' : '静音';
  };
  let previous = '50';
  slider.oninput = () => {
    const player = root.querySelector<HTMLInputElement>('[data-role="volume-slider"]');
    writeLocal('bgm_volume',String(slider.valueAsNumber / 100));
    root.dispatchEvent(new CustomEvent('desktop:volume',{detail:slider.valueAsNumber/100}));
    if (player) { player.value = slider.value; player.dispatchEvent(new Event('input')); }
    level();
  };
  volume.querySelector<HTMLButtonElement>('[data-mute]')!.onclick = () => {
    if (slider.value === '0') slider.value = previous;
    else { previous = slider.value; slider.value = '0'; }
    slider.dispatchEvent(new Event('input'));
  };
  root.querySelectorAll<HTMLElement>('[data-tray]').forEach(button => button.onclick = () => {
    toggle(button);
    calendar.hidden = button.dataset.tray !== 'calendar';
    volume.hidden = !calendar.hidden;
    month = new Date();
    drawMonth();
    slider.valueAsNumber = Number(readLocal('bgm_volume') ?? .5) * 100;
    level();
  });
}

// Keep only articles actually opened in this tab. Desktop previews never
// read or persist the browser's own history.
function setupRecent(start: HTMLElement, root: HTMLElement) {
  const menu = start.querySelector<HTMLElement>('[data-recent-menu]')!;
  const links = menu.querySelector<HTMLElement>('[data-recent-links]')!;
  const toggles = start.querySelectorAll<HTMLButtonElement>('[data-recent-toggle]');
  const articles = new Map<string,string>();
  let current: HTMLButtonElement | undefined;
  function remember() {
    const title = root.querySelector<HTMLElement>('[data-browser-page]')?.dataset.pageTitle;
    if (!title || !location.pathname.includes('/posts/')) return;
    const href = location.pathname;
    articles.delete(href);
    articles.set(href, title);
    if (articles.size > 6) articles.delete(articles.keys().next().value!);
  }
  remember();
  document.addEventListener('astro:after-swap',remember);

  function close(focus = false) {
    if (!current) return false;
    menu.hidden = true;
    current.setAttribute('aria-expanded','false');
    if (focus) current.focus({preventScroll:true});
    current = undefined;
    return true;
  }
  function show(button: HTMLButtonElement) {
    current = button;
    button.setAttribute('aria-expanded','true');
    links.replaceChildren();
    if (!articles.size) links.textContent = '还没有阅读记录';
    for (const [href,title] of Array.from(articles).reverse()) {
      const a = document.createElement('a');
      a.href = href;
      a.textContent = title;
      links.append(a);
    }
    menu.hidden = false;
    const rect = start.getBoundingClientRect();
    const row = button.getBoundingClientRect();
    const left = row.right + menu.offsetWidth < innerWidth ? row.right - 3 : row.left - menu.offsetWidth + 3;
    menu.style.left = Math.max(0,left-rect.left)+'px';
    menu.style.top = Math.max(0,Math.min(row.top-rect.top,rect.height-menu.offsetHeight-4))+'px';
  }
  toggles.forEach(button => {
    button.addEventListener('click',() => { if (!close()) show(button); });
    button.addEventListener('keydown',event => {
      if (event.key !== 'ArrowRight') return;
      event.preventDefault();
      show(button);
      menu.querySelector('a')?.focus();
    });
  });
  menu.addEventListener('keydown',event => {
    if (event.key === 'ArrowLeft') close(true);
  });
  window.addEventListener('resize',() => close());
  return {close};
}
