import { getArchivePath, withBase } from './routes';
import { machines, skinOf, writeLocal, type Skin, type Machine } from './desktop-profiles';
import type { WindowManager } from './window-manager';

const tabNames = {
  general:'常规', devices:'设备管理器', profiles:'硬件配置文件', performance:'性能',
  name:'计算机名', hardware:'硬件', users:'用户配置文件', advanced:'高级',
  restore:'系统还原', updates:'自动更新', remote:'远程', protection:'系统保护',
  disk:'磁盘属性', rating:'Windows 体验指数', run:'运行', profiler:'系统概述',
};
type Page = keyof typeof tabNames;
const sheets: Record<Skin, Page[]> = {
  win98:['general','devices','profiles','performance'],
  win2000:['general','name','hardware','users','advanced'],
  xp:['restore','updates','remote','general','name','hardware','advanced'],
  vista:['name','hardware','advanced','protection','remote'],
  osx:[],
};
const logo = (skin: Skin) => `<svg class="computer-art" aria-hidden="true"><use href="${withBase('/icons/desktop/system.svg')}#${skin}"/></svg>`;
const link = (page: Page, name = tabNames[page]) => `<button type="button" data-sheet="${page}">${name}</button>`;
const hardware = (pc: Machine) => [
  ['处理器', pc.cpu + '  ' + pc.speed], ['显示卡',pc.gpu],
  ['磁盘驱动器',pc.disk + ' GB  ' + pc.fs],
  ['显示器',pc === machines.win98 || pc === machines.win2000 ? '即插即用监视器 · CRT' : '即插即用监视器 · LCD'],
  ['键盘',pc === machines.osx ? 'Apple Keyboard' : '标准 101/102 键或 Microsoft 自然键盘'],
  ['鼠标和其他指针设备',pc === machines.osx ? 'Apple Mouse' : 'PS/2 兼容鼠标'],
  ['网络适配器',pc === machines.win98 ? 'Realtek RTL8139 PCI' : 'Ethernet Controller'],
  ['声音、视频和游戏控制器',pc === machines.win98 ? 'Sound Blaster 16' : 'Audio Controller'],
];

function tabs(skin: Skin, current: Page) {
  const row = (pages: Page[]) => `<div class="tab-strip">${pages.map(page =>
    `<button type="button" role="tab" aria-selected="${current===page}" tabindex="${current===page ? 0 : -1}" aria-controls="sys-page" data-sheet="${page}">${page==='name' && skin==='win2000' ? '网络标识' : tabNames[page]}</button>`).join('')}</div>`;
  const pages = sheets[skin];
  if (skin !== 'xp') return row(pages);
  const top = pages.slice(0,3), bottom = pages.slice(3);
  return top.includes(current) ? row(bottom)+row(top) : row(top)+row(bottom);
}

function general(skin: Skin, pc: Machine) {
  if (skin === 'win98') return `<div class="classic-general">
    <div>${logo(skin)}</div>
    <div><p>系统:</p><p>Microsoft Windows 98<br>第二版<br>4.10.2222 A</p>
      <p>注册为:</p><p>时光访客<br>怀旧数字博物馆（模拟配置）</p>
      <p>计算机:</p><p>GenuineIntel<br>${pc.cpu}<br>${pc.ram} RAM</p></div>
  </div>`;
  const xp = skin === 'xp';
  return `<div class="classic-general">
    <div>${logo(xp ? 'xp' : 'win98')}</div>
    <div><p>系统：</p><p class="indent">Microsoft ${pc.os}<br>${xp ? 'Professional<br>版本 2002<br>Service Pack 3' : pc.version+'<br>Service Pack 4'}</p>
    <p>注册给：</p><p class="indent">时光访客<br>怀旧数字博物馆<br><span class="model-id">模拟配置 · <span data-pc-name></span></span></p>
    <p>计算机：</p><p class="indent">${pc.cpu}<br>${xp ? pc.speed + '<br>' + pc.ram + ' 的内存' : 'GenuineIntel<br>AT/AT COMPATIBLE<br>' + pc.ram + ' RAM'}</p></div>
  </div>`;
}

function vista(pc: Machine) {
  return `<div class="vista-path">
    <button type="button" class="back-button" data-place-link="control" aria-label="返回控制面板">←</button>
    <button type="button" class="forward-button" aria-label="前进" disabled>→</button>
    <div class="address-bar"><button type="button" data-place-link="control">控制面板</button>▸<span>系统和维护</span>▸ 系统</div>
    <button type="button" class="vista-search" data-site-search-trigger>搜索</button>
  </div>
  <div class="vista-info">
    <aside><strong>任务</strong>
      ${link('devices')}${link('remote','远程设置')}${link('protection')}${link('advanced','高级系统设置')}
      <strong>另请参阅</strong>
      ${link('updates','Windows Update')}
      <button type="button" data-place-link="control">控制面板</button>
      ${link('rating','性能信息和工具')}
    </aside>
    <div class="info-main">
      <button type="button" data-place-link="help" class="help-button" aria-label="帮助">?</button>
      <h2>查看有关计算机的基本信息</h2>
      <h3>Windows 版本</h3>
      ${logo('vista')}<p>Windows Vista™ Ultimate</p>
      <p>© 2007 Microsoft Corporation. 保留所有权利。</p><p>${pc.version}</p>
      <h3>系统</h3>
      <dl>
        <dt>分级</dt><dd><b class="win-score">4.8</b> ${link('rating')}</dd>
        <dt>处理器</dt><dd>${pc.cpu}　@ ${pc.speed}</dd>
        <dt>内存 (RAM)</dt><dd>${pc.ram}</dd>
        <dt>系统类型</dt><dd>32 位操作系统</dd>
      </dl>
      <h3>计算机名称、域和工作组设置</h3>
      <dl>
        <dt>计算机名</dt><dd><span data-pc-name></span>　${link('name','更改设置')}</dd>
        <dt>计算机全名</dt><dd data-pc-name></dd>
        <dt>工作组</dt><dd data-pc-group></dd>
      </dl>
      <h3>Windows 激活</h3><p>此处展示博物馆的模拟配置。</p>
    </div>
  </div>`;
}

function mac(pc: Machine) {
  return `<div class="mac-about">${logo('osx')}<strong>Mac OS X</strong>
    <p>版本 ${pc.version}</p>${link('updates','软件更新…')}
    <dl><dt>处理器</dt><dd>${pc.speed} ${pc.cpu}</dd>
      <dt>内存</dt><dd>${pc.ram}</dd>
      <dt>启动磁盘</dt><dd>Macintosh HD</dd></dl>
    ${link('profiler','更多信息…')}
    <small>TM 与 © 1983–2009 Apple Inc.<br>怀旧数字博物馆 · 模拟配置</small></div>`;
}

// Templates contain only constants from this module and the built-in hardware profiles.
// Values saved by a visitor are assigned through textContent or input.value below.
function sheet(page: Page, skin: Skin, pc: Machine): string {
  switch (page) {
    case 'general': return general(skin,pc);
    case 'name': return `<p>以下信息用于在模拟网络中标识这台计算机。</p>
      <fieldset><legend>计算机标识</legend>
        <label>计算机名<input data-setting="name" maxlength="15" spellcheck="false" /></label>
        <label>工作组<input data-setting="group" maxlength="15" spellcheck="false" /></label>
      </fieldset><p>更改只保存在此浏览器中，不会修改实际设备。</p>`;
    case 'hardware': return `<fieldset><legend>设备管理器</legend>
      <p>查看这台计算机上安装的硬件及其工作状态。</p>${link('devices','设备管理器(D)')}</fieldset>
      <fieldset><legend>硬件配置文件</legend><p>查看启动时使用的硬件配置。</p>${link('profiles','硬件配置文件(P)')}</fieldset>`;
    case 'profiler':
    case 'devices': return `<div class="device-tree"><b data-pc-name></b>
      ${hardware(pc).map(([category,device],i)=>`<details ${i===1?'open':''}>
        <summary>${category}</summary><div>${device}</div></details>`).join('')}</div>
        <p>${page==='devices' ? '选择设备类别可查看型号。' : '硬件概览 · iMac'}　${link('disk','查看磁盘')}</p>`;
    case 'profiles': return `<p>每次启动时使用以下硬件配置文件。</p><fieldset><legend>可用的硬件配置文件</legend>
      <div class="system-list"><b>原始配置（当前）</b></div>
      <p>${pc.cpu}　${pc.ram} RAM</p>${link('devices')}</fieldset>`;
    case 'performance': return `<p>性能状态</p><dl class="sys-data">
      <dt>内存</dt><dd>${pc.ram} RAM</dd><dt>系统资源</dt><dd>86% 可用</dd>
      <dt>文件系统</dt><dd>32 位</dd><dt>虚拟内存</dt><dd>32 位</dd>
      <dt>磁盘压缩</dt><dd>未安装</dd></dl>
      <div class="system-list">系统配置为最佳性能。</div>${link('disk')}`;
    case 'advanced': return `<fieldset><legend>性能</legend>
      <label><input data-setting="motion" type="checkbox"/> 显示窗口打开动画</label>
      <p>系统开启“减少动态效果”时将优先使用系统设置。</p></fieldset>
      <fieldset><legend>用户配置文件</legend><p>与当前桌面有关的设置。</p>${link('users','设置…')}</fieldset>
      <fieldset><legend>启动和故障恢复</legend><p>默认操作系统　${pc.os} ${pc.edition}</p></fieldset>`;
    case 'users': return `<p>存储在这台计算机上的配置文件</p><div class="system-list"><b>时光访客</b>　本地配置文件</div>
      <p>桌面　${pc.os}</p><p>计算机名　<span data-pc-name></span></p>${link('name','计算机标识…')}`;
    case 'updates': return `<h3>${skin==='osx' ? '软件更新' : skin==='win98' ? 'Windows Update' : '自动更新'}</h3>
      <p>当前展示的是 ${pc.os} ${pc.edition} ${pc.version}。</p><p>此桌面是网页模拟，系统更新服务未连接。</p>`;
    case 'remote': return `<fieldset><legend>远程协助</legend><p>远程协助已关闭。</p></fieldset>
      <fieldset><legend>远程桌面</legend><p>计算机名　<span data-pc-name></span></p>
      <p>模拟桌面不接受远程连接。</p></fieldset>`;
    case 'restore':
    case 'protection': return `<h3>${tabNames[page]}</h3><p>本地磁盘 (C:)　${pc.fs}</p>
      <div class="system-list">模拟磁盘，无可用还原点。</div>${link('disk')}`;
    case 'rating': return `<h3>Windows 体验指数</h3><p>基本分由最低子分数决定。</p>
      ${['处理器','内存 (RAM)','图形','游戏图形','主硬盘'].map((name,i)=>{
        const score = [5.3,5.1,4.8,5.2,5.5][i];
        return `<div class="rating"><span>${name}</span><meter value="${score}" max="5.9"></meter><b>${score}</b></div>`;
      }).join('')}<p>模拟评分，未在你的设备上运行测试。</p>`;
    case 'disk': return `<h3>${skin==='osx' ? 'Macintosh HD' : '本地磁盘 (C:)'}</h3>
      <dl class="sys-data"><dt>类型</dt><dd>硬盘</dd><dt>文件系统</dt><dd>${pc.fs}</dd>
        <dt class="used-key">已用空间</dt><dd>${pc.disk-pc.free} GB</dd>
        <dt class="free-key">可用空间</dt><dd>${pc.free} GB</dd><dt>容量</dt><dd>${pc.disk} GB</dd></dl>
      <div class="disk-pie" aria-hidden="true"></div>`;
    case 'run': return `<p>键入名称，打开博物馆桌面中的程序或文件夹。</p>
      <label class="run-field">打开(O)<input autocomplete="off" data-run-field value="sysdm.cpl"/></label>
      <p>可用命令　sysdm.cpl、winver、control、desk.cpl、devmgmt.msc、explorer、iexplore</p>`;
  }
}

export function setupProperties(root: HTMLElement, windows: WindowManager, openPlace: (place:string)=>void) {
  const frame = root.querySelector<HTMLElement>('[data-window="system"]')!;
  const body = frame.querySelector<HTMLElement>('[data-system-body]')!;
  let skin = skinOf(root);
  let page: Page = 'general';
  let trail: Page[] = [];
  let draft = {name:'',group:'',motion:true};
  let dirty = false;
  const close = () => windows.close('system');
  const message = (text: string) => {
    const status = body.querySelector<HTMLElement>('[data-sys-status]')!;
    status.textContent = text;
    status.classList.add('has-message');
  };
  function display(next: Page) {
    const overview = next==='general' && (skin==='vista' || skin==='osx');
    const tabbed = sheets[skin].includes(next);
    const pc = machines[skin];
    page = next;
    const title = overview ? skin === 'osx' ? '关于本机' : '系统' :
      tabbed ? (skin==='win98'?'系统 属性':'系统属性') : next==='disk' ? skin==='osx' ? 'Macintosh HD 简介' : '本地磁盘 (C:) 属性' :
      next==='updates' && skin==='osx' ? '软件更新' : next==='updates' && skin==='win98' ? 'Windows Update' : tabNames[next];
    root.querySelectorAll('[data-system-title],[data-system-task-title]').forEach(el => el.textContent = title);
    root.querySelector('[data-system-task]')!.setAttribute('aria-label',title);
    frame.dataset.page = next;
    frame.toggleAttribute('data-overview', overview);
    if (!overview && frame.classList.contains('maximized')) frame.querySelector<HTMLButtonElement>('[data-maximize]')!.click();
    if (overview) body.innerHTML = skin==='osx' ? mac(pc) : vista(pc);
    else body.innerHTML = `<form>
      ${tabbed ? `<div class="sys-tabs" role="tablist" aria-label="系统属性">${tabs(skin,next)}</div>` : ''}
      <div class="sys-page" id="sys-page" ${tabbed ? 'role="tabpanel"':''}>${sheet(next,skin,pc)}</div>
      <p role="status" data-sys-status>${next==='run'?'仅支持站内命令':'怀旧数字博物馆 · 模拟配置'}</p>
      <div class="sys-actions">
        ${trail.length ? '<button type="button" data-return>返回</button>':''}
        <button type="submit">确定</button><button type="button" data-cancel>取消</button>
        ${(tabbed && skin!=='win98') || next==='name' ? '<button type="button" data-apply>应用(A)</button>':''}
      </div></form>`;
    body.querySelectorAll('[data-pc-name]').forEach(el => el.textContent = draft.name);
    body.querySelectorAll('[data-pc-group]').forEach(el => el.textContent = draft.group);
    body.querySelectorAll<HTMLInputElement>('[data-setting]').forEach(input => {
      if (input.type==='checkbox') input.checked = draft.motion;
      else input.value = input.dataset.setting === 'name' ? draft.name : draft.group;
    });
    const apply = body.querySelector<HTMLButtonElement>('[data-apply]');
    if (apply) apply.disabled = !dirty;
    body.scrollTop = 0;
    // Keep a dragged property sheet reachable when its size changes.
    const rect = frame.getBoundingClientRect();
    const bottom = root.querySelector('.vista-taskbar')!.getBoundingClientRect().top;
    if (rect.right > root.clientWidth) frame.style.left = Math.max(0,root.clientWidth-rect.width)+'px';
    if (rect.bottom > bottom) frame.style.top = Math.max(skin==='osx'?23:0,bottom-rect.height)+'px';
  }
  function applySettings() {
    if (!dirty) return true;
    if (![draft.name,draft.group].every(value=>/^[A-Za-z0-9_-]{1,15}$/.test(value))) {
      display('name');
      message('请使用 1 至 15 位字母、数字、连字符或下划线。');
      return false;
    }
    const saved = writeLocal('museum-name-'+skin,draft.name) && writeLocal('museum-group-'+skin,draft.group)
      && writeLocal('museum-motion-'+skin,draft.motion?'on':'off');
    root.querySelectorAll('[data-machine-label],[data-summary-name]').forEach(el => el.textContent = draft.name);
    root.querySelectorAll('[data-group-label]').forEach(el => el.textContent = draft.group);
    root.classList.toggle('motion-off',!draft.motion);
    dirty = false;
    display(page);
    message(saved?'已应用到模拟桌面。':'更改仅在当前桌面生效。');
    return true;
  }
  function savedSettings() {
    return {name:root.querySelector('[data-machine-label]')!.textContent!,
      group:root.querySelector('[data-group-label]')!.textContent!, motion:!root.classList.contains('motion-off')};
  }
  function open(value: string) {
    skin = skinOf(root);
    draft = savedSettings();
    dirty = false;
    trail = [];
    frame.style.removeProperty('top');
    frame.style.removeProperty('left');
    display(Object.hasOwn(tabNames,value) ? value as Page : 'general');
    if (page === 'run' && windows.active() === 'system') body.querySelector<HTMLInputElement>('[data-run-field]')!.select();
  }
  body.addEventListener('input', event => {
    const input = event.target as HTMLInputElement;
    if (!input.dataset.setting) return;
    if (input.type==='checkbox') draft.motion=input.checked;
    else if (input.dataset.setting==='name') draft.name=input.value.trim();
    else draft.group=input.value.trim();
    dirty = true;
    body.querySelector<HTMLButtonElement>('[data-apply]')!.disabled = false;
  });
  body.addEventListener('submit', event => {
    event.preventDefault();
    if (page!=='run') { if(applySettings()) close(); return; }
    const value = body.querySelector<HTMLInputElement>('[data-run-field]')!.value.trim().toLowerCase();
    switch(value) {
      case 'sysdm.cpl': return open(skin==='vista' ? 'name' : 'general');
      case 'winver': return open('general');
      case 'devmgmt.msc': return open('devices');
      case 'control': close(); return openPlace('control');
      case 'explorer': close(); return openPlace('computer');
      case 'desk.cpl': close(); return openPlace('appearance');
      case 'iexplore': close(); root.querySelector<HTMLAnchorElement>(`.welcome-links a[href="${getArchivePath()}"]`)!.click(); return;
      default: message('找不到这个站内命令。');
    }
  });
  body.addEventListener('click', event => {
    const button = (event.target as Element).closest('button');
    if (!button) return;
    if (button.dataset.sheet) {
      const isTab = button.getAttribute('role') === 'tab';
      if (!isTab) {
        const previous = trail.indexOf(button.dataset.sheet as Page);
        if (previous < 0) trail.push(page);
        else trail.splice(previous);
      }
      display(button.dataset.sheet as Page);
      if (isTab) body.querySelector<HTMLButtonElement>('[aria-selected="true"]')?.focus();
      else frame.focus({preventScroll:true});
    } else if (button.dataset.placeLink) { close(); openPlace(button.dataset.placeLink); }
    else if (button.hasAttribute('data-return')) {
      const previous = trail.pop() ?? 'general';
      if (previous === 'general' && skin === 'vista') {
        // Back leaves the property sheet without applying its pending edits.
        draft = savedSettings();
        dirty = false;
      }
      display(previous);
    }
    else if (button.hasAttribute('data-cancel')) close();
    else if (button.hasAttribute('data-apply')) applySettings();
  });
  body.addEventListener('keydown', event => {
    if (!(event.target as Element).matches('[role="tab"]') || !['ArrowRight','ArrowLeft'].includes(event.key)) return;
    event.preventDefault();
    const pages=sheets[skin];
    const next = pages[(pages.indexOf(page)+(event.key==='ArrowRight'?1:-1)+pages.length)%pages.length];
    body.querySelector<HTMLButtonElement>(`[role="tab"][data-sheet="${next}"]`)?.click();
  });
  frame.querySelector('[data-system-help]')!.addEventListener('click', () => {
    if (body.querySelector('[data-sys-status]')) message('这里展示的是模拟配置，修改不影响真实电脑。');
  });
  return { open };
}
