import type { Program } from './apps/catalog';

// Window order and focus are independent of the page being read.
export type WindowId = 'center' | 'browser' | 'system' | Program;
export type WindowManager = ReturnType<typeof setupWindowManager>;

export function setupWindowManager(root: HTMLElement, closeStart: () => void, closeReader: () => void) {
  const stack: WindowId[] = [];
  const windows = new Map<WindowId, { frame: HTMLElement; task: HTMLButtonElement }>();
  const entry = (id: WindowId) => windows.get(id)!;
  let desktopSnapshot: WindowId[] = [];
  const active = () => stack.at(-1);
  const focusDesktop = () => {
    const shortcuts = root.querySelector<HTMLElement>('.desktop-shortcuts')!;
    const target = shortcuts.hidden
      ? root.querySelector<HTMLElement>(root.dataset.desktopSkin === 'osx' ? '.mac-menubar summary' : '.start-button')
      : [...shortcuts.querySelectorAll<HTMLElement>('.desktop-shortcut')].find(item => item.offsetWidth);
    target?.focus({preventScroll:true});
  };
  function sync() {
    root.dataset.activeWindow = active() ?? '';
    for (const [id, {frame, task}] of windows) {
      const level = stack.indexOf(id);
      frame.hidden = level < 0;
      frame.style.zIndex = String(7 + level);
      frame.toggleAttribute('data-inactive', active() !== id);
      task.classList.toggle('active', active() === id);
      task.setAttribute('aria-pressed', String(active() === id));
    }
  }
  function show(id: WindowId, focus = true) {
    desktopSnapshot = [];
    if (active() !== id) {
      const index = stack.indexOf(id);
      if (index >= 0) stack.splice(index, 1);
      stack.push(id);
      entry(id).task.hidden = false;
      sync();
    }
    const frame = entry(id).frame;
    if (id === 'center') fitDraggedWindow(root,frame);
    if (focus) frame.focus({preventScroll:true});
  }
  function hide(id: WindowId, close = false) {
    const {frame, task} = entry(id);
    const focused = frame.contains(document.activeElement) || active() === id;
    const index = stack.indexOf(id);
    if (index >= 0) stack.splice(index, 1);
    desktopSnapshot = desktopSnapshot.filter(item => item !== id);
    if (close) {
      task.hidden = id !== 'center' || root.dataset.desktopSkin !== 'osx';
      restore(frame);
      frame.dispatchEvent(new Event('desktop:closed'));
    }
    sync();
    if (focused) {
      const next = active();
      if (next) entry(next).frame.focus({preventScroll:true});
      else focusDesktop();
    }
  }
  function close(id: WindowId) {
    if (id === 'browser') closeReader();
    else hide(id, true);
  }
  function toggleSize(frame: HTMLElement) {
    const button = frame.querySelector<HTMLButtonElement>('[data-maximize]')!;
    const full = frame.classList.toggle('maximized');
    button.title = full ? '还原' : '最大化';
    button.setAttribute('aria-label', button.title);
    if (!full) fitDraggedWindow(root,frame);
  }
  function restore(frame: HTMLElement) {
    if (frame.classList.contains('maximized')) toggleSize(frame);
    resetPosition(frame);
  }
  function showDesktop() {
    if (stack.length) {
      desktopSnapshot = stack.splice(0);
      sync();
      focusDesktop();
    } else if (desktopSnapshot.length) {
      stack.push(...desktopSnapshot);
      desktopSnapshot = [];
      sync();
      entry(active()!).frame.focus({preventScroll:true});
    }
  }

  root.querySelectorAll<HTMLElement>('[data-window]').forEach(frame => {
    const id = frame.dataset.window as WindowId;
    const task = root.querySelector<HTMLButtonElement>(`[data-task="${id}"]`)!;
    windows.set(id, {frame, task});
    if (!frame.hidden) stack.push(id);
    const bar = frame.querySelector<HTMLElement>('[data-drag-handle]')!;
    const maximize = frame.querySelector<HTMLButtonElement>('[data-maximize]');
    task.addEventListener('click', () => {
      closeStart();
      if (root.dataset.desktopSkin === 'osx') {
        if (id === 'center' && frame.dataset.panel !== 'welcome' && !frame.hidden) {
          root.querySelector<HTMLButtonElement>('.mac-menubar [data-open="welcome"]')!.click();
        } else show(id);
      } else if (active() === id) hide(id);
      else show(id);
    });
    frame.addEventListener('pointerdown', () => show(id, false), true);
    frame.addEventListener('focusin', () => show(id, false));
    frame.querySelector('[data-minimize]')?.addEventListener('click', () => hide(id));
    frame.querySelector('[data-close]')!.addEventListener('click', () => close(id));
    maximize?.addEventListener('click', () => toggleSize(frame));
    bar.addEventListener('dblclick', event => {
      if (maximize?.offsetWidth && !(event.target as Element).closest('button')) toggleSize(frame);
    });
    dragWindow(root, frame, bar);
    if (frame.querySelector('.resize-grip')) resizeWindow(root, frame);
  });
  sync();

  new MutationObserver(() => {
    windows.forEach(({frame}) => resetPosition(frame));
    if (root.dataset.desktopSkin === 'osx') entry('center').task.hidden = false;
    if (!entry('system').task.hidden) hide('system', true);
  }).observe(root, { attributes: true, attributeFilter: ['data-desktop-skin'] });

  return { show, hide, close, active, showDesktop };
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
    if (finder && root.dataset.desktopSkin !== 'osx' && !win.hasAttribute('data-folder-shell')) return;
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

// One frame can change from a small welcome screen to a larger folder.
function fitDraggedWindow(root: HTMLElement, win: HTMLElement) {
  if (win.hidden || !win.style.left || win.classList.contains('maximized')) return;
  positionWindow(root, win, win.offsetLeft, win.offsetTop);
}

function positionWindow(root: HTMLElement, win: HTMLElement, x: number, y: number) {
  const menuHeight = root.querySelector<HTMLElement>('.mac-menubar')!.offsetHeight;
  const taskbar = root.querySelector<HTMLElement>('.vista-taskbar')!;
  win.style.left = Math.max(0, Math.min(root.clientWidth - win.offsetWidth,x)) + 'px';
  win.style.top = Math.max(menuHeight, Math.min(taskbar.offsetTop - win.offsetHeight,y)) + 'px';
  if (!menuHeight && win.hasAttribute('data-aero-window')) win.style.setProperty('--desktop-window-top', win.style.top);
}

function dragWindow(root: HTMLElement, win: HTMLElement, handle: HTMLElement) {
  let grab: { x: number; y: number } | undefined;
  handle.addEventListener('pointerdown', event => {
    if (event.button !== 0 || (event.target as Element).closest('button') ||
        win.classList.contains('maximized') || (window.innerWidth <= (root.hasAttribute('data-ie6') ? 560 : 700) && win.dataset.window !== 'system')) return;
    const rect = win.getBoundingClientRect();
    grab = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    handle.setPointerCapture(event.pointerId);
    event.preventDefault();
  });
  handle.addEventListener('pointermove', event => {
    if (!grab || !handle.hasPointerCapture(event.pointerId)) return;
    positionWindow(root,win,event.clientX - grab.x,event.clientY - grab.y);
  });
  handle.addEventListener('lostpointercapture', () => grab = undefined);
  window.addEventListener('resize', () => resetPosition(win));
}
