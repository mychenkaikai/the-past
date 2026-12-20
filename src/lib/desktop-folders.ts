import { labels, type Place, type Skin } from './desktop-profiles';

const folders = {
  computer: { icon:'computer', mac:'disk', task:'系统任务' },
  files: { icon:'documents', mac:'documents', task:'文件和文件夹任务' },
  network: { icon:'network', mac:'network', task:'网络任务' },
  drive: { icon:'disk', mac:'disk', task:'磁盘任务' },
  control: { icon:'control', mac:'prefs', task:'控制面板' },
  printers: { icon:'print', mac:'prefs', task:'打印机任务' },
  recycle: { icon:'recycle', mac:'trash', task:'回收站任务' },
};

export function setupFolders(root: HTMLElement) {
  const center = root.querySelector<HTMLElement>('[data-window=center]')!;
  const manager = center.querySelector<HTMLElement>('.file-manager')!;
  const up = center.querySelector<HTMLButtonElement>('[data-up-folder]')!;
  const go = center.querySelector<HTMLButtonElement>('[data-folder-go]')!;
  const crumb = center.querySelector<HTMLButtonElement>('.address-bar [data-open]')!;
  const tree = manager.querySelectorAll<HTMLElement>('.folder-tree [data-open],.finder-sidebar [data-open]');
  const columns = manager.querySelectorAll<HTMLElement>('[data-mac-folder]');
  const details = manager.querySelector<HTMLElement>('.pc-description p')!;
  const pane = manager.querySelector<HTMLElement>('.computer-list')!;
  const desktopIcons = root.querySelectorAll<HTMLElement>('[data-current-icon]');
  let description = '';

  const describe = (event: Event) => {
    const item = (event.target as Element).closest<HTMLElement>('a,button');
    details.textContent = item?.title || (item?.dataset.open === 'drive'
      ? manager.querySelector('[data-free]')!.textContent!
      : item?.innerText.trim() || description);
  };
  manager.querySelector('[data-desktop-print]')!.addEventListener('click', () => window.print());
  pane.addEventListener('pointerover', describe);
  pane.addEventListener('focusin', describe);
  pane.addEventListener('pointerleave', () => details.textContent = description);

  return function updateFolder(skin: Skin, view: Place) {
    const spec = Object.hasOwn(folders,view) ? folders[view as keyof typeof folders] : null;
    const active = !!spec && !root.hasAttribute('data-ie6');
    const parent = view === 'drive' ? 'computer' : 'welcome';
    center.toggleAttribute('data-file-manager',active);
    manager.hidden = !active;
    root.toggleAttribute('data-exploring',active);
    crumb.dataset.open = skin === 'vista' && view === 'welcome' ? 'control' : parent;
    crumb.querySelector('.vista-only')!.textContent = view === 'welcome' ? '系统和维护'
      : parent === 'computer' ? labels[skin].computer : '桌面';
    center.querySelector<HTMLElement>('.address-bar [data-ui-icon]')!.dataset.uiIcon =
      parent === 'computer' ? 'computer' : spec?.icon || 'control';
    if (!active || !spec) return;

    up.dataset.open = parent;
    go.dataset.open = view;
    desktopIcons.forEach(icon => icon.dataset.uiIcon = spec.icon);
    center.querySelector<HTMLElement>('.window-caption [data-leopard]')!.dataset.leopard = spec.mac;
    manager.querySelector('[data-task-group]')!.textContent = spec.task;
    const contents = pane.querySelector<HTMLElement>('[data-view="'+view+'"]')!;
    const count = [...contents.querySelectorAll('.volumes > :is(button,a)')].filter(el => !el.matches('.xp-only,[hidden]') && !el.closest('.volumes.xp-only')).length;
    center.querySelector<HTMLElement>('.window-status')!.dataset.count = count + ' 个项目';
    description = labels[skin][view] + (view==='drive' ? '' : ' · 系统文件夹');
    details.textContent = description;
    pane.scrollTop = 0;
    tree.forEach(item => {
      if (item.dataset.open === view) item.setAttribute('aria-current','true');
      else item.removeAttribute('aria-current');
    });
    columns.forEach(column => column.hidden = column.dataset.macFolder !== view);
  };
}
