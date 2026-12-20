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
    const computer = page.locator('.desktop-shortcut[data-open="computer"]');
    const menu = page.locator('[data-context-menu]');
    const click = selector => page.locator(selector).click();
    const escape = () => page.keyboard.press('Escape');
    let loads = 0;
    page.on('load', () => loads++);
    await page.goto(base);
    await page.waitForSelector('[data-task="center"][aria-pressed="true"]');

    for (const [skin, system] of Object.entries(systems)) {
      if (skin !== 'vista') {
        if (await desktop.getAttribute('data-desktop-skin') === 'win98') {
          await click('[data-start-toggle]');
          await click('[data-branch="settings"]');
          await click('#menu98-settings [data-open="appearance"]');
        } else await click('.desktop-shortcut[data-open="appearance"]');
        await click('[data-skin-choice="' + skin + '"]');
        await click('[data-back]');
      }
      assert.equal(await desktop.getAttribute('data-desktop-skin'), skin);
      if (skin === 'osx') {
        await click('.mac-menubar summary[aria-label="苹果菜单"]');
        await click('.mac-menubar [data-system="general"]');
      } else {
        if (skin === 'win98') {
          await computer.click();
          await page.locator('[data-view="welcome"]').waitFor();
          await computer.dblclick();
          await page.locator('[data-folder98="computer"]').waitFor();
        } else {
          await computer.click();
          await page.locator('[data-view="computer"]').waitFor();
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
        await computer.focus();
        await page.keyboard.press('Alt+Enter');
        await properties.waitFor();
        await properties.locator('[data-close]').click();
        await click(skin === 'win98' ? '.tools98 [data-op98="back"]' : '[data-back]');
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
        if (skin === 'win98') await click('[data-branch="settings"]');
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
