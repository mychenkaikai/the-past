// Exercise the real built site with Chromium. Run with a static preview and
// playwright-core available on NODE_PATH. See docs/desktop-ui.md.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const base = process.env.DESKTOP_TEST_URL;
const systems = {
  vista: 'Windows Vista', xp: 'Windows XP', win2000: 'Windows 2000',
  win98: 'Windows 98', osx: 'Mac OS X',
};

test('computer properties, desktop menus and article windows', { skip: !base }, async () => {
  const { chromium } = createRequire(import.meta.url)('playwright-core');
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const page = await browser.newPage({ locale:'zh-CN', viewport:{width:1280, height:800} });
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));
    const desktop = page.locator('#desktop-shell');
    const properties = page.locator('[data-window="system"]');
    const menu = page.locator('[data-context-menu]');
    const click = selector => page.locator(selector).click();
    const escape = () => page.keyboard.press('Escape');
    let loads = 0;
    page.on('load', () => loads++);
    await page.goto(base);
    await page.waitForSelector('[data-task="center"][aria-pressed="true"]');

    for (const [skin, system] of Object.entries(systems)) {
      const classic = skin === 'win98' || skin === 'win2000';
      const computer = page.locator((classic || skin === 'osx' ? '.desktop-shortcut' : '.start-places ') + '[data-open="computer"]');
      if (skin !== 'vista') {
        if (await desktop.getAttribute('data-ie6') !== null) {
          await click('[data-start-toggle]');
          await click('[data-branch="settings"]');
          await click('#menu98-settings [data-open="appearance"]');
        } else await click('.personalize-links [data-open="appearance"]');
        await click('[data-skin-choice="' + skin + '"]');
        await click('[data-back]');
      }
      assert.equal(await desktop.getAttribute('data-desktop-skin'), skin);
      if (skin === 'osx') {
        await click('.mac-menubar summary[aria-label="苹果菜单"]');
        await click('.mac-menubar [data-system="general"]');
      } else {
        if (classic) {
          await computer.click();
          await page.locator('[data-view="welcome"]').waitFor();
          await computer.dblclick();
          await page.locator('[data-folder98="computer"]').waitFor();
        } else {
          await click('[data-start-toggle]');
          await computer.click();
          await page.locator('[data-view="computer"]').waitFor();
          await click('[data-start-toggle]');
        }
        await computer.click({button:'right'});
        await menu.getByText('属性(R)', {exact:true}).click();
      }
      await properties.locator('[data-system-body]').getByText(system,{exact:false}).first().waitFor();
      assert.equal(await desktop.getAttribute('data-active-window'), 'system');
      if (['xp','win98','win2000'].includes(skin)) {
        const tabs = await properties.locator('[role="tab"]').evaluateAll(list => list.map(tab => tab.dataset.sheet));
        assert.equal(tabs.length, {xp:7,win98:4,win2000:5}[skin]);
        for (const id of tabs) {
          await properties.locator('[role="tab"][data-sheet="' + id + '"]').click();
          assert.equal(await properties.getAttribute('data-page'), id);
          assert.ok((await properties.getByRole('tabpanel').innerText()).trim());
        }
      }
      await escape();
      assert.equal(await properties.isVisible(),false);
      if (skin !== 'osx') {
        if (!classic) await click('[data-start-toggle]');
        await computer.focus();
        await page.keyboard.press('Alt+Enter');
        await properties.waitFor();
        await properties.locator('[data-close]').click();
        await click(classic ? '.tools98 [data-op98="back"]' : '[data-back]');
      }
      await page.locator('.reading-rows li a').first().click();
      await page.waitForSelector('.reader .prose');
      await page.locator('[data-browser-viewport]').evaluate(view => view.scrollTop = 103);
      const url = page.url();
      if (skin === 'osx') {
        assert.equal(await page.locator('[data-dock="Safari"]:visible').count(), 1);
        await click('.mac-menubar summary[aria-label="苹果菜单"]');
        await click('.mac-menubar [data-system="general"]');
      } else {
        await click('[data-start-toggle]');
        await click(classic ? '[data-branch="settings"]' : '[data-all-programs]');
        await page.locator('[data-start-menu] [data-system="general"]:visible').first().click();
      }
      await properties.waitFor();
      await escape();
      assert.equal(await desktop.getAttribute('data-active-window'),'browser');
      assert.equal(page.url(),url);
      assert.equal(await page.locator('[data-browser-viewport]').evaluate(view => view.scrollTop),103);
      await click('[data-browser-window] [data-close]');
      await page.waitForURL(base);
    }
    assert.equal(loads,1);
    assert.deepEqual(errors,[]);
  } finally {
    await browser.close();
  }
});

test('98 SE at 640×480 keeps the native desktop, Start and drive grids', { skip: !base }, async () => {
  const { chromium } = createRequire(import.meta.url)('playwright-core');
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const page = await browser.newPage({ locale:'zh-CN', viewport:{width:640, height:480} });
    await page.addInitScript(() => localStorage.setItem('museum-desktop-skin','win98'));
    await page.goto(base);
    await page.waitForSelector('[data-task="center"][aria-pressed="true"]');
    const center = page.locator('[data-window="center"]');
    const pc = page.locator('.desktop-shortcut[data-open="computer"]');
    const start = page.locator('[data-start-menu]');
    const icons = async (selector, origin) => page.locator(selector).evaluateAll((nodes, parent) => {
      const top = document.querySelector(parent).getBoundingClientRect();
      return nodes.map(node => {
        const el = node.getBoundingClientRect();
        return [node.dataset.icon98,Math.round(el.left-top.left),Math.round(el.top-top.top),el.width,el.height];
      });
    },origin);
    assert.equal(await pc.innerText(),'我的电脑');
    await center.locator('[data-close]').click();
    await page.evaluate(() => document.fonts.ready);
    assert.deepEqual(await icons('.desktop-shortcut [data-icon98]:visible','#desktop-shell'),
      ['pc','docs','ie','network','bin','msn','case','folder','mail','connect']
        .map((name,i) => [name,21+75*Math.floor(i/6),2+75*(i%6),32,32]));
    assert.deepEqual(await icons('.quick98 [data-icon98]:visible','#desktop-shell'), [
      ['desk',72,459,16,16], ['ieQuick',95,459,16,16], ['mail',118,459,16,16],
    ]);
    await page.locator('[data-start-toggle]').click();
    assert.equal(await start.locator('.root98 > button').count(),10);
    assert.doesNotMatch(await start.innerText(),/我的电脑|文章归档|显示属性|系统属性/);
    await start.locator('[data-branch="settings"]').hover();
    await start.locator('#menu98-settings [data-open="control"]').waitFor();
    await page.mouse.click(420,195);
    await pc.click();
    assert.ok(await center.isHidden());
    await pc.dblclick();
    const grid = '.shell98-folder[data-folder98="computer"]';
    await page.locator(grid).waitFor();
    assert.deepEqual(await icons(grid+' [data-icon98]', '[data-window="center"]'),
      ['floppy','disk','cd','printers','control','dial','schedule','web']
        .map((name,i) => [name,189+75*(i%4),123+75*Math.floor(i/4),32,32]));
    await pc.click({button:'right'});
    await page.locator('[data-context-menu]').getByText('属性(R)', {exact:true}).click();
    const frame = page.locator('[data-window="system"][data-page="general"]');
    await frame.waitFor();
    assert.deepEqual(await frame.locator('.sys-actions button').allTextContents(),['确定','取消']);
    await page.setViewportSize({width:800,height:600});
    const rect = await frame.boundingBox();
    assert.deepEqual([rect.width,rect.height],[431,454]);
  } finally {
    await browser.close();
  }
});

test('desktop previews use the appropriate icons, menus, volumes and system windows', {skip:!base}, async () => {
  const { chromium } = createRequire(import.meta.url)('playwright-core');
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  const cases = [
    ['win2000',800,600,410,462], ['xp',800,600,420,486],
    ['vista',1024,768,844,622], ['osx',1280,800,307,394],
  ];
  try {
    const page = await browser.newPage({locale:'zh-CN'});
    const errors = [];
    page.on('pageerror',err => errors.push(err.message));
    const visible = s => page.locator(s+':visible');
    const open = async (skin,view) => {
      await page.goto(new URL('?skin='+skin+'&view='+view,base).href);
      await page.locator('[data-taskbar-window][aria-pressed]').waitFor({state:'attached'});
      await page.evaluate(() => document.fonts.ready);
    };
    for (const [skin,width,height,w,h] of cases) {
      await page.setViewportSize({width,height});
      await open(skin,'desktop');
      const icons = await visible('.desktop-shortcut').evaluateAll(nodes => nodes.map(item => ({
        name:item.innerText.replace(/\s+/g,' '), y:item.offsetTop, left:item.getBoundingClientRect().x
      })).sort((a,b) => a.y-b.y));
      if (skin === 'win2000') {
        assert.deepEqual(icons.map(i=>i.name),['我的文档','我的电脑','网上邻居','回收站','Internet Explorer','连接到 Internet']);
        assert.deepEqual(icons.map(i=>i.y),[0,75,150,225,300,375]);
        await page.locator('[data-start-toggle]').click();
        assert.equal(await visible('.root98 > button').count(),8);
        assert.match(await page.locator('.stripe98').innerText(),/2000.*Professional/);
      } else if (skin === 'osx') {
        assert.deepEqual(icons.map(i=>i.name),['Macintosh HD']);
        assert.equal(await visible('[data-dock]').count(),16);
        await page.locator('[data-dashboard-toggle]').click();
        await visible('[data-clock-label]').waitFor();
        await page.keyboard.press('Escape');
        await page.locator('[data-clock-label]').waitFor({state:'hidden'});
      } else {
        assert.deepEqual(icons.map(i=>i.name),['回收站']);
        assert.ok(skin==='xp' ? icons[0].left > width-100 : icons[0].left < 10);
        await page.locator('[data-start-toggle]').click();
        await visible('.start-places [data-open=computer]').waitFor();
        assert.equal(await page.locator('[data-start-search]').isVisible(),skin==='vista');
      }
      await open(skin,'computer');
      if (skin==='win2000') {
        assert.equal(await visible('[data-folder98=computer] > button').count(),4);
        await page.locator('[data-op98=folders]').click();
        await visible('.explorer98[data-tree]').waitFor();
      } else if (skin==='osx') {
        await visible('.mac-volume').waitFor();
        assert.equal(await visible('.volume-contents [data-leopard]').count(),4);
        for (const mode of ['list','columns','flow','icons']) {
          await page.locator('[data-finder-mode='+mode+']').click();
          assert.equal(await page.locator('[data-panel=computer]').getAttribute('data-finder-view'),mode);
        }
      } else {
        await visible('.computer-list [data-open=drive]').waitFor();
        await visible('[data-command-pc=views]').click();
        assert.equal(await page.locator('#desktop-shell').getAttribute('data-pc-view'),'list');
      }
      await open(skin,'system');
      const dialog = page.locator('[data-window=system][data-page=general]');
      await dialog.waitFor();
      const rect = await dialog.boundingBox();
      assert.deepEqual([rect.width,rect.height],[w,h],skin);
      assert.ok(rect.y+rect.height <= (await page.locator('.vista-taskbar').boundingBox()).y);
      assert.equal(await page.evaluate(()=>localStorage.getItem('museum-desktop-skin')),null);
    }
    assert.deepEqual(errors,[]);
  } finally { await browser.close(); }
});

test('window bounds, folder navigation, menus and saved settings survive everyday use', {skip:!base}, async () => {
  const { chromium } = createRequire(import.meta.url)('playwright-core');
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try {
    const page = await browser.newPage({locale:'zh-CN',viewport:{width:1280,height:800}});
    const errors = [];
    page.on('pageerror',error => errors.push(error.message));
    const center = page.locator('[data-window=center]');
    const system = page.locator('[data-window=system]');
    const start = page.locator('[data-start-toggle]');
    const open = async (skin,view='home') => {
      await page.goto(new URL('?skin='+skin+'&view='+view,base).href);
      await page.locator('[data-task=browser][aria-pressed]').waitFor({state:'attached'});
    };
    const click = selector => page.locator(selector+':visible').click();
    const checkBounds = async () => {
      const bounds = await center.boundingBox();
      const bar = await page.locator('.vista-taskbar').boundingBox();
      assert.ok(bounds.x >= 0 && bounds.y >= 0 && bounds.x + bounds.width <= page.viewportSize().width && bounds.y+ bounds.height <= bar.y+1,
        JSON.stringify({bounds,bar}));
    };

    await open('xp');
    const title = await center.locator('[data-drag-handle]').boundingBox();
    await page.mouse.move(title.x+80,title.y+10);
    await page.mouse.down();
    await page.mouse.move(1270,710,{steps:6});
    await page.mouse.up();
    await start.click();
    await click('.start-places [data-open=computer]');
    await checkBounds();
    const pc = await center.boundingBox();
    for (const target of ['drive','files']) {
      await click('.volumes [data-open='+target+']');
      assert.equal(await center.getAttribute('data-panel'),target);
      assert.equal(await center.locator('.explorer-menu').isVisible(),true);
      assert.deepEqual(await center.boundingBox(),pc);
    }
    await start.click();
    await click('.start-places [data-open=printers]');
    await center.locator('[data-desktop-print]').waitFor();
    for (const skin of ['xp','vista']) {
      await open(skin);
      const post = page.locator('.reading-rows a').first();
      const href = await post.getAttribute('href');
      await post.click();
      await page.locator('.reader .prose').waitFor();
      await start.click();
      await click('[data-recent-toggle]');
      assert.equal(await page.locator('[data-recent-links] a').first().getAttribute('href'),href);
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('[data-start-menu]').isVisible(),true);
      await click('[data-all-programs]');
      const list = page.locator('.start-program-list');
      assert.ok(await list.evaluate(node=>node.scrollHeight <= node.clientHeight+1));
      if (skin === 'vista') {
        await page.locator('[data-start-search]').fill('欢迎中心');
        assert.equal(await list.locator('[data-program]:visible').count(),1);
      }
    }

    for (const skin of ['win2000','xp','vista']) {
      await open(skin,'system');
      await click('.property-window [data-sheet=name]');
      const name = system.locator('[data-setting=name]');
      await name.fill('NEWHOST');
      await click('[data-apply]');
      if (skin === 'vista') {
        await name.fill('NOTSAVED');
        await click('[data-return]');
      } else await click('.property-window [data-sheet=general]');
      assert.equal(await system.locator('[data-pc-name]').first().textContent(),'NEWHOST');
    }
    await page.setViewportSize({width:640,height:480});
    await open('win2000');
    await click('.welcome-links [data-open=appearance]');
    await checkBounds();
    await center.locator('[data-close]').click();
    await page.locator('.desktop-shortcut[data-open=network]').dblclick();
    await page.locator('[data-folder98=network]').waitFor();
    await center.locator('[data-close]').click();
    await page.locator('.desktop-shortcut[data-open=dial]').dblclick();
    await page.locator('[data-folder98=dial]').waitFor();

    await open('osx','system');
    await page.locator('.mac-about').waitFor();
    await click('[data-dashboard-toggle]');
    await page.keyboard.press('Escape');
    assert.equal(await system.isVisible(),true);
    await click('.edit-menu summary');
    assert.ok((await page.locator('.edit-menu > div').boundingBox()).x >= 0);
    await page.keyboard.press('Escape');
    assert.equal(await system.isVisible(),true);
    await system.locator('[data-close]').click();
    await click('[data-dashboard-toggle]');
    await page.locator('[data-headline]:visible').first().click();
    await page.locator('[data-browser-window] .reader .prose').waitFor();
    assert.equal(await page.locator('.windows-sidebar').isVisible(),false);

    await page.setViewportSize({width:1280,height:800});
    await open('xp','start');
    await click('.start-places [data-open=control]');
    await click('[data-view=control] [data-open=appearance]');
    await click('[data-skin-choice=osx]');
    await click('[data-back]');
    await page.locator('[data-panel=welcome]').waitFor();
    await click('[data-finder-mode=columns]');
    await page.locator('.cover-stage [data-front]').waitFor();
    await click('[data-dock=文稿]');
    await page.locator('.mac-volume [data-mac-folder=files] a').first().waitFor();
    await click('[data-finder-mode=columns]');
    const preview = await page.locator('.volume-preview:visible').boundingBox();
    assert.ok(preview.width > (await page.locator('.volume-contents').boundingBox()).width / 2);
    await page.reload();
    assert.equal(await page.locator('#desktop-shell').getAttribute('data-desktop-skin'),'osx');
    assert.deepEqual(errors,[]);
  } finally { await browser.close(); }
});

test('period chrome keeps distinct desktop proportions at 96 dpi', {skip:!base}, async () => {
  const { chromium } = createRequire(import.meta.url)('playwright-core');
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try {
    const page = await browser.newPage({locale:'zh-CN',viewport:{width:1280,height:960}});
    const box = async selector => {
      const element = page.locator(selector);
      await element.waitFor();
      const {x,y,width,height} = await element.boundingBox();
      return [x,y,width,height].map(Math.round);
    };
    const load = async (skin,view='home') => {
      const path = view==='article' ? 'posts/lamb-skewers-gloves/' : '';
      await page.goto(new URL(path+'?skin='+skin+'&view='+view, base).href);
      await page.locator('[data-task=browser][aria-pressed]').waitFor({state:'attached'});
      await page.evaluate(()=>document.fonts.ready);
    };
    await load('win2000');
    assert.deepEqual((await box('.intro2000-logo')).slice(2),[56,56]);
    await load('xp');
    assert.deepEqual((await box('.tour-brand')).slice(2),[164,314]);
    assert.equal(await page.locator('[data-window=center] [data-maximize]').isVisible(),false);
    await load('xp','computer');
    assert.deepEqual((await box('[data-panel=computer]')).slice(2),[786,560]);
    assert.equal((await box('.computer-pane'))[1]-(await box('[data-panel=computer]'))[1],117);
    await load('vista');
    assert.deepEqual((await box('[data-window=center]')).slice(2),[800,600]);
    assert.equal((await box('.welcome-banner'))[3],200);
    await load('vista','computer');
    assert.equal((await box('[data-view=computer] .volumes [data-ui-icon=disk]'))[2],96);
    await load('osx','computer');
    assert.deepEqual((await box('[data-panel=computer]')).slice(2),[750,436]);
    assert.equal((await box('.volume-info'))[2],44);
    const icons = await page.locator('[data-mac-folder=computer] [data-leopard]').evaluateAll(items =>
      items.map(item=>[item.offsetLeft,item.offsetTop]));
    assert.equal(icons[1][0]-icons[0][0],180);
    assert.equal(icons[3][1]-icons[0][1],92);
    for (const [width,height] of [[640,480],[667,375],[760,520],[360,740]]) {
      await page.setViewportSize({width,height});
      const left = (await box('.mac-volume'))[0];
      const filesLeft = (await box('.volume-contents'))[0];
      const sidebar = page.locator('.mac-volume .finder-sidebar');
      if (width > 600) {
        assert.ok(await sidebar.isVisible());
        assert.equal(filesLeft-left,144);
        assert.deepEqual((await box('.volume-info')).slice(2),[44,22]);
      } else {
        assert.ok(await sidebar.isHidden());
        assert.equal(filesLeft,left);
      }
    }
    await page.setViewportSize({width:1280,height:960});
    for (const skin of ['win2000','xp','vista','osx']) {
      await load(skin,'article');
      const top = (await box('[data-browser-window]'))[1];
      const content = (await box('[data-browser-viewport]'))[1] - top;
      if (skin==='xp') {
        assert.equal(content,118);
        assert.deepEqual((await box('.throbber')).slice(2),[39,23]);
      }
      if (skin==='vista') {
        assert.ok(Math.abs(content-100) <= 2);
        assert.equal((await box('.ie7-tabs'))[3],33);
        assert.equal(await page.locator('[data-tab-title]').textContent(),await page.locator('[data-browser-title]').textContent());
      }
      if (skin==='win2000') assert.equal((await box('.ie-transfer'))[2],38);
      if (skin==='osx') assert.equal((await box('.safari-home'))[2],29);
      await page.setViewportSize({width:360,height:740});
      const controls = page.locator('.browser-tools :is(button,a,input,summary):visible');
      const outside = await controls.evaluateAll(nodes => {
        const frame = document.querySelector('[data-browser-window]').getBoundingClientRect();
        const limit = document.querySelector('[data-browser-viewport]').getBoundingClientRect().top;
        return nodes.filter(node => {
          const b = node.getBoundingClientRect();
          return b.left < frame.left - 1 || b.right > frame.right + 1 || b.bottom > limit + 1;
        }).map(node=>node.outerHTML.slice(0,100));
      });
      assert.deepEqual(outside,[],skin);
      await page.setViewportSize({width:1280,height:960});
    }
  } finally { await browser.close(); }
});

test('Leopard Time Machine opens its selections in the same Safari desktop', {skip:!base}, async () => {
  const { chromium } = createRequire(import.meta.url)('playwright-core');
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const page = await browser.newPage({ locale:'zh-CN', viewport:{width:1280, height:800} });
    const errors = [];
    let loads = 0;
    page.on('load', () => loads++);
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(base + '?skin=osx&app=time-machine&year=2000');
    const machine = page.locator('[data-time-machine]');
    const preview = machine.locator('.tn-quick');
    const item = machine.locator('.tn-filepick:visible [aria-pressed=true]');
    await machine.waitFor();
    assert.equal(await item.innerText(), '小浣熊干脆面里的水浒卡');
    await page.keyboard.press('ArrowDown');
    assert.equal(await item.innerText(), '学校里的微机室');
    await page.keyboard.press('Space');
    await preview.waitFor();
    const rect = await preview.boundingBox();
    assert.ok(Math.abs(rect.x + rect.width / 2 - 640) < 2);
    assert.ok(Math.abs(rect.y + rect.height / 2 - 400) < 2);
    await page.keyboard.press('ArrowRight');
    assert.equal(await preview.locator('h2').innerText(), '网吧里找座位');
    await page.keyboard.press('Escape');
    await preview.waitFor({state:'hidden'});
    assert.equal(await machine.isVisible(), true);
    await page.keyboard.press('Escape');
    await machine.waitFor({state:'hidden'});
    await page.locator('[data-dock="Time Machine"]').click();
    assert.equal(await item.innerText(), '网吧里找座位');
    await machine.locator('.tn-return [data-look]').click();
    await preview.locator('[data-step="-1"]').click();
    await preview.locator('[data-read]').click();
    await page.waitForSelector('.reader .prose');
    assert.equal(page.url(), base + 'posts/school-computer-room/');
    assert.equal(await page.locator('[data-mac-app]').innerText(), 'Safari');
    assert.equal((await page.locator('.mac-menubar').boundingBox()).y, 0);
    assert.equal(await machine.isVisible(), false);
    assert.equal(loads, 1);

    await page.setViewportSize({width:320, height:568});
    await page.locator('.mac-menubar summary[aria-label="苹果菜单"]').click();
    await page.locator('.mac-menubar details [data-open-time-machine]').click();
    await machine.locator('[data-year="2007"]').click();
    await machine.locator('[data-mode="list"]').click();
    assert.equal(await item.innerText(), '口袋里装得下几首歌');
    await machine.locator('.tn-return [data-time-close]').click();
    assert.equal(await page.locator('.reader .prose').isVisible(), true);
    assert.equal(await page.evaluate(() => localStorage.getItem('museum-desktop-skin')), null);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});
