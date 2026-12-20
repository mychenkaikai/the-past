import { available, isProgram, programIds, titleOf, type Mount, type Program, type ProgramHost, type ProgramInstance } from './catalog';
import { skinOf } from '../desktop-profiles';
import type { WindowManager } from '../window-manager';

// Only a small frame and a task button are part of the initial desktop.
const load: Record<Program, () => Promise<Mount>> = {
  msn: () => import('./messenger').then(module => module.contacts),
  'msn-chat': () => import('./messenger').then(module => module.chat),
  player: () => import('./player').then(module => module.mount),
  'media-center': () => import('./media-center').then(module => module.mount),
  photos: () => import('./photos').then(module => module.mount),
  myspace: () => import('./space').then(module => module.mount),
};

export function setupApps(root:HTMLElement, windows:WindowManager, dismiss:()=>void) {
  const instances = new Map<Program,ProgramInstance>();
  const pending = new Map<Program,symbol>();
  const frame = (id:Program) => root.querySelector<HTMLElement>('[data-window="'+id+'"]')!;
  const task = (id:Program) => root.querySelector<HTMLButtonElement>('[data-task="'+id+'"]')!;
  function title(id:Program, text:string) {
    frame(id).setAttribute('aria-label',text);
    task(id).setAttribute('aria-label',text);
    task(id).title = text;
    root.querySelectorAll('[data-program-title="'+id+'"]').forEach(el=>{
      el.textContent=el.closest('.program-shortcuts') ? titleOf(id,skinOf(root)) : text;
    });
  }
  const host:ProgramHost = { root, title, open, close:id=>windows.close(id) };
  async function open(id:Program, value?:string) {
    if (!available(id,skinOf(root))) return;
    dismiss();
    windows.show(id);
    let app = instances.get(id);
    if (!app) {
      const request = Symbol(id);
      pending.set(id,request);
      const body = frame(id).querySelector<HTMLElement>('.program-body')!;
      body.setAttribute('aria-busy','true');
      try {
        const mount = await load[id]();
        if (pending.get(id) !== request) return;
        app = mount(body,host);
        instances.set(id,app);
        pending.delete(id);
      } catch (error) {
        console.error('Desktop application failed to load',id,error);
        if (pending.get(id) !== request) return;
        body.innerHTML = '<p class="program-error">程序未能载入。<button type="button">重试</button></p>';
        body.querySelector('button')!.onclick = () => void open(id,value);
        return;
      } finally {
        if (!pending.has(id) || pending.get(id) === request) body.removeAttribute('aria-busy');
      }
    }
    app.activate?.(value);
  }

  for (const id of programIds) {
    frame(id).addEventListener('desktop:closed',() => {
      pending.delete(id);
      instances.get(id)?.close?.();
    });
  }
  root.addEventListener('click',event => {
    const button = (event.target as Element).closest<HTMLElement>('[data-launch]');
    if (button && isProgram(button.dataset.launch)) void open(button.dataset.launch,button.dataset.argument);
  });
  const sync = () => {
    const skin = skinOf(root);
    for (const id of programIds) {
      if (!available(id,skin) && !task(id).hidden) windows.close(id);
      if (id === 'msn' || !instances.has(id)) title(id,titleOf(id,skin));
    }
    root.querySelectorAll<HTMLElement>('.program-shortcut').forEach(button=>{
      const id = button.dataset.launch as Program;
      button.hidden = !available(id,skin) || root.hasAttribute('data-ie6');
      const name=titleOf(id,skin);
      button.title = name;
      button.setAttribute('aria-label',skin==='vista' && id==='msn' ? name+' (MSN)' : name);
    });
  };
  sync();
  new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['data-desktop-skin']});
  return (id:string|null) => {
    if (!isProgram(id) || id === 'msn-chat' || !available(id,skinOf(root))) return false;
    windows.close('center');
    void open(id);
    return true;
  };
}
