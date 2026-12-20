import { readLocal, skinOf, writeLocal } from './desktop-profiles';

export function setupDisplay(root: HTMLElement) {
  const panel = root.querySelector<HTMLElement>('[data-display]')!;
  const tabs = panel.querySelectorAll<HTMLButtonElement>('[data-display-tab]');
  const palette = panel.querySelectorAll<HTMLButtonElement>('[data-shade]');
  const preview = panel.querySelector<HTMLDialogElement>('[data-saver-preview]')!;
  const input = panel.querySelector<HTMLInputElement>('[data-saver-text]')!;
  const monitor = panel.querySelector<HTMLElement>('.display-screen span')!;
  function tab(name: string) {
    panel.dataset.display = name;
    tabs.forEach(button => button.setAttribute('aria-pressed',String(button.dataset.displayTab===name)));
    panel.closest('.window-interior')!.scrollTop = 0;
  }
  function shade(value: string) {
    const color = [...palette].find(button => button.dataset.shade===value)?.dataset.shade || '';
    root.toggleAttribute('data-solid',!!color);
    root.style.setProperty('--solid',color);
    palette.forEach(button => button.setAttribute('aria-pressed',String(button.dataset.shade===color)));
  }
  function sync() {
    const skin = skinOf(root);
    shade(readLocal('museum-background-'+skin) || '');
    tabs[0].textContent = root.hasAttribute('data-ie6') ? '外观' : '主题';
    tabs[1].textContent = root.hasAttribute('data-ie6') ? '背景' : '桌面';
    tab('themes');
  }
  sync();
  new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['data-desktop-skin']});
  tabs.forEach(button => button.addEventListener('click', () => tab(button.dataset.displayTab!)));
  palette.forEach(button => button.addEventListener('click', () => {
    shade(button.dataset.shade!);
    writeLocal('museum-background-'+skinOf(root), button.dataset.shade!);
  }));
  input.addEventListener('input', () => monitor.textContent = input.value || input.defaultValue);
  panel.querySelector('[data-preview-saver]')!.addEventListener('click', () => {
    preview.querySelector('span')!.textContent = monitor.textContent;
    preview.showModal();
  });
  for (const type of ['pointerdown','pointermove','keydown']) {
    preview.addEventListener(type, () => preview.close());
  }
}
