import { readLocal, writeLocal } from './desktop-profiles';
import type { WindowManager } from './window-manager';

const artwork: Record<string,string> = {
  welcome:'tour', computer:'pc', drive:'disk', files:'docs', network:'network', printers:'printers',
  recycle:'bin', control:'control', appearance:'display', help:'help', floppy:'floppy', disc:'cd',
  dial:'dial', nearby:'nearby', entire:'entire',
  web:'web', tasks:'schedule', services:'folder', briefcase:'case', outlook:'mail'
};

export function setupWin98(root: HTMLElement, windows: WindowManager, open: (name:string)=>void,
  system:(name:string)=>void, dismiss:()=>void) {
  const active = () => root.hasAttribute('data-ie6');
  const center = root.querySelector<HTMLElement>('[data-window="center"]')!;
  const toolbar = center.querySelector<HTMLElement>('.explorer98')!;
  const panes = [...toolbar.querySelectorAll<HTMLElement>('[data-folder98]')];
  const startupKey = () => root.dataset.desktopSkin==='win2000' ? 'museum-2000-welcome' : 'museum-98-welcome';
  const startup = root.querySelector<HTMLInputElement>('[data-startup98]')!;
  const hint = toolbar.querySelector<HTMLElement>('[data-hint98]')!;
  const status = toolbar.querySelector<HTMLElement>('[data-count98]')!;
  const info = toolbar.querySelector<HTMLElement>('[data-info98]')!;
  const back = center.querySelector<HTMLButtonElement>('[data-back]')!;
  const forward = center.querySelector<HTMLButtonElement>('[data-forward]')!;
  const options = [...toolbar.querySelectorAll('details')];
  const current = () => center.dataset.panel || 'welcome';
  const items = () => [...toolbar.querySelectorAll<HTMLElement>('[data-folder98]:not([hidden]) > :is(button,a)')].filter(item => item.getClientRects().length);
  const renderCount = () => {
    status.textContent = items().length + ' 个对象';
  };
  let selection: HTMLElement | undefined;
  const setSelection = (el?: HTMLElement) => {
    root.querySelectorAll('[data-picked]').forEach(item=>item.removeAttribute('data-picked'));
    selection = el;
    el?.setAttribute('data-picked','');
    const chosen = el && toolbar.contains(el) ? el : undefined;
    hint.textContent = chosen?.title || chosen?.innerText || '选择一个项目可查看它的说明。';
    info.textContent = chosen?.dataset.open==='drive' ? root.querySelector('[data-free]')!.textContent : '';
    if (chosen) status.textContent = '选定了 1 个对象';
    else renderCount();
  };
  function closeOptions(except?: Element|null) {
    options.forEach(d => {if(d !== except) d.open = false;});
  }
  function sync() {
    const view = current();
    const folder = active() && panes.some(pane => pane.dataset.folder98 === view);
    center.toggleAttribute('data-folder-shell',folder);
    toolbar.hidden = !folder;
    panes.forEach(pane => pane.hidden = !folder || pane.dataset.folder98 !== view);
    closeOptions();
    setSelection();
    if (!active()) return;
    root.querySelectorAll<HTMLElement>('[data-folder-icon],[data-title98]').forEach(icon => {
      icon.dataset.icon98 = root.dataset.desktopSkin === 'win98' && ['nearby','entire'].includes(view)
        ? 'network' : artwork[view] || 'folder';
    });
    for (const button of toolbar.querySelectorAll<HTMLButtonElement>('[data-op98]')) {
      if (button.dataset.op98 === 'back') button.disabled = back.disabled;
      if (button.dataset.op98 === 'forward') button.disabled = forward.disabled;
    }
    toolbar.querySelector('.files98')!.scrollTop = 0;
    center.style.removeProperty('left');
    center.style.removeProperty('top');
    center.style.removeProperty('--desktop-window-top');
    startup.checked = readLocal(startupKey()) !== 'off';
    if (view==='welcome' && center.classList.contains('maximized')) center.querySelector<HTMLButtonElement>('[data-maximize]')!.click();
  }
  const observer = new MutationObserver(sync);
  observer.observe(center,{attributes:true,attributeFilter:['data-panel']});
  observer.observe(root,{attributes:true,attributeFilter:['data-desktop-skin']});
  sync();

  center.querySelector('[data-exit-intro]')!.addEventListener('click', () => windows.close('center'));
  startup.onchange = () => writeLocal(startupKey(),startup.checked ? 'on':'off');
  center.querySelector('[data-read98]')!.addEventListener('click', () => {
    center.querySelector<HTMLAnchorElement>('.reading-rows ul:not([hidden]) a')?.click();
  });

  // Classic Explorer selects on one mouse click. Keyboard and touch open directly.
  const targets = '.desktop-shortcut:not([data-launch]),.shell98-folder > :is(a,button)';
  root.addEventListener('pointerdown', event => {
    if (!active()) return;
    const el = event.target as Element;
    const item = el.closest<HTMLElement>(targets);
    if (item) setSelection(item);
    else if (el === root || el.closest('.files98')) setSelection();
    closeOptions(el.closest('details'));
  }, true);
  root.addEventListener('click', event => {
    if (!active()) return;
    const item = (event.target as Element).closest<HTMLElement>(targets);
    if (!item || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.detail===1 && (event as PointerEvent).pointerType!=='touch' && window.matchMedia('(pointer:fine)').matches) {
      event.preventDefault();
      event.stopPropagation();
      setSelection(item);
    }
  },true);
  toolbar.addEventListener('keydown',event=>{
    if (event.key==='Escape') {
      toolbar.querySelector<HTMLElement>('details[open] summary')?.focus();
      closeOptions();
      setSelection();
    }
  });
  toolbar.addEventListener('click', async event => {
    const target = (event.target as Element).closest<HTMLElement>('button,a,summary');
    if (!target) return;
    if (target.matches('summary')) {closeOptions(target.closest('details'));return;}
    closeOptions();
    const item = selection && toolbar.contains(selection) ? selection : null;
    const action = target.dataset.op98;
    if (target.hasAttribute('data-print98')) { window.print(); return; }
    if (target.hasAttribute('data-clock98')) {root.querySelector<HTMLButtonElement>('[data-tray="calendar"]')!.click();return;}
    switch (action) {
      case 'open': (item ?? items()[0])?.click(); break;
      case 'close': windows.close('center'); break;
      case 'back': back.click(); break;
      case 'forward': forward.click(); break;
      case 'history': center.querySelector<HTMLButtonElement>('[data-panel-history]')!.click(); break;
      case 'up': {
        if (['nearby','entire'].includes(current())) open('network');
        else open(['computer','files','services','recycle','briefcase','network','dial'].includes(current()) ? 'welcome' : 'computer');
        break;
      }
      case 'properties': system(current()==='drive' || item?.dataset.open==='drive' ? 'disk':'general'); break;
      case 'all': {
        setSelection();
        items().forEach(el => el.setAttribute('data-picked',''));
        status.textContent = '选定了 '+items().length+' 个对象';
        break;
      }
      case 'refresh': sync(); break;
      case 'icons':
      case 'list': {
        toolbar.toggleAttribute('data-list', action==='list');
        toolbar.querySelectorAll<HTMLElement>('[data-op98="icons"],[data-op98="list"]').forEach(el =>
          el.setAttribute('aria-pressed',String(el===target)));
        break;
      }
      case 'copy': {
        const selected = items().filter(el=>el.hasAttribute('data-picked'));
        const names = selected.map(el=>el.innerText).join('\n') || toolbar.querySelector<HTMLElement>('h2')!.innerText;
        try { await navigator.clipboard.writeText(names); status.textContent='名称已复制'; }
        catch { status.textContent='未获得剪贴板权限'; }
        break;
      }
      case 'folders': {
        const show = toolbar.toggleAttribute('data-tree');
        target.setAttribute('aria-pressed',String(show));
        break;
      }
      case 'more': toolbar.querySelector<HTMLElement>('[data-view-menu] summary')!.click(); break;
      case 'toolbar':
      case 'status': {
        const hidden = toolbar.toggleAttribute('data-hide-'+action);
        target.setAttribute('aria-pressed',String(!hidden));
        break;
      }
    }
  });
  setupStart98(root,active,dismiss);
}

function setupStart98(root: HTMLElement, active:()=>boolean, dismiss:()=>void) {
  const start = root.querySelector<HTMLElement>('[data-start-menu]')!;
  const primary = start.querySelector<HTMLElement>('.root98')!;
  const buttons = [...primary.querySelectorAll('button')];
  const panels = [...start.querySelectorAll<HTMLElement>('.fly98')];
  let selected: HTMLButtonElement | undefined;
  function expand(button?: HTMLButtonElement) {
    selected = button;
    buttons.forEach(b => { if(b.dataset.branch) b.setAttribute('aria-expanded',String(button===b)); });
    panels.forEach(panel => panel.hidden = true);
    if (!button?.dataset.branch) return;
    const panel = panels.find(el=>el.id===button.getAttribute('aria-controls'))!;
    panel.hidden = false;
    const rect = start.getBoundingClientRect();
    panel.style.top = Math.max(-rect.y,Math.min(button.getBoundingClientRect().top - rect.top - 3,
      rect.height-panel.offsetHeight))+'px';
  }
  new MutationObserver(()=>expand()).observe(start,{attributes:true,attributeFilter:['hidden']});
  buttons.forEach(button => {
    button.addEventListener('pointerenter', e => { if(e.pointerType==='mouse' && button!==selected) expand(button); });
    button.addEventListener('click', () => {
      if (button.dataset.branch) {
        expand(button);
        panels.find(panel=>!panel.hidden)?.querySelector<HTMLElement>('button,a')?.focus();
      }
    });
  });
  start.addEventListener('keydown', event => {
    if (!active()) return;
    const list = (event.target as Element).closest<HTMLElement>('.root98,.fly98') ?? primary;
    const entries = [...list.querySelectorAll<HTMLElement>('button,a')].filter(el => el.offsetWidth);
    const index = entries.indexOf(document.activeElement as HTMLElement);
    const key = event.key;
    if (key==='ArrowUp'||key==='ArrowDown') {
      if(list===primary) expand();
      entries[(index+(key==='ArrowUp'?-1:1)+entries.length)%entries.length]?.focus();
    } else if(key==='ArrowRight' && list===primary && entries[index]?.dataset.branch) {
      entries[index].click();
    } else if(key==='ArrowLeft'||key==='Escape') {
      if (selected?.dataset.branch) { selected.focus(); expand(); }
      else dismiss();
    } else {
      const entry = entries.find(row => row.querySelector('u')?.textContent===key.toUpperCase());
      if(!entry) return;
      entry.click();
    }
    event.stopPropagation();
    event.preventDefault();
  });
}
